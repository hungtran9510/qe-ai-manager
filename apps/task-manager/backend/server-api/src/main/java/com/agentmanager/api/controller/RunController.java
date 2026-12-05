package com.agentmanager.api.controller;

import com.agentmanager.api.dto.CreateRunRequest;
import com.agentmanager.api.dto.JobResponse;
import com.agentmanager.api.dto.ManualTaskResponse;
import com.agentmanager.api.dto.RunDetailResponse;
import com.agentmanager.api.dto.RunIdResponse;
import com.agentmanager.api.dto.RunSummaryResponse;
import com.agentmanager.api.service.ProgressExportService;
import com.agentmanager.core.domain.AutomationJob;
import com.agentmanager.core.domain.AutomationRun;
import com.agentmanager.core.domain.ManualTask;
import com.agentmanager.core.service.AutomationService;
import com.agentmanager.core.service.AutomationService.CreateJobCommand;
import com.agentmanager.core.service.AutomationService.CreateManualTaskCommand;
import com.agentmanager.core.service.AutomationService.CreateRunCommand;
import com.agentmanager.core.service.AutomationService.AutomationRunContext;
import jakarta.validation.Valid;
import java.io.IOException;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/runs")
@Validated
public class RunController {

    private static final Logger log = LoggerFactory.getLogger(RunController.class);

    private final AutomationService automationService;
    private final ProgressExportService progressExportService;

    public RunController(AutomationService automationService, ProgressExportService progressExportService) {
        this.automationService = automationService;
        this.progressExportService = progressExportService;
    }

    @PostMapping
    public ResponseEntity<RunDetailResponse> createRun(@Valid @RequestBody CreateRunRequest request) {
        try {
            AutomationRunContext context = automationService.createRun(mapRequest(request));
            RunDetailResponse response = buildRunDetail(context.run(), context.jobs(), context.manualTasks());
            return ResponseEntity.status(HttpStatus.CREATED).body(response);
        } catch (IllegalArgumentException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, e.getMessage(), e);
        } catch (IOException e) {
            log.error("Failed to create automation run", e);
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to persist run", e);
        }
    }

    @GetMapping("/{id}")
    public RunDetailResponse getRun(@PathVariable String id) {
        try {
            AutomationRun run = automationService.getRun(id)
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Run not found: " + id));
            List<JobResponse> jobs = automationService.listJobs(id).stream()
                    .map(JobResponse::fromDomain)
                    .toList();
            List<ManualTaskResponse> tasks = automationService.listManualTasks(id).stream()
                    .map(ManualTaskResponse::fromDomain)
                    .toList();
            return RunDetailResponse.from(run, jobs, tasks);
        } catch (IOException e) {
            log.error("Failed to load automation run {}", id, e);
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to load run", e);
        }
    }

    @GetMapping("/ids")
    public List<RunIdResponse> getRunIds() {
        try {
            return automationService.listRuns().stream()
                    .map(RunIdResponse::fromDomain)
                    .toList();
        } catch (IOException e) {
            log.error("Failed to list run ids", e);
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to list runs", e);
        }
    }

    @GetMapping("/summaries")
    public List<RunSummaryResponse> getRunSummaries() {
        try {
            List<AutomationRun> runs = automationService.listRuns();
            return runs.stream()
                    .map(run -> {
                        try {
                            List<AutomationJob> jobs = automationService.listJobs(run.id());
                            return RunSummaryResponse.fromDomain(run, jobs);
                        } catch (IOException e) {
                            log.error("Failed to load jobs for run {}", run.id(), e);
                            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to load jobs for run " + run.id(), e);
                        }
                    })
                    .toList();
        } catch (IOException e) {
            log.error("Failed to list runs", e);
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to list runs", e);
        }
    }

    @GetMapping("/{id}/jobs")
    public List<JobResponse> getJobsForRun(@PathVariable String id) {
        try {
            ensureRunExists(id);
            return automationService.listJobs(id).stream()
                    .map(JobResponse::fromDomain)
                    .toList();
        } catch (IOException e) {
            log.error("Failed to load jobs for run {}", id, e);
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to load jobs", e);
        }
    }

    @GetMapping("/{id}/tasks")
    public List<ManualTaskResponse> getTasksForRun(@PathVariable String id) {
        try {
            ensureRunExists(id);
            return automationService.listManualTasks(id).stream()
                    .map(ManualTaskResponse::fromDomain)
                    .toList();
        } catch (IOException e) {
            log.error("Failed to load tasks for run {}", id, e);
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to load tasks", e);
        }
    }

    @PostMapping("/{id}/export-progress")
    public Map<String, String> exportSnapshot(@PathVariable String id) {
        try {
            AutomationRun run = automationService.getRun(id)
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Run not found: " + id));
            List<JobResponse> jobs = automationService.listJobs(id).stream()
                    .map(JobResponse::fromDomain)
                    .toList();
            List<ManualTaskResponse> tasks = automationService.listManualTasks(id).stream()
                    .map(ManualTaskResponse::fromDomain)
                    .toList();
            RunDetailResponse snapshot = RunDetailResponse.from(run, jobs, tasks);
            var path = progressExportService.exportRunSnapshot(snapshot);
            return Map.of(
                    "runId", id,
                    "snapshotPath", path.toString()
            );
        } catch (IOException e) {
            log.error("Failed to export snapshot for run {}", id, e);
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to export snapshot", e);
        }
    }

    private CreateRunCommand mapRequest(CreateRunRequest request) {
        List<CreateJobCommand> jobs = Optional.ofNullable(request.jobs()).orElse(List.of()).stream()
                .map(job -> new CreateJobCommand(job.jobIdentifier(), job.title(), job.description(), job.status()))
                .toList();
        List<CreateManualTaskCommand> tasks = Optional.ofNullable(request.manualTasks()).orElse(List.of()).stream()
                .map(task -> new CreateManualTaskCommand(
                        task.jobIdentifier(),
                        task.sequenceIndex(),
                        task.startingStep(),
                        task.finalStep(),
                        task.instructions()))
                .toList();
        return new CreateRunCommand(
                request.id(),
                request.title(),
                request.repoUrl(),
                request.objective(),
                request.repoDescription(),
                request.expectedResult(),
                request.status(),
                jobs,
                tasks
        );
    }

    private RunDetailResponse buildRunDetail(AutomationRun run, List<AutomationJob> jobs, List<ManualTask> tasks) {
        List<JobResponse> jobResponses = jobs.stream().map(JobResponse::fromDomain).toList();
        List<ManualTaskResponse> taskResponses = tasks.stream().map(ManualTaskResponse::fromDomain).toList();
        return RunDetailResponse.from(run, jobResponses, taskResponses);
    }

    private void ensureRunExists(String runId) throws IOException {
        automationService.getRun(runId).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.NOT_FOUND, "Run not found: " + runId));
    }
}
