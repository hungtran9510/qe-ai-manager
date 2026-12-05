export type AutomationRunStatus =
  | 'PENDING'
  | 'PLANNING'
  | 'EXECUTING'
  | 'VERIFYING'
  | 'COMPLETED'
  | 'FAILED';

export type AutomationJobStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';

export interface RunIdResponse {
  id: string;
  title: string;
  status: AutomationRunStatus;
}

export interface JobResponse {
  id: string;
  runId: string;
  jobIdentifier: string;
  title: string;
  description?: string | null;
  status: AutomationJobStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ManualTaskResponse {
  id: string;
  runId: string;
  jobId: string | null;
  sequenceIndex: number;
  startingStep?: string | null;
  finalStep?: string | null;
  instructions: string;
  createdAt: string;
  updatedAt: string;
}

export interface RunDetailResponse {
  run: {
    id: string;
    title: string;
    repoUrl?: string | null;
    objective?: string | null;
    repoDescription?: string | null;
    expectedResult?: string | null;
    status: AutomationRunStatus;
    createdAt: string;
    updatedAt: string;
  };
  jobs: JobResponse[];
  manualTasks: ManualTaskResponse[];
}

export interface RunSummaryResponse {
  id: string;
  title: string;
  status: AutomationRunStatus;
  jobCount: number;
  completedJobs: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateRunPayload {
  title: string;
  repoUrl?: string;
  objective?: string;
  repoDescription?: string;
  expectedResult?: string;
  jobs: Array<{
    jobIdentifier: string;
    title: string;
    description?: string;
  }>;
  manualTasks: Array<{
    jobIdentifier?: string;
    sequenceIndex: number;
    startingStep?: string;
    finalStep?: string;
    instructions: string;
  }>;
}
