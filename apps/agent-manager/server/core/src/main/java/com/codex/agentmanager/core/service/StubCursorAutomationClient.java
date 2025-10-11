package com.codex.agentmanager.core.service;

import com.codex.agentmanager.core.domain.AutomationRun;
import com.codex.agentmanager.core.domain.SubTask;
import com.codex.agentmanager.core.domain.SubTaskStatus;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.atomic.AtomicInteger;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

@Component
public class StubCursorAutomationClient implements CursorAutomationClient {

    private static final Logger log = LoggerFactory.getLogger(StubCursorAutomationClient.class);

    @Override
    public List<SubTask> planSubtasks(AutomationRun run, String objective, String repoDescription) {
        log.info("Planning subtasks for run {}", run.getId());
        List<SubTask> subtasks = new ArrayList<>();
        AtomicInteger index = new AtomicInteger(0);
        subtasks.add(buildStub(run, index.getAndIncrement(), "Review repository context"));
        subtasks.add(buildStub(run, index.getAndIncrement(), "Implement automation flow"));
        subtasks.add(buildStub(run, index.getAndIncrement(), "Run self-tests"));
        subtasks.add(buildStub(run, index.getAndIncrement(), "Publish progress update"));
        return subtasks;
    }

    @Override
    public CursorExecutionResult executeSubtask(SubTask subTask) {
        log.info("Executing subtask {}", subTask.getTitle());
        subTask.setStatus(SubTaskStatus.VERIFYING);
        subTask.setUpdatedAt(Instant.now());
        String output = "Stub execution completed successfully for: " + subTask.getTitle();
        return new CursorExecutionResult(true, output, List.of("stub-artifact.log"));
    }

    private SubTask buildStub(AutomationRun run, int index, String title) {
        return SubTask.builder()
                .run(run)
                .title(title)
                .sequenceIndex(index)
                .status(SubTaskStatus.PLANNED)
                .createdAt(Instant.now())
                .updatedAt(Instant.now())
                .build();
    }
}
