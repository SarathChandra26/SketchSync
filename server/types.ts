import type { Stroke } from "../src/models/Stroke";

export interface User {
    socketId: string;
    username: string;
}

export interface RoomState {
    roomId: string;
    strokes: Stroke[];
    users: Map<string, User>; // socketId -> User
}
