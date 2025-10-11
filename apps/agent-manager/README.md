# Agent Manager

Agent Manager is an AI-driven automation platform that accepts a high-level task, repository context, and expected outcome, then orchestrates an autonomous "cursor" workflow to plan, execute, self-test, and report progress. The stack pairs a Spring Boot backend with a React frontend, providing end-to-end automation visibility including real-time notifications and CSV progress exports.

## Features
- Prompt manager that captures the goal, repo context, objective, expected result, and a list of jobs (each with a unique ID).
- Automatic generation of manual task briefs per job with a defined starting step and final step (update job status via API) ready for copy/paste into any agent.
- Job registry persisted in the database with statuses (`NOT_COMPLETED`, `IN_PROGRESS`, `COMPLETED`) and a REST API for agents to report progress.
- Two-tab workspace (Prompt Manager / Task Manager) so users can launch prompts and immediately access the derived task list.
- Context vault storing prompts and optional self-test commands for reuse across runs.
- React dashboard for launching runs, inspecting job boards, copying manual tasks, and reviewing activity feeds.

## Architecture
- **Backend**: Java 21, Spring Boot 3 (multi-module Gradle project: `server-core`, `server-api`, `server-testkits`).
- **Frontend**: React 18 + Vite, TypeScript, Tailwind-inspired custom styling.
- **Persistence**: PostgreSQL-ready via Spring Data JPA; H2 in-memory database for development/tests; CSV export for quick reporting.
- **Automation cursor**: ready to be re-enabled for future autonomous modes; current flow assumes manual/agent-driven execution.
- **Job/task modelling**: jobs stored in PostgreSQL via JPA, with manual task templates generated server-side for agents.
- **Self-tests**: `SelfTestCoordinator` simulates command execution and records pass/fail results (ready to be extended to real process execution).

See `docs/architecture.md` for a detailed breakdown of components, workflow, and future roadmap items.

## Getting Started
### Prerequisites
- Java 21+
- Node.js 20+
- npm or pnpm

### Backend
```bash
./gradlew bootRun --project-dir server/api
```
The API listens on `http://localhost:8099` and accepts requests without authentication out of the box (set `agent.security.api-key` if you need to re-enable header-based auth). For the UI’s copy-ready instructions, the origin defaults to the app host (e.g. Vite preview `http://localhost:4173`).

### Job Prompt Format
When creating a run, include a JSON array of jobs. Each job must declare a unique `id`, a `title`, and optionally a `description`:

```json
[
  { "id": "JOB-1", "title": "Draft release notes", "description": "Summarise key changes" },
  { "id": "JOB-2", "title": "QA sanity" }
]
```

Each job is stored with status `NOT_COMPLETED` and receives a manual task brief whose final instruction is to call the job status API.

### Job Status API
- `PUT /api/jobs/{jobId}/status` with body `{ "status": "IN_PROGRESS" | "COMPLETED" }`
- `GET /api/jobs` lists all jobs (aggregated across runs).
- `GET /api/runs/{runId}/tasks` returns the copy-ready manual tasks generated for that run.

### Frontend
```bash
cd web
npm run dev
```
The UI is served from `http://localhost:5173` and proxies API calls directly to the backend.

### Environment Variables
- `VITE_API_BASE_URL`: Frontend API base URL (default resolves to the current origin, falling back to `http://localhost:4173`).
- `VITE_API_KEY`: API key forwarded with requests (default `dev-api-key`).

## Testing
| Layer | Command | Notes |
| --- | --- | --- |
| Backend unit/integration | `./gradlew test` | Runs JUnit 5 suites (controller tests cover job creation and status transitions). |
| Frontend unit/component | `npm run test -- --run` | Executes Vitest + Testing Library checks. |
| Browser E2E | `npm run test:e2e` | Playwright script intercepts API calls to validate UX flow (requires `npm install` and Playwright deps). |
| API blackbox | `npm run test:blackbox` | Playwright request fixture hits live API; skips automatically if the backend is unreachable. |

> Playwright E2E tests rely on stubbed network routes. Real backends can be targeted by removing the routing overrides.

## Project Structure
```
agent-manager/
├── build.gradle.kts
├── settings.gradle.kts
├── docs/
│   └── architecture.md
├── server/
│   ├── api/        # Spring Boot application & controllers
│   ├── core/       # Domain models, services, orchestration logic
│   └── testkits/   # Shared testing utilities (Testcontainers, RestAssured hooks)
└── web/
    ├── src/
    │   ├── components/
    │   ├── services/
    │   └── types/
    └── tests/
        ├── e2e/
        └── blackbox/
```

## Next Steps
- Implement real process execution for test suites (replace simulator with Testcontainers-based runners).
- Add WebSocket push integration to the UI for live notifications.
- Extend cursor client with actual LLM backend implementations (OpenAI, Anthropic, etc.).
- Wire up persistent storage (PostgreSQL/Redis) and Git provider integrations for multi-run history.

## Convenience Scripts
- `scripts/dev.sh`: starts the Spring Boot API and React dev server together.
- `scripts/test.sh`: runs backend tests, frontend unit/component tests, and attempts Playwright suites.
- `scripts/build-and-open.sh`: builds backend + frontend, starts Vite preview on `http://localhost:4173`, and opens it in Google Chrome.

Run scripts with `./scripts/<name>.sh`.
