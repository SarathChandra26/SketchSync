# Contributing to SketchSync

Thank you for contributing to SketchSync! To maintain Staff-level production engineering standards, all contributions must adhere to the rules and guidelines detailed below.

## Code Quality Standards

1. **Strict TypeScript Rules**:
   - Do not use `any` under any circumstances. Enable and satisfy strict compilation parameters.
   - Every function, variable parameter, and return value must have explicit types.
2. **SOLID Principles**:
   - **Single Responsibility Principle (SRP)**: Keep classes small and focused on single tasks (e.g. `Renderer` only draws, `CanvasState` only holds vectors).
   - **Dependency Injection**: Inject dependencies (like `CanvasState` or `NetworkManager`) to support testability.
3. **No Magic Numbers**:
   - Replace raw constants with descriptive variables or config objects.
4. **Listener Cleanups**:
   - Store all attached window or DOM event listener functions in variables, and remove them cleanly inside resource teardowns (`destroy()` methods).

---

## Workspace Directory Rules

- All source files belong under `src/` (frontend) and `server/` (backend).
- Shared models and message contracts must be placed inside `src/models/`.
- Do not add external UI frameworks (React/Vue) or heavy drawing wrappers (FabricJS/Konva). Keep dependencies minimal.

---

## Build and Code Verification

Before pushing any modifications, check that they build successfully without compilation warnings:

1. **Local Build Check**:
   ```bash
   npm run build
   ```
   Ensure Vite compiles frontend resources cleanly.

2. **Backend Execution Test**:
   ```bash
   npm run server:dev
   ```
   Ensure the server starts up without errors.

3. **Validation Verifications**:
   - Check that input strings for Usernames and Room IDs are validated on both client and server side.
   - Verify that coordinate messages are throttled using 30ms timers.
   - Verify that disconnected client sockets are cleanly pruned.
