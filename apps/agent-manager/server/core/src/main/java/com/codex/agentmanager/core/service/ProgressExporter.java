package com.codex.agentmanager.core.service;

import com.codex.agentmanager.core.domain.AutomationRun;
import com.codex.agentmanager.core.domain.ProgressSnapshot;
import com.codex.agentmanager.core.domain.SubTask;
import com.codex.agentmanager.core.domain.SubTaskStatus;
import com.codex.agentmanager.core.ports.AutomationRunRepository;
import com.codex.agentmanager.core.ports.ProgressSnapshotRepository;
import com.codex.agentmanager.core.ports.SubTaskRepository;
import java.io.IOException;
import java.io.PrintWriter;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ProgressExporter {

    private static final Logger log = LoggerFactory.getLogger(ProgressExporter.class);

    private final SubTaskRepository subTaskRepository;
    private final ProgressSnapshotRepository progressSnapshotRepository;
    private final AutomationRunRepository automationRunRepository;

    @Transactional
    public Path exportSnapshot(UUID runId, Path targetDirectory) {
        AutomationRun run = automationRunRepository.findById(runId)
                .orElseThrow(() -> new IllegalArgumentException("Run %s not found".formatted(runId)));
        List<SubTask> subtasks = subTaskRepository.findAllByRunIdOrderBySequenceIndex(runId);
        long completed = subtasks.stream().filter(st -> st.getStatus() == SubTaskStatus.COMPLETED).count();
        Path csvPath = targetDirectory.resolve("progress_" + runId + ".csv");
        try {
            Files.createDirectories(csvPath.getParent());
            try (PrintWriter writer = new PrintWriter(Files.newBufferedWriter(csvPath))) {
                writer.println("subtask_id,status,last_output");
                for (SubTask subTask : subtasks) {
                    writer.printf("%s,%s,%s%n",
                            subTask.getId(),
                            subTask.getStatus(),
                            sanitize(subTask.getCursorOutput()));
                }
            }
        } catch (IOException e) {
            throw new IllegalStateException("Failed to write progress CSV", e);
        }

        ProgressSnapshot snapshot = ProgressSnapshot.builder()
                .run(run)
                .completedSubtasks((int) completed)
                .totalSubtasks(subtasks.size())
                .exportedCsvPath(csvPath.toAbsolutePath().toString())
                .createdAt(Instant.now())
                .build();
        progressSnapshotRepository.save(snapshot);
        log.info("Exported progress snapshot for run {} to {}", runId, csvPath);
        return csvPath;
    }

    private String sanitize(String raw) {
        if (raw == null) {
            return "";
        }
        return raw.replaceAll("\n", " ").replaceAll(",", ";");
    }
}
