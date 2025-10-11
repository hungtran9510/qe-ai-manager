package com.codex.agentmanager.core.ports;

import com.codex.agentmanager.core.domain.ProgressSnapshot;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProgressSnapshotRepository extends JpaRepository<ProgressSnapshot, UUID> {
    Optional<ProgressSnapshot> findTopByRunIdOrderByCreatedAtDesc(UUID runId);
}
