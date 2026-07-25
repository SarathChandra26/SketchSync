import type { Tool } from "./Tool";
import { BrushTool } from "./BrushTool";
import { EraserTool } from "./EraserTool";
import type { ToolType } from "../models/Stroke";

export class ToolManager {
    private tools: Map<ToolType, Tool> = new Map();
    private activeToolType: ToolType = "brush";

    constructor() {
        this.tools.set("brush", new BrushTool());
        this.tools.set("eraser", new EraserTool());
    }

    public getActiveToolType(): ToolType {
        return this.activeToolType;
    }

    public setActiveTool(type: ToolType): void {
        this.activeToolType = type;
    }

    public getActiveTool(): Tool {
        const tool = this.tools.get(this.activeToolType);
        if (!tool) {
            throw new Error(`Tool type ${this.activeToolType} is not registered`);
        }
        return tool;
    }

    public setToolColor(color: string): void {
        for (const tool of this.tools.values()) {
            tool.setColor(color);
        }
    }

    public setToolSize(size: number): void {
        for (const tool of this.tools.values()) {
            tool.setSize(size);
        }
    }

    public onMouseDown(x: number, y: number): void {
        this.getActiveTool().onMouseDown(x, y);
    }

    public onMouseMove(x: number, y: number): void {
        this.getActiveTool().onMouseMove(x, y);
    }

    public onMouseUp(): void {
        this.getActiveTool().onMouseUp();
    }
}
