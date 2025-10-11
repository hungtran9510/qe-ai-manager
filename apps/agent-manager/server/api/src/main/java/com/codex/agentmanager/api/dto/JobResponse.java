package com.codex.agentmanager.api.dto;

import com.codex.agentmanager.core.domain.JobStatus;
import java.time.Instant;
import java.util.UUID;

public record JobResponse(
        UUID id,
        String jobId,
        String title,
        String description,
        JobStatus status,
        Instant createdAt,
        Instant updatedAt) {}
