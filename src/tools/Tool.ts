import type { Stroke } from "../models/Stroke";

export interface Tool {
    onMouseDown(x: number, y: number): void;
    onMouseMove(x: number, y: number): void;
    onMouseUp(): void;
    getCurrentStroke(): Stroke | null;
    setColor(color: string): void;
    setSize(size: number): void;
}