import type {
  AutomationRun,
  CreateRunPayload,
  JobStatus,
  JobSummary,
  ManualTaskSummary,
  NotificationEvent,
} from '../types/automation'

export type ManualTaskCreatePayload = {
  jobId: string
  sequenceIndex: number
  startingStep: string
  finalStep: string
  instructions: string
}

export type ManualTaskUpdatePayload = Omit<ManualTaskCreatePayload, 'jobId'>

const DEV_SERVER_PORTS = new Set(['4173', '4174', '5173', '3000', '3001'])
const DEFAULT_API_PORT = '8099'

export const resolveBaseUrl = () => {
  if (import.meta.env.VITE_API_BASE_URL) {
    return import.meta.env.VITE_API_BASE_URL
  }

  if (typeof window !== 'undefined' && window.location?.origin) {
    const { protocol, hostname, port } = window.location
    if (port && DEV_SERVER_PORTS.has(port)) {
      return `${protocol}//${hostname}:${DEFAULT_API_PORT}`
    }
    return window.location.origin
  }

  return `http://localhost:${DEFAULT_API_PORT}`
}

export const API_BASE_URL = resolveBaseUrl()

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init.headers ?? {}),
    },
  })

  if (!response.ok) {
    const text = await response.text()
    throw new Error(text || response.statusText)
  }
  if (response.status === 204) {
    return undefined as T
  }
  return (await response.json()) as T
}

export async function createAutomationRun(payload: CreateRunPayload): Promise<AutomationRun> {
  return request<AutomationRun>('/api/runs', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function fetchAutomationRun(runId: string): Promise<AutomationRun> {
  return request<AutomationRun>(`/api/runs/${runId}`)
}

export async function fetchNotifications(runId: string): Promise<NotificationEvent[]> {
  return request<NotificationEvent[]>(`/api/runs/${runId}/notifications`)
}

export async function triggerExport(runId: string): Promise<string> {
  const result = await request<{ path: string }>(`/api/runs/${runId}/export-progress`, {
    method: 'POST',
  })
  return result.path
}

export async function fetchJobs(runId: string): Promise<JobSummary[]> {
  return request<JobSummary[]>(`/api/runs/${runId}/jobs`)
}

export async function fetchManualTasks(runId: string): Promise<ManualTaskSummary[]> {
  return request<ManualTaskSummary[]>(`/api/runs/${runId}/tasks`)
}

export async function updateJobStatus(jobId: string, status: JobStatus): Promise<JobSummary> {
  return request<JobSummary>(`/api/jobs/${jobId}/status`, {
    method: 'PUT',
    body: JSON.stringify({ status }),
  })
}

export async function fetchRunIds(): Promise<string[]> {
  return request<string[]>(`/api/runs/ids`)
}

export async function createManualTask(
  runId: string,
  payload: ManualTaskCreatePayload,
): Promise<ManualTaskSummary> {
  return request<ManualTaskSummary>(`/api/runs/${runId}/tasks`, {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function getManualTask(taskId: string): Promise<ManualTaskSummary> {
  return request<ManualTaskSummary>(`/api/tasks/${taskId}`)
}

export async function updateManualTask(
  taskId: string,
  payload: ManualTaskUpdatePayload,
): Promise<ManualTaskSummary> {
  return request<ManualTaskSummary>(`/api/tasks/${taskId}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

export async function deleteManualTask(taskId: string): Promise<void> {
  await request<void>(`/api/tasks/${taskId}`, {
    method: 'DELETE',
  })
}
