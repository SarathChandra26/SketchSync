import { CanvasState } from "./CanvasState";
import { Renderer } from "./Renderer";
import { ToolManager } from "../tools/ToolManager";
import { UndoManager } from "./UndoManager";
import type { ToolType } from "../models/Stroke";

export class CanvasEngine {
    private canvas: HTMLCanvasElement;
    private state: CanvasState;
    private renderer: Renderer;
    private toolManager: ToolManager;
    private undoManager: UndoManager;

    constructor() {
        this.canvas = document.getElementById("drawingCanvas") as HTMLCanvasElement;
        const ctx = this.canvas.getContext("2d");
        if (!ctx) {
            throw new Error("Could not acquire 2D context from canvas");
        }

        this.state = new CanvasState();
        this.renderer = new Renderer(ctx);
        this.toolManager = new ToolManager();
        this.undoManager = new UndoManager(this.state);

        this.init();
    }

    /**
     * Initializes engine resize logic, mouse interaction handlers, and toolbar bindings.
     */
    private init(): void {
        this.resizeCanvas();
        window.addEventListener("resize", () => {
            this.resizeCanvas();
            this.render();
        });

        this.registerEvents();
        this.registerToolbar();
        this.render();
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
        this.renderer.render(this.state.getStrokes(), activeStroke);
    }

    /**
     * Attaches mouse event listeners to trigger Tool actions.
     */
    private registerEvents(): void {
        this.canvas.addEventListener("mousedown", (e) => {
            this.toolManager.onMouseDown(e.offsetX, e.offsetY);
            this.render();
        });

        this.canvas.addEventListener("mousemove", (e) => {
            this.toolManager.onMouseMove(e.offsetX, e.offsetY);
            this.render();
        });

        window.addEventListener("mouseup", () => {
            const activeTool = this.toolManager.getActiveTool();
            const completedStroke = activeTool.getCurrentStroke();
            
            // Finish active stroke inside tool state
            this.toolManager.onMouseUp();

            if (completedStroke && completedStroke.points.length > 0) {
                this.undoManager.commit(completedStroke);
            }
            this.render();
        });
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
                this.undoManager.undo();
                this.render();
            });
        }

        const redoBtn = document.getElementById("redoBtn") as HTMLButtonElement;
        if (redoBtn) {
            redoBtn.addEventListener("click", () => {
                this.undoManager.redo();
                this.render();
            });
        }

        const clearBtn = document.getElementById("clearBtn") as HTMLButtonElement;
        if (clearBtn) {
            clearBtn.addEventListener("click", () => {
                this.undoManager.clear();
                this.render();
            });
        }

        this.updateToolbarActiveState("brush");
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
}