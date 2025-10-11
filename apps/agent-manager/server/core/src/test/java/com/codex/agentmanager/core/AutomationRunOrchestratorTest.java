package com.codex.agentmanager.core;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.codex.agentmanager.core.domain.AutomationRun;
import com.codex.agentmanager.core.domain.AutomationRunStatus;
import com.codex.agentmanager.core.domain.NotificationEventType;
import com.codex.agentmanager.core.domain.SelfTestExecution;
import com.codex.agentmanager.core.domain.SelfTestStatus;
import com.codex.agentmanager.core.domain.SubTask;
import com.codex.agentmanager.core.domain.SubTaskStatus;
import com.codex.agentmanager.core.ports.AutomationRunRepository;
import com.codex.agentmanager.core.ports.SubTaskRepository;
import com.codex.agentmanager.core.service.AutomationRunOrchestrator;
import com.codex.agentmanager.core.service.NotificationRecorder;
import com.codex.agentmanager.core.service.ProgressExporter;
import com.codex.agentmanager.core.service.SelfTestCoordinator;
import com.codex.agentmanager.core.service.SubTaskExecutorService;
import java.nio.file.Path;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class AutomationRunOrchestratorTest {

    private AutomationRunRepository automationRunRepository;
    private SubTaskRepository subTaskRepository;
    private SubTaskExecutorService subTaskExecutorService;
    private SelfTestCoordinator selfTestCoordinator;
    private ProgressExporter progressExporter;
    private NotificationRecorder notificationRecorder;
    private AutomationRunOrchestrator orchestrator;

    private AutomationRun run;

    @BeforeEach
    void setUp() {
        automationRunRepository = mock(AutomationRunRepository.class);
        subTaskRepository = mock(SubTaskRepository.class);
        subTaskExecutorService = mock(SubTaskExecutorService.class);
        selfTestCoordinator = mock(SelfTestCoordinator.class);
        progressExporter = mock(ProgressExporter.class);
        notificationRecorder = mock(NotificationRecorder.class);
        orchestrator = new AutomationRunOrchestrator(
                automationRunRepository,
                subTaskRepository,
                subTaskExecutorService,
                selfTestCoordinator,
                progressExporter,
                notificationRecorder);

        run = AutomationRun.builder()
                .id(UUID.randomUUID())
                .title("Daily automation")
                .repoUrl("https://example.com/repo.git")
                .expectedResult("Result")
                .status(AutomationRunStatus.PLANNING)
                .createdAt(Instant.now())
                .updatedAt(Instant.now())
                .build();

        when(automationRunRepository.findById(run.getId())).thenReturn(Optional.of(run));
        when(automationRunRepository.save(any())).thenAnswer(invocation -> invocation.getArgument(0));
        when(notificationRecorder.record(any(), any(NotificationEventType.class), any())).thenReturn(null);
    }

    @Test
    void orchestrateCompletesSuccessfulRun() {
        SubTask subTask = SubTask.builder()
                .id(UUID.randomUUID())
                .run(run)
                .title("Plan work")
                .sequenceIndex(0)
                .status(SubTaskStatus.PLANNED)
                .createdAt(Instant.now())
                .updatedAt(Instant.now())
                .build();

        when(subTaskExecutorService.executeNextPending(run.getId()))
                .thenReturn(Optional.of(subTask))
                .thenReturn(Optional.empty());
        SelfTestExecution execution = SelfTestExecution.builder().status(SelfTestStatus.PASSED).build();
        when(selfTestCoordinator.triggerSuitesForSubTask(subTask)).thenReturn(List.of(execution));
        when(subTaskRepository.countByRunId(run.getId())).thenReturn(1L);
        when(subTaskRepository.countAllByRunIdAndStatus(run.getId(), SubTaskStatus.COMPLETED)).thenReturn(1L);
        when(progressExporter.exportSnapshot(run.getId(), Path.of("./data"))).thenReturn(Path.of("./data/progress_run.csv"));

        orchestrator.orchestrate(run.getId(), Path.of("./data"));

        assertThat(run.getStatus()).isEqualTo(AutomationRunStatus.COMPLETED);
        verify(progressExporter).exportSnapshot(run.getId(), Path.of("./data"));
        verify(subTaskExecutorService, times(2)).executeNextPending(run.getId());
        verify(notificationRecorder).record(run, NotificationEventType.RUN_COMPLETED, "Automation run finished successfully");
    }
}
