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
     */
    public undo(): void {
        const stroke = this.undoStack.pop();
        if (stroke) {
            this.redoStack.push(stroke);
            this.canvasState.removeStroke(stroke.id);
        }
    }

    /**
     * Redoes the last undone stroke by moving it back from the redo stack to the canvas state.
     */
    public redo(): void {
        const stroke = this.redoStack.pop();
        if (stroke) {
            this.undoStack.push(stroke);
            this.canvasState.addStroke(stroke);
        }
    }

    /**
     * Clears all history stacks and the canvas state.
     */
    public clear(): void {
        this.undoStack = [];
        this.redoStack = [];
        this.canvasState.clear();
    }
}
