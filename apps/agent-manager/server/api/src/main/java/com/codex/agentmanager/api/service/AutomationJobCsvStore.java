package com.codex.agentmanager.api.service;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Instant;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
public class AutomationJobCsvStore {

    private static final DateTimeFormatter FORMATTER = DateTimeFormatter.ISO_INSTANT;

    private final Path csvPath;

    public AutomationJobCsvStore(@Value("${agent.workspace.jobs-csv:./data/automation_jobs.csv}") String location) {
        this.csvPath = Path.of(location);
    }

    public synchronized List<Record> listByRunId(UUID runId) {
        return readAll().stream().filter(record -> record.runId().equals(runId)).toList();
    }

    public synchronized Optional<Record> findByJobIdentifier(String jobIdentifier) {
        return readAll().stream().filter(record -> record.jobIdentifier().equals(jobIdentifier)).findFirst();
    }

    public synchronized void save(Record record) {
        List<Record> all = new ArrayList<>(readAll());
        int index = -1;
        for (int i = 0; i < all.size(); i++) {
            if (all.get(i).id().equals(record.id())) {
                index = i;
                break;
            }
        }
        if (index >= 0) {
            all.set(index, record);
        } else {
            all.add(record);
        }
        writeAll(all);
    }

    private List<Record> readAll() {
        if (!Files.exists(csvPath)) {
            return Collections.emptyList();
        }
        try {
            return Files.readAllLines(csvPath).stream()
                    .skip(1)
                    .filter(line -> !line.isBlank())
                    .map(this::parseLine)
                    .toList();
        } catch (IOException ex) {
            throw new IllegalStateException("Failed to read automation jobs CSV", ex);
        }
    }

    private void writeAll(List<Record> records) {
        try {
            Files.createDirectories(csvPath.getParent());
            List<String> lines = new ArrayList<>();
            lines.add("id,runId,jobIdentifier,title,description,status,createdAt,updatedAt");
            for (Record record : records) {
                lines.add(String.join(",",
                        record.id().toString(),
                        record.runId().toString(),
                        CsvUtils.escape(record.jobIdentifier()),
                        CsvUtils.escape(record.title()),
                        CsvUtils.escape(record.description() == null ? "" : record.description()),
                        record.status(),
                        FORMATTER.format(record.createdAt()),
                        FORMATTER.format(record.updatedAt())));
            }
            Files.write(csvPath, lines);
        } catch (IOException ex) {
            throw new IllegalStateException("Failed to write automation jobs CSV", ex);
        }
    }

    private Record parseLine(String line) {
        List<String> parts = CsvUtils.split(line);
        if (parts.size() < 8) {
            throw new IllegalStateException("Malformed automation job CSV line: " + line);
        }
        return new Record(
                UUID.fromString(parts.get(0)),
                UUID.fromString(parts.get(1)),
                parts.get(2),
                parts.get(3),
                parts.get(4).isEmpty() ? null : parts.get(4),
                parts.get(5),
                Instant.from(FORMATTER.parse(parts.get(6))),
                Instant.from(FORMATTER.parse(parts.get(7))));
    }

    public record Record(
            UUID id,
            UUID runId,
            String jobIdentifier,
            String title,
            String description,
            String status,
            Instant createdAt,
            Instant updatedAt) {}
}
