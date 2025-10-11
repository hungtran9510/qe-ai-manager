package com.codex.agentmanager.core.service;

import com.codex.agentmanager.core.domain.AutomationRun;
import com.codex.agentmanager.core.domain.NotificationEvent;
import com.codex.agentmanager.core.domain.NotificationEventType;
import com.codex.agentmanager.core.ports.NotificationEventRepository;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class NotificationRecorder {

    private final NotificationEventRepository notificationEventRepository;

    @Transactional
    public NotificationEvent record(AutomationRun run, NotificationEventType type, String message) {
        NotificationEvent event = NotificationEvent.builder()
                .run(run)
                .eventType(type)
                .message(message)
                .createdAt(Instant.now())
                .build();
        return notificationEventRepository.save(event);
    }

    @Transactional(readOnly = true)
    public List<NotificationEvent> listForRun(UUID runId) {
        return notificationEventRepository.findAllByRunIdOrderByCreatedAtAsc(runId);
    }
}
