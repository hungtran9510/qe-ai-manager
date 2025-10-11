package com.codex.agentmanager.core.service;

import com.codex.agentmanager.core.domain.AutomationRun;
import com.codex.agentmanager.core.domain.AutomationRunStatus;
import com.codex.agentmanager.core.domain.NotificationEventType;
import com.codex.agentmanager.core.domain.SelfTestExecution;
import com.codex.agentmanager.core.domain.SelfTestStatus;
import com.codex.agentmanager.core.domain.SubTask;
import com.codex.agentmanager.core.domain.SubTaskStatus;
import com.codex.agentmanager.core.ports.AutomationRunRepository;
import com.codex.agentmanager.core.ports.SubTaskRepository;
import java.nio.file.Path;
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
public class AutomationRunOrchestrator {

    private static final Logger log = LoggerFactory.getLogger(AutomationRunOrchestrator.class);

    private final AutomationRunRepository automationRunRepository;
    private final SubTaskRepository subTaskRepository;
    private final SubTaskExecutorService subTaskExecutorService;
    private final SelfTestCoordinator selfTestCoordinator;
    private final ProgressExporter progressExporter;
    private final NotificationRecorder notificationRecorder;

    @Transactional
    public void orchestrate(UUID runId, Path progressDirectory) {
        AutomationRun run = automationRunRepository.findById(runId)
                .orElseThrow(() -> new IllegalArgumentException("Run %s not found".formatted(runId)));
        notificationRecorder.record(run, NotificationEventType.RUN_CREATED, "Automation run created");

        while (true) {
            Optional<SubTask> maybe = processNextStepInternal(run, progressDirectory);
            if (maybe.isEmpty()) {
                break;
            }
            if (run.getStatus() == AutomationRunStatus.FAILED) {
                break;
            }
        }
        finalizeRun(run);
    }

    @Transactional
    public Optional<SubTask> processNextStep(UUID runId, Path progressDirectory) {
        AutomationRun run = automationRunRepository.findById(runId)
                .orElseThrow(() -> new IllegalArgumentException("Run %s not found".formatted(runId)));
        Optional<SubTask> executed = processNextStepInternal(run, progressDirectory);
        finalizeRun(run);
        return executed;
    }

    private Optional<SubTask> processNextStepInternal(AutomationRun run, Path progressDirectory) {
        Optional<SubTask> maybe = subTaskExecutorService.executeNextPending(run.getId());
        if (maybe.isEmpty()) {
            return Optional.empty();
        }
        SubTask executed = maybe.get();
        notificationRecorder.record(run, NotificationEventType.SUBTASK_COMPLETED,
                "Subtask %d executed".formatted(executed.getSequenceIndex()));
        List<SelfTestExecution> executions = selfTestCoordinator.triggerSuitesForSubTask(executed);
        boolean failedSuite = executions.stream().anyMatch(exec -> exec.getStatus() == SelfTestStatus.FAILED);
        if (failedSuite || executed.getStatus() == SubTaskStatus.FAILED) {
            log.warn("Subtask {} failed validation", executed.getId());
            notificationRecorder.record(run, NotificationEventType.SELF_TEST_FAILED,
                    "Validation failed for subtask %d".formatted(executed.getSequenceIndex()));
            run.setStatus(AutomationRunStatus.FAILED);
            String existing = Optional.ofNullable(executed.getCursorOutput()).orElse("");
            executed.markFailed(existing + "\nSelf-tests failed");
            subTaskRepository.save(executed);
            automationRunRepository.save(run);
        } else {
            notificationRecorder.record(run, NotificationEventType.SELF_TEST_PASSED,
                    "Validation passed for subtask %d".formatted(executed.getSequenceIndex()));
            progressExporter.exportSnapshot(run.getId(), progressDirectory);
        }
        return Optional.of(executed);
    }

    private void finalizeRun(AutomationRun run) {
        if (run.getStatus() == AutomationRunStatus.FAILED) {
            return;
        }
        long total = subTaskRepository.countByRunId(run.getId());
        long completed = subTaskRepository.countAllByRunIdAndStatus(run.getId(), SubTaskStatus.COMPLETED);
        if (total > 0 && completed == total) {
            run.setStatus(AutomationRunStatus.COMPLETED);
            automationRunRepository.save(run);
            notificationRecorder.record(run, NotificationEventType.RUN_COMPLETED, "Automation run finished successfully");
        }
    }
}
