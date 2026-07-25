import "./styles/style.css";
import { CanvasEngine } from "./canvas/CanvasEngine";

document.querySelector<HTMLDivElement>("#app")!.innerHTML = `
<div id="toolbar">

    <h2>🎨 SketchSync</h2>

    <button id="brushBtn">🖌 Brush</button>

    <button id="eraserBtn">🧽 Eraser</button>

    <input type="color" id="colorPicker" value="#000000">

    <label>Size</label>

    <input
        type="range"
        id="brushSize"
        min="1"
        max="30"
        value="5">

</div>

<canvas id="drawingCanvas"></canvas>
`;

new CanvasEngine();