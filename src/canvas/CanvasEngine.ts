import { CanvasState } from "./CanvasState";
import { Renderer } from "./Renderer";
import type { RemoteCursor } from "./Renderer";
import { ToolManager } from "../tools/ToolManager";
import { UndoManager } from "./UndoManager";
import { NetworkManager } from "./NetworkManager";
import type { ConnectionStatus, User } from "./NetworkManager";
import type { ToolType, Stroke } from "../models/Stroke";
import type { CanvasMessage } from "../models/CanvasMessage";

export class CanvasEngine {
    private canvas: HTMLCanvasElement;
    private state: CanvasState;
    private renderer: Renderer;
    private toolManager: ToolManager;
    private undoManager: UndoManager;
    private networkManager: NetworkManager;
    private username: string;

    // Throttle control for real-time stroke broadcast updates
    private isThrottleTimerActive = false;

    // Track room collaborator presence
    private roomUsers: Map<string, string> = new Map(); // socketId -> username
    private remoteCursors: Map<string, RemoteCursor> = new Map(); // socketId -> Cursor
    private cursorPruneInterval: number | null = null;
    private connectionStatus: ConnectionStatus = "DISCONNECTED";

    // Event listener reference variables for garbage collection / memory safety
    private resizeListener: () => void;
    private mousedownListener: (e: MouseEvent) => void;
    private mousemoveListener: (e: MouseEvent) => void;
    private mouseupListener: () => void;
    private keydownListener: (e: KeyboardEvent) => void;

    constructor(roomId: string, username: string) {
        this.username = username;
        this.canvas = document.getElementById("drawingCanvas") as HTMLCanvasElement;
        const ctx = this.canvas.getContext("2d");
        if (!ctx) {
            throw new Error("Could not acquire 2D context from canvas");
        }

        this.state = new CanvasState();
        this.renderer = new Renderer(ctx);
        this.toolManager = new ToolManager();
        this.undoManager = new UndoManager(this.state);

        // Determine correct connection endpoint for websocket sync
        const serverUrl = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1"
            ? "http://localhost:3001"
            : window.location.origin;

        this.networkManager = new NetworkManager(
            roomId,
            username,
            (msg) => this.handleNetworkMessage(msg),
            (strokes, users) => this.handleSync(strokes, users),
            (status) => this.handleStatusChange(status)
        );
        this.networkManager.connect(serverUrl);

        // Set Room text displays
        const roomDisplay = document.getElementById("roomDisplay");
        if (roomDisplay) {
            roomDisplay.textContent = `Room: ${roomId}`;
        }

        // Bind listener method scopes
        this.resizeListener = () => {
            this.resizeCanvas();
            this.render();
        };

        this.mousedownListener = (e: MouseEvent) => {
            if (this.connectionStatus !== "CONNECTED") {
                this.triggerToast("Cannot draw: Network offline.");
                return;
            }
            this.toolManager.onMouseDown(e.offsetX, e.offsetY);
            const activeStroke = this.toolManager.getActiveTool().getCurrentStroke();
            if (activeStroke) {
                activeStroke.authorId = this.networkManager.getUserId();
                this.networkManager.sendMessage({
                    type: "DRAW",
                    payload: { stroke: activeStroke }
                });
            }
            this.render();
        };

        this.mousemoveListener = (e: MouseEvent) => {
            const activeStroke = this.toolManager.getActiveTool().getCurrentStroke();
            
            if (activeStroke) {
                const pts = activeStroke.points;
                let x = e.offsetX;
                let y = e.offsetY;
                if (pts.length > 0) {
                    const lastPt = pts[pts.length - 1];
                    // Exponential moving average filter: 65% current raw coordinate, 35% previous coordinate
                    x = lastPt.x + (e.offsetX - lastPt.x) * 0.65;
                    y = lastPt.y + (e.offsetY - lastPt.y) * 0.65;
                }
                this.toolManager.onMouseMove(x, y);
                activeStroke.authorId = this.networkManager.getUserId();
                this.broadcastActiveStrokeThrottled(activeStroke);
            } else {
                // Stream cursor position throttled when not drawing
                this.broadcastCursorThrottled(e.offsetX, e.offsetY);
            }
            this.render();
        };

        this.mouseupListener = () => {
            const activeTool = this.toolManager.getActiveTool();
            const completedStroke = activeTool.getCurrentStroke();
            
            // Finish active stroke inside tool state
            this.toolManager.onMouseUp();

            if (completedStroke && completedStroke.points.length > 0) {
                completedStroke.authorId = this.networkManager.getUserId();
                this.undoManager.commit(completedStroke);

                // Broadcast final DRAW message to commit on remote clients
                this.networkManager.sendMessage({
                    type: "DRAW",
                    payload: { stroke: completedStroke }
                });
            }
            this.render();
        };

        this.keydownListener = (e: KeyboardEvent) => {
            // Disable shortcuts if user is currently entering data on join modal
            const joinModal = document.getElementById("joinModal");
            if (joinModal && joinModal.style.display !== "none") {
                return;
            }

            if (e.ctrlKey && !e.shiftKey && e.key.toLowerCase() === "z") {
                e.preventDefault();
                this.triggerUndo();
            } else if (
                (e.ctrlKey && e.key.toLowerCase() === "y") ||
                (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "z")
            ) {
                e.preventDefault();
                this.triggerRedo();
            } else if (e.key === "Delete") {
                e.preventDefault();
                this.triggerClear();
            }
        };

        this.init();
    }

