# 08. Interview Playbook, System Design & QA Strategy Cheat Sheet

> Tài liệu tổng hợp kiến trúc thực chiến từ `autox-node` (TypeScript/Playwright/Cucumber/k6) + `docs/` (AutoX Java Enterprise C4 Architecture) + `site/` (QE Strategy, CI/CD, Best Practices, EQE Metrics), tối ưu cho 4 vị trí: **SDET (ANDPAD)**, **Senior Automation QE (Orient Software)**, **QA Lead (Huge Inc)** và **Senior QA Manager (Nakivo)**.

---

## 1. System Design: Thiết Kế Test Automation Framework Chuẩn Enterprise

Khi được hỏi *"Hãy thiết kế một Test Automation Framework từ con số 0 cho sản phẩm Web + API + Mobile + CI/CD"*, trình bày theo 5 lớp kiến trúc (đã hiện thực trong `autox-node` và `docs/01`–`07`):

### 1.1. Kiến trúc phân lớp (Layered Architecture)
1. **Configuration & Context Layer (`ConfigManager`, `EnvironmentConfig`, `ScenarioContext`, `TestContext`)**
   - Singleton `ConfigManager` merge theo thứ tự ưu tiên: Default $\to$ `config/<env>.json|yaml` $\to$ `autox.config.json` $\to$ `.env` / CLI override.
   - Thread-safe / Worker-isolated `ScenarioContext` để truyền dữ liệu giữa các bước BDD/Test mà không bị race condition khi chạy song song.
2. **Driver & Locator Abstraction Layer (`BrowserFactory`, `DeviceEmulator`, `SmartLocator`, `ElementWrapper`)**
   - `BrowserFactory` tách rời việc khởi tạo browser (Chromium/Firefox/WebKit/Device Emulation) khỏi logic test.
   - `SmartLocator` áp dụng **Self-Healing Fallback Chain**: nhận danh sách selector ưu tiên (`data-testid` $\to$ semantic role/CSS $\to$ fallback), tự động fallback và ghi log warning khi primary locator gãy.
   - `ElementWrapper` + Action/Assertion modules (`ClickActions`, `InputActions`, `WaitActions`, `ElementAssertions`, `VisualAssertions`) đảm bảo auto-wait, retry và thông báo lỗi rõ ràng.
3. **API, Contract & Performance Layer (`ApiRequestBuilder`, `ApiHelper`, `GraphQLHelper`, `SchemaValidator`, `PerformanceRunner`)**
   - Fluent Builder cho HTTP/GraphQL requests, tích hợp `AuthHelper` (Bearer/Basic/OAuth token injection).
   - **Contract Validation** dùng AJV (`SchemaValidator`) kiểm tra JSON Schema ngay trong API test để phát hiện breaking changes sớm.
   - **Performance Gate** dùng k6 (`PerformanceRunner`) đánh giá `p(95)` latency và `http_req_failed` rate theo SLA.
4. **Test Data & Integration Layer (`DataReaderFactory`, `TDR`, `Jira/Xray/Zephyr/Teams/Email`)**
   - Factory Pattern đọc đa định dạng (`JSON`, `YAML`, `CSV`, `Excel`), kết hợp `CryptoUtil` (mã hóa credentials) và `RandomDataUtil`.
   - Khái niệm **Test Data Reservoir (TDR)** (từ `site/07`): quản lý pool dữ liệu test động để tránh đụng độ khi chạy parallel.
5. **Reporting & CI/CD Quality Gate Layer (`Allure`, `CustomHtmlReporter`, `JsonSummaryReporter`, `.github/workflows/ci.yml`)**
   - Tự động chụp screenshot/video/trace khi fail (`retain-on-failure`).
   - Đẩy kết quả về Xray/Zephyr/Jira/Teams và xuất metrics cho EQE/PowerBI dashboard (`site/12`).

### 1.2. Các Design Patterns cốt lõi đã áp dụng
* **Singleton:** `ConfigManager`, `TestContext`, `MockBankingDatabase` — đảm bảo nguồn cấu hình/state nhất quán.
* **Factory:** `BrowserFactory`, `DataReaderFactory`, `PlaywrightConfigFactory` — mở rộng trình duyệt/định dạng dữ liệu mới mà không sửa code gọi (Open/Closed Principle).
* **Builder:** `ApiRequestBuilder` — dựng request phức tạp (headers, query params, auth, body) theo chuỗi method dễ đọc.
* **Page Object Model (POM) + Facade:** `BasePage` / `BankingPortalPage` đóng gói locators và business flows, che giấu chi tiết DOM khỏi test case.
* **Strategy:** Các integrator (`JiraIntegrator`, `XrayIntegrator`, `ZephyrIntegrator`) và reader (`JsonReader`, `CsvReader`, `ExcelReader`) tách biệt interface khỏi implementation.

