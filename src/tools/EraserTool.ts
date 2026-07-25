import type { Tool } from "./Tool";
import type { Stroke } from "../models/Stroke";

export class EraserTool implements Tool {
    private drawing = false;
    private currentStroke: Stroke | null = null;
    private size = 5;

    public onMouseDown(x: number, y: number): void {
        this.drawing = true;
        this.currentStroke = {
            id: crypto.randomUUID(),
            tool: "eraser",
            color: "rgba(0,0,0,1)", // Irrelevant for eraser blending but satisfying Stroke model
            size: this.size,
            points: [{ x, y }],
            timestamp: Date.now()
        };
    }

    public onMouseMove(x: number, y: number): void {
        if (!this.drawing || !this.currentStroke) return;
        this.currentStroke.points.push({ x, y });
    }

    public onMouseUp(): void {
        this.drawing = false;
        this.currentStroke = null;
    }

    public getCurrentStroke(): Stroke | null {
        return this.currentStroke;
    }

    public setColor(_color: string): void {
        // Eraser ignores brush color
    }

    public setSize(size: number): void {
        this.size = size;
    }
}
