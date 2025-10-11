package com.codex.agentmanager.core.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder(toBuilder = true)
@Entity
@Table(name = "subtasks")
public class SubTask {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "run_id", nullable = false)
    private AutomationRun run;

    @Column(name = "title", nullable = false)
    private String title;

    @Column(name = "sequence_index", nullable = false)
    private int sequenceIndex;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    private SubTaskStatus status;

    @Column(name = "cursor_prompt", length = 2048)
    private String cursorPrompt;

    @Column(name = "cursor_output", columnDefinition = "TEXT")
    private String cursorOutput;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @PrePersist
    public void prePersist() {
        Instant now = Instant.now();
        if (createdAt == null) {
            createdAt = now;
        }
        updatedAt = now;
        if (status == null) {
            status = SubTaskStatus.PENDING;
        }
    }

    @PreUpdate
    public void preUpdate() {
        updatedAt = Instant.now();
    }

    public void markExecuting() {
        status = SubTaskStatus.EXECUTING;
        updatedAt = Instant.now();
    }

    public void markCompleted(String output) {
        status = SubTaskStatus.COMPLETED;
        cursorOutput = output;
        updatedAt = Instant.now();
    }

    public void markFailed(String output) {
        status = SubTaskStatus.FAILED;
        cursorOutput = output;
        updatedAt = Instant.now();
    }
}
