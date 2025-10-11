package com.codex.agentmanager.core.ports;

import com.codex.agentmanager.core.domain.SelfTestSuite;
import com.codex.agentmanager.core.domain.SelfTestType;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SelfTestSuiteRepository extends JpaRepository<SelfTestSuite, UUID> {
    List<SelfTestSuite> findAllByRunId(UUID runId);

    List<SelfTestSuite> findAllByRunIdAndType(UUID runId, SelfTestType type);
}
