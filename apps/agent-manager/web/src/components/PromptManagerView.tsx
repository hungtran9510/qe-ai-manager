import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  API_BASE_URL,
  createAutomationRun,
  deleteManualTask,
  fetchAutomationRun,
  fetchJobs,
  fetchManualTasks,
  fetchNotifications,
  fetchRunIds,
  triggerExport,
} from '../services/api'
import type {
  AutomationRun,
  JobDefinitionInput,
  JobSummary,
  ManualTaskSummary,
  NotificationEvent,
} from '../types/automation'
import './PromptManagerView.css'

const SELECTED_RUN_STORAGE_KEY = 'agent-manager:selected-run'

const initialPromptValue =
  '[TASK-05-Oct-2025-20-02]create a java sample.\n[TASK-05-Oct-2025-20-03]create a python sample.'

const pollingStatuses = new Set<AutomationRun['status']>(['PLANNING', 'EXECUTING', 'VERIFYING'])

type PromptFormState = {
  jobPrompt: string
}

type RunOption = {
  id: string
  title: string
  status: AutomationRun['status']
  createdAt: string
  updatedAt: string
}

const buildStatusCurl = (baseUrl: string, jobId: string, status: JobSummary['status']) =>
  `curl -X PUT "${baseUrl}/api/jobs/${jobId}/status" -H "Content-Type: application/json" -d '{"status":"${status}"}'`

const formatTaskPrompt = (task: ManualTaskSummary, baseUrl: string) => {
  const startCurl = buildStatusCurl(baseUrl, task.jobId, 'IN_PROGRESS')
  const completeCurl = buildStatusCurl(baseUrl, task.jobId, 'COMPLETED')
  return [
    `[${task.jobId}] ${task.instructions}`,
    'Before starting the work run:',
    startCurl,
    '',
    'After completing the work run:',
    completeCurl,
  ].join('\n')
}

const parseJobs = (input: string): JobDefinitionInput[] => {
  const lines = input
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)

  if (lines.length === 0) {
    throw new Error('Enter at least one task line like [JOB-ID]Do something')
  }

  return lines.map((line) => {
    const match = line.match(/^\[(.+?)\]\s*(.+)$/)
    if (!match) {
      throw new Error(`Malformed task line: "${line}". Expected format: [JOB-ID]Task description`)
    }
    const [, id, title] = match
    return { id: id.trim(), title: title.trim(), description: undefined }
  })
}

