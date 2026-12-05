package com.agentmanager.api.configuration;

import com.agentmanager.core.persistence.AutomationDataStore;
import com.agentmanager.core.persistence.csv.CsvAutomationDataStore;
import com.agentmanager.core.service.AutomationService;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class AutomationConfiguration {

    @Bean
    public Path agentManagerDataDirectory(
            @Value("${agent.manager.data-directory:server/api/data}") String dataDirectory
    ) {
        try {
            Path directory = Path.of(dataDirectory).toAbsolutePath();
            Files.createDirectories(directory);
            return directory;
        } catch (IOException e) {
            throw new IllegalStateException("Failed to create data directory", e);
        }
    }

    @Bean
    public AutomationDataStore automationDataStore(Path agentManagerDataDirectory) {
        try {
            return new CsvAutomationDataStore(agentManagerDataDirectory);
        } catch (IOException e) {
            throw new IllegalStateException("Failed to initialize CSV data store", e);
        }
    }

    @Bean
    public AutomationService automationService(AutomationDataStore dataStore) {
        return new AutomationService(dataStore);
    }
}
