<div align="center">

# 🎨 SketchSync

### Real-Time Collaborative Drawing Whiteboard

A modern, high-performance collaborative whiteboard built with **TypeScript**, **HTML5 Canvas**, **Express.js**, and **Socket.IO**. SketchSync enables multiple users to draw together in real time using room-based collaboration, synchronized vector strokes, and a clean modular architecture.

<p align="center">

[![Live Demo](https://img.shields.io/badge/🚀_Live_Demo-Online-success?style=for-the-badge)](https://sketchsync-qty9.onrender.com/)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express)
![Socket.IO](https://img.shields.io/badge/Socket.IO-010101?style=for-the-badge&logo=socketdotio)
![MIT License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)

</p>

### 🌐 Live Demo

## https://sketchsync-qty9.onrender.com/

**Open the application in two browser windows or on two different devices, join the same room, and experience real-time collaborative drawing.**

</div>

---

# 📖 Overview

SketchSync is a real-time collaborative whiteboard that allows multiple users to draw together on a shared canvas with instant synchronization.

Built using **TypeScript**, **Express.js**, **Socket.IO**, and the **HTML5 Canvas API**, the project demonstrates scalable client-server communication, vector-based rendering, and clean software architecture.

Unlike traditional canvas applications that directly manipulate pixels, SketchSync stores every drawing action as structured vector stroke data. This approach enables efficient synchronization, history management, canvas rebuilding, and future extensibility.

---

# ✨ Features

## 🎨 Drawing

- Smooth freehand drawing
- Adjustable brush size
- Unlimited color picker
- Vector-based stroke rendering
- Canvas compositing eraser (`destination-out`)
- High-performance rendering pipeline

---

## 🤝 Real-Time Collaboration

- Multi-user collaborative whiteboard
- Room-based sessions
- Instant synchronization using Socket.IO
- Live participant counter
- Username display while drawing
- Automatic reconnection support

---

## ⚡ Canvas Management

- Undo
- Redo
- Clear canvas
- Stroke history tracking
- Complete canvas reconstruction

---

## 🛡️ Production Features

- Payload validation
- Duplicate packet rejection
- Coordinate throttling
- Connection status indicator
- Automatic synchronization after reconnect

---

# 🎯 Why SketchSync?

Traditional collaborative applications require efficient networking, low latency, and scalable rendering.

SketchSync was built to demonstrate:

- Real-time WebSocket communication
- Clean software architecture
- Vector graphics rendering
- Modular TypeScript development
- State management for collaborative applications

---

# 🏗️ System Architecture

```text
                    User Input
                         │
                         ▼
                  Tool Manager
          ┌────────────────────────┐
          │ Brush │ Eraser │
          └────────────────────────┘
                         │
                         ▼
                   Stroke Objects
                         │
                         ▼
                  Canvas State
                         │
                         ▼
                     Renderer
                         │
                         ▼
                HTML5 Canvas API
                         │
                 Socket.IO Client
                         │
                         ▼
               Express + Socket.IO
                         │
                         ▼
           Broadcast to Connected Users
                         │
                         ▼
              Synchronized Whiteboards
```

---

# 🚀 Technology Stack

## Frontend

- TypeScript
- Vite
- HTML5 Canvas API
- CSS3

## Backend

- Node.js
- Express.js
- Socket.IO

## Development Tools

- Git
- GitHub
- Visual Studio Code

---

# 📂 Project Structure

```text
SketchSync
│
├── src
│   ├── canvas
│   │   ├── CanvasEngine.ts
│   │   ├── CanvasState.ts
│   │   ├── NetworkManager.ts
│   │   ├── Renderer.ts
│   │   └── UndoManager.ts
│   │
│   ├── models
│   │   ├── CanvasMessage.ts
│   │   └── Stroke.ts
│   │
│   ├── tools
│   │   ├── Tool.ts
│   │   ├── BrushTool.ts
│   │   ├── EraserTool.ts
│   │   └── ToolManager.ts
│   │
│   ├── styles
│   │
│   └── main.ts
│
├── server
│   ├── drawing-state.ts
│   ├── rooms.ts
│   ├── socket-handlers.ts
│   ├── types.ts
│   └── server.ts
│
├── package.json
├── tsconfig.json
└── README.md
```

---

# 📊 Project Highlights

- 🎨 Real-Time Collaborative Whiteboard
- ⚡ WebSocket Communication
- 👥 Multi-User Rooms
- 🖌️ Stroke-Based Rendering
- 📜 Undo / Redo History
- 🌙 Responsive Modern Interface
- 🔒 Payload Validation
- 📡 Live Synchronization

---

# 💡 What I Learned

Developing SketchSync provided practical experience in:

- Designing scalable client-server architectures
- Building real-time applications using Socket.IO
- Managing application state with vector graphics
- HTML5 Canvas rendering techniques
- Modular TypeScript architecture
- WebSocket synchronization strategies
- Clean separation of concerns
- Frontend and backend integration

---

# ⚙️ Installation

Clone the repository

```bash
git clone https://github.com/SarathChandra26/SketchSync.git
```

Navigate into the project

```bash
cd SketchSync
```

Install dependencies

```bash
npm install
```

---

# ▶️ Running Locally

### Start the Backend

```bash
npm run server:dev
```

### Start the Frontend

```bash
npm run dev
```

Open

```
http://localhost:5173
```

---

# 🌐 Deployment

The application is deployed on **Render**.

### Live Application

https://sketchsync-qty9.onrender.com/

---

# 📸 Screenshots

## 🏠 Home Screen

> *(Add screenshot here)*

---

## 🎨 Collaborative Canvas

> *(Add screenshot here)*

---

## 👥 Multiple Users Drawing Together

> *(Add screenshot here)*

---

# 🔄 Application Workflow

```text
User Draws
      │
      ▼
Stroke Created
      │
      ▼
Canvas State Updated
      │
      ▼
Socket.IO Event
      │
      ▼
Express Server
      │
      ▼
Broadcast Event
      │
      ▼
Connected Clients
      │
      ▼
Renderer Updates Canvas
```

---

# 📈 Performance

SketchSync is optimized for responsive real-time collaboration.

Key optimizations include:

- Efficient vector stroke rendering
- Lightweight WebSocket payloads
- Incremental canvas redraws
- Modular rendering pipeline
- Canvas compositing for erasing

---

# 🔒 Reliability

The application includes several production-oriented safeguards.

- Input validation
- Room ID validation
- Username validation
- Invalid payload rejection
- Automatic reconnection
- Duplicate event prevention

---

# 🔮 Future Enhancements

- Export drawings as PNG
- Export drawings as SVG
- Mobile touch support
- Keyboard shortcuts
- Persistent room storage
- Drawing replay
- Shape tools
- User color indicators

---

# 🗺️ Roadmap

- ✅ Real-time collaboration
- ✅ Brush tool
- ✅ Eraser tool
- ✅ Undo / Redo
- ✅ Room-based collaboration
- ✅ Connection status
- ✅ Live user count
- ✅ Username display
- ⬜ Export PNG
- ⬜ Export SVG
- ⬜ Persistent storage
- ⬜ Touch optimization

---

# 🤝 Contributing

Contributions are welcome.

1. Fork the repository.
2. Create a new feature branch.

```bash
git checkout -b feature/my-feature
```

3. Commit your changes.

```bash
git commit -m "Add my feature"
```

4. Push your branch.

```bash
git push origin feature/my-feature
```

5. Open a Pull Request.

---

# 👨‍💻 Author

## Sarath Chandra Ummadishetty

Computer Science Undergraduate

💻 **GitHub**

https://github.com/SarathChandra26

💼 **LinkedIn**

https://www.linkedin.com/in/sarath-chandra-ummadishetty-081426291/

🌐 **Portfolio**

https://sarathchandra26.github.io/sarath-s-portfolio/

---

# 🙏 Acknowledgements

Built with:

- TypeScript
- Vite
- Express.js
- Socket.IO
- HTML5 Canvas API

Thanks to the open-source community for providing the tools and libraries that made this project possible.

---

<div align="center">

## ⭐ If you found this project useful, please consider giving it a star!

It helps others discover the project and supports future improvements.

**Happy Collaborating! 🎨**

</div>
