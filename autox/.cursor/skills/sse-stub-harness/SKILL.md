---
name: sse-stub-harness
description: Build a lightweight zero-dependency Node HTTP + SSE EventBus + Async Vendor Stub harness for local Shift-Left testing and Bruno/Playwright demos without cloud infrastructure.
---

# Local HTTP + SSE + Vendor Stub Harness

Use this pattern to decouple system/SIT testing from external dependencies (Virtual Assistants, AWS Connect, Webhooks).

## Architecture Components
1. **In-Memory Repository (`*Database.ts`):**
   - Stores entities in `Map`s with monotonic sequence numbers for ordering.
   - Provides `seed()` and `reset()` for deterministic `beforeEach` test isolation.
2. **Pure Controller (`*Controller.ts`):**
   - Framework-agnostic `handle(req: HttpRequestContext): Promise<HttpResponsePayload>` so Jest can test it directly without binding a port.
   - Publishes domain events to an `EventBus` on state changes (`MESSAGE_CREATED`, `TYPING`, `CONVERSATION_UPDATED`).
3. **SSE EventBus (`EventBus.ts`):**
   - Keyed by `customerId` (or session/tenant ID), returning an `unsubscribe()` callback on `req.on('close', ...)`.
   - Sends periodic `HEARTBEAT` events and cleans up `activeSseResponses` during `shutdown()`.
4. **Async Vendor Stub (`*Stub.ts`):**
   - Triggered by the controller via `setTimeout` (e.g., 150ms) to simulate realistic async callbacks (`POST /typing`, `POST /messages`, `POST /handover`).
   - Tracks all timers in a `Set` and exposes `clearTimers()` for clean test teardown.
5. **Server Wrapper (`server.ts`):**
   - Serves both REST/SSE (`/v1/...`) and a lightweight HTML/JS Mini-App UI (`/miniapp`) from a single `node:http` server.
   - Returns `{ server, controller, port, shutdown }` for programmatic lifecycle management in Playwright `beforeAll`/`afterAll`.
