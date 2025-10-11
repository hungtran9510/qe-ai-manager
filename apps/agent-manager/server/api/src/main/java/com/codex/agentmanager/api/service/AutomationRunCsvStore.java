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
public class AutomationRunCsvStore {

    private static final DateTimeFormatter FORMATTER = DateTimeFormatter.ISO_INSTANT;

    private final Path csvPath;

    public AutomationRunCsvStore(@Value("${agent.workspace.runs-csv:./data/automation_runs.csv}") String location) {
        this.csvPath = Path.of(location);
    }

    public synchronized List<Record> listAll() {
        return readAll();
    }

    public synchronized List<UUID> listRunIds() {
        return readAll().stream().map(Record::id).toList();
    }

    public synchronized Optional<Record> findById(UUID id) {
        return readAll().stream().filter(record -> record.id().equals(id)).findFirst();
    }

    public synchronized Record save(Record record) {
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
        return record;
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
            throw new IllegalStateException("Failed to read automation runs CSV", ex);
        }
    }

    private void writeAll(List<Record> records) {
        try {
            Files.createDirectories(csvPath.getParent());
            List<String> lines = new ArrayList<>();
            lines.add("id,title,repoUrl,objective,repoDescription,expectedResult,status,createdAt,updatedAt");
            for (Record record : records) {
                lines.add(String.join(",",
                        record.id().toString(),
                        escape(record.title()),
                        escape(record.repoUrl()),
                        escape(record.objective()),
                        escape(record.repoDescription()),
                        escape(record.expectedResult()),
                        record.status(),
                        FORMATTER.format(record.createdAt()),
                        FORMATTER.format(record.updatedAt())));
            }
            Files.write(csvPath, lines);
        } catch (IOException ex) {
            throw new IllegalStateException("Failed to write automation runs CSV", ex);
        }
    }

    private Record parseLine(String line) {
        List<String> parts = CsvUtils.split(line);
        if (parts.size() < 9) {
            throw new IllegalStateException("Malformed automation run CSV line: " + line);
        }
        return new Record(
                UUID.fromString(parts.get(0)),
                parts.get(1),
                parts.get(2),
                parts.get(3),
                emptyToNull(parts.get(4)),
                parts.get(5),
                parts.get(6),
                Instant.from(FORMATTER.parse(parts.get(7))),
                Instant.from(FORMATTER.parse(parts.get(8))));
    }

    private String escape(String value) {
        if (value == null) {
            return "";
        }
        return CsvUtils.escape(value);
    }

    private String emptyToNull(String value) {
        return (value == null || value.isEmpty()) ? null : value;
    }

    public record Record(
            UUID id,
            String title,
            String repoUrl,
            String objective,
            String repoDescription,
            String expectedResult,
            String status,
            Instant createdAt,
            Instant updatedAt) {}
}
