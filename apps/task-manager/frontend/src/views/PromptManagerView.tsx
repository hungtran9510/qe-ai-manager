import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { useCreateRun } from '../hooks/useAgentManager';
import { useUiStore } from '../state/uiStore';
import type { CreateRunPayload } from '../types';

const jobPattern = /^\s*\[(?<id>[^\]]+)\]\s*(?<title>.+)$/;

const defaultObjectivePlaceholder = 'Outline the objective for this automation run (optional).';

export function PromptManagerView() {
  const [title, setTitle] = useState('');
  const [objective, setObjective] = useState('');
  const [repoUrl, setRepoUrl] = useState('');
  const [prompt, setPrompt] = useState('');
  const [expectedResult, setExpectedResult] = useState('');
  const [error, setError] = useState<string | undefined>();

  const setTab = useUiStore((state) => state.setTab);
  const setSelectedRun = useUiStore((state) => state.setSelectedRun);

  const createRun = useCreateRun();

  const parsedJobs = useMemo(() => parseJobs(prompt), [prompt]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(undefined);

    if (!title.trim()) {
      setError('Run title is required.');
      return;
    }

    if (parsedJobs.length === 0) {
      setError('Add at least one job using the format [TASK-ID]Task description.');
      return;
    }

    const payload: CreateRunPayload = {
      title: title.trim(),
      repoUrl: repoUrl.trim() || undefined,
      objective: objective.trim() || undefined,
      repoDescription: undefined,
      expectedResult: expectedResult.trim() || undefined,
      jobs: parsedJobs.map((job) => ({
        jobIdentifier: job.jobIdentifier,
        title: job.title,
        description: job.description,
      })),
      manualTasks: [],
    };

    try {
      const run = await createRun.mutateAsync(payload);
      setPrompt('');
      setObjective('');
      setRepoUrl('');
      setExpectedResult('');
      setSelectedRun(run.run.id);
      setTab('tasks');
    } catch (mutationError) {
      setError(
        mutationError instanceof Error
          ? mutationError.message
          : 'Failed to create automation run.',
      );
    }
  };

  return (
    <section className="card">
      <header className="card-header">
        <h2>Prompt Manager</h2>
        <p>Paste your job list and we&apos;ll scaffold a new automation run.</p>
      </header>
      <form className="prompt-form" onSubmit={handleSubmit}>
        <div className="field-grid">
          <label>
            <span>Run Title</span>
            <input
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Daily Automation Handoff"
              required
            />
          </label>
          <label>
            <span>Repository URL</span>
            <input
              type="url"
              value={repoUrl}
              onChange={(event) => setRepoUrl(event.target.value)}
              placeholder="https://github.com/org/repo"
            />
          </label>
        </div>

        <label>
          <span>Objective</span>
          <textarea
            value={objective}
            onChange={(event) => setObjective(event.target.value)}
            placeholder={defaultObjectivePlaceholder}
            rows={3}
          />
        </label>

        <label>
          <span>Expected Result</span>
          <textarea
            value={expectedResult}
            onChange={(event) => setExpectedResult(event.target.value)}
            placeholder="Document the deliverable or proof-of-done (optional)."
            rows={3}
          />
        </label>

        <label>
          <span>Task Prompt</span>
          <textarea
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            placeholder="[TASK-1]Investigate login failure\n[TASK-2]Update progress snapshot"
            rows={8}
          />
        </label>

        <div className="prompt-summary">
          <span>Detected jobs: {parsedJobs.length}</span>
          {parsedJobs.length > 0 && (
            <ul>
              {parsedJobs.slice(0, 5).map((job) => (
                <li key={job.jobIdentifier}>
                  <code>{job.jobIdentifier}</code> — {job.title}
                </li>
              ))}
              {parsedJobs.length > 5 && <li>…and more</li>}
            </ul>
          )}
        </div>

        {error && <p className="form-error">{error}</p>}

        <button type="submit" className="primary" disabled={createRun.isPending}>
          {createRun.isPending ? 'Creating…' : 'Create Run'}
        </button>
      </form>
    </section>
  );
}

function parseJobs(input: string) {
  return input
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const match = jobPattern.exec(line);
      if (!match?.groups) {
        return undefined;
      }
      const { id, title } = match.groups;
      const [jobTitle, ...rest] = title.split(' — ');
      const description = rest.join(' — ').trim();
      return {
        jobIdentifier: id.trim(),
        title: jobTitle.trim(),
        description: description || undefined,
      };
    })
    .filter((job): job is NonNullable<typeof job> => Boolean(job));
}
