package com.codex.agentmanager.core.service;

import com.codex.agentmanager.core.domain.AutomationRun;
import com.codex.agentmanager.core.domain.AutomationRunStatus;
import com.codex.agentmanager.core.domain.SubTask;
import com.codex.agentmanager.core.domain.SubTaskStatus;
import com.codex.agentmanager.core.ports.AutomationRunRepository;
import com.codex.agentmanager.core.ports.SubTaskRepository;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class SubTaskExecutorService {

    private static final Logger log = LoggerFactory.getLogger(SubTaskExecutorService.class);

    private final SubTaskRepository subTaskRepository;
    private final AutomationRunRepository automationRunRepository;
    private final CursorAutomationClient cursorAutomationClient;

    @Transactional
    public Optional<SubTask> executeNextPending(UUID runId) {
        List<SubTask> subtasks = subTaskRepository.findAllByRunIdOrderBySequenceIndex(runId);
        return subtasks.stream()
                .filter(subTask -> subTask.getStatus() == SubTaskStatus.PLANNED || subTask.getStatus() == SubTaskStatus.PENDING)
                .findFirst()
                .map(this::execute);
    }

    private SubTask execute(SubTask subTask) {
        log.info("Executing subtask {}", subTask.getId());
        subTask.setStatus(SubTaskStatus.EXECUTING);
        subTask.setUpdatedAt(Instant.now());
        subTaskRepository.save(subTask);

        CursorAutomationClient.CursorExecutionResult result = cursorAutomationClient.executeSubtask(subTask);

        if (result.success()) {
            subTask.markCompleted(result.output());
        } else {
            subTask.markFailed(result.output());
            AutomationRun run = subTask.getRun();
            run.setStatus(AutomationRunStatus.FAILED);
            automationRunRepository.save(run);
        }

        return subTaskRepository.save(subTask);
    }
}
