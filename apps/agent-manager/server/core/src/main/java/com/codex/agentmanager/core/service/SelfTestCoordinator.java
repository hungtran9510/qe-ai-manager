package com.codex.agentmanager.core.service;

import com.codex.agentmanager.core.domain.SelfTestExecution;
import com.codex.agentmanager.core.domain.SelfTestStatus;
import com.codex.agentmanager.core.domain.SelfTestSuite;
import com.codex.agentmanager.core.domain.SubTask;
import com.codex.agentmanager.core.ports.SelfTestExecutionRepository;
import com.codex.agentmanager.core.ports.SelfTestSuiteRepository;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class SelfTestCoordinator {

    private static final Logger log = LoggerFactory.getLogger(SelfTestCoordinator.class);
    private static final String SIMULATED_LOG_TEMPLATE = "Simulated execution of '%s' at %s";

    private final SelfTestSuiteRepository selfTestSuiteRepository;
    private final SelfTestExecutionRepository selfTestExecutionRepository;

    @Transactional
    public List<SelfTestExecution> triggerSuitesForSubTask(SubTask subTask) {
        UUID runId = subTask.getRun().getId();
        List<SelfTestSuite> suites = selfTestSuiteRepository.findAllByRunId(runId);
        log.info("Triggering {} suites for subtask {}", suites.size(), subTask.getId());

        List<SelfTestExecution> executions = new ArrayList<>();
        for (SelfTestSuite suite : suites) {
            executions.add(runSuite(subTask, suite));
        }
        return executions;
    }

    private SelfTestExecution runSuite(SubTask subTask, SelfTestSuite suite) {
        SelfTestExecution execution = SelfTestExecution.builder()
                .suite(suite)
                .subTask(subTask)
                .status(SelfTestStatus.RUNNING)
                .startedAt(Instant.now())
                .build();
        execution = selfTestExecutionRepository.save(execution);

        try {
            // TODO: replace with actual process execution for the command defined on suite.getCommand().
            String logs = SIMULATED_LOG_TEMPLATE.formatted(suite.getCommand(), Instant.now());
            execution.markFinished(SelfTestStatus.PASSED, logs);
            suite.markStatus(SelfTestStatus.PASSED);
        } catch (Exception exception) {
            log.error("Self-test suite {} failed", suite.getId(), exception);
            execution.markFinished(SelfTestStatus.FAILED, exception.getMessage());
            suite.markStatus(SelfTestStatus.FAILED);
        }

        selfTestSuiteRepository.save(suite);
        return selfTestExecutionRepository.save(execution);
    }
}
