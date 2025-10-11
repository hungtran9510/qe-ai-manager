package com.codex.agentmanager.api.dto;

import com.codex.agentmanager.core.domain.JobStatus;
import jakarta.validation.constraints.NotNull;

public record UpdateJobStatusRequest(@NotNull JobStatus status) {}
