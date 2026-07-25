import "./styles/style.css";
import { CanvasEngine } from "./canvas/CanvasEngine";

// Inject HTML structure into #app containing both the connection screen and drawing dashboard
document.querySelector<HTMLDivElement>("#app")!.innerHTML = `
<div id="joinModal" class="modal-overlay">
    <div class="modal-card">
        <h2>🚀 Join SketchSync Workspace</h2>
        <p>Collaborate in real-time on a shared interactive canvas.</p>
        
        <div class="input-field">
            <label for="usernameInput">Username</label>
            <input type="text" id="usernameInput" placeholder="Enter your username" required autocomplete="off" aria-required="true">
        </div>

        <div class="input-field">
            <label for="roomInput">Room ID</label>
            <input type="text" id="roomInput" placeholder="Enter room ID (e.g. design-team)" required autocomplete="off" aria-required="true">
        </div>

        <button id="joinBtn" class="primary-btn">Join Room</button>
    </div>
</div>

<div id="appContainer" class="hidden">
    <div id="toolbar" role="toolbar" aria-label="Drawing Tools and Controls">
        <h2>🎨 SketchSync</h2>
        
        <span id="connectionStatus" class="status-badge disconnected" aria-live="polite">DISCONNECTED</span>
        
        <span id="roomDisplay" class="info-tag">Room: --</span>
        <span id="usersDisplay" class="info-tag">👥 0 Users</span>

        <div class="divider" role="presentation"></div>

        <div class="tool-group">
            <button id="brushBtn" class="active" aria-label="Select Brush Tool" title="Brush tool (Paint vector lines)">🖌 Brush</button>
            <button id="eraserBtn" aria-label="Select Eraser Tool" title="Eraser tool (Cut pixels transparently)">🧽 Eraser</button>
        </div>
        
        <div class="divider" role="presentation"></div>

        <div class="tool-group">
            <input type="color" id="colorPicker" value="#1a1a1a" aria-label="Select Brush Color" title="Brush Color">
            <label for="brushSize">Size</label>
            <input
                type="range"
                id="brushSize"
                min="1"
                max="30"
                value="5"
                aria-label="Brush size selector"
                title="Brush Size">
        </div>

        <div class="divider" role="presentation"></div>

        <div class="tool-group">
            <button id="undoBtn" class="action-btn" aria-label="Undo last action" title="Undo (Ctrl+Z)">↩️ Undo</button>
            <button id="redoBtn" class="action-btn" aria-label="Redo last action" title="Redo (Ctrl+Shift+Z)">🔁 Redo</button>
            <button id="clearBtn" class="action-btn danger" aria-label="Clear drawing canvas" title="Clear canvas (Delete)">🗑️ Clear</button>
        </div>
    </div>
    <canvas id="drawingCanvas" aria-label="Collaborative drawing canvas" role="img"></canvas>
    
    <div id="toastContainer" class="toast-container" aria-live="assertive" aria-relevant="additions"></div>
</div>
`;

const joinModal = document.getElementById("joinModal") as HTMLDivElement;
const appContainer = document.getElementById("appContainer") as HTMLDivElement;
const joinBtn = document.getElementById("joinBtn") as HTMLButtonElement;
const usernameInput = document.getElementById("usernameInput") as HTMLInputElement;
const roomInput = document.getElementById("roomInput") as HTMLInputElement;

/**
 * Creates and displays a non-blocking floating toast notification.
 */
export function showToast(message: string): void {
    const container = document.getElementById("toastContainer");
    if (!container) return;

    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    container.appendChild(toast);

    // Slide in animation
    setTimeout(() => {
        toast.classList.add("show");
    }, 10);

    // Automatically fade out and remove
    setTimeout(() => {
        toast.classList.remove("show");
        setTimeout(() => {
            toast.remove();
        }, 300);
    }, 2500);
}

// Bind to window to allow CanvasEngine to trigger notifications without circular imports
(window as any).showToast = showToast;

const handleJoin = (): void => {
    const username = usernameInput.value.trim();
    const roomId = roomInput.value.trim();

    if (!username || !roomId) {
        alert("Username and Room ID are required to join.");
        return;
    }

    const usernameRegex = /^[a-zA-Z0-9-_ ]{1,20}$/;
    if (!usernameRegex.test(username)) {
        alert("Username must be alphanumeric (spaces/underscores/dashes allowed) and 1-20 characters long.");
        return;
    }

    const roomIdRegex = /^[a-zA-Z0-9-_]{1,32}$/;
    if (!roomIdRegex.test(roomId)) {
        alert("Room ID must be alphanumeric (dashes/underscores allowed) and 1-32 characters long.");
        return;
    }

    // Toggle screen layouts
    joinModal.style.display = "none";
    appContainer.classList.remove("hidden");

    // Initialize main Canvas state manager and listeners
    new CanvasEngine(roomId, username);
};

joinBtn.addEventListener("click", handleJoin);

usernameInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        roomInput.focus();
    }
});

roomInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        handleJoin();
    }
});