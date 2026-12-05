# 09. Demo Presentation: Kiến Trúc CMMS/CMMA & AutoX-Node Automation Framework

> **Mục tiêu buổi demo:** Trình bày kiến trúc hệ thống **CMMS + CMMA**, kiến trúc **AutoX-Node Automation Framework**, kết quả tự rà soát (gap review) và chạy live demo đầy đủ các tầng kiểm thử từ **Test Data Setup/Teardown $\to$ Lower-Level DB/API $\to$ Headed GUI + SSE $\to$ SIT $\to$ Failure Traceability & Report Cleanup**.

---

## 1. Kiến Trúc Hệ Thống (CMMS + CMMA + VA + Connect)

```mermaid
flowchart LR
    Customer["Customer Browser / Mobile Shell"] -->|"UI Interaction"| CMMA["CMMA Chat Mini-App (/miniapp)"]
    CMMA -->|"REST API (/v1/contactcntr/*)"| CMMS["CMMS Controller (localhost:8090)"]
    CMMS -->|"SSE Stream (/conversations/events)"| CMMA
    CMMS <-->|"Read / Write Entities"| DB[("MessagingDatabase: Conversations, Messages, Handovers, Cards")]
    CMMS -->|"Async Dispatch (VA_ACTIVE)"| VA["VirtualAssistantStub (InGenious Mock)"]
    VA -->|"POST /typing, /messages, /handover, Card Block/Unblock"| CMMS
    CMMS -->|"Handover (HANDOVER_IN_PROGRESS)"| Connect["AWS Connect / Human Agent Stub"]
    Connect -->|"POST /messages (AGENT + sender.name)"| CMMS
```

---

## 2. Kiến Trúc Automation Test Framework (`autoX-node`)

```mermaid
flowchart TB
    Runner["Test Runners: Jest + Playwright (Headed/CI) + k6 + Bruno"] --> Hooks["Hooks & Fixtures: BaseTest, TestDataSetup, Failure Traceability"]
    Hooks --> Layer1["Layer 1: Lower-Level DB & API Contract (Jest + AJV Schema)"]
    Hooks --> Layer2["Layer 2: CMMS HTTP System Test (Playwright APIRequestContext)"]
    Hooks --> Layer3["Layer 3: CMMA GUI System Test (POM: ChatMiniAppPage + SmartLocator)"]
    Hooks --> Layer4["Layer 4: SIT Integration (UI + CMMS + VA + Connect + Card DB)"]
    Hooks --> Layer5["Layer 5: Performance Gate (k6 SLA p95 & Error Rate)"]

    Layer1 & Layer2 & Layer3 & Layer4 & Layer5 --> Reporters["Reporters: Playwright HTML, JSON Summary, Failure Trace & Screenshot"]
    Reporters --> Retention["7-Day Retention Cleaner (scripts/clean-old-reports.ts)"]
    Reporters --> CICD["CI/CD Gates: Jenkinsfile (Local/Docker) | GitHub Actions | Harness"]
```

---

## 3. Tự Review Kiến Trúc Hiện Tại (Những Điểm Đã Bổ Sung)

Khi đối chiếu với chuẩn Enterprise Automation Framework, những phần còn thiếu đã được bổ sung đầy đủ:
1. **Hooks & Test Data Setup / Teardown:** Trước đây test dùng dữ liệu seed tĩnh. Hiện đã có API/DB setup cho **Card entity** (`POST /cards`, `DELETE /cards`) thông qua `beforeEach` / `afterEach` hooks — ví dụ: khách hàng phải được setup có thẻ `ACTIVE` mới có thể chat với VA để **Block Card** và **Unblock Card**.
2. **POM & Self-Healing:** `ChatMiniAppPage` kế thừa `BasePage` và sử dụng `SmartLocator` với fallback selector chain.
3. **Reporting & Failure Traceability:** Cấu hình Playwright HTML Report (`reports/playwright-html`) + JSON Report (`reports/playwright-results.json`). Khi test fail, `afterEach` hook tự động đính kèm **Screenshot + DB State Snapshot + Trace Zip + Xray/Jira Key** để truy vết ngay trên report.
4. **Auto-Cleanup Report sau 7 ngày:** Bổ sung `scripts/clean-old-reports.ts` (`npm run reports:clean -- --days=7`) và tích hợp thẳng vào `post` stage của `Jenkinsfile`.
5. **Local Jenkins Pipeline:** `Jenkinsfile` tự động start `mock:messaging` trên nền, chờ `/health` ready, chạy toàn bộ test suites, archive HTML report và dọn dẹp report cũ hơn 7 ngày.
6. **Parallel vs Sequential & Anti-Flaky Retry Mechanism:**
   * **Parallel (`--project=system-parallel`, `fullyParallel: true`, `workers: 2`):** Các bài System/E2E độc lập chạy song song, tự động cấp ephemeral port (`startMessagingMockServer(0)`) theo từng worker để tránh `EADDRINUSE`.
   * **Sequential (`--project=sit-sequential`, `mode: 'serial'`):** Các bài SIT phụ thuộc trạng thái liên hoàn chạy tuần tự.
   * **3-Layer Retry chống Flaky:** (1) Runner-level `retries` (1 local / 2 CI, riêng `demo-fail` = 0); (2) Playwright Web-First Auto-Wait Assertions; (3) Action-level `RetryUtil.retry()` cho transient errors.

---

## 4. Kịch Bản Live Demo (5 Phút)

1. **Chạy toàn bộ các tầng test (Pass 100%):**
   ```bash
   cd autox-node
   npm run test:all
   ```
2. **Demo Failure Traceability (cố tình chạy luồng fail để xem Report & Trace):**
   ```bash
   npm run test:demo-fail
   npm run report:open
   ```
   * Mở Playwright HTML Report để xem: Screenshot tại thời điểm fail, Trace Viewer từng bước gọi API/SSE, và DB Snapshot đính kèm.
3. **Demo Bruno Collection với Local Sandbox (`localhost:8090`):**
   ```bash
   npm run mock:messaging
   ```
   * Mở `samples/messaging-service/bruno/` (env `local`) để chạy tuần tự từ Health $\to$ Create Conversation $\to$ Card Setup $\to$ Chat Block/Unblock Card $\to$ Handover.
4. **Demo Dọn Dẹp Report cũ (> 7 ngày):**
   ```bash
   npm run reports:clean -- --days=7
   ```
