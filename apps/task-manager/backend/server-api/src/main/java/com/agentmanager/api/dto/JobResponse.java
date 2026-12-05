package com.agentmanager.api.dto;

import com.agentmanager.core.domain.AutomationJob;
import com.agentmanager.core.domain.AutomationJobStatus;
import java.time.Instant;

public record JobResponse(
        String id,
        String runId,
        String jobIdentifier,
        String title,
        String description,
        AutomationJobStatus status,
        Instant createdAt,
        Instant updatedAt
) {
    public static JobResponse fromDomain(AutomationJob job) {
        return new JobResponse(
                job.id(),
                job.runId(),
                job.jobIdentifier(),
                job.title(),
                job.description(),
                job.status(),
                job.createdAt(),
                job.updatedAt()
        );
    }
}
