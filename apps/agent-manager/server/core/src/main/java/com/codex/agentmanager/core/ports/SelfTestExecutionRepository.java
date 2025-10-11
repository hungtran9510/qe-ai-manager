package com.codex.agentmanager.core.ports;

import com.codex.agentmanager.core.domain.SelfTestExecution;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SelfTestExecutionRepository extends JpaRepository<SelfTestExecution, UUID> {
    List<SelfTestExecution> findAllBySubTaskId(UUID subTaskId);
}
