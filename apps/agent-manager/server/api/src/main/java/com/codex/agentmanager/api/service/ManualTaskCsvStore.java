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
import java.util.stream.Collectors;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
public class ManualTaskCsvStore {

    private static final DateTimeFormatter FORMATTER = DateTimeFormatter.ISO_INSTANT;

    private final Path csvPath;

    public ManualTaskCsvStore(@Value("${agent.workspace.tasks-csv:./data/manual_tasks.csv}") String csvLocation) {
        this.csvPath = Path.of(csvLocation);
    }

    public synchronized List<Record> listByRunId(UUID runId) {
        return readAll().stream().filter(record -> record.runId().equals(runId)).toList();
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

    public synchronized void delete(UUID id) {
        List<Record> remaining = readAll().stream()
                .filter(record -> !record.id().equals(id))
                .collect(Collectors.toCollection(ArrayList::new));
        writeAll(remaining);
    }

    private List<Record> readAll() {
        if (!Files.exists(csvPath)) {
            return Collections.emptyList();
        }
        try {
            return Files.readAllLines(csvPath).stream()
                    .skip(1) // header
                    .filter(line -> !line.isBlank())
                    .map(this::parseLine)
                    .toList();
        } catch (IOException ex) {
            throw new IllegalStateException("Failed to read manual tasks CSV", ex);
        }
    }

    private void writeAll(List<Record> records) {
        try {
            Files.createDirectories(csvPath.getParent());
            List<String> lines = new ArrayList<>();
            lines.add("id,runId,jobId,sequenceIndex,startingStep,finalStep,instructions,createdAt,updatedAt");
            for (Record record : records) {
                lines.add(String.join(",",
                        record.id().toString(),
                        record.runId().toString(),
                        CsvUtils.escape(record.jobId()),
                        Integer.toString(record.sequenceIndex()),
                        CsvUtils.escape(record.startingStep()),
                        CsvUtils.escape(record.finalStep()),
                        CsvUtils.escape(record.instructions()),
                        FORMATTER.format(record.createdAt()),
                        FORMATTER.format(record.updatedAt())));
            }
            Files.write(csvPath, lines);
        } catch (IOException ex) {
            throw new IllegalStateException("Failed to write manual tasks CSV", ex);
        }
    }

    private Record parseLine(String line) {
        List<String> parts = CsvUtils.split(line);
        if (parts.size() < 9) {
            throw new IllegalStateException("Malformed manual task CSV line: " + line);
        }
        return new Record(
                UUID.fromString(parts.get(0)),
                UUID.fromString(parts.get(1)),
                parts.get(2),
                Integer.parseInt(parts.get(3)),
                parts.get(4),
                parts.get(5),
                parts.get(6),
                Instant.from(FORMATTER.parse(parts.get(7))),
                Instant.from(FORMATTER.parse(parts.get(8))));
    }

    public record Record(
            UUID id,
            UUID runId,
            String jobId,
            int sequenceIndex,
            String startingStep,
            String finalStep,
            String instructions,
            Instant createdAt,
            Instant updatedAt) {}
}
