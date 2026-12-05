package com.agentmanager.api.dto;

import com.agentmanager.core.domain.AutomationJob;
import com.agentmanager.core.domain.AutomationJobStatus;
import com.agentmanager.core.domain.AutomationRun;
import com.agentmanager.core.domain.AutomationRunStatus;
import java.time.Instant;
import java.util.List;

public record RunSummaryResponse(
        String id,
        String title,
        AutomationRunStatus status,
        int jobCount,
        int completedJobs,
        Instant createdAt,
        Instant updatedAt
) {
    public static RunSummaryResponse fromDomain(AutomationRun run, List<AutomationJob> jobs) {
        int total = jobs.size();
        long completed = jobs.stream().filter(job -> job.status() == AutomationJobStatus.COMPLETED).count();
        return new RunSummaryResponse(
                run.id(),
                run.title(),
                run.status(),
                total,
                (int) completed,
                run.createdAt(),
                run.updatedAt()
        );
    }
}
