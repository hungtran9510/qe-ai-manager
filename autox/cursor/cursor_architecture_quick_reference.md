---
description: Quick reference guide for hybrid clean architecture implementation. Apply when you need a fast overview of architectural patterns, layer responsibilities, or common implementation patterns.
globs: ["**/*.java"]
alwaysApply: false
---

# Architecture Quick Reference Agent

## Layer Responsibilities

### Domain Layer (`domain/`)
* **Purpose**: Framework-agnostic business concepts
* **Contains**: Models, enums, value objects
* **Rules**: No framework dependencies, use Lombok, immutable where possible
* **Examples**: `Message`, `Conversation`, `Customer`

### Application Layer (`application/`)
* **Purpose**: Business logic and orchestration
* **Contains**: Services, ports (interfaces), context
* **Rules**: Depend only on ports, use `@Service`, contain all business logic
* **Examples**: `ConversationService`, `MessageService`, `ConversationRepositoryPort`

### Infrastructure Layer (`infrastructure/`)
* **Purpose**: External system integrations
* **Contains**: Adapters, JPA entities, mappers, external clients
* **Rules**: Implement ports, use `@Component`, handle framework concerns
* **Examples**: `ConversationRepositoryPortAdapter`, `VaMockAdapter`, `ConversationEntity`

### Controller Layer (`controller/`)
* **Purpose**: API coordination and request handling
* **Contains**: REST controllers, DTOs, mappers
* **Rules**: Extend `BaseRestController`, use DTOs, validate input, coordinate services
* **Examples**: `ConversationController`, `MessageController`, `ConversationCreateRequest`

## Dependency Flow
* `Controller -> Application -> Domain`
* `Infrastructure -> Application -> Domain`
* **CRITICAL**: Dependencies flow inward only. Never reverse the flow.

## Common Patterns

### Port Interface Definition
```java
public interface RepositoryPort {
    Optional<DomainModel> findById(UUID id);
    DomainModel save(DomainModel model);
}
```