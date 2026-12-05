package com.agentmanager.core.persistence.csv;

import com.agentmanager.core.domain.AutomationJob;
import com.agentmanager.core.domain.AutomationJobStatus;
import com.agentmanager.core.domain.AutomationRun;
import com.agentmanager.core.domain.AutomationRunStatus;
import com.agentmanager.core.domain.ManualTask;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Instant;
import java.util.List;
import org.junit.jupiter.api.Test;
import static org.assertj.core.api.Assertions.assertThat;

class CsvAutomationDataStoreTest {

    @Test
    void createAndUpdateEntities() throws Exception {
        Path directory = Files.createTempDirectory("csv-store-test");
        CsvAutomationDataStore store = new CsvAutomationDataStore(directory);

        Instant now = Instant.now();
        AutomationRun run = new AutomationRun(
                "run-1",
                "Test Run",
                null,
                null,
                null,
                null,
                AutomationRunStatus.PENDING,
                now,
                now
        );

        store.createRun(run);

        AutomationJob job = new AutomationJob(
                "job-1",
                run.id(),
                "TASK-1",
                "Test Job",
                "Do something",
                AutomationJobStatus.PENDING,
                now,
                now
        );

        store.createJobs(List.of(job));

        ManualTask task = new ManualTask(
                "task-1",
                run.id(),
                job.id(),
                0,
                "start",
                "finish",
                "Instruction",
                now,
                now
        );

        store.createManualTasks(List.of(task));

        assertThat(store.findRunById(run.id())).isPresent();
        assertThat(store.findJobsByRunId(run.id())).hasSize(1);
        assertThat(store.findManualTasksByRunId(run.id())).hasSize(1);

        store.updateJobStatus(job.id(), AutomationJobStatus.COMPLETED);
        assertThat(store.findJobById(job.id()))
                .get()
                .extracting(AutomationJob::status)
                .isEqualTo(AutomationJobStatus.COMPLETED);

        store.deleteManualTask(task.id());
        assertThat(store.findManualTaskById(task.id())).isEmpty();
    }
}
