package com.agentmanager.api.dto;

import com.agentmanager.core.domain.AutomationRun;
import com.agentmanager.core.domain.AutomationRunStatus;

public record RunIdResponse(
        String id,
        String title,
        AutomationRunStatus status
) {
    public static RunIdResponse fromDomain(AutomationRun run) {
        return new RunIdResponse(run.id(), run.title(), run.status());
    }
}
