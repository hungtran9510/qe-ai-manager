---
description: Core hybrid clean architecture principles and patterns. Apply when working with any layer of the application, implementing new features, or refactoring existing code.
globs: ["**/*.java"]
alwaysApply: false
---

# Hybrid Clean Architecture Core Rules

## Architecture Principles

### Dependency Flow (CRITICAL)
* **ALWAYS** follow: `Infrastructure -> Application -> Domain` (never reverse)
* **ALWAYS** define outbound ports in application layer, implement in infrastructure
* **NEVER** import framework classes in domain or application layers
* **NEVER** put business logic in controllers

### Layer Responsibilities
* **Domain**: Framework-agnostic models, enums, value objects
* **Application**: Business logic, services, port interfaces
* **Infrastructure**: Adapters, JPA entities, external integrations
* **Controller**: API coordination, DTOs, validation

## Domain Layer Rules

### Framework Independence
* **ALWAYS** keep domain models completely framework-agnostic
* **NEVER** use `@Entity`, `@Table`, `@Column`, or any JPA annotations
* **ALWAYS** use Lombok annotations for boilerplate reduction
* **ALWAYS** use `@Builder` pattern for object construction

### Domain Model Structure
```java
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(onlyExplicitlyIncluded = true)
public class Message {

    @EqualsAndHashCode.Include
    private UUID id;

    private UUID conversationId;
    private String content;
    private DeliveryStatus status;
    private MessageType type;
    private Instant createdAt;
    private Map<String, Object> metadata;
}
```

## Application Layer Rules

### Service Implementation
* **ALWAYS** depend only on port interfaces, never implementations
* **ALWAYS** use `@Service` annotation for application services
* **ALWAYS** use `@Transactional` for operations that modify data
* **ALWAYS** use `@RequiredArgsConstructor` for dependency injection

### Port Interface Design
```java
public interface ConversationRepositoryPort {
    Conversation save(Conversation conversation);
    Optional<Conversation> findById(UUID conversationId);
    List<Conversation> findByCustomerId(UUID customerId, Integer limit);
}
```

### Service Pattern
```java
@Service
@Transactional
@RequiredArgsConstructor
public class ConversationService {

    private final ConversationRepositoryPort conversationRepositoryPort;
    private final VaIntegrationPort vaIntegrationPort;

    public Conversation createConversation(Customer customer, BrandId brandId) {
        // Business logic here
        Conversation conversation = Conversation.builder()
                .customer(customer)
                .brandId(brandId)
                .state(ConversationState.INITIALIZING)
                .build();
        return conversationRepositoryPort.save(conversation);
    }
}
```

## Infrastructure Layer Rules

### Adapter Implementation
* **ALWAYS** implement port interfaces with adapter pattern
* **ALWAYS** place JPA entities in `infrastructure/jpa/entity/` package
* **ALWAYS** use `@Component` annotation for adapters
* **ALWAYS** use mappers for entity <-> domain conversions

### JPA Entity Structure
```java
@Entity
@Table(name = "conversations")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ConversationEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "customer_id", nullable = false)
    private UUID customerId;

    @Enumerated(EnumType.STRING)
    @Column(name = "brand_id", nullable = false)
    private BrandId brandId;
}
```

### Adapter Pattern
```java
@Component
@RequiredArgsConstructor
public class ConversationRepositoryPortAdapter implements ConversationRepositoryPort {

    private final JpaConversationRepository jpaRepository;
    private final ConversationEntityMapper mapper;

    @Override
    public Conversation save(Conversation conversation) {
        ConversationEntity entity = mapper.toEntity(conversation);
        ConversationEntity saved = jpaRepository.save(entity);
        return mapper.toDomain(saved);
    }
}
```

## Controller Layer Rules

### Controller Structure
* **ALWAYS** extend `BaseRestController` for common functionality
* **ALWAYS** use DTOs for request and response mapping
* **ALWAYS** validate input using `@Valid` annotation
* **ALWAYS** use `CallableService.wrap()` for async operations

### Controller Pattern
```java
@RestController
@RequiredArgsConstructor
public class ConversationController extends BaseRestController {

    private final ConversationService conversationService;
    private final ConversationDtoMapper dtoMapper;

    @PostMapping("/conversations")
    public Callable<ConversationResponse> createConversation(
            @Valid @RequestBody ConversationCreateRequest request) {
        return callableService.wrap(() -> {
            Customer customer = ParticipantAuthenticationContext.getCustomer();
            Conversation conversation = conversationService.createConversation(
                    customer, request.getBrandId(), request.getMetadata());
            return dtoMapper.toResponse(conversation);
        });
    }
}
```

## Testing Strategy

### Unit Tests
* **ALWAYS** mock all port dependencies in application service tests
* **ALWAYS** test business logic in isolation
* **ALWAYS** use `@MockitoBean` for Spring context tests

### Integration Tests
* **ALWAYS** use `@WebMvcTest` for controller tests
* **ALWAYS** use `@DataJpaTest` for repository tests
* **ALWAYS** use testcontainers for external dependencies

## Common Anti-Patterns to Avoid

### ❌ Domain Layer
* Using `@Entity`, `@Table`, or JPA annotations
* Using Spring annotations (`@Component`, `@Service`)
* Injecting services or repositories

### ❌ Application Layer
* Injecting concrete adapter classes
* Accessing infrastructure directly
* Using `@Autowired` on fields

### ❌ Infrastructure Layer
* Exposing JPA entities to application layer
* Putting business logic in entities
* Ignoring null values in mappers

### ❌ Controller Layer
* Putting business logic in controllers
* Exposing domain models directly
* Accessing infrastructure directly

## Code Review Checklist
* [ ] Services depend only on port interfaces
* [ ] No JPA annotations in domain models
* [ ] Each port has at least one adapter implementation
* [ ] Dependency direction follows: `Infrastructure -> Application -> Domain`
* [ ] Controllers contain no business logic
* [ ] All external dependencies accessed via ports
* [ ] Domain models are framework-agnostic