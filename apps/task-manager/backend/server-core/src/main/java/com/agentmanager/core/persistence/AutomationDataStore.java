package com.agentmanager.core.persistence;

import com.agentmanager.core.domain.AutomationJob;
import com.agentmanager.core.domain.AutomationJobStatus;
import com.agentmanager.core.domain.AutomationRun;
import com.agentmanager.core.domain.AutomationRunStatus;
import com.agentmanager.core.domain.ManualTask;
import java.io.IOException;
import java.util.List;
import java.util.Optional;

public interface AutomationDataStore {

    AutomationRun createRun(AutomationRun run) throws IOException;

    List<AutomationRun> findAllRuns() throws IOException;

    Optional<AutomationRun> findRunById(String runId) throws IOException;

    AutomationRun updateRunStatus(String runId, AutomationRunStatus status) throws IOException;

    List<AutomationJob> createJobs(List<AutomationJob> jobs) throws IOException;

    List<AutomationJob> findJobsByRunId(String runId) throws IOException;

    Optional<AutomationJob> findJobById(String jobId) throws IOException;

    AutomationJob updateJobStatus(String jobId, AutomationJobStatus status) throws IOException;

    List<ManualTask> createManualTasks(List<ManualTask> tasks) throws IOException;

    List<ManualTask> findManualTasksByRunId(String runId) throws IOException;

    Optional<ManualTask> findManualTaskById(String taskId) throws IOException;

    ManualTask updateManualTask(ManualTask task) throws IOException;

    void deleteManualTask(String taskId) throws IOException;
}
