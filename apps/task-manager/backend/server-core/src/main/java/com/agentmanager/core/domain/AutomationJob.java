package com.agentmanager.core.domain;

import java.time.Instant;
import java.util.Objects;

public record AutomationJob(
        String id,
        String runId,
        String jobIdentifier,
        String title,
        String description,
        AutomationJobStatus status,
        Instant createdAt,
        Instant updatedAt
) {

    public AutomationJob {
        Objects.requireNonNull(id, "id");
        Objects.requireNonNull(runId, "runId");
        Objects.requireNonNull(jobIdentifier, "jobIdentifier");
        Objects.requireNonNull(title, "title");
        Objects.requireNonNull(status, "status");
        Objects.requireNonNull(createdAt, "createdAt");
        Objects.requireNonNull(updatedAt, "updatedAt");
    }

    public AutomationJob withStatus(AutomationJobStatus newStatus, Instant timestamp) {
        return new AutomationJob(
                id,
                runId,
                jobIdentifier,
                title,
                description,
                newStatus,
                createdAt,
                timestamp
        );
    }
}
