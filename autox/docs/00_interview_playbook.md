# Personalized Interview Playbook: System Design & QA Strategy (Hung, Tran Manh)

> **Hồ sơ định vị:** Senior Quality Engineer (SQE) / System Test Lead với **9+ năm kinh nghiệm** (bao gồm **3+ năm tại NAB** ở Customer Assist & CBX Digital Banking, **Saigon Technology**, **KMS Solutions** & **KMS Technology**).
> **Thế mạnh cốt lõi:** System Test (ST) Leadership, Shift-Left Automation Architecture (Java `nabserv`/TestNG/Gradle & TypeScript Playwright/WebdriverIO), CI/CD Quality Gates (Harness/Jenkins/Docker), AI/MCP Testing (OpenSpec, Vector DB RAG, Playwright MCP), và QE Mentoring.
> **Thành tích nổi bật:** **95% ST & 80% SIT coverage**, **<1% production defect escape**, **giảm 30% thời gian release cycle**, và **giảm 45% effort thiết kế test** nhờ AI/MCP.

---

## 1. System Design: Cách Anh Thiết Kế Test Automation Framework Chuẩn Enterprise

Khi được hỏi *"Hãy thiết kế một Test Automation Framework từ con số 0 cho sản phẩm Web + Mobile + API + CI/CD"*, anh có thể trình bày theo kiến trúc 5 lớp thực chiến mà anh đã triển khai tại **NAB (Customer Assist & CBX)** và **KMS Solutions (BFSI / GIC Singapore)**:

### 1.1. Kiến trúc phân lớp (Layered Architecture)
1. **Configuration & Context Layer (Environment & Parallel Isolation):**
   - Quản lý cấu hình đa môi trường (`Dev`, `ST`, `ST+1`, `SIT`, `UAT`, `BVT/TVT/CCVT`) tách biệt khỏi test logic.
   - Đảm bảo **worker-isolated context** khi chạy song song trên Docker grids (Jenkins) hoặc Harness CI/CD, tránh xung đột state giữa các microservices và luồng giao dịch.
2. **UI & Mobile Abstraction Layer (Web, Mobile & Visual):**
   - **Web:** Áp dụng **TypeScript + Playwright** (cho các luồng hiện đại, tích hợp Playwright MCP) và **WebdriverIO (CucumberJS)** (từng tự động hóa migration từ Protractor sang WebdriverIO tại NAB CBX).
   - **Mobile:** Kiến trúc modular bằng TypeScript tích hợp **Perfecto real-device cloud** (iOS/Android) và **Appium**, kết hợp **Applitools Visual AI** để kiểm soát giao diện pixel-perfect.
   - **Desktop (khi cần):** Kinh nghiệm thực chiến với **C# + FlaUI / TestComplete** (dự án tài chính TOOGOOD).
3. **API, Microservices, Contract & Non-Functional Layer:**
   - **Service & Contract Testing:** Dùng **Java (`nabserv`, TestNG, Gradle)** và **Rest-Assured** để kiểm thử API, tính nhất quán trạng thái (state-consistency) và contract giữa các microservices (như Core Chat Microservice tích hợp Miniapp UI, Amazon Lex & Amazon Connect tại NAB).
   - **Performance & Security Gates:** Tích hợp **Automated Performance Baselines** (so sánh build-over-build) và **Snyk static security scans** chạy ngay từ local đến Harness CI/CD để chặn rủi ro trước khi vào SIT.
4. **AI-Augmented & Test Data Layer (Shift-Left & Data Parity):**
   - **AI & MCP Tooling:** Kết hợp **OpenSpec (Spec-Driven Testing)**, **Vector DB (RAG)** và **MCP Connectors (Jira, qTest, Harness, Playwright MCP)** để tự động sinh test case, dữ liệu test và phân tích nguyên nhân lỗi (RCA) — giúp **giảm 45% effort thiết kế test**.
   - **Data Integrity & Reconciliation:** Kinh nghiệm viết **Custom Data/Report Comparison Engine** bằng **Java/SQL** (dự án migrate dữ liệu lớn vào qTest) và **C#/SQL** (đối soát báo cáo tài chính phức tạp cho TOOGOOD), đảm bảo 100% độ chính xác dữ liệu.
