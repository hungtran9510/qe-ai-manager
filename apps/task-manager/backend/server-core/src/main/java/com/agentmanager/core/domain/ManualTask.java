package com.agentmanager.core.domain;

import java.time.Instant;
import java.util.Objects;

public record ManualTask(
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

    public ManualTask {
        Objects.requireNonNull(id, "id");
        Objects.requireNonNull(runId, "runId");
        Objects.requireNonNull(instructions, "instructions");
        Objects.requireNonNull(createdAt, "createdAt");
        Objects.requireNonNull(updatedAt, "updatedAt");
    }

    public ManualTask withInstructions(String newInstructions, String newStartingStep, String newFinalStep, Instant timestamp) {
        return new ManualTask(
                id,
                runId,
                jobId,
                sequenceIndex,
                newStartingStep,
                newFinalStep,
                newInstructions,
                createdAt,
                timestamp
        );
    }
}
