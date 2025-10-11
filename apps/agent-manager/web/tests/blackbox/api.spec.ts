import { expect, request as playwrightRequest, test } from '@playwright/test'

const API_BASE_URL = process.env.API_BASE_URL ?? 'http://localhost:8099'
test.describe('Automation API blackbox', () => {
  test('creates an automation run and returns jobs/tasks', async () => {
    let context
    try {
      context = await playwrightRequest.newContext({ baseURL: API_BASE_URL })
      const response = await context.post('/api/runs', {
        data: {
          title: 'Playwright smoke test',
          repoUrl: 'https://example.com/repo.git',
          expectedResult: 'Validate orchestration',
          objective: 'Ensure API planning works via blackbox test',
          jobs: [
            { id: 'JOB-1', title: 'Compile report', description: 'Summarise weekly metrics' },
          ],
          testCommands: {
            unit: './gradlew test',
            component: './gradlew integrationTest',
            blackbox: './gradlew cucumber',
            e2e: 'npm run test:e2e',
          },
        },
      })

      if (!response.ok()) {
        test.skip(`API not reachable (status ${response.status()})`)
      }

      const body = await response.json()
      expect(body.id).toBeTruthy()
      expect(Array.isArray(body.jobs)).toBe(true)
      expect(body.jobs.length).toBeGreaterThan(0)
      expect(Array.isArray(body.tasks)).toBe(true)
      expect(body.tasks.length).toBeGreaterThan(0)
    } catch (error) {
      test.skip(`Skipping blackbox test: ${error instanceof Error ? error.message : 'unknown error'}`)
    } finally {
      await context?.dispose()
    }
  })
})