5. **Reporting, Observability & Release Governance Layer:**
   - Tích hợp đồng bộ với **qTest, Jira, Xray, Zephyr** và **ReportPortal.io** (AI-assisted failure triage tại GIC Singapore).
   - Kết hợp **AppDynamics synthetic monitoring** để giám sát sức khỏe hệ thống liên tục sau release và hỗ trợ quy trình **N-1 Backout rollback**.

---

## 2. QA Strategy & Shift-Left Testing Pyramid (Thực Chiến Tại NAB)

Thay vì nói lý thuyết suông, anh hãy dùng chính mô hình chất lượng anh đang vận hành tại **NAB Hermes Squad** để trả lời:

| Tầng Kiểm Thử | Mục tiêu & Phạm vi thực tế của anh | Công cụ & Kỹ thuật | Quality Gate & Chỉ số |
| :--- | :--- | :--- | :--- |
| **1. Shift-Left PR & Dev ST** | Bắt lỗi ngay từ Pull Request, kiểm tra contract & security sớm | Java (`nabserv`, TestNG), Snyk Security Scan, OpenSpec | Chặn **>80% defects trước SIT** |
| **2. Service & System Test (ST)** | API, state-consistency của Core Chat Microservice, tích hợp Amazon Lex / 3rd-party VAs | Java (`nabserv`, TestNG/Gradle), Playwright API | Duy trì **95% ST coverage** |
| **3. System Integration (SIT)** | Luồng tích hợp đa dịch vụ (Miniapp Web Chat UI $\leftrightarrow$ Core Chat $\leftrightarrow$ Amazon Connect) | Playwright, WebdriverIO, Perfecto Mobile Cloud | Duy trì **80% SIT coverage** |
| **4. Non-Functional & Visual** | Kiểm soát hiệu năng qua từng build và giao diện đa thiết bị | Build-over-build Perf Baselines, Applitools Visual AI | Không tụt SLA latency qua mỗi build |
| **5. Release & Production** | Go/No-Go sign-off với stakeholder Úc, kiểm tra sau triển khai & khả năng rollback | BVT / TVT / CCVT, N-1 Backout, AppDynamics Synthetics | **<1% production defect escape**, **giảm 30% release cycle** |

---

## 3. Q&A Playbook Cá Nhân Hóa Theo Từng Role (4 JDs)

