import type { User } from "./types";

export class RoomManager {
    // Room ID -> Map of Socket ID to User
    private rooms: Map<string, Map<string, User>> = new Map();

    /**
     * Checks if a socket is already present in a specific room.
     */
    public isSocketInRoom(socketId: string, roomId: string): boolean {
        const room = this.rooms.get(roomId);
        return room ? room.has(socketId) : false;
    }

    /**
     * Adds a user to a room. Creates the room if it doesn't exist.
     */
    public addUser(roomId: string, socketId: string, username: string): void {
        if (!this.rooms.has(roomId)) {
            this.rooms.set(roomId, new Map());
        }
        this.rooms.get(roomId)!.set(socketId, { socketId, username });
    }

    /**
     * Removes a user from a room. If the room becomes empty, deletes the room (automatic pruning).
     */
    public removeUser(roomId: string, socketId: string): void {
        const room = this.rooms.get(roomId);
        if (room) {
            room.delete(socketId);
            if (room.size === 0) {
                this.rooms.delete(roomId);
                console.log(`Room "${roomId}" pruned (empty room cleanup)`);
            }
        }
    }

    /**
     * Gets all users currently connected in a room.
     */
    public getUsers(roomId: string): User[] {
        const room = this.rooms.get(roomId);
        return room ? Array.from(room.values()) : [];
    }

    /**
     * Finds the Room ID that a given socket is joined to.
     */
    public getRoomForSocket(socketId: string): string | null {
        for (const [roomId, users] of this.rooms.entries()) {
            if (users.has(socketId)) {
                return roomId;
            }
        }
        return null;
    }

    /**
     * Finds the User object associated with a socket.
     */
    public getUserForSocket(socketId: string): User | null {
        for (const users of this.rooms.values()) {
            const user = users.get(socketId);
            if (user) return user;
        }
        return null;
    }
}
