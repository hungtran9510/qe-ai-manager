import { expect, test } from '@playwright/test'

const runResponse = {
  id: 'run-1',
  title: 'Daily automation',
  repoUrl: 'https://example.com/repo.git',
  objective: 'Automate the repo',
  repoDescription: 'Monorepo',
  expectedResult: 'Result',
  status: 'COMPLETED',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  jobs: [
    {
      id: 'job-entity-1',
      jobId: 'JOB-1',
      title: 'Compile report',
      description: 'Summarise weekly metrics',
      status: 'NOT_COMPLETED',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ],
  tasks: [
    {
      id: 'task-1',
      jobId: 'JOB-1',
      sequenceIndex: 0,
      startingStep: 'Review job JOB-1',
      finalStep: 'Call PUT /api/jobs/JOB-1/status',
      instructions: '1. Do something',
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

test('user can launch an automation run and view results', async ({ page }) => {
  await page.route('**/api/runs', async (route, request) => {
    if (request.method() === 'POST') {
      await route.fulfill({ json: runResponse })
    } else {
      await route.fulfill({ json: runResponse })
    }
  })

  await page.route('**/api/runs/run-1', async (route) => {
    await route.fulfill({ json: runResponse })
  })

  await page.route('**/api/runs/run-1/jobs', async (route) => {
    await route.fulfill({ json: runResponse.jobs })
  })

  await page.route('**/api/runs/run-1/tasks', async (route) => {
    await route.fulfill({ json: runResponse.tasks })
  })

  await page.route('**/api/runs/run-1/notifications', async (route) => {
    await route.fulfill({ json: notifications })
  })

  await page.route('**/api/runs/run-1/export-progress', async (route) => {
    await route.fulfill({ json: { path: '/tmp/progress.json' } })
  })

  await page.goto('/')

  await page
    .getByLabel('Task Prompt')
    .fill('[TASK-05-Oct-2025-20-02]create a java sample.\n[TASK-05-Oct-2025-20-03]create a python sample.')

  await page.getByRole('button', { name: 'Launch Automation' }).click()

  await expect(page.getByText('Current status: COMPLETED')).toBeVisible()
  await expect(page.getByText('[TASK-05-Oct-2025-20-02]')).toBeVisible()
  await expect(page.getByText('Copy Task')).toBeVisible()
  await expect(page.getByText('Automation run created')).toBeVisible()

  await page.getByRole('button', { name: 'Export Snapshot JSON' }).click()
  await expect(page.getByText('Progress exported to /tmp/progress.json')).toBeVisible()
})