    /**
     * Initializes engine resize logic, mouse interaction handlers, and toolbar bindings.
     */
    private init(): void {
        this.resizeCanvas();
        window.addEventListener("resize", this.resizeListener);

        this.registerEvents();
        this.registerToolbar();

        // Periodically prune remote cursor states that have gone inactive
        this.cursorPruneInterval = window.setInterval(() => {
            if (this.remoteCursors.size > 0) {
                const now = Date.now();
                let deletedAny = false;
                for (const [userId, cursor] of this.remoteCursors.entries()) {
                    if (now - cursor.lastActive > 2000) {
                        this.remoteCursors.delete(userId);
                        deletedAny = true;
                    }
                }
                if (deletedAny) {
                    this.render();
                }
            }
        }, 500);

        this.render();
    }

    /**
     * Tears down all active event listeners and network connections to prevent leaks.
     */
    public destroy(): void {
        window.removeEventListener("resize", this.resizeListener);
        this.canvas.removeEventListener("mousedown", this.mousedownListener);
        this.canvas.removeEventListener("mousemove", this.mousemoveListener);
        window.removeEventListener("mouseup", this.mouseupListener);
        window.removeEventListener("keydown", this.keydownListener);
        
        if (this.cursorPruneInterval) {
            window.clearInterval(this.cursorPruneInterval);
        }

        this.networkManager.disconnect();
    }

    /**
     * Resizes the HTML Canvas element based on window geometry.
     */
    private resizeCanvas(): void {
        const toolbarHeight = 70;
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight - toolbarHeight;
        this.canvas.style.marginTop = `${toolbarHeight}px`;
    }

    /**
     * Orders the Renderer to redraw the Canvas using updated state list.
     */
    private render(): void {
        const activeStroke = this.toolManager.getActiveTool().getCurrentStroke();
        this.renderer.render(this.state.getStrokes(), activeStroke, this.remoteCursors);
        this.updateUndoRedoButtons();
    }

    /**
     * Throttles mousemove coordinate broadcasts to the server to prevent link flooding.
     */
    private broadcastActiveStrokeThrottled(stroke: Stroke): void {
        if (this.isThrottleTimerActive) return;

        this.networkManager.sendMessage({
            type: "DRAW",
            payload: { stroke }
        });

        this.isThrottleTimerActive = true;
        setTimeout(() => {
            this.isThrottleTimerActive = false;
            // Send latest state in case points were added during the throttle window
            const currentActive = this.toolManager.getActiveTool().getCurrentStroke();
            if (currentActive && currentActive.id === stroke.id) {
                currentActive.authorId = this.networkManager.getUserId();
                this.networkManager.sendMessage({
                    type: "DRAW",
                    payload: { stroke: currentActive }
                });
            }
        }, 30); // 30ms throttling rate limit (~33 frames/sec)
    }

