package com.codex.agentmanager.core.service;

import com.codex.agentmanager.core.domain.AutomationRun;
import com.codex.agentmanager.core.domain.SubTask;
import java.util.List;

public interface CursorAutomationClient {

    List<SubTask> planSubtasks(AutomationRun run, String objective, String repoDescription);

    CursorExecutionResult executeSubtask(SubTask subTask);

    record CursorExecutionResult(boolean success, String output, List<String> generatedArtifacts) {}
}
