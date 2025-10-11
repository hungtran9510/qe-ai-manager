package com.codex.agentmanager.core.ports;

import com.codex.agentmanager.core.domain.NotificationEvent;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface NotificationEventRepository extends JpaRepository<NotificationEvent, UUID> {
    List<NotificationEvent> findAllByRunIdOrderByCreatedAtAsc(UUID runId);
}
