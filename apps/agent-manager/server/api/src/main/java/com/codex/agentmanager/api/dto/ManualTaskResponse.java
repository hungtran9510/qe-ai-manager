package com.codex.agentmanager.api.dto;

import java.util.UUID;

public record ManualTaskResponse(
        UUID id,
        String jobId,
        int sequenceIndex,
        String startingStep,
        String finalStep,
        String instructions) {}
