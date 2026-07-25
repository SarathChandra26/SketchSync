import type { Stroke } from "../models/Stroke";

export class CanvasState {
    private strokes: Stroke[] = [];

    /**
     * Appends a new stroke to the state.
     * Prevents duplicates if the stroke is already recorded.
     */
    public addStroke(stroke: Stroke): void {
        if (!this.strokes.some((s) => s.id === stroke.id)) {
            this.strokes.push(stroke);
        }
    }

    /**
     * Removes a stroke by its unique identifier.
     */
    public removeStroke(id: string): void {
        this.strokes = this.strokes.filter((s) => s.id !== id);
    }

    /**
     * Replaces a stroke in the state or appends it if it doesn't exist.
     */
    public replaceStroke(id: string, newStroke: Stroke): void {
        const index = this.strokes.findIndex((s) => s.id === id);
        if (index !== -1) {
            this.strokes[index] = newStroke;
        } else {
            this.strokes.push(newStroke);
        }
    }

    /**
     * Returns a copy of the currently committed strokes.
     */
    public getStrokes(): Stroke[] {
        return [...this.strokes];
    }

    /**
     * Clears all strokes from the drawing state.
     */
    public clear(): void {
        this.strokes = [];
    }
}