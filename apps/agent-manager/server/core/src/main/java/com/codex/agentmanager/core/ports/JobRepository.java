package com.codex.agentmanager.core.ports;

import com.codex.agentmanager.core.domain.Job;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface JobRepository extends JpaRepository<Job, UUID> {
    List<Job> findAllByRunIdOrderByCreatedAtAsc(UUID runId);

    Optional<Job> findByJobIdentifier(String jobIdentifier);

    Optional<Job> findByRunIdAndJobIdentifier(UUID runId, String jobIdentifier);
}
