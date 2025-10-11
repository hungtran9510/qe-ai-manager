package com.codex.agentmanager.core.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OneToMany;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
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
@Table(name = "automation_runs")
public class AutomationRun {

    @Id
    @Column(name = "id", nullable = false, updatable = false)
    private UUID id;

    @Column(name = "title", nullable = false)
    private String title;

    @Column(name = "repo_url", nullable = false)
    private String repoUrl;

    @Column(name = "objective", nullable = false, length = 2048)
    private String objective;

    @Column(name = "repo_description", length = 2048)
    private String repoDescription;

    @Column(name = "expected_result", nullable = false, length = 2048)
    private String expectedResult;

    @Column(name = "results_file_path", length = 1024)
    private String resultsFilePath;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    private AutomationRunStatus status;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @OneToMany(mappedBy = "run", fetch = FetchType.LAZY, orphanRemoval = true)
    @Builder.Default
    private List<Job> jobs = new ArrayList<>();

    @OneToMany(mappedBy = "run", fetch = FetchType.LAZY, orphanRemoval = true)
    @Builder.Default
    private List<ManualTask> manualTasks = new ArrayList<>();

    @PrePersist
    public void prePersist() {
        Instant now = Instant.now();
        createdAt = now;
        updatedAt = now;
        if (id == null) {
            id = UUID.randomUUID();
        }
        if (status == null) {
            status = AutomationRunStatus.PENDING;
        }
    }

    @PreUpdate
    public void preUpdate() {
        updatedAt = Instant.now();
    }
}
