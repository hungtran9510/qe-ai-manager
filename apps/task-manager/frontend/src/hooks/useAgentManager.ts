import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '../api/client';
import type {
  AutomationJobStatus,
  CreateRunPayload,
  JobResponse,
  ManualTaskResponse,
  RunDetailResponse,
  RunIdResponse,
} from '../types';

const runIdsKey = ['runs', 'ids'];
const runDetailKey = (id: string | undefined) => ['runs', 'detail', id];

export const useRunIds = () =>
  useQuery({
    queryKey: runIdsKey,
    queryFn: async () => {
      const response = await api.get<RunIdResponse[]>('/api/runs/ids');
      return response.data;
    },
  });

export const useRunDetail = (runId: string | undefined) =>
  useQuery({
    queryKey: runDetailKey(runId),
    queryFn: async () => {
      if (!runId) {
        return undefined;
      }
      const response = await api.get<RunDetailResponse>(`/api/runs/${runId}`);
      return response.data;
    },
    enabled: !!runId,
  });

export const useCreateRun = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: CreateRunPayload) => {
      const response = await api.post<RunDetailResponse>('/api/runs', payload);
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: runIdsKey });
      queryClient.setQueryData(runDetailKey(data.run.id), data);
    },
  });
};

export const useUpdateJobStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ jobId, status }: { jobId: string; status: AutomationJobStatus }) => {
      const response = await api.put<JobResponse>(`/api/jobs/${jobId}/status`, { status });
      return response.data;
    },
    onSuccess: (job) => {
      queryClient.invalidateQueries({ queryKey: runDetailKey(job.runId) });
      queryClient.invalidateQueries({ queryKey: runIdsKey });
    },
  });
};

export const useDeleteManualTask = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ taskId, runId }: { taskId: string; runId: string }) => {
      await api.delete(`/api/tasks/${taskId}`);
      return { taskId, runId };
    },
    onSuccess: ({ runId }) => {
      queryClient.invalidateQueries({ queryKey: runDetailKey(runId) });
    },
  });
};

export const useUpdateManualTask = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      taskId,
      runId,
      payload,
    }: {
      taskId: string;
      runId: string;
      payload: Pick<ManualTaskResponse, 'instructions' | 'startingStep' | 'finalStep'>;
    }) => {
      const response = await api.put<ManualTaskResponse>(`/api/tasks/${taskId}`, payload);
      return { runId, task: response.data };
    },
    onSuccess: ({ runId }) => {
      queryClient.invalidateQueries({ queryKey: runDetailKey(runId) });
    },
  });
};

export const useExportSnapshot = () =>
  useMutation({
    mutationFn: async (runId: string) => {
      const response = await api.post<{ runId: string; snapshotPath: string }>(
        `/api/runs/${runId}/export-progress`,
      {});
      return response.data;
    },
  });
