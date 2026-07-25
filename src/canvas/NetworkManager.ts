import { io, Socket } from "socket.io-client";
import type { CanvasMessage } from "../models/CanvasMessage";
import type { Stroke } from "../models/Stroke";

export type ConnectionStatus = "CONNECTED" | "CONNECTING" | "RECONNECTING" | "DISCONNECTED" | "RECONNECT_FAILED";

export interface User {
    socketId: string;
    username: string;
}

export class NetworkManager {
    private socket: Socket | null = null;
    private roomId: string;
    private username: string;
    private userId: string = "";
    private onMessageReceived: (message: CanvasMessage) => void;
    private onSyncReceived: (strokes: Stroke[], users: User[]) => void;
    private onStatusChange: (status: ConnectionStatus) => void;

    constructor(
        roomId: string,
        username: string,
        onMessageReceived: (message: CanvasMessage) => void,
        onSyncReceived: (strokes: Stroke[], users: User[]) => void,
        onStatusChange: (status: ConnectionStatus) => void
    ) {
        this.roomId = roomId;
        this.username = username;
        this.onMessageReceived = onMessageReceived;
        this.onSyncReceived = onSyncReceived;
        this.onStatusChange = onStatusChange;
    }

    /**
     * Connects to the Socket.IO server and binds connection listeners.
     */
    public connect(serverUrl: string): void {
        this.onStatusChange("CONNECTING");

        this.socket = io(serverUrl, {
            autoConnect: true,
            reconnection: true,
            reconnectionAttempts: 10, // Keep retry count bounded, then trigger Reconnect Failed
            reconnectionDelay: 1000,
            reconnectionDelayMax: 5000,
            timeout: 10000
        });

        this.socket.on("connect", () => {
            console.log(`Connected to server. Socket ID: ${this.socket?.id}`);
            this.userId = this.socket?.id || "";
            this.onStatusChange("CONNECTED");
            this.joinRoom();
        });

        this.socket.on("disconnect", (reason) => {
            console.warn(`Disconnected from server: ${reason}`);
            this.onStatusChange("DISCONNECTED");
        });

        this.socket.on("connect_error", (error) => {
            console.error(`Connection error:`, error);
            // Handle server unavailable gracefully
            this.onStatusChange("DISCONNECTED");
        });

        // Reconnect handler to support re-joining automatically
        this.socket.on("reconnect_attempt", (attempt) => {
            console.log(`Reconnection attempt #${attempt}...`);
            this.onStatusChange("RECONNECTING");
        });

        this.socket.on("reconnect", () => {
            console.log("Reconnected to server. Re-joining room...");
            this.onStatusChange("CONNECTED");
            this.joinRoom();
        });

        this.socket.on("reconnect_failed", () => {
            console.error("Reconnection attempts exhausted.");
            this.onStatusChange("RECONNECT_FAILED");
        });

        this.socket.on("message", (messageStr: string) => {
            try {
                if (typeof messageStr !== "string" || messageStr.trim() === "") return;
                const message: CanvasMessage = JSON.parse(messageStr);
                this.onMessageReceived(message);
            } catch (error) {
                console.error("Failed to parse network message:", error);
            }
        });

        this.socket.on("sync", (dataStr: string) => {
            try {
                if (typeof dataStr !== "string" || dataStr.trim() === "") return;
                const data: { strokes: Stroke[]; users: User[] } = JSON.parse(dataStr);
                this.onSyncReceived(data.strokes, data.users);
            } catch (error) {
                console.error("Failed to parse sync packet:", error);
            }
        });
    }

    /**
     * Cleanly leaves the active room and disconnects the socket.
     */
    public disconnect(): void {
        if (this.socket) {
            const leaveMsg: CanvasMessage = {
                messageId: Math.random().toString(36).substring(2),
                roomId: this.roomId,
                userId: this.userId,
                timestamp: Date.now(),
                type: "LEAVE_ROOM",
                payload: { username: this.username }
            };
            this.socket.emit("message", JSON.stringify(leaveMsg));
            this.socket.disconnect();
            this.socket = null;
            this.onStatusChange("DISCONNECTED");
        }
    }

    /**
     * Sends a CanvasMessage to the server.
     */
    public sendMessage(message: Omit<CanvasMessage, "messageId" | "roomId" | "userId" | "timestamp">): void {
        if (!this.socket || !this.socket.connected) return;

        const fullMessage: CanvasMessage = {
            ...message,
            messageId: Math.random().toString(36).substring(2),
            roomId: this.roomId,
            userId: this.userId,
            timestamp: Date.now()
        } as CanvasMessage;

        this.socket.emit("message", JSON.stringify(fullMessage));
    }

    public getUserId(): string {
        return this.userId;
    }

    public isConnected(): boolean {
        return this.socket ? this.socket.connected : false;
    }

    /**
     * Transmits the JOIN_ROOM packet to the server.
     */
    private joinRoom(): void {
        const joinMsg: CanvasMessage = {
            messageId: Math.random().toString(36).substring(2),
            roomId: this.roomId,
            userId: this.userId,
            timestamp: Date.now(),
            type: "JOIN_ROOM",
            payload: { username: this.username }
        };
        this.socket?.emit("message", JSON.stringify(joinMsg));
    }
}
