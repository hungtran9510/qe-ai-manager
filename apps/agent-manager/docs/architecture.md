# Agent Manager Architecture

## Vision
Agent Manager is a full-stack automation platform that takes a high-level goal, a repository/context, and an expected outcome, then orchestrates an AI "cursor" to plan, execute, self-validate, and report progress across subdivided tasks. The aim is to provide a morning handoff workflow: the user enters the task once, and the system autonomously executes, verifies, and records the work while continuously surfacing status updates.

## High-Level System Overview
```
┌────────────────┐       ┌──────────────────┐       ┌────────────────┐
│ React Frontend │◀────▶│ Spring Boot API │◀────▶│ Persistence    │
└────────────────┘       └───────┬──────────┘       │  (PostgreSQL) │
         ▲                       │                  └────────────────┘
         │                       ▼
         │             ┌──────────────────┐
         │             │ Task Orchestrator│
         │             └───────┬──────────┘
         │                     ▼
         │             ┌──────────────────┐
         └───────────▶│ Cursor Automation │
                       └───────┬──────────┘
                               ▼
                        ┌───────────────┐
                        │ Self-Test Hub │
                        └───────────────┘
```

### Core Components
- **Web Client (React + Vite)**: SPA that lets the user create tasks, monitor subtasks, inspect logs, and download reports.
- **API Gateway (Spring Boot 3, Java 21)**: JSON REST endpoints for managing tasks, contexts, and automation runs; handles authentication and auditing.
- **Workflow & Automation (Spring Boot services + Redis Queue)**: Orchestration layer that breaks tasks into subtasks, dispatches them to the AI cursor, collects results, and triggers self-tests.
- **AI Cursor Abstraction**: Pluggable interface that can speak to different LLM or autonomous coding agents (e.g., OpenAI Assistants, Anthropic, local models). Default implementation ships with a stub executor for local development and a spec for real providers.
- **Self-Test Hub**: Executes unit/component/e2e suites as command pipelines defined per repo. Results are recorded into persistence and surfaced to the UI.
- **Persistence (PostgreSQL + JOOQ/ Spring Data JPA)**: Stores tasks, subtasks, execution logs, test artefacts, and daily summaries. A CSV exporter keeps a mirrored progress file for offline consumption.
- **Notification Channel (WebSocket + Email placeholder)**: Real-time progress updates to the browser, plus a hook for asynchronous channels (email/Slack) to be enabled later.
- **Observability**: Spring Boot Actuator metrics, OpenTelemetry traces (optional), centralized structured logging.

## Backend Architecture Details
- **Tech Stack**: Spring Boot 3.x, Java 21, Gradle (Kotlin DSL), Spring Data JPA, PostgreSQL (H2 profile for tests), Redis (Task queue), Testcontainers for integration tests, JUnit 5/Mockito, Cucumber for blackbox/contract tests.
- **Modules** (Gradle multi-module):
  - `server-core`: domain models, repositories, services, orchestrator.
  - `server-api`: REST controllers, DTOs, WebSocket endpoints, security config.
  - `server-testkits`: shared fixtures, test factories, testcontainers setup.

### Domain Model (core entities)
| Entity | Purpose |
| --- | --- |
| `AutomationRun` | Represents a high-level goal submission alongside objective, repo description, and aggregated job/task metadata. Tracks status (`PENDING`, `PLANNING`, `EXECUTING`, `VERIFYING`, `COMPLETED`, `FAILED`). |
| `ContextAttachment` | References repository metadata, git URL, branch, environment variables (reserved for future enhancements). |
| `SubTask` | Legacy domain entity for orchestrated pipelines. In file-driven mode, subtasks are loaded from the JSON snapshot rather than persisted. |
| `SelfTestSuite` | Configured test command (unit, component, blackbox, e2e). |
| `SelfTestExecution` | Result of running a suite for a subtask, including logs and pass/fail. |
| `ProgressSnapshot` | Daily summary persisted plus mirrored to CSV for offline review. |
| `NotificationEvent` | Audit of user-visible events (planning complete, subtask done, tests running, test failure, etc.). |

