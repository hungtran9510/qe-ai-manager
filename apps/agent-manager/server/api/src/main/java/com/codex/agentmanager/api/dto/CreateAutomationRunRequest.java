package com.codex.agentmanager.api.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import java.util.List;
import java.util.Map;

public record CreateAutomationRunRequest(
        @NotBlank String title,
        @NotBlank String repoUrl,
        @NotBlank String expectedResult,
        @NotBlank String objective,
        String repoDescription,
        @NotEmpty List<JobDefinition> jobs,
        Map<String, String> testCommands) {

    public record JobDefinition(@NotBlank String id, @NotBlank String title, String description) {}
}
