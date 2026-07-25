export interface Point {
    x: number;
    y: number;
    pressure?: number; // Preserved for future pen tablet pressure extensions
}

export type ToolType = "brush" | "eraser";

export interface Stroke {
    id: string;
    tool: ToolType;
    color: string;
    size: number;
    points: Point[];
    timestamp: number;
    authorId?: string;
}