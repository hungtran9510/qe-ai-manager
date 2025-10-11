package com.codex.agentmanager.api;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.domain.EntityScan;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;

@SpringBootApplication(scanBasePackages = "com.codex.agentmanager")
@EntityScan(basePackages = "com.codex.agentmanager.core.domain")
@EnableJpaRepositories(basePackages = "com.codex.agentmanager.core.ports")
public class AgentManagerApplication {

    public static void main(String[] args) {
        SpringApplication.run(AgentManagerApplication.class, args);
    }
}
