import type { Stroke } from "../models/Stroke";

export interface RemoteCursor {
    x: number;
    y: number;
    username: string;
    lastActive: number;
}

export class Renderer {
    private ctx: CanvasRenderingContext2D;

    constructor(ctx: CanvasRenderingContext2D) {
        this.ctx = ctx;
    }

    /**
     * Renders the complete canvas state.
     * Clears the canvas buffer and redraws all committed strokes, the active stroke,
     * and the active collaborator cursors.
     */
    public render(
        strokes: Stroke[],
        activeStroke?: Stroke | null,
        remoteCursors?: Map<string, RemoteCursor>
    ): void {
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

        // Draw active collaborator cursors on top of the vectors
        if (remoteCursors && remoteCursors.size > 0) {
            this.drawCollaboratorCursors(remoteCursors);
        }
    }

    /**
     * Renders a single stroke on the canvas using quadratic Bezier curve interpolation.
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

        const pts = stroke.points;
        if (pts.length < 3) {
            // Connect coordinates directly for brief strokes
            this.ctx.moveTo(pts[0].x, pts[0].y);
            for (let i = 1; i < pts.length; i++) {
                this.ctx.lineTo(pts[i].x, pts[i].y);
            }
        } else {
            // Interpolate points smoothly using quadratic midpoint curves
            this.ctx.moveTo(pts[0].x, pts[0].y);
            let i = 1;
            for (i = 1; i < pts.length - 1; i++) {
                const xc = (pts[i].x + pts[i + 1].x) / 2;
                const yc = (pts[i].y + pts[i + 1].y) / 2;
                this.ctx.quadraticCurveTo(pts[i].x, pts[i].y, xc, yc);
            }
            this.ctx.lineTo(pts[i].x, pts[i].y);
        }

        this.ctx.stroke();
        this.ctx.closePath();

        // Always restore compositing operation back to source-over
        this.ctx.globalCompositeOperation = "source-over";
    }

    /**
     * Renders collaborator cursors and names on top of drawing vectors.
     */
    private drawCollaboratorCursors(cursors: Map<string, RemoteCursor>): void {
        const now = Date.now();
        for (const [userId, cursor] of cursors.entries()) {
            // Filter out cursors that have been idle for more than 2 seconds
            if (now - cursor.lastActive > 2000) {
                cursors.delete(userId);
                continue;
            }

            const color = this.getHashColor(userId);
            this.ctx.save();

            // Draw mouse cursor (pointer triangle)
            this.ctx.beginPath();
            this.ctx.fillStyle = color;
            this.ctx.strokeStyle = "#ffffff";
            this.ctx.lineWidth = 1.5;
            this.ctx.moveTo(cursor.x, cursor.y);
            this.ctx.lineTo(cursor.x + 12, cursor.y + 12);
            this.ctx.lineTo(cursor.x + 4, cursor.y + 15);
            this.ctx.closePath();
            this.ctx.fill();
            this.ctx.stroke();

            // Measure name width to size label card dynamically
            this.ctx.font = "bold 11px sans-serif";
            const textWidth = this.ctx.measureText(cursor.username).width;
            
            const paddingX = 8;
            const labelX = cursor.x + 12;
            const labelY = cursor.y + 15;
            const labelW = textWidth + paddingX * 2;
            const labelH = 18;

            // Draw label box background
            this.ctx.beginPath();
            this.ctx.fillStyle = color;
            
            // Draw rounded label box manually for backward runtimes
            const rx = labelX;
            const ry = labelY;
            const rw = labelW;
            const rh = labelH;
            const radius = 4;
            this.ctx.moveTo(rx + radius, ry);
            this.ctx.lineTo(rx + rw - radius, ry);
            this.ctx.quadraticCurveTo(rx + rw, ry, rx + rw, ry + radius);
            this.ctx.lineTo(rx + rw, ry + rh - radius);
            this.ctx.quadraticCurveTo(rx + rw, ry + rh, rx + rw - radius, ry + rh);
            this.ctx.lineTo(rx + radius, ry + rh);
            this.ctx.quadraticCurveTo(rx, ry + rh, rx, ry + rh - radius);
            this.ctx.lineTo(rx, ry + radius);
            this.ctx.quadraticCurveTo(rx, ry, rx + radius, ry);
            this.ctx.closePath();
            this.ctx.fill();

            // Draw name text
            this.ctx.fillStyle = "#ffffff";
            this.ctx.fillText(cursor.username, labelX + paddingX, labelY + 13);
            
            this.ctx.restore();
        }
    }

    /**
     * Generates a deterministic bright color based on a string token.
     */
    private getHashColor(str: string): string {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            hash = str.charCodeAt(i) + ((hash << 5) - hash);
        }
        const r = (hash & 0xff0000) >> 16;
        const g = (hash & 0x00ff00) >> 8;
        const b = hash & 0x0000ff;
        
        // Shift values to ensure cursors are bright and visible
        const finalR = Math.floor((r + 100) / 2);
        const finalG = Math.floor((g + 100) / 2);
        const finalB = Math.floor((b + 100) / 2);
        return `rgb(${finalR}, ${finalG}, ${finalB})`;
    }
}