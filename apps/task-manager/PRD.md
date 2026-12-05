# Agent Manager PRD

## 1. Product Overview
Agent Manager provides a lightweight control plane that allows human operators to orchestrate automation runs, review job status, and track manual intervention tasks through a simple web interface. The application targets everyone who need to coordinate tasks.

## 2. Goals & Non-Goals
### Goals
- Capture high-level automation runs with structured job definitions.
- Surface job state transitions and manual task instructions to human agents.
- Provide a portable backend that persists run data via CSV (local-first) while exposing REST APIs for integration.
- Allow operators to update job status through UI or curl commands.

### Non-Goals
- Running or validating automation code directly within the app.
- Providing multi-tenant access control or user management.
- Delivering rich analytics beyond snapshots downloadable as JSON.

## 3. User Personas
- **Automation Lead**: Defines new automation runs and monitors progress. Needs quick visibility into jobs and manual tasks.
- **Manual Agent / Knowledge Worker**: Executes tasks (technical or otherwise) produced by the system and updates completion state.
- **Project Manager**: Organizes recurring or ad-hoc tasks, tracks milestones, and reviews progress for teams across disciplines.
- **Individual Contributor**: Uses the tool to plan daily/weekly/monthly work, record milestones, and maintain accountability.
- **Integration Engineer**: Consumes the REST APIs to plug the system into external automation or productivity pipelines.

## 4. Key Use Cases
1. **Create task run / automation run**
   - User pastes `[TASK-ID]Task description` lines in Prompt Manager.
   - System creates a run with structured jobs and manual tasks; run appears in Task Manager.
2. **Monitor progress & milestones**
   - User selects a run from Task Manager to view job cards, manual tasks, and status. Runs can represent daily, weekly, monthly, or project-based milestones.
3. **Update job status**
   - User copies the generated curl snippet or uses the UI to mark a job as `IN_PROGRESS` or `COMPLETED`, maintaining status visibility for any discipline.
4. **Execute manual task**
   - Agent follows instructions within Task Manager, runs the provided curl commands to record state, and optionally deletes/archives the manual task once done.
5. **Track personal or team milestones**
   - Individuals or teams create recurring runs (daily standups, monthly goals) and use status updates/manual tasks to document accomplishments.
6. **Export progress snapshot**
   - User clicks “Export Snapshot JSON” to produce a run snapshot for auditing, retrospectives, or sharing with stakeholders.

## 5. Functional Requirements
- Frontend must fetch run IDs (`GET /api/runs/ids`), run details (`GET /api/runs/{id}`), job list, and manual tasks.
- Prompt Manager must persist the latest prompt text while ensuring backend availability.
- Task Manager dropdown should always display available runs even if backend restarts (via CSV persistence).
- Manual tasks list must show exact curl instructions for status updates.
- Backend must persist runs/jobs/manual tasks into CSV files for durability between restarts.
- New URLs:
  - `GET /api/runs/ids`
  - `GET /api/runs/summaries`
  - `GET /api/runs/{id}/tasks`
  - Job status update `PUT /api/jobs/{jobId}/status` (unchanged but must write to CSV).

## 6. Non-Functional Requirements
- Local-first persistence: uses `automation_runs.csv`, `automation_jobs.csv`, `manual_tasks.csv` under `server/api/data/`.
- Must run without external DB dependencies.
- APIs should respond in <300 ms under typical local load.
- Scripts (`start-all.sh`, `stop-all.sh`, etc.) should manage backend/frontend lifecycle reliably on port 8099/4174.

## 7. UI Requirements
- Prompt Manager tab: textarea, error messaging scoped to prompt
- Task Manager tab: run dropdown (title fallback to run ID), job cards, manual tasks with copy/delete actions, error messaging scoped to tasks.
- Handle empty states gracefully (no runs, no jobs, no manual tasks).

## 8. Data Model & Persistence
- CSV schema
  - `automation_runs.csv`: id, title, repoUrl, objective, repoDescription, expectedResult, status, createdAt, updatedAt.
  - `automation_jobs.csv`: id, runId, jobIdentifier, title, description, status, createdAt, updatedAt.
  - `manual_tasks.csv`: id, runId, jobId, sequenceIndex, startingStep, finalStep, instructions, createdAt, updatedAt.
- CSV stores exposed via Spring services for create/read/update/delete flows.

## 9. API Summary
| Endpoint | Method | Description |
| --- | --- | --- |
| `/api/runs` | POST | Create automation run |
| `/api/runs/{id}` | GET | Run details |
| `/api/runs/ids` | GET | List run IDs |
| `/api/runs/summaries` | GET | Run summaries |
| `/api/runs/{id}/jobs` | GET | Jobs for run |
| `/api/runs/{id}/tasks` | GET | Manual tasks for run |
| `/api/jobs/{jobId}/status` | PUT | Update job status |
| `/api/tasks/{taskId}` | GET/PUT/DELETE | Manual task CRUD |
| `/api/runs/{id}/export-progress` | POST | Export snapshot |

## 10. Scripts & Tooling
- `scripts/start-all.sh` launches backend (port 8099) and Vite preview (4174) with browser auto-open.
- `scripts/stop-all.sh` kills tracked processes and anything bound to port 8099.
- `start-backend.sh`, `start-frontend.sh` allow modular control.

## 11. Testing Strategy
- Backend: JUnit tests covering automation run creation, manual task CRUD, run IDs and summaries.
- Frontend: Vitest suite for PromptManagerView, ensuring fetch mocks and new flow.
- Bruno collection under `bruno/agent-manager` covers API manual testing (create run, list jobs, manual task CRUD).

## 12. Open Questions / Future Enhancements
- Multi-user authentication & access control.
- Migration from CSV to embedded database (SQLite/Postgres).
- Real-time updates via WebSocket.
- Integration of automation execution logs/metrics.
