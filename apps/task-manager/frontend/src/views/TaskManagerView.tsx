import { useEffect, useMemo, useState } from 'react';
import {
  useDeleteManualTask,
  useExportSnapshot,
  useRunDetail,
  useRunIds,
  useUpdateJobStatus,
  useUpdateManualTask,
} from '../hooks/useAgentManager';
import { useUiStore } from '../state/uiStore';
import type { AutomationJobStatus, JobResponse, ManualTaskResponse } from '../types';

const statusOrder: AutomationJobStatus[] = ['PENDING', 'IN_PROGRESS', 'COMPLETED'];

export function TaskManagerView() {
  const { data: runs, isLoading: runsLoading } = useRunIds();
  const selectedRunId = useUiStore((state) => state.selectedRunId);
  const setSelectedRun = useUiStore((state) => state.setSelectedRun);

  const latestRunId = useMemo(() => selectedRunId ?? runs?.[0]?.id, [runs, selectedRunId]);

  useEffect(() => {
    if (!selectedRunId && runs?.length) {
      setSelectedRun(runs[0].id);
    }
  }, [runs, selectedRunId, setSelectedRun]);

  const { data: runDetail, isFetching: runFetching, error: runError } = useRunDetail(latestRunId);

  const updateJobStatus = useUpdateJobStatus();
  const deleteTask = useDeleteManualTask();
  const exportSnapshot = useExportSnapshot();

  const [taskEdit, setTaskEdit] = useState<string | undefined>();
  const [exportMessage, setExportMessage] = useState<string | undefined>();

  const handleRunChange = (runId: string) => {
    setSelectedRun(runId);
    setExportMessage(undefined);
  };

  const handleCopyCurl = async (job: JobResponse, status: AutomationJobStatus) => {
    const command = buildCurlCommand(job, status);
    try {
      await navigator.clipboard.writeText(command);
      setExportMessage(`Copied curl command for ${job.jobIdentifier} → ${status}`);
    } catch (copyError) {
      setExportMessage(copyError instanceof Error ? copyError.message : 'Copy failed');
    }
  };

  const handleExport = async () => {
    if (!runDetail) {
      return;
    }
    try {
      const result = await exportSnapshot.mutateAsync(runDetail.run.id);
      setExportMessage(`Snapshot saved to ${result.snapshotPath}`);
    } catch (error) {
      setExportMessage(error instanceof Error ? error.message : 'Snapshot export failed');
    }
  };

  return (
    <section className="card">
      <header className="card-header">
        <h2>Task Manager</h2>
        <p>Track job status, manual tasks, and export progress snapshots.</p>
      </header>

      <div className="toolbar">
        <label>
          <span>Select run</span>
          <select
            value={latestRunId ?? ''}
            onChange={(event) => handleRunChange(event.target.value)}
            disabled={runsLoading || !runs?.length}
          >
            {!runs?.length && (
              <option value="">
                {runsLoading ? 'Loading runs…' : 'No runs available'}
              </option>
            )}
            {runs?.map((run) => (
              <option key={run.id} value={run.id}>
                {run.title} ({run.status})
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          className="secondary"
          onClick={handleExport}
          disabled={!runDetail || exportSnapshot.isPending}
        >
          {exportSnapshot.isPending ? 'Exporting…' : 'Export Snapshot JSON'}
        </button>
      </div>

      {exportMessage && <p className="hint">{exportMessage}</p>}

      {runError && <p className="form-error">{(runError as Error).message}</p>}

      {runFetching && !runDetail && <p>Loading run details…</p>}

      {runDetail && (
        <div className="task-columns">
          <section>
            <header className="subheader">
              <h3>Jobs</h3>
              <span>
                {runDetail.jobs.filter((job) => job.status === 'COMPLETED').length}/{runDetail.jobs.length}{' '}
                completed
              </span>
            </header>
            <ul className="job-list">
              {runDetail.jobs.map((job) => (
                <li key={job.id} className={`job-card status-${job.status.toLowerCase()}`}>
                  <header>
                    <h4>
                      <code>{job.jobIdentifier}</code> {job.title}
                    </h4>
                    <span className="status-pill">{job.status}</span>
                  </header>
                  {job.description && <p>{job.description}</p>}
                  <div className="job-actions">
                    {statusOrder.map((status) => (
                      <button
                        key={status}
                        type="button"
                        onClick={() => updateJobStatus.mutate({ jobId: job.id, status })}
                        disabled={updateJobStatus.isPending || job.status === status}
                        className={status === job.status ? 'secondary' : 'ghost'}
                      >
                        {status}
                      </button>
                    ))}
                    <button type="button" className="ghost" onClick={() => handleCopyCurl(job, 'IN_PROGRESS')}>
                      Copy curl (progress)
                    </button>
                    <button type="button" className="ghost" onClick={() => handleCopyCurl(job, 'COMPLETED')}>
                      Copy curl (complete)
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <header className="subheader">
              <h3>Manual Tasks</h3>
              <span>{runDetail.manualTasks.length} items</span>
            </header>
            {runDetail.manualTasks.length === 0 ? (
              <p>No manual tasks yet.</p>
            ) : (
              <ul className="task-list">
                {runDetail.manualTasks
                  .slice()
                  .sort((a, b) => a.sequenceIndex - b.sequenceIndex)
                  .map((task) => (
                    <li key={task.id} className="task-card">
                      <header>
                        <h4>
                          Step {task.sequenceIndex + 1}
                          {task.jobId && <span className="task-job">Linked job</span>}
                        </h4>
                        <div className="task-buttons">
                          <button
                            type="button"
                            className="ghost"
                            onClick={() => setTaskEdit((current) => (current === task.id ? undefined : task.id))}
                          >
                            {taskEdit === task.id ? 'Close' : 'Edit'}
                          </button>
                          <button
                            type="button"
                            className="ghost"
                            onClick={() => deleteTask.mutate({ taskId: task.id, runId: task.runId })}
                            disabled={deleteTask.isPending}
                          >
                            Delete
                          </button>
                        </div>
                      </header>
                      <p>{task.instructions}</p>
                      <footer>
                        {task.startingStep && <span>Start: {task.startingStep}</span>}
                        {task.finalStep && <span>Finish: {task.finalStep}</span>}
                      </footer>
                      {taskEdit === task.id && (
                        <TaskEditor
                          task={task}
                          onClose={() => setTaskEdit(undefined)}
                        />
                      )}
                    </li>
                  ))}
              </ul>
            )}
          </section>
        </div>
      )}
    </section>
  );
}

function buildCurlCommand(job: JobResponse, status: AutomationJobStatus) {
  const baseUrl = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8099';
  return [
    'curl',
    '-X',
    'PUT',
    `${baseUrl}/api/jobs/${job.id}/status`,
    '-H',
    "'Content-Type: application/json'",
    '-d',
    `'${JSON.stringify({ status })}'`,
  ].join(' ');
}

interface TaskEditorProps {
  task: ManualTaskResponse;
  onClose: () => void;
}

function TaskEditor({ task, onClose }: TaskEditorProps) {
  const [instructions, setInstructions] = useState(task.instructions);
  const [startingStep, setStartingStep] = useState(task.startingStep ?? '');
  const [finalStep, setFinalStep] = useState(task.finalStep ?? '');
  const updateTask = useUpdateManualTask();
  const [error, setError] = useState<string | undefined>();

  const handleSave = async () => {
    try {
      await updateTask.mutateAsync({
        taskId: task.id,
        runId: task.runId,
        payload: {
          instructions: instructions.trim(),
          startingStep: startingStep.trim() || undefined,
          finalStep: finalStep.trim() || undefined,
        },
      });
      onClose();
    } catch (mutationError) {
      setError(mutationError instanceof Error ? mutationError.message : 'Update failed');
    }
  };

  return (
    <div className="task-editor">
      <label>
        <span>Instructions</span>
        <textarea value={instructions} rows={3} onChange={(event) => setInstructions(event.target.value)} />
      </label>
      <label>
        <span>Start Step</span>
        <input value={startingStep} onChange={(event) => setStartingStep(event.target.value)} />
      </label>
      <label>
        <span>Finish Step</span>
        <input value={finalStep} onChange={(event) => setFinalStep(event.target.value)} />
      </label>
      {error && <p className="form-error">{error}</p>}
      <div className="task-editor-actions">
        <button type="button" className="secondary" onClick={handleSave} disabled={updateTask.isPending}>
          Save
        </button>
        <button type="button" className="ghost" onClick={onClose}>
          Cancel
        </button>
      </div>
    </div>
  );
}
