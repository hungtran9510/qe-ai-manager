package com.codex.agentmanager.api.service;

import com.codex.agentmanager.api.dto.JobResponse;
import com.codex.agentmanager.core.domain.Job;
import com.codex.agentmanager.core.domain.JobStatus;
import com.codex.agentmanager.core.ports.JobRepository;
import java.time.Instant;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class JobService {

    private final JobRepository jobRepository;
    private final AutomationJobCsvStore automationJobStore;

    public JobService(JobRepository jobRepository, AutomationJobCsvStore automationJobStore) {
        this.jobRepository = jobRepository;
        this.automationJobStore = automationJobStore;
    }

    @Transactional(readOnly = true)
    public List<JobResponse> listAll() {
        return jobRepository.findAll().stream().map(this::toJobResponse).toList();
    }

    @Transactional
    public JobResponse updateStatus(String jobIdentifier, JobStatus status) {
        Optional<Job> jobOptional = jobRepository.findByJobIdentifier(jobIdentifier);
        Instant now = Instant.now();
        if (jobOptional.isPresent()) {
            Job job = jobOptional.get();
            if (job.getStatus() == JobStatus.COMPLETED && status == JobStatus.IN_PROGRESS) {
                throw new IllegalStateException("Cannot move a completed job back to in progress");
            }
            job.setStatus(status);
            job.setUpdatedAt(now);
            Job saved = jobRepository.save(job);
            automationJobStore.save(new AutomationJobCsvStore.Record(
                    saved.getId(),
                    saved.getRun().getId(),
                    saved.getJobIdentifier(),
                    saved.getTitle(),
                    saved.getDescription(),
                    saved.getStatus().name(),
                    saved.getCreatedAt(),
                    saved.getUpdatedAt()));
            return toJobResponse(saved);
        }

        AutomationJobCsvStore.Record record = automationJobStore.findByJobIdentifier(jobIdentifier)
                .orElseThrow(() -> new IllegalArgumentException("Job %s not found".formatted(jobIdentifier)));
        JobStatus currentStatus = JobStatus.valueOf(record.status());
        if (currentStatus == JobStatus.COMPLETED && status == JobStatus.IN_PROGRESS) {
            throw new IllegalStateException("Cannot move a completed job back to in progress");
        }
        AutomationJobCsvStore.Record updated = new AutomationJobCsvStore.Record(
                record.id(),
                record.runId(),
                record.jobIdentifier(),
                record.title(),
                record.description(),
                status.name(),
                record.createdAt(),
                now);
        automationJobStore.save(updated);
        return new JobResponse(
                updated.id(),
                updated.jobIdentifier(),
                updated.title(),
                updated.description(),
                status,
                updated.createdAt(),
                updated.updatedAt());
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
}
