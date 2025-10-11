package com.codex.agentmanager.api.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;

public record CreateManualTaskRequest(
        @NotBlank String jobId,
        @Min(0) int sequenceIndex,
        @NotBlank String startingStep,
        @NotBlank String finalStep,
        @NotBlank String instructions) {}
