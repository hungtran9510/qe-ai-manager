package com.codex.agentmanager.core.ports;

import com.codex.agentmanager.core.domain.ManualTask;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ManualTaskRepository extends JpaRepository<ManualTask, UUID> {
    List<ManualTask> findAllByRunIdOrderBySequenceIndex(UUID runId);
}
