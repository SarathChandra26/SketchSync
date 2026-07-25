import type { Tool } from "./Tool";
import type { Stroke } from "../models/Stroke";

export class BrushTool implements Tool {
    private drawing = false;
    private currentStroke: Stroke | null = null;
    private color = "#000000";
    private size = 5;

    public onMouseDown(x: number, y: number): void {
        this.drawing = true;
        this.currentStroke = {
            id: crypto.randomUUID(),
            tool: "brush",
            color: this.color,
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

    public setColor(color: string): void {
        this.color = color;
    }

    public setSize(size: number): void {
        this.size = size;
    }
}