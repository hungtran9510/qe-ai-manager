package com.codex.agentmanager.api.service;

import com.codex.agentmanager.api.dto.ManualTaskResponse;
import com.codex.agentmanager.core.domain.AutomationRun;
import com.codex.agentmanager.core.domain.Job;
import com.codex.agentmanager.core.ports.AutomationRunRepository;
import com.codex.agentmanager.core.ports.JobRepository;
import java.time.Instant;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class ManualTaskService {

    private final AutomationRunRepository automationRunRepository;
    private final JobRepository jobRepository;
    private final ManualTaskCsvStore manualTaskStore;

    public ManualTaskService(
            AutomationRunRepository automationRunRepository,
            JobRepository jobRepository,
            ManualTaskCsvStore manualTaskStore) {
        this.automationRunRepository = automationRunRepository;
        this.jobRepository = jobRepository;
        this.manualTaskStore = manualTaskStore;
    }

    @Transactional
    public ManualTaskResponse createManualTask(
            UUID runId,
            String jobIdentifier,
            int sequenceIndex,
            String startingStep,
            String finalStep,
            String instructions) {
        AutomationRun run = automationRunRepository.findById(runId)
                .orElseThrow(() ->
                        new ResponseStatusException(HttpStatus.NOT_FOUND, "Run %s not found".formatted(runId)));
        Job job = jobRepository.findByRunIdAndJobIdentifier(runId, jobIdentifier)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Job %s not found for run %s".formatted(jobIdentifier, runId)));

        UUID taskId = UUID.randomUUID();
        Instant now = Instant.now();
        ManualTaskCsvStore.Record saved = manualTaskStore.save(new ManualTaskCsvStore.Record(
                taskId,
                run.getId(),
                job.getJobIdentifier(),
                sequenceIndex,
                startingStep,
                finalStep,
                instructions,
                now,
                now));
        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public ManualTaskResponse getManualTask(UUID taskId) {
        ManualTaskCsvStore.Record task = manualTaskStore.findById(taskId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Manual task %s not found".formatted(taskId)));
        return toResponse(task);
    }

    @Transactional
    public ManualTaskResponse updateManualTask(
            UUID taskId, int sequenceIndex, String startingStep, String finalStep, String instructions) {
        ManualTaskCsvStore.Record task = manualTaskStore.findById(taskId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Manual task %s not found".formatted(taskId)));
        ManualTaskCsvStore.Record updated = manualTaskStore.save(new ManualTaskCsvStore.Record(
                task.id(),
                task.runId(),
                task.jobId(),
                sequenceIndex,
                startingStep,
                finalStep,
                instructions,
                task.createdAt(),
                Instant.now()));
        return toResponse(updated);
    }

    @Transactional
    public void deleteManualTask(UUID taskId) {
        manualTaskStore.findById(taskId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Manual task %s not found".formatted(taskId)));
        manualTaskStore.delete(taskId);
    }

    private ManualTaskResponse toResponse(ManualTaskCsvStore.Record task) {
        return new ManualTaskResponse(
                task.id(),
                task.jobId(),
                task.sequenceIndex(),
                task.startingStep(),
                task.finalStep(),
                task.instructions());
    }
}
