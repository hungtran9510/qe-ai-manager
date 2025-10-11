package com.codex.agentmanager.core.ports;

import com.codex.agentmanager.core.domain.AutomationRun;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AutomationRunRepository extends JpaRepository<AutomationRun, UUID> {
    Optional<AutomationRun> findByTitleIgnoreCase(String title);
}
