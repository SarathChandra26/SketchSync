import type { Server, Socket } from "socket.io";
import { RoomManager } from "./rooms";
import { DrawingStateManager } from "./drawing-state";
import type { CanvasMessage } from "../src/models/CanvasMessage";
import type { Stroke, Point } from "../src/models/Stroke";

/**
 * Validates the Room ID to allow only alphanumeric characters, dashes, and underscores.
 * Length must be between 1 and 32 characters.
 */
export function isValidRoomId(roomId: string): boolean {
    if (typeof roomId !== "string") return false;
    const regex = /^[a-zA-Z0-9-_]{1,32}$/;
    return regex.test(roomId);
}

/**
 * Validates the Username to allow only alphanumeric characters, dashes, underscores, and spaces.
 * Length must be between 1 and 20 characters.
 */
export function isValidUsername(username: string): boolean {
    if (typeof username !== "string") return false;
    const trimmed = username.trim();
    if (trimmed.length < 1 || trimmed.length > 20) return false;
    const regex = /^[a-zA-Z0-9-_ ]{1,20}$/;
    return regex.test(trimmed);
}

/**
 * Checks if a point has valid numeric coordinates.
 */
function isValidPoint(point: any): point is Point {
    return (
        point &&
        typeof point === "object" &&
        typeof point.x === "number" &&
        !isNaN(point.x) &&
        typeof point.y === "number" &&
        !isNaN(point.y)
    );
}

/**
 * Validates drawing stroke object attributes to reject malformed data.
 */
