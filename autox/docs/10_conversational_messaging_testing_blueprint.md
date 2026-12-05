# 10. Conversational Messaging (CMMS & CMMA) — Reusable Testing & Sandbox Blueprint

> Tài liệu đóng gói kiến thức thực chiến từ giải pháp **E61134 Conversational Messaging Service (CMMS)** và **Conversational Messaging Mini-App (CMMA)** trong `autox-node/samples/messaging-service/`, phục vụ tái sử dụng cho các dự án chat/real-time messaging tương tự.

---

## 1. Kiến Trúc Tương Tác & Luồng Dữ Liệu

```text
+-------------------+    REST + SSE (/events)    +------------------------+
|  CMMA (Mini-App)  | <------------------------> |   CMMS (Controller)    |
+-------------------+                            +-----------+------------+
                                                             |
                 +-------------------------------------------+-------------------------------------------+
                 |                                           |                                           |
                 v                                           v                                           v
      +---------------------+                    +-----------------------+                   +-----------------------+
      | MessagingDatabase   |                    | VirtualAssistantStub  |                   | AWS Connect / Agent   |
      | (conversations,     |                    | (typing, auto-reply,  |                   | (AGENT messages with  |
      |  messages, handovers|                    |  POST /handover)      |                   |  sender.name)         |
      +---------------------+                    +-----------------------+                   +-----------------------+
```

### Các Endpoints Cốt Lõi (OpenAPI 3.0.2 — `/v1/contactcntr`)
| Method & Path | Scope yêu cầu | Status | Chức năng & Side-effect |
| :--- | :--- | :---: | :--- |
| `GET /health` | None | `200` | Health check service |
| `POST /conversations` | `message_usr` | `201` | Tạo conversation (`state: OPEN`, `internalState: VA_ACTIVE`) |
| `GET /conversations?state=` | `message_usr` | `200` | Liệt kê conversation theo `OPEN`/`CLOSED`, sort `updatedAt` desc |
| `GET /conversations/unread-status` | `message_usr` / `retail-mb` | `200` | Trả `{ hasUnread: boolean }` |
| `GET /conversations/{id}/messages` | `message_usr` | `200` | Lấy lịch sử tin nhắn |
| `POST /conversations/{id}/messages` | `message_usr` / `assist_svc` | `201` | Gửi tin nhắn `TEXT` (1..1000 ký tự, `\S`). Nếu `CUSTOMER` $\to$ advance `lastReadMessageId` + trigger VA Stub |
| `PATCH /conversations/{id}/cursors` | `message_usr` | `200` | Cập nhật `lastReadMessageId` / `lastDeliveredMessageId` (`application/merge-patch+json`) |
| `POST /conversations/{id}/typing` | `message_usr` / `assist_svc` | `204` | Phát SSE `TYPING` event |
| `POST /conversations/{id}/handover` | `assist_svc` | `202` | Chuyển `internalState` $\to$ `HANDOVER_IN_PROGRESS`, lưu `routing` & `summary`, phát SSE `CONVERSATION_UPDATED` |
| `GET /conversations/events` | `message_usr` | `200` | SSE stream (`text/event-stream`): `MESSAGE_CREATED`, `TYPING`, `CONVERSATION_UPDATED`, `HEARTBEAT` |

---

## 2. Domain & Database Invariants (Bắt Buộc Kiểm Thử)

1. **`sender.name` Visibility Rule:** Chỉ giữ `sender.name` khi `sender.type === 'AGENT'`. Bỏ qua cho `CUSTOMER`, `VIRTUAL_ASSISTANT`, `SYSTEM`.
2. **Customer Message Receipts:** Chỉ gắn `receipts` cho `sender.type === 'CUSTOMER'`.
3. **Cursor Regression No-Op:** Server chỉ tiến `lastReadMessageId` và `lastDeliveredMessageId` về phía trước theo `sequence`. Nếu client gửi messageId cũ hơn vị trí hiện tại (vd từ thiết bị khác), server giữ nguyên vị trí mới nhất.
4. **Unread Status Logic:** `hasUnread = true` chỉ khi có message của `AGENT` hoặc `VIRTUAL_ASSISTANT` có `sequence > lastReadSequence` trong conversation đang `OPEN`. Tin nhắn `CUSTOMER` và `SYSTEM` không làm bật unread.
5. **Immutability & Closed Guard:** Không cho phép gửi message vào conversation `CLOSED` (`400 CONVERSATION_CLOSED`).

---

## 3. Pattern Kiểm Thử 4 Tầng & Bài Học Thực Chiến

| Tầng | File mẫu trong `autox-node` | Lưu ý triển khai quan trọng |
| :--- | :--- | :--- |
| **Lower-Level DB & API** | [messaging-db-and-api.test.ts](file:///Users/manhhungtran/Workspace/autox/autox-node/tests/unit/messaging-db-and-api.test.ts) | Gọi thẳng `MessagingDatabase` & `MessagingController` (không qua TCP), kết hợp AJV `SchemaValidator` để kiểm tra contract & security scopes nhanh (~1s). |
| **HTTP System Test** | [messaging-localhost-system.spec.ts](file:///Users/manhhungtran/Workspace/autox/autox-node/tests/e2e/messaging-localhost-system.spec.ts) | Dùng port riêng (`8093`) tách biệt với port demo thủ công (`8090`) để tránh lỗi `EADDRINUSE`. |
| **GUI System Test (CMMA)** | [cmma-miniapp.spec.ts](file:///Users/manhhungtran/Workspace/autox/autox-node/tests/e2e/cmma-miniapp.spec.ts) | Khi bật `slowMo` trên headed browser, SSE từ VA Stub có thể đẩy về rất nhanh trước khi assertion trung gian chạy $\Rightarrow$ dùng `await expect(locator).toHaveCount(expectedTotal, { timeout: 5000 })` thay vì assert trạng thái trung gian dễ race. |
| **SIT Integration Test** | [messaging-sit.spec.ts](file:///Users/manhhungtran/Workspace/autox/autox-node/tests/sit/messaging-sit.spec.ts) | Kết hợp UI (`ChatMiniAppPage`) + API (`request` đóng vai AWS Connect Agent) + SSE + Cross-layer DB check (`lastReadMessageId`, `handovers`). |

---

## 4. Tái Sử Dụng Bruno Collection

Bộ collection nằm tại [samples/messaging-service/bruno/](file:///Users/manhhungtran/Workspace/autox/autox-node/samples/messaging-service/bruno):
* Tự động chain biến môi trường `conversationId` (từ `02-Create-Conversation.bru`) và `lastMessageId` (từ `05-Send-Message.bru` / `06-Get-Messages.bru`).
* Chạy cục bộ: bật `npm run mock:messaging` tại `autox-node/`, mở Bruno App chọn env `local` hoặc chạy `bru run --env local`.
