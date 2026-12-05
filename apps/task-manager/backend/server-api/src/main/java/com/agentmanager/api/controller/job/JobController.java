package com.agentmanager.api.controller.job;

import com.agentmanager.api.dto.JobResponse;
import com.agentmanager.api.dto.UpdateJobStatusRequest;
import com.agentmanager.core.domain.AutomationJob;
import com.agentmanager.core.service.AutomationService;
import jakarta.validation.Valid;
import java.io.IOException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/jobs")
@Validated
public class JobController {

    private static final Logger log = LoggerFactory.getLogger(JobController.class);

    private final AutomationService automationService;

    public JobController(AutomationService automationService) {
        this.automationService = automationService;
    }

    @GetMapping("/{jobId}")
    public JobResponse getJob(@PathVariable String jobId) {
        try {
            AutomationJob job = automationService.getJob(jobId)
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Job not found: " + jobId));
            return JobResponse.fromDomain(job);
        } catch (IOException e) {
            log.error("Failed to load job {}", jobId, e);
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to load job", e);
        }
    }

    @PutMapping("/{jobId}/status")
    public JobResponse updateJobStatus(
            @PathVariable String jobId,
            @Valid @RequestBody UpdateJobStatusRequest request
    ) {
        try {
            AutomationJob updated = automationService.updateJobStatus(jobId, request.status());
            return JobResponse.fromDomain(updated);
        } catch (IllegalArgumentException e) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, e.getMessage(), e);
        } catch (IOException e) {
            log.error("Failed to update job {}", jobId, e);
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to update job", e);
        }
    }
}
