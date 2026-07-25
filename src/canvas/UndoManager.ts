import type { CanvasState } from "./CanvasState";
import type { Stroke } from "../models/Stroke";

export class UndoManager {
    private undoStack: Stroke[] = [];
    private redoStack: Stroke[] = [];
    private canvasState: CanvasState;

    constructor(canvasState: CanvasState) {
        this.canvasState = canvasState;
    }

    /**
     * Commits a new stroke to the history.
     * Clears the redo stack since a new action has been taken.
     */
    public commit(stroke: Stroke): void {
        this.undoStack.push(stroke);
        this.redoStack = [];
        this.canvasState.addStroke(stroke);
    }

    /**
     * Undoes the last stroke by removing it from the canvas state and pushing it to the redo stack.
     * Returns the stroke ID that was undone, or null if no stroke was available.
     */
    public undo(): string | null {
        const stroke = this.undoStack.pop();
        if (stroke) {
            this.redoStack.push(stroke);
            this.canvasState.removeStroke(stroke.id);
            return stroke.id;
        }
        return null;
    }

    /**
     * Redoes the last undone stroke by moving it back from the redo stack to the canvas state.
     * Returns the stroke that was redone, or null if no stroke was available.
     */
    public redo(): Stroke | null {
        const stroke = this.redoStack.pop();
        if (stroke) {
            this.undoStack.push(stroke);
            this.canvasState.addStroke(stroke);
            return stroke;
        }
        return null;
    }

    /**
     * Clears all history stacks and the canvas state.
     */
    public clear(): void {
        this.undoStack = [];
        this.redoStack = [];
        this.canvasState.clear();
    }

    /**
     * Helper to verify if undo commands can be executed.
     */
    public canUndo(): boolean {
        return this.undoStack.length > 0;
    }

    /**
     * Helper to verify if redo commands can be executed.
     */
    public canRedo(): boolean {
        return this.redoStack.length > 0;
    }
}
