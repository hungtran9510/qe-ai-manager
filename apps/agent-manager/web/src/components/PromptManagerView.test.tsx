import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { vi } from 'vitest'
import { PromptManagerView } from './PromptManagerView'

vi.mock('../services/api', () => ({
  API_BASE_URL: 'http://localhost:8099',
  createAutomationRun: vi.fn(),
  fetchAutomationRun: vi.fn(),
  fetchNotifications: vi.fn(),
  triggerExport: vi.fn(),
  fetchJobs: vi.fn(),
  fetchManualTasks: vi.fn(),
  fetchRunIds: vi.fn(),
  updateJobStatus: vi.fn(),
  deleteManualTask: vi.fn(),
}))

const api = await import('../services/api')

const sampleRun = {
  id: 'run-1',
  title: 'Automation Run sample',
  status: 'COMPLETED',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  jobs: [
    {
      id: 'job-entity-1',
      jobId: 'TASK-05-Oct-2025-20-02',
      title: 'create a java sample.',
      description: null,
      status: 'NOT_COMPLETED',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ],
  tasks: [
    {
      id: 'task-1',
      jobId: 'TASK-05-Oct-2025-20-02',
      sequenceIndex: 0,
      startingStep: 'Review job TASK-05-Oct-2025-20-02',
      finalStep: 'PUT /api/jobs/TASK-05-Oct-2025-20-02/status with status=COMPLETED',
      instructions: 'create a java sample.',
    },
  ],
}

const notifications = [
  {
    id: 'event-1',
    type: 'RUN_CREATED',
    message: 'Automation run created',
    createdAt: new Date().toISOString(),
  },
]

describe('PromptManagerView', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    Object.assign(navigator, {
      clipboard: {
        writeText: vi.fn().mockResolvedValue(undefined),
      },
    })
    window.localStorage.clear()
  })

  it('submits payload, renders run details, and exports progress', async () => {
    ;(api.fetchRunIds as ReturnType<typeof vi.fn>).mockResolvedValue(['run-1'])
    ;(api.createAutomationRun as ReturnType<typeof vi.fn>).mockResolvedValue(sampleRun)
    ;(api.fetchAutomationRun as ReturnType<typeof vi.fn>).mockResolvedValue(sampleRun)
    ;(api.fetchJobs as ReturnType<typeof vi.fn>).mockResolvedValue(sampleRun.jobs)
    ;(api.fetchManualTasks as ReturnType<typeof vi.fn>).mockResolvedValue(sampleRun.tasks)
    ;(api.fetchNotifications as ReturnType<typeof vi.fn>).mockResolvedValue(notifications)
    ;(api.triggerExport as ReturnType<typeof vi.fn>).mockResolvedValue('/tmp/progress.json')

    render(<PromptManagerView />)

    fireEvent.click(screen.getByRole('button', { name: /task manager/i }))
    await waitFor(() => expect(api.fetchRunIds).toHaveBeenCalled())
    await waitFor(() => expect(api.fetchAutomationRun).toHaveBeenCalledWith('run-1'))

    fireEvent.change(screen.getByLabelText(/Task Prompt/i), {
      target: {
        value: '[TASK-05-Oct-2025-20-02]create a java sample.\n[TASK-05-Oct-2025-20-03]create a python sample.',
      },
    })

    fireEvent.click(screen.getByRole('button', { name: /launch automation/i }))

    await waitFor(() => expect(api.createAutomationRun).toHaveBeenCalled())
    const payload = (api.createAutomationRun as ReturnType<typeof vi.fn>).mock.calls[0][0]
    expect(payload.jobs).toHaveLength(2)
    expect(payload.jobs[0]).toMatchObject({ id: 'TASK-05-Oct-2025-20-02', title: 'create a java sample.' })

    const taskTabButton = await screen.findByRole('button', { name: /Task Manager/i })
    expect(taskTabButton).not.toBeDisabled()

    expect(await screen.findByText(/Current status: COMPLETED/)).toBeInTheDocument()
    expect(screen.getByText('[TASK-05-Oct-2025-20-02]')).toBeInTheDocument()
    expect(screen.getByText(/Copy Task/)).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: /delete/i })[0]).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /export snapshot json/i }))
    await waitFor(() => expect(api.triggerExport).toHaveBeenCalledWith('run-1'))
    expect(await screen.findByText(/Progress exported to/)).toBeInTheDocument()
  })
})
