package com.agentmanager.api.dto;

import com.agentmanager.core.domain.AutomationJobStatus;
import jakarta.validation.constraints.NotNull;

public record UpdateJobStatusRequest(@NotNull AutomationJobStatus status) {
}
