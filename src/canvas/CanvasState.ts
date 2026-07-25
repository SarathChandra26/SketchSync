import type { Stroke } from "../models/Stroke";

export class CanvasState {

    private strokes: Stroke[] = [];

    public addStroke(stroke: Stroke): void {

        this.strokes.push(stroke);

    }

    public getStrokes(): Stroke[] {

        return this.strokes;

    }

}