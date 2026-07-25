import { BrushTool } from "../tools/BrushTool";
import type { Tool } from "../tools/Tool";

export class CanvasEngine {

    private canvas: HTMLCanvasElement;

    private ctx: CanvasRenderingContext2D;

    private currentTool: Tool;

    constructor() {

        this.canvas = document.getElementById("drawingCanvas") as HTMLCanvasElement;

        const context = this.canvas.getContext("2d");

        if (!context) {
            throw new Error("Canvas not supported");
        }

        this.ctx = context;

        this.resizeCanvas();

        window.addEventListener("resize", () => this.resizeCanvas());

        this.currentTool = new BrushTool(this.ctx);

        this.registerEvents();

        this.registerToolbar();

    }

    private resizeCanvas(): void {

        const toolbarHeight = 70;

        this.canvas.width = window.innerWidth;

        this.canvas.height = window.innerHeight - toolbarHeight;

        this.canvas.style.marginTop = toolbarHeight + "px";

        this.ctx.fillStyle = "white";

        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    }

    private registerEvents() {

        this.canvas.addEventListener("mousedown", (event) => {

            this.currentTool.onMouseDown(event.offsetX, event.offsetY);

        });

        this.canvas.addEventListener("mousemove", (event) => {

            this.currentTool.onMouseMove(event.offsetX, event.offsetY);

        });

        window.addEventListener("mouseup", () => {

            this.currentTool.onMouseUp();

        });

    }

    private registerToolbar() {

        const brushTool = this.currentTool as BrushTool;

        const colorPicker = document.getElementById("colorPicker") as HTMLInputElement;

        colorPicker.addEventListener("input", () => {

            brushTool.setColor(colorPicker.value);

        });

        const sizeSlider = document.getElementById("brushSize") as HTMLInputElement;

        sizeSlider.addEventListener("input", () => {

            brushTool.setSize(Number(sizeSlider.value));

        });

        const eraserBtn = document.getElementById("eraserBtn") as HTMLButtonElement;

        eraserBtn.addEventListener("click", () => {

            brushTool.setColor("white");

        });

        const brushBtn = document.getElementById("brushBtn") as HTMLButtonElement;

        brushBtn.addEventListener("click", () => {

            brushTool.setColor(colorPicker.value);

        });

    }

}