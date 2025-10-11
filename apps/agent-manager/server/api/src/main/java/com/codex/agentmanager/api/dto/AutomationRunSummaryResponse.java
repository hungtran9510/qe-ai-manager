package com.codex.agentmanager.api.dto;

import com.codex.agentmanager.core.domain.AutomationRunStatus;
import java.time.Instant;
import java.util.UUID;

public record AutomationRunSummaryResponse(
        UUID id,
        String title,
        AutomationRunStatus status,
        Instant createdAt,
        Instant updatedAt) {}
