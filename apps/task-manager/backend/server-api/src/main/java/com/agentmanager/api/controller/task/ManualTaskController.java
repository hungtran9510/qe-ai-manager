package com.agentmanager.api.controller.task;

import com.agentmanager.api.dto.ManualTaskResponse;
import com.agentmanager.api.dto.UpdateManualTaskRequest;
import com.agentmanager.core.domain.ManualTask;
import com.agentmanager.core.service.AutomationService;
import com.agentmanager.core.service.AutomationService.UpdateManualTaskCommand;
import jakarta.validation.Valid;
import java.io.IOException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/tasks")
@Validated
public class ManualTaskController {

    private static final Logger log = LoggerFactory.getLogger(ManualTaskController.class);

    private final AutomationService automationService;

    public ManualTaskController(AutomationService automationService) {
        this.automationService = automationService;
    }

    @GetMapping("/{taskId}")
    public ManualTaskResponse getTask(@PathVariable String taskId) {
        try {
            ManualTask task = automationService.getManualTask(taskId)
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Task not found: " + taskId));
            return ManualTaskResponse.fromDomain(task);
        } catch (IOException e) {
            log.error("Failed to load manual task {}", taskId, e);
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to load manual task", e);
        }
    }

    @PutMapping("/{taskId}")
    public ManualTaskResponse updateTask(
            @PathVariable String taskId,
            @Valid @RequestBody UpdateManualTaskRequest request
    ) {
        try {
            ManualTask updated = automationService.updateManualTask(
                    taskId,
                    new UpdateManualTaskCommand(
                            request.startingStep(),
                            request.finalStep(),
                            request.instructions()
                    )
            );
            return ManualTaskResponse.fromDomain(updated);
        } catch (IllegalArgumentException e) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, e.getMessage(), e);
        } catch (IOException e) {
            log.error("Failed to update manual task {}", taskId, e);
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to update manual task", e);
        }
    }

    @DeleteMapping("/{taskId}")
    public void deleteTask(@PathVariable String taskId) {
        try {
            automationService.deleteManualTask(taskId);
        } catch (IllegalArgumentException e) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, e.getMessage(), e);
        } catch (IOException e) {
            log.error("Failed to delete manual task {}", taskId, e);
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to delete manual task", e);
        }
    }
}
