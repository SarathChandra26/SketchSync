export class CanvasEngine {

    private canvas: HTMLCanvasElement;
    private ctx: CanvasRenderingContext2D;

    constructor() {

        this.canvas = document.getElementById("drawingCanvas") as HTMLCanvasElement;

        const context = this.canvas.getContext("2d");

        if (!context) {
            throw new Error("Canvas context not found");
        }

        this.ctx = context;

        this.resizeCanvas();

        window.addEventListener("resize", () => {
            this.resizeCanvas();
        });

    }

    private resizeCanvas(): void {

        this.canvas.width = window.innerWidth;

        this.canvas.height = window.innerHeight;

        this.ctx.fillStyle = "white";

        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    }

}