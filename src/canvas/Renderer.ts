import type { Stroke } from "../models/Stroke";

export class Renderer {
    private ctx: CanvasRenderingContext2D;

    constructor(ctx: CanvasRenderingContext2D) {
        this.ctx = ctx;
    }

    /**
     * Renders the complete canvas state.
     * Clears the canvas buffer and redraws all committed strokes and an optional active stroke preview.
     */
    public render(strokes: Stroke[], activeStroke?: Stroke | null): void {
        const { width, height } = this.ctx.canvas;
        
        // Clear canvas context to transparent
        this.ctx.clearRect(0, 0, width, height);

        // Ensure default compositing operation
        this.ctx.globalCompositeOperation = "source-over";

        // Draw all committed strokes
        for (const stroke of strokes) {
            this.drawStroke(stroke);
        }

        // Draw active preview stroke if present
        if (activeStroke) {
            this.drawStroke(activeStroke);
        }
    }

    /**
     * Renders a single stroke on the canvas.
     */
    private drawStroke(stroke: Stroke): void {
        if (stroke.points.length === 0) return;

        this.ctx.beginPath();
        this.ctx.lineWidth = stroke.size;
        this.ctx.lineCap = "round";
        this.ctx.lineJoin = "round";

        if (stroke.tool === "eraser") {
            // Cut transparent path through canvas pixels
            this.ctx.globalCompositeOperation = "destination-out";
            // For destination-out, color value is irrelevant but must be set (solid alpha)
            this.ctx.strokeStyle = "rgba(0,0,0,1)";
        } else {
            this.ctx.globalCompositeOperation = "source-over";
            this.ctx.strokeStyle = stroke.color;
        }

        const start = stroke.points[0];
        this.ctx.moveTo(start.x, start.y);

        for (let i = 1; i < stroke.points.length; i++) {
            const pt = stroke.points[i];
            this.ctx.lineTo(pt.x, pt.y);
        }

        this.ctx.stroke();
        this.ctx.closePath();

        // Always restore compositing operation back to source-over
        this.ctx.globalCompositeOperation = "source-over";
    }
}