---
description: API controller patterns for REST endpoints, DTOs, and request handling. Apply when working with REST controllers, API design, request/response DTOs, or API documentation.
globs: ["**/controller/**/*.java"]
alwaysApply: false
---

# API Controllers Rules

## Controller Structure
* **ALWAYS** extend `BaseRestController` for common functionality
* **ALWAYS** use `@RequiredArgsConstructor` for dependency injection
* **ALWAYS** inject only application services and mappers
* **NEVER** contain business logic - only coordinate service calls

### Controller Implementation
```java
@RestController
@RequiredArgsConstructor
@Slf4j
public class ConversationController extends BaseRestController {

    private final ConversationService conversationService;
    private final ConversationMapper conversationMapper;
    private final ConversationDtoMapper conversationDtoMapper;

    public ConversationController(CallableService callableService,
                                  ConversationService conversationService,
                                  ConversationDtoMapper conversationDtoMapper,
                                  ConversationMapper conversationMapper) {
        super(callableService);
        this.conversationDtoMapper = conversationDtoMapper;
        this.conversationService = conversationService;
        this.conversationMapper = conversationMapper;
    }
}
```

## Request/Response Handling

### DTO Design Principles
* **ALWAYS** use DTOs for request and response mapping
* **ALWAYS** validate input using `@Valid` annotation
* **ALWAYS** use appropriate HTTP status codes
* **ALWAYS** handle exceptions with proper error responses
* **ALWAYS** use `CallableService.wrap()` for async operations

### Request DTO Structure
```java
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ConversationCreateRequest {

    @NotNull(message = "Brand ID is required")
    private BrandId brandId;

    @Size(max = 100, message = "Subject must not exceed 100 characters")
    private String subject;

    @Valid
    private Map<String, Object> metadata;

    @AssertTrue(message = "Metadata cannot contain null values")
    public boolean isValidMetadata() {
        return metadata == null || metadata.values().stream().noneMatch(Objects::isNull);
    }
}
```

### Response DTO Structure
```java
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ConversationResponse {

    private UUID id;
    private String customerId;
    private String customerName;
    private BrandId brandId;
    private String subject;
    private ConversationState state;
    private Integer unreadCount;
    private Instant createdAt;
    private Instant closedAt;
    private List<MessageResponse> messages;
    private Map<String, Object> metadata;
}
```

## API Endpoint Patterns

### POST Endpoints (Creation)
```java
@PostMapping(value = "/conversations", produces = APPLICATION_JSON_VALUE)
@ResponseStatus(HttpStatus.CREATED)
public Callable<ConversationResponse> createConversation(
        @Valid @RequestBody ConversationCreateRequest request) {
    return callableService.wrap(() -> {
        log.info("action=\"createConversationRequest\", brandId=\"{}\"", request.getBrandId());
        Map<String, Object> metadata = conversationMapper.fromMetadataDtoToDomain(request.getMetadata());
        Customer customer = ParticipantAuthenticationContext.getCustomer();
        Conversation conversation = conversationService.createConversation(
                customer, request.getBrandId(), metadata);
        return conversationMapper.fromConversationDomain(conversation);
    });
}
```

### GET Endpoints (Retrieval)
```java
@GetMapping("/conversations")
public ConversationsListResponse getConversations(
        @RequestParam(defaultValue = "20") @Min(1) @Max(100) Integer limit,
        @RequestParam(required = false) UUID startingAfter,
        @RequestParam(required = false) UUID endingBefore) {
    log.info("action=\"getConversations\", limit=\"{}\", startingAfter=\"{}\", endingBefore=\"{}\"",
            limit, startingAfter, endingBefore);
    Customer customer = ParticipantAuthenticationContext.getCustomer();
    List<Conversation> conversations = conversationService.getConversations(
            customer.getId(), limit, startingAfter, endingBefore);
    return ConversationsListResponse.builder()
            .conversations(conversations.stream()
                    .map(conversationMapper::fromConversationDomain)
                    .toList())
            .hasMore(conversations.size() == limit)
            .build();
}
```

### GET with Path Variables
```java
@GetMapping("/conversations/{conversationId}")
public Callable<ConversationResponse> getConversation(
        @PathVariable @NotNull UUID conversationId) {
    return callableService.wrap(() -> {
        log.info("action=\"getConversation\", conversationId=\"{}\"", conversationId);
        Customer customer = ParticipantAuthenticationContext.getCustomer();
        Conversation conversation = conversationService.getConversation(conversationId, customer.getId())
                .orElseThrow(() -> new DomainException(DomainCode.CONVERSATION_NOT_FOUND, conversationId.toString()));
        return conversationMapper.fromConversationDomain(conversation);
    });
}
```

### PUT Endpoints (Updates)
```java
@PutMapping("/conversations/{conversationId}")
public Callable<ConversationResponse> updateConversation(
        @PathVariable @NotNull UUID conversationId,
        @Valid @RequestBody ConversationUpdateRequest request) {
    return callableService.wrap(() -> {
        log.info("action=\"updateConversation\", conversationId=\"{}\"", conversationId);
        Customer customer = ParticipantAuthenticationContext.getCustomer();
        Conversation conversation = conversationService.updateConversation(
                conversationId, customer.getId(), request);
        return conversationMapper.fromConversationDomain(conversation);
    });
}
```

## Input Validation

### Validation Patterns
* **ALWAYS** use Bean Validation annotations on DTOs
* **ALWAYS** validate path variables and query parameters
* **ALWAYS** use `@Valid` for request body validation
* **ALWAYS** create custom validators for complex business rules
* **ALWAYS** provide clear validation error messages

