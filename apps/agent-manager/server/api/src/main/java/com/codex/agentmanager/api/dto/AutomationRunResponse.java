package com.codex.agentmanager.api.dto;

import com.codex.agentmanager.core.domain.AutomationRunStatus;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record AutomationRunResponse(
        UUID id,
        String title,
        String repoUrl,
        String objective,
        String repoDescription,
        String expectedResult,
        AutomationRunStatus status,
        Instant createdAt,
        Instant updatedAt,
        List<JobResponse> jobs,
        List<ManualTaskResponse> tasks) {}