    /**
     * Throttles cursor position broadcasts when the user is moving mouse without drawing.
     */
    private broadcastCursorThrottled(x: number, y: number): void {
        if (this.isThrottleTimerActive) return;
        if (this.connectionStatus !== "CONNECTED") return;

        this.networkManager.sendMessage({
            type: "CURSOR",
            payload: { x, y, username: this.username }
        });

        this.isThrottleTimerActive = true;
        setTimeout(() => {
            this.isThrottleTimerActive = false;
        }, 30);
    }

    /**
     * Attaches mouse event listeners to trigger Tool actions and broadcast movements.
     */
    private registerEvents(): void {
        this.canvas.addEventListener("mousedown", this.mousedownListener);
        this.canvas.addEventListener("mousemove", this.mousemoveListener);
        window.addEventListener("mouseup", this.mouseupListener);
        window.addEventListener("keydown", this.keydownListener);
    }

    /**
     * Connects UI elements to tools, parameters, and history stacks.
     */
    private registerToolbar(): void {
        const colorPicker = document.getElementById("colorPicker") as HTMLInputElement;
        if (colorPicker) {
            this.toolManager.setToolColor(colorPicker.value);
            colorPicker.addEventListener("input", () => {
                this.toolManager.setToolColor(colorPicker.value);
            });
        }

        const sizeSlider = document.getElementById("brushSize") as HTMLInputElement;
        if (sizeSlider) {
            this.toolManager.setToolSize(Number(sizeSlider.value));
            sizeSlider.addEventListener("input", () => {
                this.toolManager.setToolSize(Number(sizeSlider.value));
            });
        }

        const brushBtn = document.getElementById("brushBtn") as HTMLButtonElement;
        if (brushBtn) {
            brushBtn.addEventListener("click", () => {
                this.toolManager.setActiveTool("brush");
                this.updateToolbarActiveState("brush");
            });
        }

        const eraserBtn = document.getElementById("eraserBtn") as HTMLButtonElement;
        if (eraserBtn) {
            eraserBtn.addEventListener("click", () => {
                this.toolManager.setActiveTool("eraser");
                this.updateToolbarActiveState("eraser");
            });
        }

        const undoBtn = document.getElementById("undoBtn") as HTMLButtonElement;
        if (undoBtn) {
            undoBtn.addEventListener("click", () => {
                this.triggerUndo();
            });
        }

        const redoBtn = document.getElementById("redoBtn") as HTMLButtonElement;
        if (redoBtn) {
            redoBtn.addEventListener("click", () => {
                this.triggerRedo();
            });
        }

        const clearBtn = document.getElementById("clearBtn") as HTMLButtonElement;
        if (clearBtn) {
            clearBtn.addEventListener("click", () => {
                this.triggerClear();
            });
        }

        this.updateToolbarActiveState("brush");
    }

    /**
     * Performs a local undo action and transmits the ID over sockets.
     */
    private triggerUndo(): void {
        if (this.connectionStatus !== "CONNECTED") return;
        const strokeId = this.undoManager.undo();
        if (strokeId) {
            this.networkManager.sendMessage({
                type: "UNDO",
                payload: { strokeId }
            });
        }
        this.render();
    }

    /**
     * Performs a local redo action and transmits the data over sockets.
     */
    private triggerRedo(): void {
        if (this.connectionStatus !== "CONNECTED") return;
        const stroke = this.undoManager.redo();
        if (stroke) {
            this.networkManager.sendMessage({
                type: "REDO",
                payload: { stroke }
            });
        }
        this.render();
    }

    /**
     * Clears local canvas drawing state and broadcasts the clear signal.
     */
    private triggerClear(): void {
        if (this.connectionStatus !== "CONNECTED") return;
        const confirmed = confirm("Are you sure you want to clear the canvas? This action cannot be undone.");
        if (confirmed) {
            this.undoManager.clear();
            this.networkManager.sendMessage({
                type: "CLEAR",
                payload: null
            });
            this.render();
        }
    }

