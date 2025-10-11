package com.codex.agentmanager.api;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

@SpringBootTest
@AutoConfigureMockMvc
class ManualTaskControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    private UUID runId;
    private String jobId;

    @BeforeEach
    void setUp() throws Exception {
        Files.deleteIfExists(Path.of("./data/manual_tasks.csv"));
        Files.deleteIfExists(Path.of("./data/automation_runs.csv"));
        Files.deleteIfExists(Path.of("./data/automation_jobs.csv"));
        Map<String, Object> payload = Map.of(
                "title", "Automation",
                "repoUrl", "https://example.com/repo.git",
                "expectedResult", "Result",
                "objective", "Objective",
                "repoDescription", "Desc",
                "jobs", java.util.List.of(Map.of("id", "TASK-101", "title", "Do work", "description", "")));

        MvcResult result = mockMvc.perform(post("/api/runs")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(payload)))
                .andExpect(status().isCreated())
                .andReturn();

        JsonNode root = objectMapper.readTree(result.getResponse().getContentAsString());
        runId = UUID.fromString(root.get("id").asText());
        jobId = root.withArray("jobs").get(0).get("jobId").asText();
    }

    @Test
    void manualTaskCrudFlow() throws Exception {
        Map<String, Object> createPayload = Map.of(
                "jobId", jobId,
                "sequenceIndex", 0,
                "startingStep", "Start task",
                "finalStep", "Finish task",
                "instructions", "Do something");

        MvcResult createResult = mockMvc.perform(post("/api/runs/" + runId + "/tasks")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(createPayload)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.jobId").value(jobId))
                .andReturn();

        JsonNode createdNode = objectMapper.readTree(createResult.getResponse().getContentAsString());
        UUID taskId = UUID.fromString(createdNode.get("id").asText());

        mockMvc.perform(get("/api/tasks/" + taskId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.instructions").value("Do something"));

        Map<String, Object> updatePayload = Map.of(
                "sequenceIndex", 1,
                "startingStep", "Start updated",
                "finalStep", "Finish updated",
                "instructions", "Updated instructions");

        mockMvc.perform(put("/api/tasks/" + taskId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updatePayload)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.sequenceIndex").value(1))
                .andExpect(jsonPath("$.instructions").value("Updated instructions"));

        mockMvc.perform(delete("/api/tasks/" + taskId))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/tasks/" + taskId))
                .andExpect(status().isNotFound());
    }
}
