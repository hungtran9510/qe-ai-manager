package com.agentmanager.api.dto;

import com.agentmanager.core.domain.AutomationRun;
import java.util.List;

public record RunDetailResponse(
        RunSummary run,
        List<JobResponse> jobs,
        List<ManualTaskResponse> manualTasks
) {
    public record RunSummary(
            String id,
            String title,
            String repoUrl,
            String objective,
            String repoDescription,
            String expectedResult,
            String status,
            String createdAt,
            String updatedAt
    ) {
    }

    public static RunDetailResponse from(AutomationRun run, List<JobResponse> jobs, List<ManualTaskResponse> tasks) {
        RunSummary summary = new RunSummary(
                run.id(),
                run.title(),
                run.repoUrl(),
                run.objective(),
                run.repoDescription(),
                run.expectedResult(),
                run.status().name(),
                run.createdAt().toString(),
                run.updatedAt().toString()
        );
        return new RunDetailResponse(summary, jobs, tasks);
    }
}
