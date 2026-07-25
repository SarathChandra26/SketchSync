import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import { RoomManager } from "./rooms";
import { DrawingStateManager } from "./drawing-state";
import { registerSocketHandlers } from "./socket-handlers";
import { fileURLToPath } from "url";
import path from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

const roomManager = new RoomManager();
const stateManager = new DrawingStateManager();

// Register WebSockets event loop routing
registerSocketHandlers(io, roomManager, stateManager);

// Serve static frontend files from 'dist' directory in production
const distPath = path.join(__dirname, "../dist");
app.use(express.static(distPath));

// Fallback to index.html for SPA client routing
app.get("*all", (req, res) => {
    res.sendFile(path.join(distPath, "index.html"));
});

const PORT = process.env.PORT || 3001;
httpServer.listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`);
});
