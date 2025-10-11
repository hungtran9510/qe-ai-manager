export type AutomationRunStatus = 'PENDING' | 'PLANNING' | 'EXECUTING' | 'VERIFYING' | 'COMPLETED' | 'FAILED'

export type JobStatus = 'NOT_COMPLETED' | 'IN_PROGRESS' | 'COMPLETED'

export interface JobSummary {
  id: string
  jobId: string
  title: string
  description: string | null
  status: JobStatus
  createdAt: string
  updatedAt: string
}

export interface ManualTaskSummary {
  id: string
  jobId: string
  sequenceIndex: number
  startingStep: string
  finalStep: string
  instructions: string
}

export interface AutomationRun {
  id: string
  title: string
  repoUrl: string
  objective: string
  repoDescription: string | null
  expectedResult: string
  status: AutomationRunStatus
  createdAt: string
  updatedAt: string
  jobs: JobSummary[]
  tasks: ManualTaskSummary[]
}

export interface AutomationRunSummary {
  id: string
  title: string
  status: AutomationRunStatus
  createdAt: string
  updatedAt: string
}

export type SelfTestType = 'UNIT' | 'COMPONENT' | 'BLACKBOX' | 'E2E'

export interface NotificationEvent {
  id: string
  type:
    | 'RUN_CREATED'
    | 'PLANNING_FINISHED'
    | 'SUBTASK_COMPLETED'
    | 'SUBTASK_FAILED'
    | 'SELF_TEST_STARTED'
    | 'SELF_TEST_PASSED'
    | 'SELF_TEST_FAILED'
    | 'RUN_COMPLETED'
  message: string
  createdAt: string
}

export interface JobDefinitionInput {
  id: string
  title: string
  description?: string
}

export interface CreateRunPayload {
  title: string
  repoUrl: string
  expectedResult: string
  objective: string
  repoDescription?: string
  jobs: JobDefinitionInput[]
  testCommands: Partial<Record<Lowercase<SelfTestType>, string>>
}
