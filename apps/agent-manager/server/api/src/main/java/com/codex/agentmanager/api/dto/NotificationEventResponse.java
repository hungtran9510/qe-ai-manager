package com.codex.agentmanager.api.dto;

import com.codex.agentmanager.core.domain.NotificationEventType;
import java.time.Instant;
import java.util.UUID;

public record NotificationEventResponse(
        UUID id,
        NotificationEventType type,
        String message,
        Instant createdAt) {}
