import type { Stroke } from "../models/Stroke";

export class Renderer {

    private ctx: CanvasRenderingContext2D;

    constructor(ctx: CanvasRenderingContext2D) {
        this.ctx = ctx;
    }

    public render(strokes: Stroke[]): void {

        this.ctx.clearRect(
            0,
            0,
            this.ctx.canvas.width,
            this.ctx.canvas.height
        );

        for (const stroke of strokes) {

            if (stroke.points.length === 0) continue;

            this.ctx.beginPath();

            this.ctx.strokeStyle = stroke.color;

            this.ctx.lineWidth = stroke.size;

            this.ctx.lineCap = "round";

            this.ctx.lineJoin = "round";

            this.ctx.moveTo(
                stroke.points[0].x,
                stroke.points[0].y
            );

            for (const point of stroke.points) {

                this.ctx.lineTo(point.x, point.y);

            }

            this.ctx.stroke();

            this.ctx.closePath();

        }

    }

}