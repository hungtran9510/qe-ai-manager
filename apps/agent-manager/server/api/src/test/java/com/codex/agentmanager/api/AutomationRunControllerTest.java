package com.codex.agentmanager.api;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class AutomationRunControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void createRunReturnsCreated() throws Exception {
        Files.deleteIfExists(Path.of("./data/automation_runs.csv"));
        Files.deleteIfExists(Path.of("./data/automation_jobs.csv"));
        Map<String, Object> payload = Map.of(
                "title", "Daily automation",
                "repoUrl", "https://example.com/repo.git",
                "expectedResult", "Produce summary",
                "objective", "Automate tasks",
                "repoDescription", "Monorepo",
                "jobs", java.util.List.of(
                        Map.of("id", "JOB-1", "title", "Compile report", "description", "Summarize weekly metrics")),
                "testCommands", Map.of(
                        "unit", "./gradlew test",
                        "component", "./gradlew integrationTest",
                        "blackbox", "./gradlew cucumber",
                        "e2e", "pnpm test:e2e"));

        mockMvc.perform(post("/api/runs")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(payload)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.jobs[0].jobId").value("JOB-1"))
                .andExpect(jsonPath("$.tasks[0].finalStep").value(org.hamcrest.Matchers.containsString("/api/jobs/JOB-1/status")));
    }

    @Test
    void listRunIdsReturnsIds() throws Exception {
        Files.deleteIfExists(Path.of("./data/automation_runs.csv"));
        Files.deleteIfExists(Path.of("./data/automation_jobs.csv"));
        Map<String, Object> payload = Map.of(
                "title", "Daily automation",
                "repoUrl", "https://example.com/repo.git",
                "expectedResult", "Produce summary",
                "objective", "Automate tasks",
                "repoDescription", "Monorepo",
                "jobs", java.util.List.of(
                        Map.of("id", "JOB-1", "title", "Compile report", "description", "Summarize weekly metrics")));

        mockMvc.perform(post("/api/runs")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(payload)))
                .andExpect(status().isCreated());

        mockMvc.perform(get("/api/runs/ids"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0]").isNotEmpty());
    }

    @Test
    void listRunSummariesReturnsTitles() throws Exception {
        Files.deleteIfExists(Path.of("./data/automation_runs.csv"));
        Files.deleteIfExists(Path.of("./data/automation_jobs.csv"));
        Map<String, Object> payload = Map.of(
                "title", "Daily automation",
                "repoUrl", "https://example.com/repo.git",
                "expectedResult", "Produce summary",
                "objective", "Automate tasks",
                "repoDescription", "Monorepo",
                "jobs", java.util.List.of(
                        Map.of("id", "JOB-1", "title", "Compile report", "description", "Summarize weekly metrics")));

        mockMvc.perform(post("/api/runs")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(payload)))
                .andExpect(status().isCreated());

        mockMvc.perform(get("/api/runs/summaries"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].title").value("Daily automation"));
    }
}
