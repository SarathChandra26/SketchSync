import type { Tool } from "./Tool";

export class BrushTool implements Tool {

    private ctx: CanvasRenderingContext2D;

    private drawing = false;

    constructor(ctx: CanvasRenderingContext2D) {

        this.ctx = ctx;

        this.ctx.lineCap = "round";
        this.ctx.lineJoin = "round";
        this.ctx.lineWidth = 5;
        this.ctx.strokeStyle = "black";

    }

    public setColor(color: string): void {

        this.ctx.strokeStyle = color;

    }

    public setSize(size: number): void {

        this.ctx.lineWidth = size;

    }

    onMouseDown(x: number, y: number): void {

        this.drawing = true;

        this.ctx.beginPath();

        this.ctx.moveTo(x, y);

    }

    onMouseMove(x: number, y: number): void {

        if (!this.drawing) return;

        this.ctx.lineTo(x, y);

        this.ctx.stroke();

    }

    onMouseUp(): void {

        this.drawing = false;

        this.ctx.closePath();

    }

}