export function PromptManagerView() {
  const [form, setForm] = useState<PromptFormState>({ jobPrompt: initialPromptValue })
  const [activeTab, setActiveTab] = useState<'prompt' | 'tasks'>('prompt')
  const [runOptions, setRunOptions] = useState<RunOption[]>([])
  const [selectedRunId, setSelectedRunId] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null
    return window.localStorage.getItem(SELECTED_RUN_STORAGE_KEY)
  })
  const [run, setRun] = useState<AutomationRun | null>(null)
  const [jobs, setJobs] = useState<JobSummary[]>([])
  const [tasks, setTasks] = useState<ManualTaskSummary[]>([])
  const [notifications, setNotifications] = useState<NotificationEvent[]>([])
  const [progressPath, setProgressPath] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [promptError, setPromptError] = useState<string | null>(null)
  const [taskError, setTaskError] = useState<string | null>(null)
  const [copiedTaskId, setCopiedTaskId] = useState<string | null>(null)

  const apiBase = useMemo(() => API_BASE_URL, [])

  const storeSelectedRunId = useCallback((runId: string | null) => {
    if (typeof window === 'undefined') return
    if (runId) {
      window.localStorage.setItem(SELECTED_RUN_STORAGE_KEY, runId)
    } else {
      window.localStorage.removeItem(SELECTED_RUN_STORAGE_KEY)
    }
  }, [])

  const refreshRunState = useCallback(
    async (runId: string) => {
      try {
        const [freshRun, jobSummaries, manualTaskSummaries, events] = await Promise.all([
          fetchAutomationRun(runId),
          fetchJobs(runId),
          fetchManualTasks(runId),
          fetchNotifications(runId),
        ])
        setRun(freshRun)
        setJobs(jobSummaries)
        setTasks(manualTaskSummaries)
        setNotifications(events)
        setTaskError(null)
        setRunOptions((prev) => {
          const existing = prev.find((option) => option.id === runId)
          const updatedOption: RunOption = {
            id: freshRun.id,
            title: freshRun.title,
            status: freshRun.status,
            createdAt: freshRun.createdAt,
            updatedAt: freshRun.updatedAt,
          }
          if (!existing) {
            return [...prev, updatedOption]
          }
          return prev.map((option) => (option.id === runId ? updatedOption : option))
        })
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to load run details'
        setTaskError(message)
      }
    },
    [],
  )

  const loadRunOptions = useCallback(async () => {
    try {
      const ids = await fetchRunIds()
      if (ids.length === 0) {
        setRunOptions([])
        setSelectedRunId(null)
        setTaskError(null)
        return
      }

      setRunOptions((prev) => {
        const now = new Date().toISOString()
        const options = ids.map((id) => {
          const existing = prev.find((option) => option.id === id)
          return (
            existing ?? {
              id,
              title: id,
              status: 'PENDING' as AutomationRun['status'],
              createdAt: now,
              updatedAt: now,
            }
          )
        })
        if (!selectedRunId || !options.some((option) => option.id === selectedRunId)) {
          setSelectedRunId(options[0]?.id ?? null)
        }
        return options
      })
      setTaskError(null)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load runs'
      setTaskError(message)
    }
  }, [selectedRunId])

  useEffect(() => {
    loadRunOptions().catch((err) => console.error('Failed to load runs', err))
  }, [loadRunOptions])

  useEffect(() => {
    if (activeTab === 'tasks') {
      loadRunOptions().catch((err) => console.error('Failed to refresh run summaries', err))
      if (selectedRunId) {
        refreshRunState(selectedRunId).catch((err) => console.error('Failed to refresh run', err))
      }
    }
  }, [activeTab, loadRunOptions, refreshRunState, selectedRunId])

  useEffect(() => {
    if (!selectedRunId) {
      storeSelectedRunId(null)
      return
    }
    storeSelectedRunId(selectedRunId)
    refreshRunState(selectedRunId).catch((err) => {
      console.error('Failed to refresh run', err)
      const message = err instanceof Error ? err.message : 'Failed to load run details'
      setTaskError(message)
    })
  }, [refreshRunState, selectedRunId, storeSelectedRunId])

  useEffect(() => {
    if (!run || !selectedRunId) {
      return
    }
    if (!pollingStatuses.has(run.status)) {
      return
    }
    const interval = setInterval(() => {
      refreshRunState(selectedRunId).catch((err) => console.error('Failed to refresh run state', err))
    }, 3_000)
    return () => clearInterval(interval)
  }, [refreshRunState, run, selectedRunId])

  const updateField = useCallback((event: React.ChangeEvent<HTMLTextAreaElement>) => {
    setForm({ jobPrompt: event.target.value })
  }, [])

  const handleSubmit = useCallback(
    async (event: React.FormEvent) => {
      event.preventDefault()
      setIsSubmitting(true)
      setPromptError(null)
      try {
        const jobDefinitions = parseJobs(form.jobPrompt)
        const payload = {
          title: `Automation Run ${new Date().toISOString()}`,
          repoUrl: 'https://placeholder.repo/automation',
          objective: 'Execute listed tasks',
          expectedResult: 'All tasks completed',
          repoDescription: undefined,
          jobs: jobDefinitions,
          testCommands: {
            unit: undefined,
            component: undefined,
            blackbox: undefined,
            e2e: undefined,
          },
        }
        const created = await createAutomationRun(payload)
        setRun(created)
        setJobs(created.jobs)
        setTasks(created.tasks)
        setNotifications([])
        setTaskError(null)
        setRunOptions((prev) => {
          const filtered = prev.filter((option) => option.id !== created.id)
          return [
            ...filtered,
            {
              id: created.id,
              title: created.title,
              status: created.status,
              createdAt: created.createdAt,
              updatedAt: created.updatedAt,
            },
          ]
        })
        setSelectedRunId(created.id)
        storeSelectedRunId(created.id)
        setActiveTab('tasks')
        setProgressPath(null)
        await refreshRunState(created.id).catch((err) => console.error('Failed to refresh created run', err))
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to create automation run'
        setPromptError(message)
      } finally {
        setIsSubmitting(false)
      }
    },
    [form.jobPrompt, refreshRunState, storeSelectedRunId],
  )

  const handleExportProgress = useCallback(async () => {
    if (!selectedRunId) return
    try {
      const path = await triggerExport(selectedRunId)
      setProgressPath(path)
      setTaskError(null)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to export progress'
      setTaskError(message)
    }
  }, [selectedRunId])

  const handleCopyTask = useCallback(async (task: ManualTaskSummary) => {
    const text = formatTaskPrompt(task, apiBase)
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text)
      } else {
        const fallback = document.createElement('textarea')
        fallback.value = text
        document.body.appendChild(fallback)
        fallback.select()
        document.execCommand('copy')
        document.body.removeChild(fallback)
      }
      setCopiedTaskId(task.id)
      setTimeout(() => setCopiedTaskId(null), 2000)
    } catch (err) {
      console.error('Copy failed', err)
      setTaskError('Unable to copy task to clipboard')
    }
  }, [apiBase])

  const handleDeleteTask = useCallback(
    async (task: ManualTaskSummary) => {
      if (!selectedRunId) return
      try {
        await deleteManualTask(task.id)
        await refreshRunState(selectedRunId)
      } catch (err) {
        console.error('Failed to delete task', err)
        const message = err instanceof Error ? err.message : 'Failed to delete manual task'
        setTaskError(message)
      }
    },
    [refreshRunState, selectedRunId],
  )

  const selectedSummary = runOptions.find((summary) => summary.id === selectedRunId) || null
  const statusLabel = run?.status ?? selectedSummary?.status ?? 'IDLE'

  return (
    <section className="prompt-manager">
      <div className="tab-bar">
        <button
          type="button"
          className={activeTab === 'prompt' ? 'active' : ''}
          onClick={() => setActiveTab('prompt')}
        >
          Prompt Manager
        </button>
        <button
          type="button"
          className={activeTab === 'tasks' ? 'active' : ''}
          onClick={() => setActiveTab('tasks')}
        >
          Task Manager
        </button>
      </div>

      {activeTab === 'prompt' ? (
        <form className="prompt-form" onSubmit={handleSubmit}>
          <header>
            <h2>Prompt Manager</h2>
            <p className="description">
              Paste each task on a new line using the format <code>[TASK-ID]Task description</code>. Launching will
              split them into trackable jobs in the Task Manager tab.
            </p>
          </header>
          <label>
            Task Prompt (e.g. [TASK-ID]description per line)
            <textarea
              value={form.jobPrompt}
              onChange={updateField}
              rows={5}
              placeholder={'[TASK-05-Oct-2025-20-02]create a java sample.'}
              required
            />
            <span className="helper">
              Format: <code>[TASK-ID]Task description</code>. Each line becomes a job starting in the Task Manager tab.
            </span>
          </label>
          {promptError && <p className="error">{promptError}</p>}
          <div className="actions">
            <button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Launching…' : 'Launch Automation'}
            </button>
          </div>
        </form>
      ) : (
        <TaskManagerTab
          run={run}
          runOptions={runOptions}
          selectedRunId={selectedRunId}
          statusLabel={statusLabel}
          jobs={jobs}
          tasks={tasks}
          notifications={notifications}
          progressPath={progressPath}
          isSubmitting={isSubmitting}
          copiedTaskId={copiedTaskId}
          onCopyTask={handleCopyTask}
          onDeleteTask={handleDeleteTask}
          onExport={handleExportProgress}
          onSelectRun={(value) => setSelectedRunId(value ?? null)}
          taskError={taskError}
          apiBase={apiBase}
        />
      )}
    </section>
  )
}

