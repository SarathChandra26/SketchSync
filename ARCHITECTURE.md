# SketchSync Architecture Guide

This document describes the decoupled architectural components, data pipelines, and network patterns of the SketchSync real-time drawing engine.

## Conceptual Overview

SketchSync is designed around a single-directional data flow. Canvas drawing context commands (`CanvasRenderingContext2D`) are strictly isolated to the `Renderer`. User mouse events are parsed into serializable mathematical vectors (**Strokes**) before being applied to the canvas state and synchronized over WebSockets.

```
[ Mouse Events ]
       │
       ▼
┌──────────────┐
│ CanvasEngine │ ── (Manages DOM & Sizing)
└──────────────┘
       │
       ▼
┌──────────────┐
│ ToolManager  │ ── (Maintains Selected active tool)
└──────────────┘
       │
       ▼
┌──────────────┐
│  BrushTool / │
│  EraserTool  │ ── (Constructs Vector Stroke Objects)
└──────────────┘
       │
       ▼
┌──────────────┐
│ CanvasState  │ ── (Holds Committed Vector Strokes)
└──────────────┘
       │
       ▼
┌──────────────┐
│   Renderer   │ ── (Owns CanvasRenderingContext2D & clears/redraws)
└──────────────┘
       │
       ▼
[ HTML5 Canvas ]
```

---

## Core Components

### 1. The Stroke Pipeline
Strokes represent vector commands. A stroke is initiated on `mousedown`, updated with coordinate points on `mousemove`, and committed on `mouseup`.
- **`Point`**: Consists of numeric `{ x, y }` coordinates.
- **`Stroke`**: Represents a completed path. Contains:
  - `id`: Unique identifier (UUID).
  - `tool`: `"brush"` or `"eraser"`.
  - `color`: CSS string representing color.
  - `size`: Numeric line width (1 to 50).
  - `points`: Coordinate point list.
  - `timestamp`: Creation time for order verification.
  - `authorId`: Owner socket ID.

### 2. CanvasState
The source of truth for the local viewport. It stores only committed vector strokes.
- Agnostic of standard web browser DOM / Canvas APIs for testability.
- Exposes `addStroke`, `removeStroke`, `replaceStroke`, `getStrokes`, and `clear`.
- When retrieving strokes via `getStrokes()`, it returns a list sorted chronologically by `timestamp` to enforce identical order across all clients (conflict resolution).

### 3. Renderer
The ONLY module allowed to make calls to `CanvasRenderingContext2D`.
- To paint, it clears the canvas via `clearRect` and loops through all strokes in order.
- To erase, it sets `globalCompositeOperation = "destination-out"` and draws paths in solid black, effectively clearing canvas buffer pixels. It restores the operation to `source-over` afterwards to ensure brush strokes render correctly.

### 4. ToolManager, BrushTool, and EraserTool
- **`Tool`**: Defines contract for mouse interaction and parameter setting (`onMouseDown`, `onMouseMove`, `onMouseUp`, `getCurrentStroke`, `setColor`, `setSize`).
- **`ToolManager`**: Acts as a facade between `CanvasEngine` and drawing tools. Handles tool switching.
- **`BrushTool`**: Constructs stroke objects with type `"brush"`.
- **`EraserTool`**: Constructs stroke objects with type `"eraser"`.

### 5. UndoManager
Manages local viewport undo/redo stacks.
- Mutates the `CanvasState` model directly (does not interact with `Renderer`).
- Returns mutation details (e.g. undone stroke ID) so the controller can notify peers over the socket connection.

### 6. NetworkManager
- Decouples Socket.IO clients from the drawing canvas.
- Automatically handles reconnection routines. Upon re-establishing server connection, it automatically fires `JOIN_ROOM` messages to synchronize state.

---

## Socket Message Flow

When a user draws a stroke locally, coordinate updates are throttled to a maximum rate of once per 30ms before being sent to Socket.IO.

```
Local Client                 Socket.IO Server              Remote Clients
┌───────────┐                 ┌───────────┐                 ┌───────────┐
│   User    │                 │  Socket   │                 │   User    │
│  Drawing  │                 │  Listener │                 │  Viewport │
└─────┬─────┘                 └─────┬─────┘                 └─────┬─────┘
      │                             │                             │
      │ 1. DRAW (Throttled)         │                             │
      ├────────────────────────────>│                             │
      │                             │ 2. Save in DrawingState     │
      │                             ├────────┐                    │
      │                             │        │                    │
      │                             │<───────┘                    │
      │                             │                             │
      │                             │ 3. Broadcast DRAW           │
      │                             ├────────────────────────────>│
      │                             │                             │ 4. replaceStroke()
      │                             │                             │    and render()
```

## Room Synchronization & Validation

1. **State Bootstrapping**: Newly connected sockets receive a complete historical list of strokes via a `sync` event upon room authorization, rendering the full board layout immediately.
2. **Pruning empty rooms**: The server monitors client drops. If all sockets leave a room, the room's drawing state is purged from memory.
3. **Payload Sanitization**: Incoming packets are strictly validated. If a client transmits a malformed color format, invalid point coordinates, or missing parameters, the server ignores the packet to prevent crashing other clients.
