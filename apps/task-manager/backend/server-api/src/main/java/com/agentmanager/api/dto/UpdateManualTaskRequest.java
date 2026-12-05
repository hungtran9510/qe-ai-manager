package com.agentmanager.api.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record UpdateManualTaskRequest(
        String startingStep,
        String finalStep,
        @NotNull @NotBlank String instructions
) {
}
