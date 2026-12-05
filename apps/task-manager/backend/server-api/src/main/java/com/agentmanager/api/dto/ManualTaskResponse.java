package com.agentmanager.api.dto;

import com.agentmanager.core.domain.ManualTask;
import java.time.Instant;

public record ManualTaskResponse(
        String id,
        String runId,
        String jobId,
        int sequenceIndex,
        String startingStep,
        String finalStep,
        String instructions,
        Instant createdAt,
        Instant updatedAt
) {
    public static ManualTaskResponse fromDomain(ManualTask task) {
        return new ManualTaskResponse(
                task.id(),
                task.runId(),
                task.jobId(),
                task.sequenceIndex(),
                task.startingStep(),
                task.finalStep(),
                task.instructions(),
                task.createdAt(),
                task.updatedAt()
        );
    }
}
