package com.agentmanager.api.dto;

import com.agentmanager.core.domain.AutomationJobStatus;
import com.agentmanager.core.domain.AutomationRunStatus;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.util.List;

public record CreateRunRequest(
        String id,
        @NotBlank String title,
        String repoUrl,
        String objective,
        String repoDescription,
        String expectedResult,
        AutomationRunStatus status,
        @Valid List<CreateJobRequest> jobs,
        @Valid List<CreateManualTaskRequest> manualTasks
) {

    public record CreateJobRequest(
            @NotBlank String jobIdentifier,
            @NotBlank String title,
            String description,
            AutomationJobStatus status
    ) {
    }

    public record CreateManualTaskRequest(
            String jobIdentifier,
            @Min(0) int sequenceIndex,
            String startingStep,
            String finalStep,
            @NotNull @NotBlank String instructions
    ) {
    }
}
