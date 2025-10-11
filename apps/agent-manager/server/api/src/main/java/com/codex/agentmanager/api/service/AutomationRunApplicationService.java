package com.codex.agentmanager.api.service;

import com.codex.agentmanager.api.dto.AutomationRunResponse;
import com.codex.agentmanager.api.dto.AutomationRunSummaryResponse;
import com.codex.agentmanager.api.dto.JobResponse;
import com.codex.agentmanager.api.dto.ManualTaskResponse;
import com.codex.agentmanager.api.dto.NotificationEventResponse;
import com.codex.agentmanager.core.domain.AutomationRun;
import com.codex.agentmanager.core.domain.AutomationRunStatus;
import com.codex.agentmanager.core.domain.Job;
import com.codex.agentmanager.core.domain.JobStatus;
import com.codex.agentmanager.core.domain.SelfTestStatus;
import com.codex.agentmanager.core.domain.SelfTestSuite;
import com.codex.agentmanager.core.domain.SelfTestType;
import com.codex.agentmanager.core.ports.AutomationRunRepository;
import com.codex.agentmanager.core.ports.JobRepository;
import com.codex.agentmanager.core.ports.SelfTestSuiteRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Instant;
import java.util.EnumMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicInteger;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AutomationRunApplicationService {

    private final AutomationRunRepository automationRunRepository;
    private final JobRepository jobRepository;
    private final SelfTestSuiteRepository selfTestSuiteRepository;
    private final ObjectMapper objectMapper;
    private final ManualTaskCsvStore manualTaskStore;
    private final AutomationRunCsvStore automationRunStore;
    private final AutomationJobCsvStore automationJobStore;

    @Value("${agent.workspace.progress-directory:./data}")
    private String progressDirectory;

    public AutomationRunApplicationService(
            AutomationRunRepository automationRunRepository,
            JobRepository jobRepository,
            ManualTaskCsvStore manualTaskStore,
            AutomationRunCsvStore automationRunStore,
            AutomationJobCsvStore automationJobStore,
            SelfTestSuiteRepository selfTestSuiteRepository,
            ObjectMapper objectMapper) {
        this.automationRunRepository = automationRunRepository;
        this.jobRepository = jobRepository;
        this.selfTestSuiteRepository = selfTestSuiteRepository;
        this.objectMapper = objectMapper;
        this.manualTaskStore = manualTaskStore;
        this.automationRunStore = automationRunStore;
        this.automationJobStore = automationJobStore;
    }

    @Transactional
    public AutomationRun createRun(
            String title,
            String repoUrl,
            String expectedResult,
            String objective,
            String repoDescription,
            List<JobDefinition> jobs) {
        if (jobs == null || jobs.isEmpty()) {
            throw new IllegalArgumentException("At least one job must be provided");
        }

        validateJobIdentifiers(jobs);

        AutomationRun run = AutomationRun.builder()
                .title(title)
                .repoUrl(repoUrl)
                .expectedResult(expectedResult)
                .objective(objective)
                .repoDescription(repoDescription)
                .status(AutomationRunStatus.PLANNING)
                .createdAt(Instant.now())
                .updatedAt(Instant.now())
                .build();
        AutomationRun saved = automationRunRepository.save(run);

        Instant now = Instant.now();
        List<Job> jobEntities = jobs.stream()
                .map(job -> Job.builder()
                        .run(saved)
                        .jobIdentifier(job.id())
                        .title(job.title())
                        .description(job.description())
                        .status(JobStatus.NOT_COMPLETED)
                        .createdAt(now)
                        .updatedAt(now)
                        .build())
                .toList();
        List<Job> persistedJobs = jobRepository.saveAll(jobEntities);

        createManualTasks(saved, persistedJobs);

        saved.setStatus(AutomationRunStatus.EXECUTING);
        AutomationRun persistedRun = automationRunRepository.save(saved);
        persistRunSnapshot(persistedRun, persistedJobs);
        return persistedRun;
    }

    @Transactional(readOnly = true)
    public AutomationRun findRun(UUID runId) {
        return automationRunRepository.findById(runId)
                .orElseThrow(() -> new IllegalArgumentException("Run %s not found".formatted(runId)));
    }

    @Transactional(readOnly = true)
    public AutomationRunResponse buildResponse(UUID runId) {
        return automationRunRepository.findById(runId)
                .map(run -> {
                    List<Job> jobs = jobRepository.findAllByRunIdOrderByCreatedAtAsc(runId);
                    List<JobResponse> jobResponses = jobs.stream().map(this::toJobResponse).toList();
                    List<ManualTaskResponse> taskResponses = manualTaskStore.listByRunId(runId).stream()
                            .sorted((a, b) -> Integer.compare(a.sequenceIndex(), b.sequenceIndex()))
                            .map(this::toManualTaskResponse)
                            .toList();
                    return new AutomationRunResponse(
                            run.getId(),
                            run.getTitle(),
                            run.getRepoUrl(),
                            run.getObjective(),
                            run.getRepoDescription(),
                            run.getExpectedResult(),
                            run.getStatus(),
                            run.getCreatedAt(),
                            run.getUpdatedAt(),
                            jobResponses,
                            taskResponses);
                })
                .orElseGet(() -> buildResponseFromCsv(runId));
    }

    @Transactional(readOnly = true)
    public List<JobResponse> listJobs(UUID runId) {
        List<Job> jobs = jobRepository.findAllByRunIdOrderByCreatedAtAsc(runId);
        if (!jobs.isEmpty()) {
            return jobs.stream().map(this::toJobResponse).toList();
        }
        return automationJobStore.listByRunId(runId).stream()
                .map(record -> new JobResponse(
                        record.id(),
                        record.jobIdentifier(),
                        record.title(),
                        record.description(),
                        JobStatus.valueOf(record.status()),
                        record.createdAt(),
                        record.updatedAt()))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<UUID> listRunIds() {
        List<UUID> cached = automationRunStore.listRunIds();
        if (!cached.isEmpty()) {
            return cached;
        }
        return automationRunRepository.findAll().stream()
                .map(AutomationRun::getId)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<AutomationRunSummaryResponse> listRunSummaries() {
        List<AutomationRunCsvStore.Record> cached = automationRunStore.listAll();
        if (!cached.isEmpty()) {
            return cached.stream()
                    .map(record -> new AutomationRunSummaryResponse(
                            record.id(),
                            record.title(),
                            AutomationRunStatus.valueOf(record.status()),
                            record.createdAt(),
                            record.updatedAt()))
                    .toList();
        }
        return automationRunRepository.findAll().stream()
                .map(run -> new AutomationRunSummaryResponse(
                        run.getId(),
                        run.getTitle(),
                        run.getStatus(),
                        run.getCreatedAt(),
                        run.getUpdatedAt()))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ManualTaskResponse> listManualTasks(UUID runId) {
        return manualTaskStore.listByRunId(runId).stream()
                .sorted((a, b) -> Integer.compare(a.sequenceIndex(), b.sequenceIndex()))
                .map(this::toManualTaskResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<NotificationEventResponse> listNotifications(UUID runId) {
        // Manual mode does not record notifications yet; return empty list for API compatibility.
        return List.of();
    }

    @Transactional
    public void configureTestSuites(UUID runId, Map<SelfTestType, String> commands) {
        AutomationRun run = findRun(runId);
        Instant now = Instant.now();
        commands.forEach((type, command) -> {
            SelfTestSuite suite = SelfTestSuite.builder()
                    .run(run)
                    .type(type)
                    .command(command)
                    .lastStatus(SelfTestStatus.NOT_RUN)
                    .updatedAt(now)
                    .build();
            selfTestSuiteRepository.save(suite);
        });
    }

    @Transactional(readOnly = true)
    public Path exportProgress(UUID runId) {
        AutomationRunResponse response = buildResponse(runId);
        Path directory = Path.of(progressDirectory);
        try {
            Files.createDirectories(directory);
            Path file = directory.resolve("run-" + runId + "-jobs.json");
            objectMapper.writerWithDefaultPrettyPrinter().writeValue(file.toFile(), response);
            return file;
        } catch (IOException ex) {
            throw new IllegalStateException("Failed to export progress for run %s".formatted(runId), ex);
        }
    }

    public Map<SelfTestType, String> normalizeCommands(Map<String, String> raw) {
        Map<SelfTestType, String> normalized = new EnumMap<>(SelfTestType.class);
        raw.forEach((key, command) -> {
            if (command != null) {
                normalized.put(SelfTestType.valueOf(key.toUpperCase()), command);
            }
        });
        return normalized;
    }

    private void createManualTasks(AutomationRun run, List<Job> jobEntities) {
        AtomicInteger index = new AtomicInteger(0);
        Instant now = Instant.now();
        for (Job job : jobEntities) {
            String starting = "Review job %s (%s)".formatted(job.getJobIdentifier(), job.getTitle());
            String finalStep = "PUT /api/jobs/%s/status with status=COMPLETED".formatted(job.getJobIdentifier());
            String instructions = job.getTitle();

            manualTaskStore.save(new ManualTaskCsvStore.Record(
                    UUID.randomUUID(),
                    run.getId(),
                    job.getJobIdentifier(),
                    index.getAndIncrement(),
                    starting,
                    finalStep,
                    instructions,
                    now,
                    now));
        }
    }

    private void validateJobIdentifiers(List<JobDefinition> jobs) {
        Set<String> identifiers = new HashSet<>();
        List<String> duplicates = jobs.stream()
                .map(JobDefinition::id)
                .filter(id -> !identifiers.add(id))
                .toList();
        if (!duplicates.isEmpty()) {
            throw new IllegalArgumentException("Duplicate job identifiers provided: " + duplicates);
        }
    }

    private JobResponse toJobResponse(Job job) {
        return new JobResponse(
                job.getId(),
                job.getJobIdentifier(),
                job.getTitle(),
                job.getDescription(),
                job.getStatus(),
                job.getCreatedAt(),
                job.getUpdatedAt());
    }

    private ManualTaskResponse toManualTaskResponse(ManualTaskCsvStore.Record task) {
        return new ManualTaskResponse(
                task.id(),
                task.jobId(),
                task.sequenceIndex(),
                task.startingStep(),
                task.finalStep(),
                task.instructions());
    }

    private void persistRunSnapshot(AutomationRun run, List<Job> jobs) {
        automationRunStore.save(new AutomationRunCsvStore.Record(
                run.getId(),
                run.getTitle(),
                run.getRepoUrl(),
                run.getObjective(),
                run.getRepoDescription(),
                run.getExpectedResult(),
                run.getStatus().name(),
                run.getCreatedAt(),
                run.getUpdatedAt()));

        jobs.forEach(job -> automationJobStore.save(new AutomationJobCsvStore.Record(
                job.getId(),
                run.getId(),
                job.getJobIdentifier(),
                job.getTitle(),
                job.getDescription(),
                job.getStatus().name(),
                job.getCreatedAt(),
                job.getUpdatedAt())));
    }

    private AutomationRunResponse buildResponseFromCsv(UUID runId) {
        AutomationRunCsvStore.Record runRecord = automationRunStore.findById(runId)
                .orElseThrow(() -> new IllegalArgumentException("Run %s not found".formatted(runId)));
        List<JobResponse> jobResponses = automationJobStore.listByRunId(runId).stream()
                .map(record -> new JobResponse(
                        record.id(),
                        record.jobIdentifier(),
                        record.title(),
                        record.description(),
                        JobStatus.valueOf(record.status()),
                        record.createdAt(),
                        record.updatedAt()))
                .toList();
        List<ManualTaskResponse> taskResponses = manualTaskStore.listByRunId(runId).stream()
                .sorted((a, b) -> Integer.compare(a.sequenceIndex(), b.sequenceIndex()))
                .map(this::toManualTaskResponse)
                .toList();
        return new AutomationRunResponse(
                runRecord.id(),
                runRecord.title(),
                runRecord.repoUrl(),
                runRecord.objective(),
                runRecord.repoDescription(),
                runRecord.expectedResult(),
                AutomationRunStatus.valueOf(runRecord.status()),
                runRecord.createdAt(),
                runRecord.updatedAt(),
                jobResponses,
                taskResponses);
    }

    public record JobDefinition(String id, String title, String description) {}
}