---

## 2. QA Strategy & Testing Pyramid (Từ A–Z)

Minh họa thực tế trong `autox-node/samples/banking-sandbox/` & `tests/`:

| Tầng (Layer) | Mục tiêu | Công cụ trong `autox-node` | Tần suất chạy trong CI |
| :--- | :--- | :--- | :--- |
| **1. Unit & DB Layer** | Logic thuần, ACID transaction, rollback, constraints | Jest (`tests/unit/database.test.ts`, `core.test.ts`) | Mỗi commit / PR (< 2s) |
| **2. Component / Service** | Business rules, Auth JWT, Hashing, Edge cases | Jest (`tests/unit/component.test.ts`) | Mỗi PR (< 2s) |
| **3. System / API & Contract** | Status codes, Auth guard, JSON Schema Contract (AJV) | Playwright API + AJV (`tests/e2e/api-system.spec.ts`) | Mỗi PR |
| **4. Acceptance / E2E UI + DB** | Critical User Journey, Cross-layer DB state check, Visual (`pixelmatch`), A11y (`axe-core`) | Playwright POM + SmartLocator (`tests/e2e/e2e-acceptance.spec.ts`) | PR vào `main` / Nightly |
| **5. Non-Functional (Perf)** | SLA Latency `p(95) < 500ms`, Error rate `< 1%` | k6 (`PerformanceRunner`, `banking-load.k6.js`) | Smoke mỗi PR / Load nightly |

### Best Practices & Chống Flaky Tests (`site/10`)
* **Locator Hierarchy:** `data-testid` / `id` ổn định $\to$ `getByRole` / semantic attributes $\to$ CSS $\to$ tránh XPath tuyệt đối phụ thuộc DOM structure.
* **No Hard Sleeps:** Tuyệt đối không dùng `waitForTimeout`; dùng Playwright web-first assertions (`await expect(el).toBeVisible()`) và event-based waits.
* **Test Isolation:** Mỗi test case tự seed/reset state (`seedInitialData()` hoặc API setup/teardown), không phụ thuộc thứ tự chạy.
* **Shift-Left & Risk-Based:** Chạy Unit + Contract + Smoke API trước ở PR gate; đẩy Load/Visual full suite sang nightly hoặc release branch để tối ưu feedback loop.

---

## 3. Q&A Playbook Theo Từng Role (4 JDs)

### 3.1. ANDPAD Vietnam — Software Development Engineer in Test (SDET)
* **Trọng tâm phỏng vấn:** Tư duy kỹ sư phần mềm, thiết kế framework đa nền tảng (Web/Mobile/API), CI/CD (GitHub Actions/Docker), và kiểm thử tính năng AI.
* **Câu hỏi thường gặp & Cách trả lời:**
  1. *"Cách em thiết kế framework để chạy được cho cả team React/NextJS lẫn API Go/RoR?"*
     * Trình bày kiến trúc tách lớp của `autoX-node`: UI dùng Playwright + `SmartLocator`, API dùng `ApiRequestBuilder` + `SchemaValidator` (AJV) để kiểm soát contract giữa Frontend và Backend Go/RoR, chạy song song trên GitHub Actions (`.github/workflows/ci.yml`).
  2. *"Làm sao đo chất lượng (Quality Metrics) cho các tính năng AI?"*
     * Kết hợp 3 nhóm chỉ số: (a) **Offline Evaluation** trên Golden Dataset (Precision, Recall, F1, Hallucination rate); (b) **Regression Gate** trong CI (so sánh output model mới vs baseline để không tụt ngưỡng); (c) **Operational Metrics** (Latency p95 qua k6, Token cost, Fallback rate).
  3. *"Xử lý test data cho DynamoDB / Aurora MySQL khi chạy parallel?"*
     * Áp dụng mô hình **TDR (Test Data Reservoir)** và dynamic data isolation (prefix theo worker ID / UUID từ `RandomDataUtil`), cleanup qua `HookManager` (`After` hook).

### 3.2. Orient Software — Senior Automation Quality Engineer
* **Trọng tâm phỏng vấn:** Xây dựng & scale framework cho team Agile toàn cầu, ROI của automation, giao tiếp với client nước ngoài.
* **Câu hỏi thường gặp & Cách trả lời:**
  1. *"Làm sao thuyết phục khách hàng đầu tư vào Automation và đo ROI?"*
     * Tham chiếu `site/01` & `site/10`: Tính ROI dựa trên **Execution Hours Saved** (thời gian chạy regression thủ công vs CI tự động), **Defect Detection Efficiency** (tỷ lệ bug bắt được trước UAT/Prod) và **Maintenance Cost** (giảm chi phí bảo trì nhờ POM + `SmartLocator` self-healing).
  2. *"Khi nào nên automate, khi nào không?"*
     * Automate: Smoke, Regression lặp lại nhiều lần, API/Contract, Data-driven matrix, Cross-browser core flows. Không automate ngay: Tính năng UI thay đổi liên tục ở sprint đầu, Exploratory testing, One-off migration.

