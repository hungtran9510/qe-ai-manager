package com.agentmanager.core.service;

import com.agentmanager.core.domain.AutomationJob;
import com.agentmanager.core.domain.AutomationJobStatus;
import com.agentmanager.core.domain.AutomationRun;
import com.agentmanager.core.domain.AutomationRunStatus;
import com.agentmanager.core.domain.ManualTask;
import com.agentmanager.core.persistence.AutomationDataStore;
import java.io.IOException;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

public class AutomationService {

    private final AutomationDataStore dataStore;

    public AutomationService(AutomationDataStore dataStore) {
        this.dataStore = Objects.requireNonNull(dataStore, "dataStore");
    }

    public AutomationRunContext createRun(CreateRunCommand command) throws IOException {
        Objects.requireNonNull(command, "command");

        Instant now = Instant.now();
        String runId = command.id() != null ? command.id() : UUID.randomUUID().toString();

        AutomationRun run = new AutomationRun(
                runId,
                command.title(),
                command.repoUrl(),
                command.objective(),
                command.repoDescription(),
                command.expectedResult(),
                Optional.ofNullable(command.status()).orElse(AutomationRunStatus.PENDING),
                now,
                now
        );

        List<CreateJobCommand> jobCommands = command.jobs();
        Map<String, String> jobIdentifierToId = jobCommands.stream()
                .collect(Collectors.toMap(CreateJobCommand::jobIdentifier, jobCommand -> UUID.randomUUID().toString()));

        List<AutomationJob> jobs = jobCommands.stream()
                .map(jobCommand -> new AutomationJob(
                        jobIdentifierToId.get(jobCommand.jobIdentifier()),
                        runId,
                        jobCommand.jobIdentifier(),
                        jobCommand.title(),
                        jobCommand.description(),
                        Optional.ofNullable(jobCommand.status()).orElse(AutomationJobStatus.PENDING),
                        now,
                        now
                ))
                .toList();

        List<AutomationJob> persistedJobs = jobs.isEmpty() ? List.of() : dataStore.createJobs(jobs);

        List<ManualTask> tasks = command.manualTasks().stream()
                .map(taskCommand -> new ManualTask(
                        UUID.randomUUID().toString(),
                        runId,
                        taskCommand.jobIdentifier() == null ? null : resolveJobId(jobIdentifierToId, taskCommand.jobIdentifier()),
                        taskCommand.sequenceIndex(),
                        taskCommand.startingStep(),
                        taskCommand.finalStep(),
                        taskCommand.instructions(),
                        now,
                        now
                ))
                .toList();

        List<ManualTask> persistedTasks = tasks.isEmpty() ? List.of() : dataStore.createManualTasks(tasks);

        AutomationRun persistedRun = dataStore.createRun(run);

        return new AutomationRunContext(persistedRun, persistedJobs, persistedTasks);
    }

    private String resolveJobId(Map<String, String> jobIdentifierToId, String jobIdentifier) {
        String jobId = jobIdentifierToId.get(jobIdentifier);
        if (jobId == null) {
            throw new IllegalArgumentException("Unknown job identifier in manual task: " + jobIdentifier);
        }
        return jobId;
    }

    public List<AutomationRun> listRuns() throws IOException {
        return dataStore.findAllRuns();
    }

    public Optional<AutomationRun> getRun(String runId) throws IOException {
        return dataStore.findRunById(runId);
    }

    public List<AutomationJob> listJobs(String runId) throws IOException {
        return dataStore.findJobsByRunId(runId);
    }

    public List<ManualTask> listManualTasks(String runId) throws IOException {
        return dataStore.findManualTasksByRunId(runId);
    }

    public Optional<AutomationJob> getJob(String jobId) throws IOException {
        return dataStore.findJobById(jobId);
    }

    public AutomationJob updateJobStatus(String jobId, AutomationJobStatus newStatus) throws IOException {
        return dataStore.updateJobStatus(jobId, newStatus);
    }

    public Optional<ManualTask> getManualTask(String taskId) throws IOException {
        return dataStore.findManualTaskById(taskId);
    }

    public ManualTask updateManualTask(String taskId, UpdateManualTaskCommand command) throws IOException {
        ManualTask existing = dataStore.findManualTaskById(taskId)
                .orElseThrow(() -> new IllegalArgumentException("Task not found: " + taskId));
        Instant now = Instant.now();
        ManualTask updated = existing.withInstructions(
                command.instructions(),
                command.startingStep(),
                command.finalStep(),
                now
        );
        return dataStore.updateManualTask(updated);
    }

    public void deleteManualTask(String taskId) throws IOException {
        dataStore.deleteManualTask(taskId);
    }

    public AutomationRun updateRunStatus(String runId, AutomationRunStatus status) throws IOException {
        return dataStore.updateRunStatus(runId, status);
    }

    public record CreateRunCommand(
            String id,
            String title,
            String repoUrl,
            String objective,
            String repoDescription,
            String expectedResult,
            AutomationRunStatus status,
            List<CreateJobCommand> jobs,
            List<CreateManualTaskCommand> manualTasks
    ) {
        public CreateRunCommand {
            Objects.requireNonNull(title, "title");
            jobs = jobs == null ? List.of() : List.copyOf(jobs);
            manualTasks = manualTasks == null ? List.of() : List.copyOf(manualTasks);
        }
    }

    public record CreateJobCommand(
            String jobIdentifier,
            String title,
            String description,
            AutomationJobStatus status
    ) {
        public CreateJobCommand {
            Objects.requireNonNull(jobIdentifier, "jobIdentifier");
            Objects.requireNonNull(title, "title");
        }
    }

    public record CreateManualTaskCommand(
            String jobIdentifier,
            int sequenceIndex,
            String startingStep,
            String finalStep,
            String instructions
    ) {
        public CreateManualTaskCommand {
            Objects.requireNonNull(instructions, "instructions");
        }
    }

    public record UpdateManualTaskCommand(
            String startingStep,
            String finalStep,
            String instructions
    ) {
        public UpdateManualTaskCommand {
            Objects.requireNonNull(instructions, "instructions");
        }
    }

    public record AutomationRunContext(
            AutomationRun run,
            List<AutomationJob> jobs,
            List<ManualTask> manualTasks
    ) {
    }
}