### Workflow
1. **Submit Task**: User provides title, objective, repo details, optional self-test commands, and a JSON array of jobs (each with unique ID, title, description).
2. **Context Storage**: Metadata is persisted so the same brief can be reused. No external orchestration is triggered automatically.
3. **Agent Execution**: Cursor (or another agent) runs within the IDE, writes progress to the agreed JSON file format, and keeps it up to date after each self-test.
4. **Snapshot Read**: When the UI or API requests run status, `FileRunSnapshot` parses the JSON, maps subtasks and notifications, and surfaces the latest status.
5. **Progress Export**: Users can download the same JSON path (or future CSV mirrors) for offline review.

- **Current mode**: manual/job-driven. Cursor (or any agent) executes within the IDE session, referencing the job list and completing manual tasks. No remote execution is performed by the backend.
- **Future mode**: the existing `CursorAutomationClient` abstraction remains available for reinstating automated planning/execution pipelines.

### Self-Test Execution Strategy
- Each repo run defines commands for: `unit`, `component`, `blackbox`, `e2e` (ex: `mvn test -Dgroups=unit`).
- The current implementation simulates command execution and captures logs, leaving a seam to swap in Testcontainers-backed runners.
- On failure, logs are attached to the subtask and surfaced to users through the UI + notification events.
- Tests are first-class citizens; the pipeline refuses to mark a subtask complete without a successful self-test.

### Persistence & CSV Export
- PostgreSQL schema still tracks run metadata, configured self-test commands, and historical snapshots.
- Subtask/test execution tables are retained for future orchestrated modes but are not populated in the file-driven workflow.
- CSV export endpoints emit job/task snapshots derived from the database (JSON today; optional CSV mirrors can be generated by agents).

### Security & Auth
- Initial release ships with API key authentication for internal use. Later iterations can integrate OAuth/OIDC.
- Rate limiting applied on planning/execution endpoints.
- Audit logging of major events with per-user traceability.

### Observability
- Spring Boot Actuator for health, metrics, log level management.
- Structured JSON logging (Logback) for downstream ingestion.
- Optional OpenTelemetry tracing hooks for cursor interactions.

## Frontend Architecture Details
- **Tech Stack**: React 18 + Vite, TypeScript, Zustand (state), React Query for data fetching, TailwindCSS for styling, Socket.IO client for realtime events.
- **Layout**: Dashboard view summarizing active automation runs, detail view for each run with subtask timeline, logs, and test status, plus configuration modal to define repo + test commands.
- **State Management**: React Query caches API data; Zustand handles local UI state (modals, preferences).
- **Routing**: React Router with main dashboard `/`, run detail `/runs/:id`, analytics `/analytics`.
- **Testing**: Vitest + React Testing Library (unit/component), Playwright for E2E hitting mock backend, Storybook for isolated component development (paired with Chromatic snapshot tests).

## Testing Strategy
| Level | Backend | Frontend | Cross-cutting |
| --- | --- | --- | --- |
| Unit | JUnit 5 + Mockito for services | Vitest for hooks/utils | Cursor client fakes |
| Component | Spring Boot slice tests; repository tests via Testcontainers | React Testing Library + MSW |  |
| Blackbox | Cucumber scenarios using RestAssured against running API | N/A | BDD specs for overall flow |
| E2E | Playwright (headless) hitting deployed stack or docker-compose | Playwright UI flows | End-to-end workflow via docker-compose harness |

## Deployment & DevOps
- **Configuration**: `.env` files for secrets, Spring profiles (`dev`, `test`, `prod`).
- **Containers**: Dockerfiles for backend and frontend; docker-compose stack with Postgres + Redis.
- **CI/CD**: GitHub Actions pipeline running lint, tests, and Playwright. On main branch, builds Docker images and pushes to registry.
- **Infrastructure Targets**: Kubernetes-ready manifests, but initial deployment via Docker Compose.

## Open Questions & Future Work
- Pluggable integration with additional automation agents (cursor, swarm, autogen).
- Human-in-the-loop overrides for failed self-tests.
- Integration with Git providers for automatic PR creation.
- Secrets & credentials management (Vault, SSM).
- Optimized cost tracking per run.
