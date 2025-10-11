package com.codex.agentmanager.api.controller;

import com.codex.agentmanager.api.dto.JobResponse;
import com.codex.agentmanager.api.dto.UpdateJobStatusRequest;
import com.codex.agentmanager.api.service.JobService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/jobs")
public class JobController {

    private final JobService jobService;

    public JobController(JobService jobService) {
        this.jobService = jobService;
    }

    @GetMapping
    public List<JobResponse> listAll() {
        return jobService.listAll();
    }

    @PutMapping("/{jobId}/status")
    @ResponseStatus(HttpStatus.OK)
    public JobResponse updateStatus(@PathVariable String jobId, @Valid @RequestBody UpdateJobStatusRequest request) {
        return jobService.updateStatus(jobId, request.status());
    }
}