type TaskManagerTabProps = {
  run: AutomationRun | null
  runOptions: RunOption[]
  selectedRunId: string | null
  statusLabel: string
  jobs: JobSummary[]
  tasks: ManualTaskSummary[]
  notifications: NotificationEvent[]
  progressPath: string | null
  isSubmitting: boolean
  copiedTaskId: string | null
  onCopyTask: (task: ManualTaskSummary) => Promise<void> | void
  onDeleteTask: (task: ManualTaskSummary) => Promise<void> | void
  onExport: () => Promise<void> | void
  onSelectRun: (runId: string | null) => void
  taskError: string | null
  apiBase: string
}

function TaskManagerTab({
  run,
  runOptions,
  selectedRunId,
  statusLabel,
  jobs,
  tasks,
  notifications,
  progressPath,
  isSubmitting,
  copiedTaskId,
  onCopyTask,
  onDeleteTask,
  onExport,
  onSelectRun,
  taskError,
  apiBase,
}: TaskManagerTabProps) {
  const jobStatusLabel = (status: JobSummary['status']) => {
    const map: Record<JobSummary['status'], string> = {
      NOT_COMPLETED: 'TO-DO',
      IN_PROGRESS: 'IN PROGRESS',
      COMPLETED: 'COMPLETED',
    }
    return map[status]
  }

  const selectedSummary = runOptions.find((summary) => summary.id === selectedRunId) || null
  const hasRuns = runOptions.length > 0

  return (
    <div className="run-status">
      <header className="run-header">
        <div>
          <h3>{run?.title ?? selectedSummary?.title ?? 'Select a run'}</h3>
          <p className="status">Current status: {statusLabel}</p>
        </div>
        <div className="run-actions">
          <label>
            Run
            <select
              value={selectedRunId ?? ''}
              onChange={(event) => onSelectRun(event.target.value || null)}
              disabled={!hasRuns}
            >
              {!hasRuns ? (
                <option value="" disabled>
                  No runs available
                </option>
              ) : null}
              {runOptions.map((summary) => (
                <option key={summary.id} value={summary.id}>
                  {summary.title}
                </option>
              ))}
            </select>
          </label>
          <button onClick={onExport} disabled={isSubmitting || !selectedRunId}>
            Export Snapshot JSON
          </button>
        </div>
      </header>
      {progressPath && <p className="progress-path">Progress exported to {progressPath}</p>}

      <section className="job-board">
        <h4>Jobs</h4>
        {jobs.length === 0 ? (
          <p className="empty">No jobs registered yet.</p>
        ) : (
          <ul className="job-cards">
            {jobs.map((job) => (
              <li key={job.id} data-status={job.status}>
                <header>
                  <span className="badge">[{job.jobId}]</span>
                  <strong>{jobStatusLabel(job.status)}</strong>
                </header>
                <p className="title">{job.title}</p>
                <p className="meta">{job.description || 'No description provided.'}</p>
              </li>
            ))}
          </ul>
        )}
        <p className="api-hint">
          Agents can update status via: <code>PUT /api/jobs/&lt;jobId&gt;/status</code> with body{' '}
          <code>{'{ "status": "IN_PROGRESS" | "COMPLETED" }'}</code>.
        </p>
      </section>

      <section className="manual-task-list">
        <h4>Manual Tasks</h4>
        {selectedRunId && taskError && <p className="error">{taskError}</p>}
        {tasks.length === 0 ? (
          <p className="empty">No manual tasks generated yet.</p>
        ) : (
          <ul>
            {tasks.map((task, index) => {
              const instructionText = formatTaskPrompt(task, apiBase)
              return (
                <li key={task.id}>
                  <div className="manual-task">
                    <header>
                      <span className="badge">#{index + 1}</span>
                      <div>
                        <p className="title">Job {task.jobId}</p>
                      </div>
                    </header>
                    <pre>{instructionText}</pre>
                    <div className="task-actions">
                      <button onClick={() => onCopyTask(task)}>
                        {copiedTaskId === task.id ? 'Copied!' : 'Copy Task'}
                      </button>
                      <button type="button" onClick={() => onDeleteTask(task)}>
                        Delete
                      </button>
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      <NotificationFeed notifications={notifications} />
    </div>
  )
}

type NotificationProps = {
  notifications: NotificationEvent[]
}

function NotificationFeed({ notifications }: NotificationProps) {
  if (!notifications.length) {
    return null
  }
  return (
    <section className="notifications">
      <h4>Activity Feed</h4>
      <ul>
        {notifications.map((notification) => (
          <li key={notification.id}>
            <span className="time">{new Date(notification.createdAt).toLocaleTimeString()}</span>
            <span className="message">{notification.message}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}
