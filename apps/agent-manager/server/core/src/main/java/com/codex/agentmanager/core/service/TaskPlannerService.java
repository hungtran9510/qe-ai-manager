package com.codex.agentmanager.core.service;

import com.codex.agentmanager.core.domain.AutomationRun;
import com.codex.agentmanager.core.domain.AutomationRunStatus;
import com.codex.agentmanager.core.domain.SubTask;
import com.codex.agentmanager.core.ports.AutomationRunRepository;
import com.codex.agentmanager.core.ports.SubTaskRepository;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class TaskPlannerService {

    private static final Logger log = LoggerFactory.getLogger(TaskPlannerService.class);

    private final AutomationRunRepository automationRunRepository;
    private final SubTaskRepository subTaskRepository;
    private final CursorAutomationClient cursorAutomationClient;

    @Transactional
    public List<SubTask> planRun(AutomationRun run, String objective, String repoDescription) {
        log.info("Planning run {}", run.getId());
        run.setStatus(AutomationRunStatus.PLANNING);
        automationRunRepository.save(run);
        List<SubTask> planned = cursorAutomationClient.planSubtasks(run, objective, repoDescription);
        List<SubTask> persisted = subTaskRepository.saveAll(planned);
        run.setStatus(AutomationRunStatus.EXECUTING);
        automationRunRepository.save(run);
        return persisted;
    }
}