function isValidStroke(stroke: any): stroke is Stroke {
    if (!stroke || typeof stroke !== "object") return false;
    if (typeof stroke.id !== "string" || stroke.id.trim() === "") return false;
    if (stroke.tool !== "brush" && stroke.tool !== "eraser") return false;
    if (typeof stroke.color !== "string" || stroke.color.trim() === "") return false;
    
    // Check color format (hex, rgb, rgba, hsl, hsla, or CSS name)
    const colorRegex = /^(#[0-9a-fA-F]{3,8}|rgba?\([^)]+\)|hsla?\([^)]+\)|[a-zA-Z]+)$/;
    if (!colorRegex.test(stroke.color)) return false;

    if (typeof stroke.size !== "number" || isNaN(stroke.size) || stroke.size < 1 || stroke.size > 50) return false;
    if (typeof stroke.timestamp !== "number" || isNaN(stroke.timestamp)) return false;

    if (!Array.isArray(stroke.points) || stroke.points.length === 0) return false;
    for (const pt of stroke.points) {
        if (!isValidPoint(pt)) return false;
    }

    return true;
}

/**
 * Binds WebSocket event routes and operations to the Socket.IO instance.
 */
export function registerSocketHandlers(
    io: Server,
    roomManager: RoomManager,
    stateManager: DrawingStateManager
): void {
    // Keep track of strokeId -> last processed point count to deduplicate messages
    const strokePointCounts = new Map<string, number>();

    io.on("connection", (socket: Socket) => {
        console.log(`Socket connected: ${socket.id}`);

        socket.on("message", (messageStr: string) => {
            try {
                if (typeof messageStr !== "string" || messageStr.trim() === "") return;
                const message: CanvasMessage = JSON.parse(messageStr);

                if (
                    !message ||
                    typeof message !== "object" ||
                    typeof message.type !== "string" ||
                    typeof message.roomId !== "string" ||
                    typeof message.userId !== "string"
                ) {
                    return; // Ignore malformed message header
                }

                const { type, roomId } = message;

                // Validate Room ID format
                if (!isValidRoomId(roomId)) {
                    console.warn(`Invalid room ID blocked: ${roomId}`);
                    return;
                }

                switch (type) {
                    case "JOIN_ROOM": {
                        const payload = message.payload;
                        if (!payload || typeof payload !== "object") return;
                        const username = payload.username;

                        if (!isValidUsername(username)) {
                            console.warn(`Invalid username join blocked: ${username}`);
                            return;
                        }

                        // Prevent duplicate room join
                        if (roomManager.isSocketInRoom(socket.id, roomId)) {
                            return;
                        }

                        // Leave current room if already in one
                        const currentRoom = roomManager.getRoomForSocket(socket.id);
                        if (currentRoom) {
                            roomManager.removeUser(currentRoom, socket.id);
                            socket.leave(currentRoom);
                        }

                        roomManager.addUser(roomId, socket.id, username);
                        socket.join(roomId);
                        console.log(`User "${username}" (${socket.id}) joined room "${roomId}"`);

                        // Sync drawing state history and user list
                        const history = stateManager.getStrokes(roomId);
                        const users = roomManager.getUsers(roomId);
                        socket.emit("sync", JSON.stringify({ strokes: history, users }));

                        // Broadcast to others in the room
                        socket.to(roomId).emit("message", messageStr);
                        break;
                    }

                    case "LEAVE_ROOM": {
                        const payload = message.payload;
                        if (!payload || typeof payload !== "object") return;
                        const username = payload.username;

                        if (roomManager.isSocketInRoom(socket.id, roomId)) {
                            roomManager.removeUser(roomId, socket.id);
                            socket.leave(roomId);
                            console.log(`User "${username}" (${socket.id}) left room "${roomId}"`);
                            socket.to(roomId).emit("message", messageStr);
                        }
                        break;
                    }

                    case "DRAW": {
                        const payload = message.payload;
                        if (!payload || typeof payload !== "object" || !isValidStroke(payload.stroke)) {
                            console.warn("Invalid stroke object ignored in DRAW message");
                            return;
                        }

                        const stroke = payload.stroke;

                        // Check for duplicate DRAW messages using point count caching
                        const lastCount = strokePointCounts.get(stroke.id) || 0;
                        if (stroke.points.length <= lastCount) {
                            return; // Ignore duplicates or stale updates
                        }

                        strokePointCounts.set(stroke.id, stroke.points.length);
                        stateManager.addOrUpdateStroke(roomId, stroke);

                        // Broadcast to other users in the room
                        socket.to(roomId).emit("message", messageStr);
                        break;
                    }

                    case "UNDO": {
                        const payload = message.payload;
                        if (!payload || typeof payload !== "object" || typeof payload.strokeId !== "string") return;
                        const strokeId = payload.strokeId;

                        strokePointCounts.delete(strokeId);
                        stateManager.removeStroke(roomId, strokeId);

                        socket.to(roomId).emit("message", messageStr);
                        break;
                    }

                    case "REDO": {
                        const payload = message.payload;
                        if (!payload || typeof payload !== "object" || !isValidStroke(payload.stroke)) return;
                        const stroke = payload.stroke;

                        strokePointCounts.set(stroke.id, stroke.points.length);
                        stateManager.addOrUpdateStroke(roomId, stroke);

                        socket.to(roomId).emit("message", messageStr);
                        break;
                    }

                    case "CLEAR": {
                        stateManager.clear(roomId);
                        socket.to(roomId).emit("message", messageStr);
                        break;
                    }

                    case "CURSOR": {
                        const payload = message.payload;
                        if (
                            !payload ||
                            typeof payload !== "object" ||
                            typeof payload.x !== "number" ||
                            typeof payload.y !== "number" ||
                            typeof payload.username !== "string"
                        ) {
                            return; // Invalid cursor parameters
                        }

                        // Broadcast cursor updates to other users in the room
                        socket.to(roomId).emit("message", messageStr);
                        break;
                    }
                }
            } catch (error) {
                console.error("Failed to process socket message:", error);
            }
        });

        socket.on("disconnect", () => {
            const roomId = roomManager.getRoomForSocket(socket.id);
            const user = roomManager.getUserForSocket(socket.id);

            if (roomId && user) {
                console.log(`User "${user.username}" (${socket.id}) disconnected from room "${roomId}"`);
                roomManager.removeUser(roomId, socket.id);
                
                const leaveMsg: CanvasMessage = {
                    messageId: Math.random().toString(36).substring(2),
                    roomId,
                    userId: socket.id,
                    timestamp: Date.now(),
                    type: "LEAVE_ROOM",
                    payload: { username: user.username }
                };
                socket.to(roomId).emit("message", JSON.stringify(leaveMsg));
            }
        });
    });
}
