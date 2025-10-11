package com.codex.agentmanager.core;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.codex.agentmanager.core.domain.AutomationRun;
import com.codex.agentmanager.core.domain.AutomationRunStatus;
import com.codex.agentmanager.core.domain.SubTask;
import com.codex.agentmanager.core.domain.SubTaskStatus;
import com.codex.agentmanager.core.ports.AutomationRunRepository;
import com.codex.agentmanager.core.ports.SubTaskRepository;
import com.codex.agentmanager.core.service.CursorAutomationClient;
import com.codex.agentmanager.core.service.TaskPlannerService;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class TaskPlannerServiceTest {

    private AutomationRunRepository automationRunRepository;
    private SubTaskRepository subTaskRepository;
    private CursorAutomationClient cursorAutomationClient;
    private TaskPlannerService plannerService;

    @BeforeEach
    void setUp() {
        automationRunRepository = mock(AutomationRunRepository.class);
        subTaskRepository = mock(SubTaskRepository.class);
        cursorAutomationClient = mock(CursorAutomationClient.class);
        plannerService = new TaskPlannerService(automationRunRepository, subTaskRepository, cursorAutomationClient);
    }

    @Test
    void planRunPersistsSubtasksAndTransitionsStatus() {
        AutomationRun run = AutomationRun.builder()
                .id(UUID.randomUUID())
                .title("Test Run")
                .repoUrl("git@example.com:test.git")
                .expectedResult("Result")
                .status(AutomationRunStatus.PENDING)
                .createdAt(Instant.now())
                .updatedAt(Instant.now())
                .build();

        List<SubTask> subtasks = List.of(SubTask.builder()
                .run(run)
                .title("Do something")
                .sequenceIndex(0)
                .status(SubTaskStatus.PLANNED)
                .createdAt(Instant.now())
                .updatedAt(Instant.now())
                .build());

        when(cursorAutomationClient.planSubtasks(any(), any(), any())).thenReturn(subtasks);
        when(subTaskRepository.saveAll(subtasks)).thenReturn(subtasks);

        List<SubTask> saved = plannerService.planRun(run, "Objective", "Repo description");

        assertThat(saved).hasSize(1);
        verify(automationRunRepository, times(2)).save(run);
        verify(subTaskRepository).saveAll(subtasks);
        assertThat(run.getStatus()).isEqualTo(AutomationRunStatus.EXECUTING);
    }
}