    /**
     * Updates active visual selection indicators in toolbar styles.
     */
    private updateToolbarActiveState(activeTool: ToolType): void {
        const brushBtn = document.getElementById("brushBtn");
        const eraserBtn = document.getElementById("eraserBtn");

        if (brushBtn && eraserBtn) {
            if (activeTool === "brush") {
                brushBtn.classList.add("active");
                eraserBtn.classList.remove("active");
            } else {
                brushBtn.classList.remove("active");
                eraserBtn.classList.add("active");
            }
        }
    }

    /**
     * Enables or disables history control buttons based on stack state.
     */
    private updateUndoRedoButtons(): void {
        const undoBtn = document.getElementById("undoBtn") as HTMLButtonElement;
        const redoBtn = document.getElementById("redoBtn") as HTMLButtonElement;
        if (undoBtn) {
            undoBtn.disabled = !this.undoManager.canUndo();
        }
        if (redoBtn) {
            redoBtn.disabled = !this.undoManager.canRedo();
        }
    }

    /**
     * Updates the DOM connection status badge text and class name.
     */
    private handleStatusChange(status: ConnectionStatus): void {
        this.connectionStatus = status;
        const indicator = document.getElementById("connectionStatus");
        if (indicator) {
            indicator.textContent = status;
            indicator.className = `status-badge ${status.toLowerCase()}`;
        }

        const statusMessages: Record<ConnectionStatus, string> = {
            CONNECTED: "Connected to room",
            CONNECTING: "Connecting to server...",
            RECONNECTING: "Connection lost. Reconnecting...",
            DISCONNECTED: "Disconnected from server.",
            RECONNECT_FAILED: "Reconnect failed. Please reload."
        };

        this.triggerToast(statusMessages[status]);
        this.render();
    }

    /**
     * Displays a small, non-blocking toast overlay message.
     */
    private triggerToast(message: string): void {
        if (typeof (window as any).showToast === "function") {
            (window as any).showToast(message);
        }
    }

    /**
     * Formats and updates the active user count in the toolbar.
     */
    private updateUserCount(): void {
        const usersDisplay = document.getElementById("usersDisplay");
        if (usersDisplay) {
            const count = this.roomUsers.size;
            usersDisplay.textContent = `👥 ${count} User${count !== 1 ? "s" : ""}`;
        }
    }

    /**
     * Handles inbound messages from the network.
     */
    private handleNetworkMessage(message: CanvasMessage): void {
        switch (message.type) {
            case "DRAW": {
                const { stroke } = message.payload;
                this.state.replaceStroke(stroke.id, stroke);
                this.render();
                break;
            }
            case "UNDO": {
                const { strokeId } = message.payload;
                this.state.removeStroke(strokeId);
                this.render();
                break;
            }
            case "REDO": {
                const { stroke } = message.payload;
                this.state.addStroke(stroke);
                this.render();
                break;
            }
            case "CLEAR": {
                this.state.clear();
                this.render();
                break;
            }
            case "JOIN_ROOM": {
                const { username } = message.payload;
                this.roomUsers.set(message.userId, username);
                this.updateUserCount();
                this.triggerToast(`${username} joined`);
                break;
            }
            case "LEAVE_ROOM": {
                const { username } = message.payload;
                this.roomUsers.delete(message.userId);
                this.updateUserCount();
                this.triggerToast(`${username} left`);
                this.remoteCursors.delete(message.userId);
                this.render();
                break;
            }
            case "CURSOR": {
                const { x, y, username } = message.payload;
                this.remoteCursors.set(message.userId, {
                    x,
                    y,
                    username,
                    lastActive: Date.now()
                });
                this.render();
                break;
            }
        }
    }

    /**
     * Rebuilds state completely upon connection state sync.
     */
    private handleSync(strokes: Stroke[], users: User[]): void {
        this.state.clear();
        for (const stroke of strokes) {
            this.state.addStroke(stroke);
        }

        // Rebuild collaborator registry
        this.roomUsers.clear();
        for (const u of users) {
            this.roomUsers.set(u.socketId, u.username);
        }
        this.updateUserCount();

        this.render();
    }
}