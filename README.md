# SketchSync

A real-time collaborative drawing whiteboard application built with HTML5 Canvas, TypeScript, Node.js, and WebSockets (via Socket.IO). The project is engineered with a strict stroke-based architecture, proper clean separation of concerns, and undo/redo history tracking.

## Features

- **Real-Time Collaboration**: Share a single workspace room with multiple peers to paint concurrently.
- **Stroke-Based Rendering**: Every path is stored as a vector object, supporting serialization and sync.
- **Undo / Redo / Clear Stacks**: Full local history management mapped to server updates.
- **True Vector Eraser**: Erasing is implemented using Canvas compositing operations (`destination-out`) rather than simply painting white pixels.
- **Production Hardened**: Includes rate-limiting throttling for coordinates, connection status badges, validation on all payloads, and duplicate drawing packet rejection.
- **Clean Architecture Layout**: No canvas drawing operations in tools or engines. Completely decoupled state representations.

## Directory Structure

```
SketchSync/
├── src/                    # Frontend source folder
│   ├── canvas/             # State coordination and rendering
│   │   ├── CanvasEngine.ts     # Main DOM and mouse events router
│   │   ├── CanvasState.ts      # Vector drawing log state
│   │   ├── NetworkManager.ts   # Socket.IO client interface
│   │   ├── Renderer.ts         # Direct Canvas API drawer
│   │   └── UndoManager.ts      # Action stack state machine
│   ├── models/             # Shared typescript entities
│   │   ├── CanvasMessage.ts    # Discrimination union message schemas
│   │   └── Stroke.ts           # Vector point and stroke objects
│   ├── tools/              # Vector shape generation tools
│   │   ├── Tool.ts             # Abstract tool interface
│   │   ├── BrushTool.ts        # Freehand paint constructor
│   │   ├── EraserTool.ts       # Freehand eraser constructor
│   │   └── ToolManager.ts      # Current tool router
│   ├── styles/             # Stylesheets (glassmorphism look)
│   │   └── style.css
│   └── main.ts             # App launcher and validation
├── server/                 # Backend Node.js server
│   ├── drawing-state.ts    # Preserves stroke histories per room
│   ├── rooms.ts            # Manages user presence and socket routing
│   ├── socket-handlers.ts  # Validation and WebSockets event bindings
│   ├── types.ts            # Server-specific types
│   └── server.ts           # Express bootstrapper
├── package.json
└── tsconfig.json
```

## Installation

1. Clone the repository to your local drive.
2. Navigate to the project root directory.
3. Install dependencies:
   ```bash
   npm install
   ```

## Running the Application

### 1. Launch the Backend Server
Start the Node.js server running on port `3001`:
```bash
npm run server:dev
```

### 2. Launch the Frontend Dev Server
Start the Vite development web server running on port `5173`:
```bash
npm run dev
```
Open [http://localhost:5173/](http://localhost:5173/) in your web browser.

---

## Visual Preview & Interfaces

### Floating Room Connector Modal
*(Insert Join Room Screenshot Placeholder)*

### Collaborative Multi-User Board
*(Insert Collaborative Drawing Screenshot Placeholder)*

---

## Technical Assumptions & Limits

1. **Local State Synchronization**: Historical strokes are synchronized immediately upon joining a room. If network dropouts occur, the client automatically triggers rejoin events to resume drawing sync.
2. **Conflict Resolution**: Stored stroke entities contain high-precision Unix timestamps. The rendering layer sorts strokes chronologically before performing screen draw updates, ensuring identical canvases across different network speeds.
3. **No External Canvas Libraries**: The drawing is completed purely using standard HTML5 Canvas context methods (`ctx.lineTo`, `ctx.stroke`) without utilizing drawing engines like Konva or FabricJS.
4. **Alphanumeric Identifiers**: Room IDs must be alphanumeric strings between 1 and 32 characters, and Usernames must be between 1 and 20 characters.

## Future Improvements

- **Room Directory Lookup**: Expose active room lists on the login screen.
- **Brush Pressure Sensitivity**: Capture pressure values from drawing tablets and scale stroke sizes dynamically.
- **Export to SVG**: Parse vector strokes directly into XML formats to download sketches as high-definition vector graphics.
