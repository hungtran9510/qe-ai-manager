---
name: messaging-system-testing
description: Write and maintain multi-layer automated tests (lower-level DB invariants, OpenAPI contract, HTTP system tests, headed GUI + SSE tests, and SIT integration tests) for conversational messaging services (CMMS/CMMA).
---

# Messaging System & SIT Testing Skill

Use this skill when building or extending tests for chat/messaging systems with REST, SSE, Virtual Assistant (VA), and Agent handover flows.

## Test Layering Checklist

1. **Layer 1 — Lower-Level DB & API Contract (Jest, No TCP)**
   - Instantiate DB repository and HTTP controller directly for sub-second execution.
   - Verify DB invariants:
     - `sender.name` is persisted/returned ONLY for `AGENT` (omitted for `CUSTOMER`, `VIRTUAL_ASSISTANT`, `SYSTEM`).
     - Cursor updates (`lastReadMessageId`, `lastDeliveredMessageId`) are forward-only (regression no-op).
     - `unread-status` ignores `CUSTOMER` and `SYSTEM` messages and `CLOSED` conversations.
   - Verify Auth/Scopes (`401` missing token, `403` wrong scope such as customer token calling `/handover`).
   - Validate all payloads (`Conversation`, `Message`, `ErrorProperties`) using AJV `SchemaValidator`.

2. **Layer 2 — HTTP System Test (Playwright `request`)**
   - Bind test mock server on a dedicated port (e.g. `8093`, never `8090`) to avoid `EADDRINUSE` when a manual demo server is running on `8090`.
   - Test full lifecycle: Create -> VA Reply -> Unread (`true`) -> `PATCH /cursors` -> Unread (`false`) -> Typing (`204`) -> Handover (`202`) -> DB verify.

3. **Layer 3 — Headed GUI System Test (Playwright POM + SSE)**
   - Use `BasePage` + `SmartLocator` for resilience.
   - **Avoid SSE Race Conditions:** When `slowMo` is enabled in headed mode, async VA stub replies over SSE may arrive before intermediate assertions finish. Assert the settled post-SSE count/state (`await expect(messages).toHaveCount(finalCount, { timeout: 5000 })`) rather than fragile intermediate counts.

4. **Layer 4 — SIT (Multi-Actor Integration)**
   - Combine UI (`page`), external service actor (`request` simulating Connect/Agent with `assist_svc` scope), SSE push, and direct DB verification (`lastReadMessageId` auto-sync, `handovers` table).
   - Always call `shutdown()` in `afterAll` to clear pending VA timers and close active SSE streams cleanly.