### 3.1. ANDPAD Vietnam — Software Development Engineer in Test (SDET)
* **Góc độ định vị:** Kỹ sư SDET có khả năng code framework đa ngôn ngữ (Java, TypeScript, C#, Python), làm chủ CI/CD và tiên phong kiểm thử hệ thống AI/Conversational.
* **Câu hỏi 1: *"Cách anh thiết kế framework để cover cả Frontend hiện đại lẫn Backend Microservices và chạy mượt trên CI/CD?"***
  * **Trả lời theo kinh nghiệm:** *"Tại NAB, tôi trực tiếp lead mảng System Test cho cả hai lớp: lớp UI (Web/Miniapp/Mobile) dùng TypeScript với Playwright và WebdriverIO chạy song song trên Docker grids; lớp Backend Microservices dùng Java (`nabserv`, TestNG, Gradle) tập trung vào API, contract và state-consistency. Cả hai đều được nhúng thẳng vào pipeline Harness/Jenkins như một Quality Gate bắt buộc từ bước PR check, giúp rút ngắn 30% thời gian release mà vẫn giữ tỷ lệ lọt lỗi production dưới 1%."*
* **Câu hỏi 2: *"Làm sao đo lường và đảm bảo chất lượng cho các tính năng có tích hợp AI?"***
  * **Trả lời theo kinh nghiệm:** *"Tôi có kinh nghiệm trực tiếp kiểm thử Conversational AI / Virtual Assistants (Amazon Lex và 3rd-party VAs) trong dự án Customer Assist tại NAB, cũng như ứng dụng RAG (Vector DB) vào quy trình QE. Với hệ thống AI, tôi chia làm 3 lớp kiểm soát: (1) Kiểm tra tính nhất quán trạng thái (state-consistency) và luồng fallback khi bot không hiểu hoặc chuyển tiếp sang tổng đài viên (Amazon Connect); (2) Dùng Spec-driven testing (OpenSpec) và bộ dữ liệu chuẩn để đánh giá độ chính xác phản hồi qua từng lần cập nhật; (3) Theo dõi build-over-build performance baselines để đảm bảo độ trễ phản hồi của AI không vượt ngưỡng SLA."*
* **Câu hỏi 3: *"Cách anh xử lý dữ liệu test phức tạp và đảm bảo tính toàn vẹn dữ liệu?"***
  * **Trả lời theo kinh nghiệm:** *"Ngoài việc cô lập dữ liệu theo từng worker khi chạy parallel trên Docker, tôi từng trực tiếp phát triển các engine đối soát dữ liệu tự động bằng Java/SQL (cho dự án migrate dữ liệu doanh nghiệp vào qTest) và C#/SQL (cho hệ thống tính toán đầu tư tài chính TOOGOOD). Nhờ tự động hóa việc so sánh schema và đối soát số liệu, tôi đã loại bỏ hoàn toàn bottleneck kiểm tra thủ công và đảm bảo 100% độ chính xác dữ liệu."*

---

### 3.2. Orient Software — Senior Automation Quality Engineer
* **Góc độ định vị:** Chuyên gia Automation dày dặn kinh nghiệm làm việc với khách hàng quốc tế (Úc, Canada, Singapore), có khả năng xây dựng framework từ đầu, nâng cấp hệ thống cũ và dẫn dắt đội ngũ.
* **Câu hỏi 1: *"Anh đã từng giải quyết bài toán hệ thống automation cũ kỹ hoặc khó bảo trì như thế nào?"***
  * **Trả lời theo kinh nghiệm:** *"Tại NAB CBX Digital Banking, team từng đối mặt với bộ E2E specs cũ viết bằng Protractor đã lỗi thời. Thay vì viết lại thủ công tốn thời gian, tôi đã tự xây dựng một công cụ migration tự động (Protractor-to-WebdriverIO migration utility) để refactor hàng loạt test scripts sang kiến trúc WebdriverIO (CucumberJS) chuẩn hóa và chạy song song trên Docker grids. Điều này vừa giữ được tài sản test cũ, vừa tăng tốc độ thực thi và giảm đáng kể chi phí bảo trì."*
* **Câu hỏi 2: *"Làm sao để chứng minh hiệu quả (ROI) của Automation với khách hàng và stakeholders?"***
  * **Trả lời theo kinh nghiệm:** *"Khi làm việc với các stakeholders tại Úc (NAB), Canada (TOOGOOD, O2E) và Singapore (GIC), tôi luôn gắn automation với các chỉ số kinh doanh cụ thể thay vì chỉ đếm số lượng test case: (1) Thời gian đưa sản phẩm ra thị trường nhanh hơn (giảm 30% release cycle time); (2) Tỷ lệ ngăn chặn lỗi sớm (chặn >80% bug trước SIT và giữ production defect escape <1%); và (3) Hiệu suất đội ngũ (tăng tốc 45% khâu thiết kế test nhờ AI/MCP và rút ngắn thời gian ramp-up cho QE mới)."*

---

### 3.3. Huge Inc — Quality Assurance Lead
* **Góc độ định vị:** QA Lead am hiểu sâu về trải nghiệm đa nền tảng (Web/Mobile/Visual), chất lượng toàn diện (Functional + Performance + Security) và kỹ năng onboarding/mentoring team.
* **Câu hỏi 1: *"Làm sao anh đảm bảo chất lượng giao diện 'pixel-perfect' và trải nghiệm đồng nhất trên nhiều thiết bị?"***
  * **Trả lời theo kinh nghiệm:** *"Trong dự án CBX Digital Banking tại NAB, tôi đã kiến trúc một framework mobile modular bằng TypeScript tích hợp trực tiếp với **Perfecto real-device cloud** (để test trên thiết bị thật iOS/Android) kết hợp với **Applitools Visual Testing**. Việc kết hợp này giúp phát hiện tự động các lỗi lệch layout, font chữ hoặc hiển thị sai trên nhiều kích thước màn hình mà assertion chức năng thông thường hay bỏ sót."*
* **Câu hỏi 2: *"Chiến lược của anh đối với Non-Functional Testing (Performance & Security) trong quy trình Agile?"***
  * **Trả lời theo kinh nghiệm:** *"Tôi không để Performance và Security đến cuối dự án mới làm mà đưa vào theo hướng Shift-Left. Cụ thể, tôi nhúng **build-over-build Automated Performance Baselines** và **Snyk static security scans** ngay trong quy trình phát triển (từ local đến Harness CI/CD). Ngoài ra, tôi phối hợp với DevOps thiết lập **AppDynamics synthetic monitoring** để liên tục theo dõi trải nghiệm người dùng thực tế sau khi go-live."*
* **Câu hỏi 3: *"Cách anh dẫn dắt, review và nâng cao năng lực cho các thành viên QA trong squad?"***
  * **Trả lời theo kinh nghiệm:** *"Với vai trò Primary System Test Lead tại NAB (squad 7 Devs, 2 QEs) và các dự án trước đó, tôi trực tiếp xây dựng bộ tiêu chuẩn automation, thực hiện PR code reviews kỹ lưỡng, và tổ chức onboarding/mentoring 1-1 cho các QE mới gia nhập. Tôi hướng dẫn các bạn từ tư duy thiết kế System Test, kỹ thuật viết code sạch cho framework đến quy trình defect triage và đánh giá Go/No-Go với stakeholders."*

---

### 3.4. Nakivo — Senior QA Manager
* **Góc độ định vị:** Nhà lãnh đạo chất lượng định hướng dữ liệu (Data-driven Governance), có kinh nghiệm quản lý quy trình release phức tạp (ST/SIT/UAT/BVT/TVT/CCVT/Backout), chuẩn hóa công cụ quản lý test (qTest, Jira, Xray, Zephyr) và nâng tầm năng suất toàn tổ chức bằng AI.
* **Câu hỏi 1: *"Làm sao anh chuẩn hóa chất lượng và quy trình release khi phải phối hợp nhiều luồng công việc và stakeholders phức tạp?"***
  * **Trả lời theo kinh nghiệm:** *"Tại NAB — một môi trường ngân hàng có tiêu chuẩn tuân thủ rất khắt khe — tôi chịu trách nhiệm quản trị toàn bộ vòng đời System Test từ lúc dev viết PR, ký duyệt Dev ST/ST+1, qua SIT, UAT, cho đến các bước kiểm tra triển khai **BVT/TVT/CCVT** và sẵn sàng phương án **N-1 Backout rollback**. Tôi thiết lập các Quality Gates tự động trên Harness/Jenkins để mọi squad đều tuân thủ chung một chuẩn mực đầu ra rõ ràng trước buổi họp Go/No-Go với stakeholders tại Úc."*
* **Câu hỏi 2: *"Anh sử dụng dữ liệu và công cụ nào để quản trị chất lượng (Quality Governance) và báo cáo cho cấp lãnh đạo?"***
  * **Trả lời theo kinh nghiệm:** *"Tôi kết nối chặt chẽ pipeline tự động hóa với các hệ thống quản lý chất lượng như **qTest, Jira, Xray, Zephyr** và trực quan hóa dữ liệu trên **Power BI** (cũng như dùng ReportPortal.io cho AI failure triage). Các chỉ số cốt lõi tôi dùng để điều hành và ra quyết định bao gồm: **ST/SIT Coverage** (duy trì 95% ST và 80% SIT), **Pre-SIT Defect Detection Rate** (>80%), **Production Defect Escape Rate** (<1%), và **Release Cycle Time** (giảm 30%)."*
* **Câu hỏi 3: *"Tầm nhìn của anh trong việc ứng dụng công nghệ mới (như AI) để tối ưu nguồn lực và quy trình QA ở quy mô lớn?"***
  * **Trả lời theo kinh nghiệm:** *"Thay vì để từng QA làm thủ công lặp lại các bước đọc spec, viết test case và điều tra log lỗi, tôi đã tiên phong xây dựng hệ sinh thái **AI-Augmented QE** kết hợp **OpenSpec (Spec-Driven Testing)**, **Vector DB (RAG)** và các **MCP Connectors (Jira, qTest, Harness, Playwright MCP)**. Giải pháp này chuẩn hóa cách AI hiểu ngữ cảnh dự án và tự động hóa khâu thiết kế test cũng như phân tích nguyên nhân lỗi (RCA), giúp **giảm 45% effort QA thủ công** để đội ngũ tập trung vào các bài toán rủi ro cao và kiểm thử khám phá."*

---

## 4. Bộ Câu Chuyện Thực Chiến Theo Mô Hình STAR (Dùng Chung Cho Mọi Vòng Phỏng Vấn)

### Câu chuyện 1: Shift-Left & Xây dựng Quality Gates giúp giảm 30% Release Cycle và <1% Bug Production (NAB)
* **Situation (Bối cảnh):** Hệ thống Conversational Messaging & Digital Banking tại NAB có kiến trúc microservices phức tạp (tích hợp Miniapp UI, Amazon Lex, Amazon Connect), yêu cầu độ ổn định cực cao và quy trình release qua nhiều cổng kiểm soát (ST, SIT, UAT, BVT/TVT/CCVT).
* **Task (Nhiệm vụ):** Với vai trò Primary System Test Lead, anh cần đảm bảo độ phủ kiểm thử cao, phát hiện lỗi sớm trước SIT và rút ngắn thời gian chu kỳ release.
* **Action (Hành động):**
  1. Thiết kế bộ kiểm thử tự động đa tầng bằng **Java (`nabserv`, TestNG/Gradle)** cho service/contract và **TypeScript (Playwright/WebdriverIO)** cho E2E/Mobile (Perfecto + Applitools).
  2. Nhúng các Quality Gates tự động vào **Harness/Jenkins CI/CD**, bao gồm PR checks, **build-over-build Performance Baselines**, và **Snyk security scans**.
  3. Trực tiếp review PR automation và mentor các QE mới để đảm bảo đồng bộ chất lượng code.
* **Result (Kết quả):** Duy trì **95% ST coverage** và **80% SIT coverage**, ngăn chặn **>80% defects trước giai đoạn SIT**, giữ tỷ lệ lọt lỗi production **<1%**, và **giảm 30% thời gian release cycle**.

### Câu chuyện 2: Tiên phong ứng dụng AI/MCP giảm 45% effort thiết kế test (NAB Customer Assist)
* **Situation (Bối cảnh):** Việc phân tích tài liệu đặc tả, tạo test cases trên qTest, chuẩn bị dữ liệu và điều tra lỗi pipeline tốn nhiều thời gian thủ công của đội ngũ QE.
* **Task (Nhiệm vụ):** Tìm giải pháp tự động hóa quy trình thiết kế và phân tích kiểm thử bằng AI nhưng vẫn đảm bảo độ chính xác và tuân thủ chuẩn của ngân hàng.
* **Action (Hành động):**
  1. Triển khai **OpenSpec (Spec-Driven Testing)** kết hợp **Vector DB (RAG)** để AI truy xuất đúng ngữ cảnh nghiệp vụ.
  2. Tích hợp các **MCP (Model Context Protocol)** kết nối trực tiếp với **Jira, qTest, Harness và Playwright MCP** để tự động hóa việc sinh test case, tạo dữ liệu test và hỗ trợ Root-Cause Analysis (RCA) khi build fail.
* **Result (Kết quả):** **Giảm 45% effort thiết kế test**, tăng tốc độ phản hồi của đội ngũ QE trong các sprint và giúp các thành viên mới nắm bắt nghiệp vụ nhanh hơn.

### Câu chuyện 3: Tự động hóa đối soát dữ liệu & báo cáo tài chính phức tạp (TOOGOOD & qTest Migration)
* **Situation (Bối cảnh):** Tại dự án phần mềm tuân thủ tài chính TOOGOOD (Canada), việc kiểm tra đối soát các báo cáo tính toán đầu tư phức tạp và tính tương thích ngược bằng tay tạo ra nút thắt cổ chai lớn mỗi kỳ regression.
* **Task (Nhiệm vụ):** Tự động hóa hoàn toàn quy trình kiểm tra dữ liệu và báo cáo tài chính với độ chính xác tuyệt đối.
* **Action (Hành động):** Tự thiết kế và lập trình một **Automated Report Diff Engine bằng C# và SQL** (kết hợp với bộ UI/Desktop automation dùng FlaUI/TestComplete), tự động so sánh từng trường dữ liệu và công thức tính toán giữa các phiên bản.
* **Result (Kết quả):** Loại bỏ hoàn toàn khâu đối soát thủ công, rút ngắn đáng kể chu kỳ regression và đảm bảo tính tuân thủ kiểm toán (audit traceability) thông qua tích hợp trực tiếp với Jenkins, Jira, Xray và Zephyr.