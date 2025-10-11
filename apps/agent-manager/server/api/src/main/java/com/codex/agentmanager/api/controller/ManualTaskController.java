package com.codex.agentmanager.api.controller;

import com.codex.agentmanager.api.dto.CreateManualTaskRequest;
import com.codex.agentmanager.api.dto.ManualTaskResponse;
import com.codex.agentmanager.api.dto.UpdateManualTaskRequest;
import com.codex.agentmanager.api.service.ManualTaskService;
import jakarta.validation.Valid;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class ManualTaskController {

    private final ManualTaskService manualTaskService;

    public ManualTaskController(ManualTaskService manualTaskService) {
        this.manualTaskService = manualTaskService;
    }

    @PostMapping("/runs/{runId}/tasks")
    @ResponseStatus(HttpStatus.CREATED)
    public ManualTaskResponse createTask(
            @PathVariable UUID runId, @Valid @RequestBody CreateManualTaskRequest request) {
        return manualTaskService.createManualTask(
                runId,
                request.jobId(),
                request.sequenceIndex(),
                request.startingStep(),
                request.finalStep(),
                request.instructions());
    }

    @GetMapping("/tasks/{taskId}")
    public ManualTaskResponse getTask(@PathVariable UUID taskId) {
        return manualTaskService.getManualTask(taskId);
    }

    @PutMapping("/tasks/{taskId}")
    public ManualTaskResponse updateTask(
            @PathVariable UUID taskId, @Valid @RequestBody UpdateManualTaskRequest request) {
        return manualTaskService.updateManualTask(
                taskId,
                request.sequenceIndex(),
                request.startingStep(),
                request.finalStep(),
                request.instructions());
    }

    @DeleteMapping("/tasks/{taskId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteTask(@PathVariable UUID taskId) {
        manualTaskService.deleteManualTask(taskId);
    }
}
