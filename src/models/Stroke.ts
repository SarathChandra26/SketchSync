export interface Point {
    x: number;
    y: number;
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