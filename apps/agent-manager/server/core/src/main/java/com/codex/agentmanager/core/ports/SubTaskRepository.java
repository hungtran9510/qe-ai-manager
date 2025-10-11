package com.codex.agentmanager.core.ports;

import com.codex.agentmanager.core.domain.SubTask;
import com.codex.agentmanager.core.domain.SubTaskStatus;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SubTaskRepository extends JpaRepository<SubTask, UUID> {
    List<SubTask> findAllByRunIdOrderBySequenceIndex(UUID runId);

    long countAllByRunIdAndStatus(UUID runId, SubTaskStatus status);

    long countByRunId(UUID runId);
}
