import type { Stroke } from "../src/models/Stroke";

export class DrawingStateManager {
    // Room ID -> list of Stroke objects
    private roomStrokes: Map<string, Stroke[]> = new Map();

    /**
     * Gets the full stroke history for a specific room.
     */
    public getStrokes(roomId: string): Stroke[] {
        return this.roomStrokes.get(roomId) || [];
    }

    /**
     * Adds a new stroke or updates an existing one (useful for real-time point updates).
     */
    public addOrUpdateStroke(roomId: string, stroke: Stroke): void {
        const strokes = this.roomStrokes.get(roomId) || [];
        const index = strokes.findIndex((s) => s.id === stroke.id);
        if (index !== -1) {
            strokes[index] = stroke;
        } else {
            strokes.push(stroke);
        }
        this.roomStrokes.set(roomId, strokes);
    }

    /**
     * Removes a stroke by its ID (for undo operations).
     */
    public removeStroke(roomId: string, strokeId: string): void {
        const strokes = this.roomStrokes.get(roomId) || [];
        const updated = strokes.filter((s) => s.id !== strokeId);
        this.roomStrokes.set(roomId, updated);
    }

    /**
     * Clears all strokes for a room.
     */
    public clear(roomId: string): void {
        this.roomStrokes.set(roomId, []);
    }
}
