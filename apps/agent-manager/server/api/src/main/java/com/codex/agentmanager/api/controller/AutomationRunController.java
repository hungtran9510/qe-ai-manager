package com.codex.agentmanager.api.controller;

import com.codex.agentmanager.api.dto.AutomationRunResponse;
import com.codex.agentmanager.api.dto.AutomationRunSummaryResponse;
import com.codex.agentmanager.api.dto.CreateAutomationRunRequest;
import com.codex.agentmanager.api.dto.JobResponse;
import com.codex.agentmanager.api.dto.ManualTaskResponse;
import com.codex.agentmanager.api.dto.NotificationEventResponse;
import com.codex.agentmanager.api.dto.ProgressExportResponse;
import com.codex.agentmanager.api.service.AutomationRunApplicationService;
import com.codex.agentmanager.core.domain.SelfTestType;
import jakarta.validation.Valid;
import java.nio.file.Path;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/runs")
public class AutomationRunController {

    private final AutomationRunApplicationService automationRunApplicationService;

    public AutomationRunController(AutomationRunApplicationService automationRunApplicationService) {
        this.automationRunApplicationService = automationRunApplicationService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public AutomationRunResponse createRun(@Valid @RequestBody CreateAutomationRunRequest request) {
        List<AutomationRunApplicationService.JobDefinition> jobs = request.jobs().stream()
                .map(job -> new AutomationRunApplicationService.JobDefinition(job.id(), job.title(), job.description()))
                .toList();

        var run = automationRunApplicationService.createRun(
                request.title(),
                request.repoUrl(),
                request.expectedResult(),
                request.objective(),
                request.repoDescription(),
                jobs);

        Map<String, String> rawCommands = request.testCommands();
        if (rawCommands != null && !rawCommands.isEmpty()) {
            Map<SelfTestType, String> normalized = automationRunApplicationService.normalizeCommands(rawCommands);
            automationRunApplicationService.configureTestSuites(run.getId(), normalized);
        }
        return automationRunApplicationService.buildResponse(run.getId());
    }

    @GetMapping("/{runId}")
    public AutomationRunResponse getRun(@PathVariable UUID runId) {
        return automationRunApplicationService.buildResponse(runId);
    }

    @GetMapping("/{runId}/notifications")
    public List<NotificationEventResponse> getNotifications(@PathVariable UUID runId) {
        return automationRunApplicationService.listNotifications(runId);
    }

    @GetMapping("/{runId}/jobs")
    public List<JobResponse> getJobs(@PathVariable UUID runId) {
        return automationRunApplicationService.listJobs(runId);
    }

    @GetMapping("/{runId}/tasks")
    public List<ManualTaskResponse> getTasks(@PathVariable UUID runId) {
        return automationRunApplicationService.listManualTasks(runId);
    }

    @GetMapping("/ids")
    public List<UUID> listRunIds() {
        return automationRunApplicationService.listRunIds();
    }

    @GetMapping("/summaries")
    public List<AutomationRunSummaryResponse> listRunSummaries() {
        return automationRunApplicationService.listRunSummaries();
    }

    @PostMapping("/{runId}/export-progress")
    public ProgressExportResponse exportProgress(@PathVariable UUID runId) {
        Path path = automationRunApplicationService.exportProgress(runId);
        return new ProgressExportResponse(path.toString());
    }
}