### 3.3. Huge Inc — Quality Assurance Lead
* **Trọng tâm phỏng vấn:** Agency mindset (UI/UX "pixel-perfect", Accessibility, Cross-device), quản lý chiến lược QA tổng thể (Functional + Perf + Security) và dẫn dắt team.
* **Câu hỏi thường gặp & Cách trả lời:**
  1. *"Làm sao đảm bảo website/app đạt chuẩn 'pixel-perfect' và Accessibility trên hàng chục thiết bị?"*
     * Kết hợp **Visual Regression Testing** (`VisualAssertions.ts` dùng `pixelmatch` so sánh baseline snapshot với threshold kiểm soát anti-aliasing) + **Device Emulation / Cloud Grid** (`DeviceEmulator.ts` / BrowserStack) + **Automated A11y Audit** (`axe-core` cho WCAG 2.1 AA, `site/06`).
  2. *"Chiến lược kiểm thử Non-Functional cho một chiến dịch Digital Marketing lớn?"*
     * **Performance:** Dùng k6 (`banking-load.k6.js`) chạy Spike Test giả lập traffic chiến dịch + kiểm tra Core Web Vitals (LCP, CLS, INP). **Security:** Kiểm tra OWASP Top 10 cơ bản (Auth/Session, CORS, XSS, Input validation, dependency audit).
  3. *"Cách bạn review Test Plan và mentor QA Analysts?"*
     * Áp dụng Risk-Based Testing để phân bổ test effort (High-impact business & brand pages ưu tiên cao), tổ chức bug triage rõ ràng (Severity vs Priority), và pair-testing giữa Manual QA và Automation để nâng trình độ team.

### 3.4. Nakivo — Senior QA Manager
* **Trọng tâm phỏng vấn:** Quản lý quy mô lớn (~25 người gồm 5 Leads + 1 Architect trên 10–12 product lines), Data-driven Management (Xray, KPIs), Enterprise On-Premises & Cloud Backup domain.
* **Câu hỏi thường gặp & Cách trả lời:**
  1. *"Làm sao quản lý chất lượng đồng bộ cho 10–12 product lines thông qua 5 Team Leads?"*
     * Thiết lập **Standardized Quality Gates** cho mọi product line (Definition of Done, PR check, Nightly regression, Release readiness checklist). Làm việc qua **1-on-1 định kỳ** với từng Lead, trao quyền sở hữu kỹ thuật cho QA Architect để chuẩn hóa framework chung (như mô hình `autox-java` / `autox-node` core library) thay vì mỗi team tự làm một kiểu.
  2. *"Những QA Metrics nào quan trọng nhất ở cấp Manager?"*
     * (1) **Escaped Defect Rate** (bug lọt ra Production/Customer Support) & RCA action items; (2) **Automation Share & Coverage** trên critical paths; (3) **Regression Cycle Time** (thời gian từ code freeze đến release sign-off); (4) **Flaky Test Rate** (< 2% để giữ niềm tin vào CI). Quản lý traceability từ Requirement $\to$ Test Case $\to$ Execution $\to$ Defect qua **Jira + Xray** (`XrayIntegrator.ts`).
  3. *"Chiến lược test cho sản phẩm Backup / Virtualization (VMware, Hyper-V, Proxmox, AWS S3)?"*
     * Dùng **Compatibility Matrix & Risk-Based Tiering**: Tier 1 (latest hypervisor + popular cloud storage) chạy full automated E2E mỗi nightly; Tier 2/3 chạy trên virtualized lab / scheduled matrix. Tập trung mạnh vào **Data Integrity Verification** (checksum sau backup/restore), **Long-haul Soak/Stress Test**, và **Upgrade/Rollback Path**.

---

## 4. Checklist Chuẩn Bị Trước Buổi Phỏng Vấn
- [ ] Chạy live demo `npm run test:all` trong `autox-node/` để show 4 tầng test (Unit/DB, Component, System API + AJV Schema, E2E UI + Cross-layer DB check).
- [ ] Mở `.github/workflows/ci.yml` để giải thích Quality Gate 4 stages (Lint/Build $\to$ Unit $\to$ Playwright E2E $\to$ k6 Performance Smoke).
- [ ] Chuẩn bị sẵn 2 câu chuyện thực tế theo mô hình **STAR** (Situation – Task – Action – Result) về: (1) Một lần tối ưu/xây dựng framework giảm thời gian regression; (2) Một lần xử lý sự cố escaped defect hoặc xung đột trong team.
