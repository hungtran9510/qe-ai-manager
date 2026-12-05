package com.agentmanager.api.service;

import com.agentmanager.api.dto.RunDetailResponse;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.ObjectWriter;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import org.springframework.stereotype.Service;

@Service
public class ProgressExportService {

    private final ObjectWriter writer;
    private final Path exportDirectory;

    public ProgressExportService(ObjectMapper objectMapper, Path agentManagerDataDirectory) {
        this.writer = objectMapper.writerWithDefaultPrettyPrinter();
        this.exportDirectory = agentManagerDataDirectory.toAbsolutePath();
    }

    public Path exportRunSnapshot(RunDetailResponse snapshot) throws IOException {
        Files.createDirectories(exportDirectory);
        Path target = exportDirectory.resolve("run_%s_snapshot.json".formatted(snapshot.run().id()));
        writer.writeValue(target.toFile(), snapshot);
        return target;
    }
}
