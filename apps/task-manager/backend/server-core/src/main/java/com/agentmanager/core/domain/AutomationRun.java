package com.agentmanager.core.domain;

import java.time.Instant;
import java.util.Objects;

public record AutomationRun(
        String id,
        String title,
        String repoUrl,
        String objective,
        String repoDescription,
        String expectedResult,
        AutomationRunStatus status,
        Instant createdAt,
        Instant updatedAt
) {

    public AutomationRun {
        Objects.requireNonNull(id, "id");
        Objects.requireNonNull(title, "title");
        Objects.requireNonNull(status, "status");
        Objects.requireNonNull(createdAt, "createdAt");
        Objects.requireNonNull(updatedAt, "updatedAt");
    }

    public AutomationRun withStatus(AutomationRunStatus newStatus, Instant timestamp) {
        return new AutomationRun(
                id,
                title,
                repoUrl,
                objective,
                repoDescription,
                expectedResult,
                newStatus,
                createdAt,
                timestamp
        );
    }
}