### Validation Example
```java
@PostMapping("/conversations/{conversationId}/messages")
@ResponseStatus(HttpStatus.CREATED)
public Callable<MessageResponse> sendMessage(
        @PathVariable @NotNull UUID conversationId,
        @Valid @RequestBody SendMessageRequest request) {
    return callableService.wrap(() -> {
        log.info("action=\"sendMessage\", conversationId=\"{}\", messageType=\"{}\"",
                conversationId, request.getType());
        MessageResponse response = messageService.sendMessage(conversationId, request);
        log.info("action=\"messageSent\", messageId=\"{}\"", response.getId());
        return response;
    });
}
```

## Error Handling

### Global Exception Handling
* **ALWAYS** use `@ControllerAdvice` for global exception handling
* **ALWAYS** map domain exceptions to appropriate HTTP status codes
* **ALWAYS** provide meaningful error messages
* **ALWAYS** log errors with appropriate context
* **NEVER** expose internal implementation details

### Exception Handler Example
```java
@ControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(DomainException.class)
    public ResponseEntity<ErrorResponse> handleDomainException(DomainException ex) {
        log.error("action=\"domainException\", code=\"{}\", message=\"{}\"",
                ex.getCode(), ex.getMessage());
        HttpStatus status = mapDomainCodeToHttpStatus(ex.getCode());
        ErrorResponse errorResponse = ErrorResponse.builder()
                .code(ex.getCode().toString())
                .message(ex.getMessage())
                .timestamp(Instant.now())
                .build();
        return ResponseEntity.status(status).body(errorResponse);
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErrorResponse> handleValidationException(MethodArgumentNotValidException ex) {
        List<String> errors = ex.getBindingResult()
                .getFieldErrors()
                .stream()
                .map(error -> error.getField() + ": " + error.getDefaultMessage())
                .toList();
        ErrorResponse errorResponse = ErrorResponse.builder()
                .code("VALIDATION_ERROR")
                .message("Validation failed")
                .timestamp(Instant.now())
                .details(errors)
                .build();
        return ResponseEntity.badRequest().body(errorResponse);
    }
}
```

## DTO Mapping

### Mapper Implementation
* **ALWAYS** use separate mapper classes for DTO conversions
* **ALWAYS** place mappers in `controller/mapper/` package
* **ALWAYS** use `@Component` annotation for mappers
* **ALWAYS** handle null values gracefully in mappers
* **ALWAYS** validate DTOs before conversion

### Mapper Example
```java
@Component
public class ConversationDtoMapper {

    public ConversationResponse toResponse(Conversation conversation) {
        if (conversation == null) {
            return null;
        }
        return ConversationResponse.builder()
                .id(conversation.getId())
                .customerId(conversation.getCustomer().getId().toString())
                .customerName(conversation.getCustomer().getName())
                .brandId(conversation.getBrandId())
                .subject(conversation.getSubject())
                .state(conversation.getState())
                .unreadCount(conversation.getUnreadCount())
                .createdAt(conversation.getCreatedAt())
                .closedAt(conversation.getClosedAt())
                .metadata(conversation.getMetadata())
                .build();
    }

    public ConversationCreateRequest toCreateRequest(Conversation conversation) {
        if (conversation == null) {
            return null;
        }
        return ConversationCreateRequest.builder()
                .brandId(conversation.getBrandId())
                .subject(conversation.getSubject())
                .metadata(conversation.getMetadata())
                .build();
    }
}
```

## API Documentation

### OpenAPI Annotations
* **ALWAYS** use OpenAPI annotations for API documentation
* **ALWAYS** document request/response schemas
* **ALWAYS** provide example requests and responses
* **ALWAYS** document error scenarios
* **ALWAYS** keep documentation up to date

### OpenAPI Example
```java
@Operation(summary = "Create a new conversation", description = "Creates a new conversation for a customer")
@ApiResponses(value = {
    @ApiResponse(responseCode = "201", description = "Conversation created successfully",
        content = @Content(schema = @Schema(implementation = ConversationResponse.class))),
    @ApiResponse(responseCode = "400", description = "Invalid request data",
        content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
    @ApiResponse(responseCode = "401", description = "Unauthorized",
        content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
})
@PostMapping(value = "/conversations", produces = APPLICATION_JSON_VALUE)
public Callable<ConversationResponse> createConversation(
        @Valid @RequestBody ConversationCreateRequest request) {
    // Implementation
}
```

## Security Patterns

### Authentication and Authorization
* **ALWAYS** check authentication context
* **ALWAYS** validate user permissions
* **ALWAYS** use HTTPS in production
* **ALWAYS** sanitize input data
* **NEVER** expose sensitive information in logs

### Security Example
```java
@PreAuthorize("hasRole('CUSTOMER')")
@GetMapping("/conversations")
public ConversationsListResponse getConversations(
        @RequestParam(defaultValue = "20") @Min(1) @Max(100) Integer limit) {
    Customer customer = ParticipantAuthenticationContext.getCustomer();
    // Validate customer has permission to access conversations
    return conversationService.getConversations(customer.getId(), limit);
}
```

## Performance Considerations

### Async Operations
* **ALWAYS** use `CallableService.wrap()` for async operations
* **ALWAYS** handle timeouts appropriately
* **ALWAYS** consider resource limits
* **ALWAYS** monitor response times

### Caching
* **ALWAYS** use appropriate caching for read-only operations
* **ALWAYS** consider cache consistency requirements
* **ALWAYS** implement cache invalidation strategies

## Anti-Patterns to Avoid
* **NEVER** put business logic in controllers
* **NEVER** access infrastructure classes directly
* **NEVER** expose domain models directly
* **NEVER** use `@Autowired` on fields
* **NEVER** skip error handling
* **NEVER** expose internal exceptions
* **NEVER** ignore validation errors
* **NEVER** ignore security considerations