import "./styles/style.css";
import { CanvasEngine } from "./canvas/CanvasEngine";

document.querySelector<HTMLDivElement>("#app")!.innerHTML = `
<div id="toolbar">
    <h2>🎨 SketchSync</h2>
    
    <div class="tool-group">
        <button id="brushBtn" class="active">🖌 Brush</button>
        <button id="eraserBtn">🧽 Eraser</button>
    </div>
    
    <div class="divider"></div>

    <div class="tool-group">
        <input type="color" id="colorPicker" value="#1a1a1a">
        <label for="brushSize">Size</label>
        <input
            type="range"
            id="brushSize"
            min="1"
            max="30"
            value="5">
    </div>

    <div class="divider"></div>

    <div class="tool-group">
        <button id="undoBtn" class="action-btn">↩️ Undo</button>
        <button id="redoBtn" class="action-btn">🔁 Redo</button>
        <button id="clearBtn" class="action-btn danger">🗑️ Clear</button>
    </div>
</div>
<canvas id="drawingCanvas"></canvas>
`;

new CanvasEngine();