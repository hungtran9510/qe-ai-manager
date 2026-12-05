# E61134 - Conversational Messaging Service (Epic 2 Solution Design)

## 2. Solution Design - Logical

### 3.2.1 Recommended Solution

#### 3.2.1.1 Description
The Conversational Messaging Service will expand on the feature set and integrations delivered in Epic 1, through the addition of new APIs. These APIs will be consumed by the web client and native mobile app.

#### 3.2.1.2 Diagrams
*Note: Diagrams follow the C4 model*
* **System Context Diagram**: Customer Assist (E61134) - Conversational Messaging Service (`System Context - Customer Assist (E61134) - Epic 2 - Messaging Service`)
* **Container Diagram**: Customer Assist (E61134) - Conversational Messaging Service (`System Context - Customer Assist (E61134) - Conversational Messaging Service`)

### Asset Summary
*Note: Other impacted asset summaries will be included in the relevant component solution design.*

| ID | Asset Name | Status | Type | Change | Owner | Impact Description / Change Comments |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| APP-20224 | Conversational Messaging Service | EXISTING | Service | Enhance | @Fyfe Stryk | • Enhance message types with rich content types<br>• Enhance messages with receipts tracking delivery, and failed delivered<br>• Support authenticated customer messaging<br>• Enforce conversation access control<br>• Propagate customer auth context to inGenious for VA Actions<br>• Provide a conversation summary on VA handover to Connect<br>• Add typing indicator APIs and integration with Connect<br>• Enforce maximum character limits<br>• Add message read tracking<br>• Add an unread messages indicator API |

---

## 4. Solution Design - Elaboration

### Cross-Feature Design Artifacts

#### Messaging Service Entity Relationship Diagram - Epic 2 Iteration

**Design Changelog:**
* Added `MessageReceipts` entity for customer-facing delivery/failed status tracking.
* Added `last_read_message_id`, `last_delivered_message_id` to `Conversations`; `external_message_id` to `Messages`.
* Removed `MessageDeliveries` entity (design discarded, hangover from premature Epic 1 design).
* Added `updated_at` to `Messages` entity.
  * *Reasoning:* In R1 messages are immutable, but in R2 the plan is to support interactions on messages, where we record against messages the carousel item and button selected. Rather than wait until then to do the migration, we can get this in ahead of the prod release.
* Moved `name` from base `Participants` to `Agents` only; removed customer/VA/system names (only agent name needed for transcript).

**PlantUML ERD:**
```plantuml
@startuml messaging-service-entity-relationship-diagram
!pragma layout smetana
/'
Customer Assist - Conversational Messaging Service - ERD
Author: Dylan Ferguson | Version: 0.26 | Updated: March 19, 2026
Version History:
0.1 - Initial version
0.2 - Quick replies optional for all message types
- Split Participants into AuthenticatedCustomers and AnonymousCustomers subtypes
- Separated AWS Connect fields into ConnectContacts entity
- Added updated_at timestamps to Participants and Conversations
- Added virtual_assistant_id to conversations (immutable after assignment)
- Separated bot details into InGeniousBots entity
- Added connect_participant_id to Agents; refined conversation states; removed "assigned_" prefix
- Moved name to base Participants table (reversed in 0.26)
0.10 - Added participant_token and connection_token_expiry to ConnectContacts
0.11 - Made last_contact_id NOT NULL
0.12 - Added ConnectParticipantConnections for multi-participant token tracking; refactored
0.13 - Implemented 6-state model (initializing, va_active, handover_in_progress, queued, agent_active, closed)
0.14 - Generalized bot integrations (InGeniousBots -> VirtualAssistantIntegrations with external_va_id)
0.15 - Renamed unread_messages_count -> unread_count
0.16 - Added ConnectParticipantConnections constraints and indexes
0.17 - Added MessageDeliveries entity for async delivery tracking to upstream systems
0.18 - Removed unread_count from Conversations (deferred to Epic 2)
0.19 - Added optional messages.postback JSONB column
0.20 - Added MessageReceipts entity for customer-facing delivery/failed status tracking
0.21 - Removed MessageDeliveries entity (design discarded, hangover from premature Epic 1 design)
0.22 - Added last_read_message_id, last_delivered_message_id to Conversations; external_message_id to Messages (Epic 2)
0.23 - Added messages.updated_at to prepare for future interaction recording; external API continues to treat messages as immutable in R1
0.26 - Moved name from base Participants to Agents only; removed customer/VA/system names (only agent name needed for transcript)
'/

' Keep diagram reasonably sized in Confluence
scale max 900 width
skinparam {
  defaultFontName arial
  roundcorner 8
  Shadowing false
}
entity {
  ArrowColor #a51538
  BorderColor #0277BD
  BackgroundColor #E1F5FE
}
note {
  BackgroundColor #FFF3E0
  BorderColor #FF8F00
}
footer Generated at %date()
title Customer Assist - Conversational Messaging Service - Entity Relationship Diagram

/'
Constraints:
- Conversations:
  - A conversation is assigned a UUID primary key
  - A conversation may have one or more messages
  - A conversation is owned by a customer (authenticated or anonymous)
  - A conversation is assigned a brand_id at creation (immutable)
  - brand_id determines bot assignment and Connect queue routing
  - Valid values: hungtran, wlkogan, wlcoles, wlmycard, wlqantas, wlboq, wlvma, wlsuncorp
  - A conversation is assigned to one virtual assistant (bot) for its entire lifecycle
  - virtual_assistant_id is nullable only during conversation initialization (transient state)
  - The conversation ID must be created first, then passed to inGenious
  - Once assigned, virtual_assistant_id is immutable for the conversation's lifecycle
  - A conversation may have one or more participants, including a customer, an agent and virtual assistant
  - All active conversations MUST have a virtual_assistant_id assigned
  - A conversation has a state representing its workflow stage and handler:
    - initializing: Multi-step initialization connecting to VA platform (transitional, 1-3s)
    - va_active: Virtual assistant actively handling the conversation (stable state)
    - handover_in_progress: Multi-step async transfer to Connect in progress (transitional, 2-10 sec)
    - queued: Successfully in Connect queue, awaiting agent assignment (stable state)
    - agent_active: Human agent actively handling the conversation (stable state)
    - closed: Conversation ended (terminal state)
  - State transitions:
    - initializing -> va_active -> handover_in_progress -> queued -> agent_active -> closed
    - handover_in_progress -> va_active on handover failure (fallback with retry exhausted)
    - Can skip directly to closed from any state
  - State characteristics:
    - Stable states (va_active, queued, agent_active): Long-lived, handler assigned
    - Transitional states (initializing, handover_in_progress): Short-lived, can fail, support retries
    - Terminal state (closed): Permanent, no transitions out
  - Routing is determined by conversation state:
    - state=initializing -> Connecting to VA platform
    - state=va_active -> Route to InGenious AI (virtual_assistant_id must be set)
    - state=handover_in_progress -> Background job transferring to Connect (async operation)
    - state=queued -> In Connect queue (awaiting agent assignment)
    - state=agent_active -> Route to AWS Connect agent (agent_id must be set)
  - State aligns with AWS Connect contact events:
    - initializing -> Pre-contact (platform initialization)
    - va_active -> CONNECTED_TO_SYSTEM
    - handover_in_progress -> Transition phase (CreateContact, AddToQueue API calls)
    - agent_active -> CONNECTED_TO_AGENT
    - closed -> COMPLETED
  - A conversation may have an agent assigned when transferred
  - A conversation may be transferred to another agent (agent_id updated)
  - A conversation records the time it was closed at (closed_at)
  - A conversation has an optional subject line
  - A conversation tracks the customer's read position via last_read_message_id:
    - Used for bookmark position (scroll to first unread) and unread indicator
    - References the most recent Agent or VA message the customer has viewed
    - Only Agent and VA messages should be tracked; Customer and System messages are skipped
    - Nullable (null if customer has not read any messages yet)
  - A conversation tracks the customer's delivered position via last_delivered_message_id:
    - Used for delivery receipts to Connect
    - References the most recent Agent message rendered to the customer
    - Only Agent messages should be tracked; VA, Customer and System messages are skipped
    - Nullable (null if no agent messages delivered yet)

- Messages:
  - A message is assigned a UUID primary key
  - A message is owned by a conversation
  - A message may be sent by a customer, an agent, a virtual assistant or the system
  - A message may be of one of the following content types:
    - text
    - image
    - button
    - carousel
  - A message of any type may have quick replies attached to it
  - System messages are messages sent by the system to the customer, such as initial estimated wait times, agent transfers or other system-generated messages
  - Messages are immutable - content cannot be changed after creation
  - R1 contract: Messages are externally immutable; internal mutable metadata is reserved for future updates without changing the R1 external immutability contract
  - messages.updated_at is introduced for future interaction recording support (e.g., selection state)
  - Message content, metadata and optional postback are stored separately in JSONB fields
  - postback is present when a customer message is sent as the result of clicking a quick reply / button (captures clicked payload)
  - external_message_id stores the vendor-specific message identifier (e.g., Connect message ID)
    - Used for mapping delivery/read receipts back to the upstream system
    - Nullable (only set for messages that need external tracking)
    - Unique constraint ensures no duplicate mappings

- MessageReceipts:
  - Each receipt is assigned a UUID primary key
  - A message receipt tracks delivery/failed status from the recipient's perspective
  - A message may have multiple receipts (one per status: delivered, failed)
  - status indicates the receipt type:
    - delivered: Message successfully reached the recipient
    - failed: Delivery failed after retry attempts exhausted
    - (read: reserved for future implementation)
  - timestamp records when the status event actually occurred (from source system)
  - Unique constraint on (message_id, status) prevents duplicate statuses per message
  - created_at records when we recorded the receipt (internal audit)

- Connect Contacts:
  - A Connect contact record links a conversation to AWS Connect
  - A conversation may have zero or one Connect contact (created when conversation starts with Connect integration)
  - Tracks the initial contact ID and last contact ID for AWS Connect
  - Present for conversations that integrate with Connect (VA + customer, or escalated to agents)

- Connect Participant Connections:
  - Tracks AWS Connect participant connection tokens for participants managed by the Messaging Service
  - A conversation may have multiple participant connections (customer, virtual assistant as CUSTOM_BOT)
  - Each participant connection has its own participant_token and connection_token for AWS Connect API calls
  - Only customer and virtual assistant (CUSTOM_BOT) participants are tracked (agents authenticate via Connect natively)
  - Connection tokens expire and must be refreshed periodically

- Authenticated Customers:
  - An authenticated customer is a participant type
  - An authenticated customer is assigned a UUID primary key (via participant_id)
  - An authenticated customer belongs to a specific tenancy
  - An authenticated customer has a user_id (from identity provider)
  - An authenticated customer may have one or more conversations

- Anonymous Customers:
  - An anonymous customer is a participant type
  - An anonymous customer is assigned a UUID primary key (via participant_id)
  - An anonymous customer is identified by session_id
  - An anonymous customer may have one or more conversations

- Agents:
  - An agent is a participant type
  - An agent is assigned a UUID primary key (via participant_id)
  - An agent may have one or more conversations assigned (when escalated)
  - An agent has a name provided by AWS Connect
  - An agent has a connect_participant_id provided by AWS Connect for participant tracking

- Virtual Assistants:
  - A virtual assistant (bot) is assigned a UUID primary key
  - A virtual assistant is assigned to conversations for their entire lifecycle
  - The virtual assistant label shown in the transcript is a frontend concern, not stored
  - Multiple virtual assistants may exist (e.g., different bots for different brands)

- Virtual Assistant Integrations:
  - A virtual assistant integration record links a virtual assistant to its bot platform
  - Every virtual assistant must have one integration record
  - external_va_id is a structured identifier: <vendor>:<environment>:<bot_id>
  - Examples: "ingenious:prod:hungtran-bot", "ingenious:staging:hungtran-bot"

- System:
  - The system adds meta-level messages to a conversation about things like estimated wait times
'/

entity "Participants" as participants <<abstract>> {
  * id : Identifier <<PK>>
  * participant_type : Type
  * created_at : DateTime
  * updated_at : DateTime
}

entity "AuthenticatedCustomers" as authenticated_customers {
  * participant_id : Identifier <<PK, FK>>
  * tenancy_id : String <<UNIQUE (tenancy_id, user_id)>>
  * user_id : String
}

entity "AnonymousCustomers" as anonymous_customers {
  * participant_id : Identifier <<PK, FK>>
  * session_id : String <<UNIQUE>>
}

entity "Agents" as agents {
  * participant_id : Identifier <<PK, FK>>
  * name : String
  * connect_participant_id : String <<UNIQUE>>
}

entity "VirtualAssistants" as virtual_assistants {
  * participant_id : Identifier <<PK, FK>>
}

entity "VirtualAssistantIntegrations" as virtual_assistant_integrations {
  * virtual_assistant_id : Identifier <<PK, FK>>
  * external_va_id : String <<UNIQUE>>
  * created_at : DateTime
  * updated_at : DateTime
}

entity "System" as system {
  * participant_id : Identifier <<PK, FK>>
}

entity "Conversations" as conversations {
  * id : Identifier <<PK>>
  * customer_id : Identifier <<FK, INDEX>>
  * brand_id : String
  virtual_assistant_id : Identifier <<FK, INDEX>>
  agent_id : Identifier <<FK, INDEX>>
  last_delivered_message_id : Identifier <<FK>>
  last_read_message_id : Identifier <<FK>>
  * created_at : DateTime
  * updated_at : DateTime <<INDEX>>
  closed_at : DateTime
}

entity "ConnectContacts" as connect_contacts {
  * conversation_id : Identifier <<PK, FK>>
  * initial_contact_id : String <<UNIQUE>>
  * last_contact_id : String <<UNIQUE>>
  * created_at : DateTime
  * updated_at : DateTime
}

entity "ConnectParticipantConnections" as connect_participant_connections {
  * id : Identifier <<PK>>
  * conversation_id : Identifier <<FK, INDEX>>
  * participant_role : Type <<INDEX(conversation_id, participant_role)>>
  * participant_id : Identifier <<FK, UNIQUE(conversation_id, participant_id)>>
  * connect_participant_id : String <<UNIQUE>>
  * participant_token : String
  * connection_token : String
  * connection_token_expiry : DateTime
  * created_at : DateTime
  * updated_at : DateTime
}

entity "Messages" as messages {
  * id : Identifier <<PK>>
  * conversation_id : Identifier <<FK, INDEX>>
  * participant_id : Identifier <<FK, INDEX>>
  * content : JSONB
  metadata : JSONB
  postback : JSONB
  external_message_id : String <<UNIQUE>>
  * created_at : DateTime
  * updated_at : DateTime
}

entity "MessageReceipts" as message_receipts {
  * id : Identifier <<PK>>
  * message_id : Identifier <<FK, INDEX, UNIQUE (message_id, status)>>
  * status : Type
  * created_at : DateTime
}

' Inheritance Relationships
participants <|-- authenticated_customers : "is a"
participants <|-- anonymous_customers : "is a"
participants <|-- agents : "is a"
participants <|-- virtual_assistants : "is a"
participants <|-- system : "is a"

' Business Relationships
authenticated_customers ||--o{ conversations : "owns"
anonymous_customers ||--o{ conversations : "owns"
virtual_assistants ||--o{ conversations : "assigned to"
virtual_assistants ||--|| virtual_assistant_integrations : "has"
agents ||--o{ conversations : "assigned to"
conversations ||--o| connect_contacts : "may have"
conversations ||--o{ messages : "contains"
conversations ||--o{ connect_participant_connections : "has participant connections"
participants ||--o{ connect_participant_connections : "connects via"
participants ||--o{ messages : "sends"
messages ||--o{ message_receipts : "has receipts"

' Business Rules and Valid Values
note right of participants::participant_type
  Participant Types:
  - anonymous_customer
  - authenticated_customer
  - virtual_assistant
  - agent
  - system
end note

note left of conversations::brand_id
  Brand IDs (enum):
  - hungtran
  - wlkogan
  - wlcoles
  - wlmycard
  - wlqantas
  - wlboq
  Future brands (for completeness):
  - wlvma
  - wlsuncorp
end note

note left of conversations::state
  Conversation States (enum):
  - initializing
  - va_active
  - handover_in_progress
  - queued
  - agent_active
  - closed
end note

note left of messages::content
  Message Content Types (enum):
  - text
  - image
  - button
  - carousel
end note

note right of message_receipts::status
  Receipt Status (enum):
  - delivered
  - failed
  (read: future)
end note
@enduml
```

---

### Messaging Service API Spec - Epic 2 Iteration

**Design Changelog:**
* Update to messages model to support delivered and failed delivered receipts.
* Update handover endpoint to take in Summary on Handover (see breaking change note below).
* Added new unread status endpoint.
* Added typing indicator endpoint.
* Noted text message lengths are measured as UTF-16 code units (`.length` in JS, `String.length()` in Java).
* Add new cursor endpoints for read and delivery tracking.
* Documented all expected VA metadata in the spec. *Note: We no longer need Khoros OOTB metadata in favour of AppD user-agent telemetry for bug reports.*
* Set 4KB limit on postback payloads to align with inGenious' limits.
* Set 8KB limit on metadata, drop length limits on defined metadata fields (as it's to serve as a guide, we don't need rigorous validation of each field).
* Define carousel title and subtitle length limits.
* **BREAKING CHANGES** *(Note: We are still keeping the API at `/v1/` as we are pre-prod)*:
  * Update handover to take a summary on handover as well as the LLM summary.
  * Simplify API conversation states to `OPEN` and `CLOSED` (rationale given in design decision below), including just returning a `202 Accepted` response for the handover endpoint.
  * Keep sender name field only for `AGENT` types. Clients will default to "Virtual Assistant" for `VIRTUAL_ASSISTANT` types from the designs. Not required for `CUSTOMER` or `SYSTEM` senders.
  * Simplified system message types to standard text labels. Original epic 1 assumed structured data was required for e.g. relative EWT, based on earlier designs.

```yaml
openapi: 3.0.2
info:
  x-appId: "APP-20224"
  title: Conversations
  description: |
    APIs to support HungTran messaging clients and virtual assistant vendor integrations.
  contact:
    name: Conversational Banking
    email: cb.support@hungtran.com.au
  externalDocs:
    url: https://confluence.dss.ext.national.com.au/spaces/CONVO/pages/3911745172/R040+Feature+Design+-+Customer+Assist+-Conversational+Messaging+Service
    description: API Documentation
servers:
  - url: "https://stg01.contactcntr.intapi.extnp.national.com.au/v1/contactcntr"
  - url: "https://stg02.contactcntr.intapi.extnp.national.com.au/v1/contactcntr"
  - url: "https://stg04.contactcntr.intapi.extnp.national.com.au/v1/contactcntr"
  - url: "https://prod01.contactcntr.intapi.ext.national.com.au/v1/contactcntr"
x-swagstar:
  name: "Conversations"
  category: "Cross Channel: Interactive Help"
  api-namespace-shortcode: "contactcntr"
  appId: "APP-20224"
  api-business-resource: "conversation"
  api-consumer-segments:
    - personal
  api-intended-audiences:
    - supporting-partner
    - service
    - partner
    - customer
  api-external: true
  api-enterprise: false
  api-class:
    - business
  api-protocol:
    - restful
  api-data-classification:
    - highly-confidential
  api-authorisation-contexts:
    - service-to-service
    - authenticated-users
    - anonymous-users
  api-entitlements:
    - authzhub
  api-criticality:
    - customer-time-critical
  api-architect: "Laurence Hooton <Laurence.Hooton@hungtran.com.au>"
  api-service-owner: "Alex Kocher <Alex.Kocher@hungtran.com.au>"
  api-designer: "Dylan Ferguson <Dylan.Ferguson@hungtran.com.au>"
  api-repos:
    conceptual: "https://github.aus.thenational.com/pages/HungTran-api/nab_api_modelling/#contact-centre-conversational-messaging"
    specification: "https://github.aus.thenational.com/HungTran-API/nab_api_specifications/contactcntr/conversations/apis/Conversations_v1.1.yaml"
    microservice: "https://github.aus.thenational.com/ATCCT/conversational-messaging-ms"

paths:
  /conversations:
    x-swagstar:
      name: Conversations Collection
      plugins:
        cors:
          origins: "{{SWAGSTAR_ENV_corsOrigins}}"
          methods: GET, POST
          headers: Origin, Authorization, Content-Type, Accept, x-correlationid, x-hungtran-client-info, x-canary, traceparent, baggage, x-appd-operation-name, x-hungtran-traceid
          exposed_headers: ADRUM_0, ADRUM_1, ADRUM_2, ADRUM_3, ADRUM_4, ADRUM_5, ADRUM_6, ADRUM_7, ADRUM_8, ADRUM_9, ADRUM_10, ADRUM_11, ADRUM_12, ADRUM_13, ADRUM_14, ADRUM_15, ADRUM_16, ADRUM_17, ADRUM_18
          max_age: 300
          credentials: true
    options:
      summary: Preflight for Conversations Collection
      description: Allow Cross-Origin requests to preflight GET and POST calls to this API
      operationId: conversationsCollectionOptions
      x-swagstar:
        apiTarget:
          - customer
        apiAuth: noAuth
        plugins:
          route-rate-limiting:
            second: "{{SWAGSTAR_ENV_NONSTRING_routeRateLimit_second_listConversations}}"
      responses:
        "204":
          description: Successful OPTIONS call, No Content
    post:
      summary: Create a new conversation
      operationId: createConversation
      tags:
        - Conversations
      description: |
        Create a new conversation for the authenticated customer (or current session for anonymous users).
      security:
        - nabAuth:
            - contactcntr:conversations:message_usr
      x-swagstar:
        apiTarget:
          - customer
          - service
        apiAuth: jwt
        plugins:
          route-rate-limiting:
            second: "{{SWAGSTAR_ENV_NONSTRING_routeRateLimit_second_createConversation}}"
          openid-connect-v2:
            acr:
              - '2'
              - '0'
            audience_required:
              - nabapi
            scopes_required:
              - contactcntr:conversations:message_usr
            user_only_scopes:
              - contactcntr:conversations:message_usr
            tls_bound_token: false
      parameters:
        - $ref: "#/components/parameters/CorrelationId"
        - $ref: "#/components/parameters/XNabAccessToken"
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required:
                - brandId
              properties:
                brandId:
                  type: string
                  description: |
                    Brand identifier for routing to correct bot and Connect queues.
                    This value is immutable for the conversation's lifecycle.
                  enum:
                    - HungTran
                    - WLKOGAN
                    - WLCOLES
                    - WLMYCARD
                    - WLQANTAS
                    - WLBOQ
                  example: HungTran
                metadata:
                  $ref: "#/components/schemas/Metadata"
            example:
              brandId: "HungTran"
              metadata:
                platform: "WEB"
                pageUrl: "https://hungtran.com.au/loans/home-loans/"
                entryPoint: "home-loans-cta"
                authenticationStatus: "AUTHENTICATED"
      responses:
        "201":
          description: Conversation created successfully
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/Conversation"
              example:
                id: "550e8400-e29b-41d4-a716-446655440000"
                brandId: "HungTran"
                subject: null
                state: "OPEN"
                createdAt: "2024-01-01T10:00:00Z"
                updatedAt: "2024-01-01T10:00:00Z"
                closedAt: null
        "400":
          $ref: "#/components/responses/BadRequest"
        "401":
          $ref: "#/components/responses/Unauthorized"
        "403":
          $ref: "#/components/responses/Forbidden"
        "422":
          $ref: "#/components/responses/UnprocessableEntity"
        "429":
          $ref: "#/components/responses/TooManyRequests"
        "500":
          $ref: "#/components/responses/InternalServerError"
        "503":
          $ref: "#/components/responses/ServiceUnavailable"
        "504":
          $ref: "#/components/responses/GatewayTimeout"
    get:
      summary: List conversations
      operationId: listConversations
      tags:
        - Conversations
      description: |
        List conversations for the authenticated customer (or current session for anonymous users).
      security:
        - nabAuth:
            - contactcntr:conversations:message_usr
      x-swagstar:
        apiTarget:
          - customer
          - service
        apiAuth: jwt
        plugins:
          route-rate-limiting:
            second: "{{SWAGSTAR_ENV_NONSTRING_routeRateLimit_second_listConversations}}"
          openid-connect-v2:
            acr:
              - '2'
              - '0'
            audience_required:
              - nabapi
            scopes_required:
              - contactcntr:conversations:message_usr
            user_only_scopes:
              - contactcntr:conversations:message_usr
            tls_bound_token: false
      parameters:
        - $ref: "#/components/parameters/CorrelationId"
        - $ref: "#/components/parameters/XNabAccessToken"
        - name: limit
          in: query
          description: Maximum number of conversations to return
          schema:
            type: integer
            minimum: 1
            maximum: 100
            default: 15
        - name: starting_after
          in: query
          description: |
            Cursor for forward pagination (getting newer conversations).
            Returns conversations with updatedAt timestamp after this conversation ID.
            Conversations are sorted by updatedAt timestamp in descending order (most recent first).
            Mutually exclusive with ending_before.
          schema:
            type: string
            format: uuid
        - name: ending_before
          in: query
          description: |
            Cursor for backward pagination (getting older conversations).
            Returns conversations with updatedAt timestamp before this conversation ID.
            Conversations are sorted by updatedAt timestamp in descending order (most recent first).
            Mutually exclusive with starting_after.
          schema:
            type: string
            format: uuid
      responses:
        "200":
          description: List of conversations in descending recency order by update time (most recently updated first)
          content:
            application/json:
              schema:
                type: object
                required:
                  - conversations
                  - links
                properties:
                  conversations:
                    type: array
                    minItems: 0
                    maxItems: 100
                    items:
                      $ref: "#/components/schemas/Conversation"
                  links:
                    type: object
                    required:
                      - self
                    properties:
                      self:
                        type: object
                        required:
                          - href
                        properties:
                          href:
                            type: string
                            description: URL for the current page
                      prev:
                        type: object
                        description: Link to previous page (older conversations)
                        required:
                          - href
                        properties:
                          href:
                            type: string
                            description: URL to fetch older conversations
                      next:
                        type: object
                        description: Link to next page (newer conversations)
                        required:
                          - href
                        properties:
                          href:
                            type: string
                            description: URL to fetch newer conversations
              example:
                conversations:
                  - id: "550e8400-e29b-41d4-a716-446655440000"
                    brandId: "HungTran"
                    subject: "Help with online banking login"
                    state: "OPEN"
                    createdAt: "2024-01-01T10:00:00Z"
                    updatedAt: "2024-01-01T10:15:00Z"
                    lastReadMessageId: "a1b2c3d4-e5f6-4890-abcd-ef1234567890"
                    lastDeliveredMessageId: "b2c3d4e5-f6a7-4901-bcde-f12345678901"
                    lastMessage:
                      id: "a1b2c3d4-e5f6-4890-abcd-ef1234567890"
                      sender:
                        id: "987e6543-e89b-42d3-a456-426614174000"
                        name: "Sarah"
                        type: "AGENT"
                      content:
                        type: "TEXT"
                        text: "I've reset your password. You should receive an email shortly."
                      createdAt: "2024-01-01T10:15:00Z"
                links:
                  self:
                    href: "/v1/contactcntr/conversations?limit=20"
                  prev:
                    href: "/v1/contactcntr/conversations?ending_before=7c9e6679-7425-40de-944b-e07fc1f90ae7&limit=20"
        "400":
          $ref: "#/components/responses/BadRequest"
        "401":
          $ref: "#/components/responses/Unauthorized"
        "403":
          $ref: "#/components/responses/Forbidden"
        "422":
          $ref: "#/components/responses/UnprocessableEntity"
        "429":
          $ref: "#/components/responses/TooManyRequests"
        "500":
          $ref: "#/components/responses/InternalServerError"
        "503":
          $ref: "#/components/responses/ServiceUnavailable"
        "504":
          $ref: "#/components/responses/GatewayTimeout"

  /conversations/{conversation_id}:
    x-swagstar:
      name: Conversation Resource
      regexPriority: 1
      plugins:
        cors:
          origins: "{{SWAGSTAR_ENV_corsOrigins}}"
          methods: GET
          headers: Origin, Authorization, Accept, x-correlationid, x-hungtran-client-info, x-canary, traceparent, baggage, x-appd-operation-name, x-hungtran-traceid
          exposed_headers: ADRUM_0, ADRUM_1, ADRUM_2, ADRUM_3, ADRUM_4, ADRUM_5, ADRUM_6, ADRUM_7, ADRUM_8, ADRUM_9, ADRUM_10, ADRUM_11, ADRUM_12, ADRUM_13, ADRUM_14, ADRUM_15, ADRUM_16, ADRUM_17, ADRUM_18
          max_age: 300
          credentials: true
    options:
      summary: Preflight for Conversation Resource
      description: Allow Cross-Origin requests to preflight GET calls to this API
      operationId: conversationResourceOptions
      x-swagstar:
        apiTarget:
          - customer
        apiAuth: noAuth
        plugins:
          route-rate-limiting:
            second: "{{SWAGSTAR_ENV_NONSTRING_routeRateLimit_second_getConversation}}"
      parameters:
        - name: conversation_id
          in: path
          required: true
          description: UUID of the conversation
          schema:
            type: string
            format: uuid
      responses:
        "204":
          description: Successful OPTIONS call, No Content
    get:
      summary: Get a specific conversation
      operationId: getConversation
      tags:
        - Conversations
      description: |
        Get details of a specific conversation belonging to the authenticated customer (or current session for anonymous users).
      security:
        - nabAuth:
            - contactcntr:conversations:message_usr
      x-swagstar:
        apiTarget:
          - customer
          - service
        apiAuth: jwt
        plugins:
          route-rate-limiting:
            second: "{{SWAGSTAR_ENV_NONSTRING_routeRateLimit_second_getConversation}}"
          openid-connect-v2:
            acr:
              - '2'
              - '0'
            audience_required:
              - nabapi
            scopes_required:
              - contactcntr:conversations:message_usr
            user_only_scopes:
              - contactcntr:conversations:message_usr
            tls_bound_token: false
      parameters:
        - $ref: "#/components/parameters/CorrelationId"
        - $ref: "#/components/parameters/XNabAccessToken"
        - name: conversation_id
          in: path
          required: true
          description: UUID of the conversation
          schema:
            type: string
            format: uuid
      responses:
        "200":
          description: Conversation details
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/Conversation"
              example:
                id: "550e8400-e29b-41d4-a716-446655440000"
                brandId: "HungTran"
                subject: "Credit card application status"
                state: "OPEN"
                createdAt: "2024-01-01T10:00:00Z"
                updatedAt: "2024-01-01T10:30:00Z"
                closedAt: null
                lastReadMessageId: "c3d4e5f6-a7b8-4012-8def-123456789012"
                lastDeliveredMessageId: null
                lastMessage:
                  id: "c3d4e5f6-a7b8-4012-8def-123456789012"
                  sender:
                    id: "123e4567-e89b-42d3-a456-426614174000"
                    type: "CUSTOMER"
                  content:
                    type: "TEXT"
                    text: "Has my application been approved yet?"
                  createdAt: "2024-01-01T10:30:00Z"
        "400":
          $ref: "#/components/responses/BadRequest"
        "401":
          $ref: "#/components/responses/Unauthorized"
        "403":
          $ref: "#/components/responses/Forbidden"
        "404":
          $ref: "#/components/responses/NotFound"
        "429":
          $ref: "#/components/responses/TooManyRequests"
        "500":
          $ref: "#/components/responses/InternalServerError"
        "503":
          $ref: "#/components/responses/ServiceUnavailable"
        "504":
          $ref: "#/components/responses/GatewayTimeout"

  /conversations/{conversation_id}/messages:
    x-swagstar:
      name: Conversation Messages
      plugins:
        cors:
          origins: "{{SWAGSTAR_ENV_corsOrigins}}"
          methods: GET, POST
          headers: Origin, Authorization, Content-Type, Accept, x-correlationid, x-hungtran-client-info, x-canary, traceparent, baggage, x-appd-operation-name, x-hungtran-traceid
          exposed_headers: ADRUM_0, ADRUM_1, ADRUM_2, ADRUM_3, ADRUM_4, ADRUM_5, ADRUM_6, ADRUM_7, ADRUM_8, ADRUM_9, ADRUM_10, ADRUM_11, ADRUM_12, ADRUM_13, ADRUM_14, ADRUM_15, ADRUM_16, ADRUM_17, ADRUM_18
          max_age: 300
          credentials: true
    options:
      summary: Preflight for Conversation Messages
      description: Allow Cross-Origin requests to preflight GET and POST calls to this API
      operationId: conversationMessagesOptions
      x-swagstar:
        apiTarget:
          - customer
        apiAuth: noAuth
        plugins:
          route-rate-limiting:
            second: "{{SWAGSTAR_ENV_NONSTRING_routeRateLimit_second_sendMessage}}"
      parameters:
        - name: conversation_id
          in: path
          required: true
          description: UUID of the conversation
          schema:
            type: string
            format: uuid
      responses:
        "204":
          description: Successful OPTIONS call, No Content
    get:
      summary: Get messages
      operationId: getConversationMessages
      tags:
        - Conversations
      description: |
        Get messages for a specific conversation belonging to the authenticated customer (or current session for anonymous users).
      security:
        - nabAuth:
            - contactcntr:conversations:message_usr
      x-swagstar:
        apiTarget:
          - customer
          - service
        apiAuth: jwt
        plugins:
          route-rate-limiting:
            second: "{{SWAGSTAR_ENV_NONSTRING_routeRateLimit_second_getMessages}}"
          openid-connect-v2:
            acr:
              - '2'
              - '0'
            audience_required:
              - nabapi
            scopes_required:
              - contactcntr:conversations:message_usr
            user_only_scopes:
              - contactcntr:conversations:message_usr
            tls_bound_token: false
      parameters:
        - $ref: "#/components/parameters/CorrelationId"
        - $ref: "#/components/parameters/XNabAccessToken"
        - name: conversation_id
          in: path
          required: true
          description: UUID of the conversation
          schema:
            type: string
            format: uuid
        - name: limit
          in: query
          description: Maximum number of messages to return
          schema:
            type: integer
            minimum: 1
            maximum: 100
            default: 25
        - name: starting_after
          in: query
          description: |
            Cursor for forward pagination (getting newer messages).
            Returns messages created after the message referenced by this ID.
            Useful for catching up after SSE disconnection.
            Ordering is chronological by message creation time.
            Mutually exclusive with ending_before.
          schema:
            type: string
            format: uuid
        - name: ending_before
          in: query
          description: |
            Cursor for backward pagination (getting older messages).
            Returns messages created before the message referenced by this ID.
            Ordering is chronological by message creation time.
            Mutually exclusive with starting_after.
            Used when scrolling up to load message history.
          schema:
            type: string
            format: uuid
      responses:
        "200":
          description: List of messages in ascending chronological creation order (oldest to newest)
          content:
            application/json:
              schema:
                type: object
                required:
                  - messages
                  - links
                properties:
                  messages:
                    type: array
                    minItems: 0
                    maxItems: 100
                    items:
                      $ref: "#/components/schemas/Message"
                  links:
                    type: object
                    required:
                      - self
                    properties:
                      self:
                        type: object
                        required:
                          - href
                        properties:
                          href:
                            type: string
                            description: URL for the current page
                      prev:
                        type: object
                        description: Link to previous page (older messages / history)
                        required:
                          - href
                        properties:
                          href:
                            type: string
                            description: URL to fetch older messages
                      next:
                        type: object
                        description: Link to next page (newer messages / towards present)
                        required:
                          - href
                        properties:
                          href:
                            type: string
                            description: URL to fetch newer messages
              examples:
                textMessage:
                  summary: TEXT message
                  value:
                    messages:
                      - id: "a1b2c3d4-e5f6-4890-abcd-ef1234567890"
                        sender:
                          id: "123e4567-e89b-42d3-a456-426614174000"
                          type: "CUSTOMER"
                        content:
                          type: "TEXT"
                          text: "Hello, I need help accessing my account"
                        createdAt: "2024-01-01T10:01:00Z"
                        receipts:
                          - status: "DELIVERED"
                            timestamp: "2024-01-01T10:01:03Z"
                    links:
                      self:
                        href: "/v1/contactcntr/conversations/550e8400-e29b-41d4-a716-446655440000/messages?limit=25"
                textWithQuickReplies:
                  summary: TEXT message with quick replies
                  value:
                    messages:
                      - id: "b2c3d4e5-f6a7-4901-bcde-f12345678901"
                        sender:
                          id: "00000000-0000-4000-8000-000000000001"
                          type: "VIRTUAL_ASSISTANT"
                        content:
                          type: "TEXT"
                          text: "How can I help you today?"
                          quickReplies:
                            - text: "Check Balance"
                              payload:
                                passageId: "pHAx0qJFlU7TIC"
                                nextPassage:
                                  passageId: "VQJ7eF9QLkBvqE"
                            - text: "View Transactions"
                              payload:
                                passageId: "kLm3nOpQ4rStUv"
                                nextPassage:
                                  passageId: "wXyZ1aB2cDeFgH"
                            - text: "Talk to Agent"
                              payload:
                                passageId: "iJ4kLmN5oPqRsT"
                                nextPassage:
                                  passageId: "uVwXyZ6aBcDeFg"
                        createdAt: "2024-01-01T10:01:30Z"
                    links:
                      self:
                        href: "/v1/contactcntr/conversations/550e8400-e29b-41d4-a716-446655440000/messages?limit=25"
                imageMessage:
                  summary: IMAGE message
                  value:
                    messages:
                      - id: "c3d4e5f6-a7b8-4012-8def-123456789012"
                        sender:
                          id: "00000000-0000-4000-8000-000000000001"
                          type: "VIRTUAL_ASSISTANT"
                        content:
                          type: "IMAGE"
                          mediaUrl: "https://cdn.hungtran.com.au/images/account-summary-card.png"
                          caption: "Here's your account summary card"
                          quickReplies:
                            - text: "Download PDF"
                              payload:
                                passageId: "hIjK7lMnO8pQrS"
                                nextPassage:
                                  passageId: "tUvW9xYzA0bCdE"
                            - text: "Back to Menu"
                              payload:
                                passageId: "fGhI1jKlM2nOpQ"
                                nextPassage:
                                  passageId: "rStU3vWxY4zAbC"
                        createdAt: "2024-01-01T10:02:00Z"
                    links:
                      self:
                        href: "/v1/contactcntr/conversations/550e8400-e29b-41d4-a716-446655440000/messages?limit=25"
                buttonMessage:
                  summary: BUTTON message
                  value:
                    messages:
                      - id: "d4e5f6a7-b8c9-4123-8ef1-234567890123"
                        sender:
                          id: "00000000-0000-4000-8000-000000000001"
                          type: "VIRTUAL_ASSISTANT"
                        content:
                          type: "BUTTON"
                          text: "What would you like to do with your account?"
                          buttons:
                            - type: "POSTBACK"
                              title: "Check Balance"
                              payload:
                                passageId: "dEfG5hIjK6lMnO"
                                nextPassage:
                                  passageId: "pQrS7tUvW8xYzA"
                            - type: "WEB_URL"
                              title: "Online Banking"
                              url: "https://ib.hungtran.com.au/login"
                            - type: "PHONE_NUMBER"
                              title: "Call Us"
                              payload: "13 22 65"
                          quickReplies:
                            - text: "Something Else"
                              payload:
                                passageId: "bCdE9fGhI0jKlM"
                                nextPassage:
                                  passageId: "nOpQ1rStU2vWxY"
                        createdAt: "2024-01-01T10:02:30Z"
                    links:
                      self:
                        href: "/v1/contactcntr/conversations/550e8400-e29b-41d4-a716-446655440000/messages?limit=25"
                carouselMessage:
                  summary: CAROUSEL message
                  value:
                    messages:
                      - id: "e5f6a7b8-c9d0-4234-8f12-345678901234"
                        sender:
                          id: "00000000-0000-4000-8000-000000000001"
                          type: "VIRTUAL_ASSISTANT"
                        content:
                          type: "CAROUSEL"
                          items:
                            - title: "Savings Account"
                              subtitle: "$5,234.50 available"
                              imageUrl: "https://cdn.hungtran.com.au/images/savings-account.png"
                              buttons:
                                - type: "POSTBACK"
                                  title: "View Details"
                                  payload:
                                    passageId: "zAbC3dEfG4hIjK"
                                    nextPassage:
                                      passageId: "lMnO5pQrS6tUvW"
                                - type: "POSTBACK"
                                  title: "Transfer Money"
                                  payload:
                                    passageId: "xYzA7bCdE8fGhI"
                                    nextPassage:
                                      passageId: "jKlM9nOpQ0rStU"
                            - title: "Credit Card"
                              subtitle: "$1,234.00 due on 15th Jan"
                              imageUrl: "https://cdn.hungtran.com.au/images/credit-card.png"
                              buttons:
                                - type: "POSTBACK"
                                  title: "Pay Now"
                                  payload:
                                    passageId: "vWxY1zAbC2dEfG"
                                    nextPassage:
                                      passageId: "hIjK3lMnO4pQrS"
                                - type: "WEB_URL"
                                  title: "View Statement"
                                  url: "https://ib.hungtran.com.au/statements"
                          quickReplies:
                            - text: "Show All Accounts"
                              payload:
                                passageId: "tUvW5xYzA6bCdE"
                                nextPassage:
                                  passageId: "fGhI7jKlM8nOpQ"
                        createdAt: "2024-01-01T10:03:00Z"
                    links:
                      self:
                        href: "/v1/contactcntr/conversations/550e8400-e29b-41d4-a716-446655440000/messages?limit=25"
                systemMessages:
                  summary: SYSTEM messages
                  description: |
                    Standardised system messages:
                    - "{Agent} joined the chat" - When an agent joins
                    - "Chat timed out" - Inactivity timeout
                    - "Chat ended" - Conversation ended
                  value:
                    messages:
                      - id: "a7b8c9d0-e1f2-4456-8234-567890123456"
                        sender:
                          id: "00000000-0000-4000-8000-000000000000"
                          type: "SYSTEM"
                        content:
                          type: "SYSTEM"
                          text: "Sarah joined the chat"
                        createdAt: "2024-01-01T10:04:00Z"
                      - id: "b8c9d0e1-f2a3-4567-8345-678901234567"
                        sender:
                          id: "00000000-0000-4000-8000-000000000000"
                          type: "SYSTEM"
                        content:
                          type: "SYSTEM"
                          text: "Chat timed out"
                        createdAt: "2024-01-01T10:04:30Z"
                      - id: "c9d0e1f2-a3b4-4678-8456-789012345678"
                        sender:
                          id: "00000000-0000-4000-8000-000000000000"
                          type: "SYSTEM"
                        content:
                          type: "SYSTEM"
                          text: "Chat ended"
                        createdAt: "2024-01-01T10:05:00Z"
                    links:
                      self:
                        href: "/v1/contactcntr/conversations/550e8400-e29b-41d4-a716-446655440000/messages?limit=25"
        "400":
          $ref: "#/components/responses/BadRequest"
        "401":
          $ref: "#/components/responses/Unauthorized"
        "403":
          $ref: "#/components/responses/Forbidden"
        "404":
          $ref: "#/components/responses/NotFound"
        "422":
          $ref: "#/components/responses/UnprocessableEntity"
        "429":
          $ref: "#/components/responses/TooManyRequests"
        "500":
          $ref: "#/components/responses/InternalServerError"
        "503":
          $ref: "#/components/responses/ServiceUnavailable"
        "504":
          $ref: "#/components/responses/GatewayTimeout"
    post:
      summary: Send a message to a conversation
      operationId: sendMessage
      tags:
        - Conversations
      description: |
        Send a message to a conversation belonging to the authenticated customer (or current session for anonymous users).

        **Content Type Restrictions by Sender:**
        - **Customers** can only send TEXT messages (with optional postback for quick replies and button payloads)
        - **Virtual Assistants** can send TEXT, IMAGE, BUTTON and CAROUSEL messages

        **Cursor Behavior:**
        - On success, `lastReadMessageId` advances to the newly created message ID.

        When sending a message in response to clicking a quick reply button, include the `postback` field to capture the payload of the button that was clicked.
      security:
        - nabAuth:
            - contactcntr:conversations:message_usr
            - contactcntr:conversations:assist_svc
      x-swagstar:
        apiTarget:
          - customer
          - service
          - partner
        apiAuth: jwt
        plugins:
          route-rate-limiting:
            second: "{{SWAGSTAR_ENV_NONSTRING_routeRateLimit_second_sendMessage}}"
          openid-connect-v2:
            acr:
              - '2'
              - '0'
            audience_required:
              - nabapi
              - b2bapi
            scopes_required:
              - contactcntr:conversations:message_usr
              - contactcntr:conversations:assist_svc
            user_only_scopes:
              - contactcntr:conversations:message_usr
            tls_bound_token: true
            cert_whitelist: "{{SWAGSTAR_ENV_NONSTRING_certThumbprints}}"
            cert_header_name: x-client-cert
      parameters:
        - $ref: "#/components/parameters/CorrelationId"
        - $ref: "#/components/parameters/XNabAccessToken"
        - name: conversation_id
          in: path
          required: true
          description: UUID of the conversation
          schema:
            type: string
            format: uuid
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required:
                - content
              properties:
                content:
                  oneOf:
                    - $ref: "#/components/schemas/TextMessageContent"
                    - $ref: "#/components/schemas/ImageMessageContent"
                    - $ref: "#/components/schemas/ButtonMessageContent"
                    - $ref: "#/components/schemas/CarouselMessageContent"
                    - $ref: "#/components/schemas/SystemMessageContent"
                  discriminator:
                    propertyName: type
                  description: |
                    Message content. Content type restrictions apply based on sender:
                    - Customers: TEXT only (including postbacks, excluding quick replies)
                    - Bots: TEXT, IMAGE, BUTTON, CAROUSEL
                postback:
                  $ref: "#/components/schemas/PostbackPayload"
                  description: |
                    Present when message is sent in response to clicking a quick reply button.
                    Captures which button was clicked for analytics and conversation flow tracking.
                    Only applicable for customer TEXT messages.
                    **Security:** Payload is validated to prevent abuse (max 4KB serialized).
                metadata:
                  $ref: "#/components/schemas/Metadata"
            examples:
              customerTextMessage:
                summary: Customer text message
                value:
                  content:
                    type: "TEXT"
                    text: "I need help with my account"
                  metadata:
                    platform: "WEB"
                    pageUrl: "https://hungtran.com.au/account"
                    authenticationStatus: "AUTHENTICATED"
              customerPostbackMessage:
                summary: Customer message from clicking a quick reply button
                value:
                  content:
                    type: "TEXT"
                    text: "Check balance"
                  postback:
                    passageId: "pHAx0qJFlU7TIC"
                    nextPassage:
                      passageId: "VQJ7eF9QLkBvqE"
                  metadata:
                    platform: "WEB"
                    pageUrl: "https://hungtran.com.au/account"
                    authenticationStatus: "AUTHENTICATED"
              botTextWithQuickReplies:
                summary: Bot text message with quick replies
                value:
                  content:
                    type: "TEXT"
                    text: "Can I help you with anything else?"
                    quickReplies:
                      - text: "Yes"
                        payload:
                          passageId: "pQrS3tUvW4xYzA"
                          nextPassage:
                            passageId: "bCdE5fGhI6jKlM"
                      - text: "No, thanks"
                        payload:
                          passageId: "nOpQ7rStU8vWxY"
                          nextPassage:
                            passageId: "zAbC9dEfG0hIjK"
              botButtonMessage:
                summary: Bot message with buttons
                value:
                  content:
                    type: "BUTTON"
                    text: "What would you like to do?"
                    buttons:
                      - type: "POSTBACK"
                        title: "Check Balance"
                        payload:
                          passageId: "lMnO1pQrS2tUvW"
                          nextPassage:
                            passageId: "xYzA3bCdE4fGhI"
                      - type: "POSTBACK"
                        title: "View Transactions"
                        payload:
                          passageId: "jKlM5nOpQ6rStU"
                          nextPassage:
                            passageId: "vWxY7zAbC8dEfG"
                      - type: "POSTBACK"
                        title: "Talk to Banker"
                        payload:
                          passageId: "hIjK9lMnO0pQrS"
                          nextPassage:
                            passageId: "tUvW1xYzA2bCdE"
              botImageMessage:
                summary: Bot image message
                value:
                  content:
                    type: "IMAGE"
                    mediaUrl: "https://cdn.example.com/images/account-card.png"
                    caption: "Here's your virtual card"
                    quickReplies:
                      - text: "Activate Card"
                        payload:
                          passageId: "fGhI3jKlM4nOpQ"
                          nextPassage:
                            passageId: "rStU5vWxY6zAbC"
              botCarouselMessage:
                summary: Bot carousel message
                value:
                  content:
                    type: "CAROUSEL"
                    items:
                      - title: "Savings Account"
                        subtitle: "$5,234.50 available"
                        imageUrl: "https://cdn.example.com/images/savings.png"
                        buttons:
                          - type: "POSTBACK"
                            title: "View Details"
                            payload:
                              passageId: "dEfG7hIjK8lMnO"
                              nextPassage:
                                passageId: "pQrS9tUvW0xYzA"
                      - title: "Credit Card"
                        subtitle: "$1,234.00 due"
                        imageUrl: "https://cdn.example.com/images/credit.png"
                        buttons:
                          - type: "WEB_URL"
                            title: "Pay Now"
                            url: "https://hungtran.com.au/pay"
      responses:
        "201":
          description: |
            Message sent successfully.
            This operation also advances conversation `lastReadMessageId` to the newly created message ID.
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/Message"
              example:
                id: "c4d5e6f7-a8b9-4123-8ef1-234567890123"
                sender:
                  id: "123e4567-e89b-42d3-a456-426614174000"
                  type: "CUSTOMER"
                content:
                  type: "TEXT"
                  text: "I need help with my account"
                createdAt: "2024-01-01T10:05:00Z"
                receipts: []
        "400":
          $ref: "#/components/responses/BadRequest"
        "401":
          $ref: "#/components/responses/Unauthorized"
        "403":
          $ref: "#/components/responses/Forbidden"
        "404":
          $ref: "#/components/responses/NotFound"
        "422":
          description: Semantic validation error
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/ErrorProperties"
              examples:
                closedConversation:
                  summary: Cannot send message to closed conversation
                  value:
                    errorId: "CS-422-1009"
                    message: "Cannot send message to a closed conversation"
                invalidContentType:
                  summary: Customer attempting to send non-TEXT content
                  value:
                    errorId: "TBD"
                    message: "Customers can only send TEXT messages"
                postbackValidation:
                  summary: Postback exceeds size limits
                  value:
                    errorId: "TBD"
                    message: "Postback payload exceeds maximum size of 4KB"
                messageTooLong:
                  summary: Message exceeds length limit
                  value:
                    errorId: "TBD"
                    message: "Message text exceeds maximum length of 1000"
        "429":
          $ref: "#/components/responses/TooManyRequests"
        "500":
          $ref: "#/components/responses/InternalServerError"
        "503":
          $ref: "#/components/responses/ServiceUnavailable"
        "504":
          $ref: "#/components/responses/GatewayTimeout"

  /conversations/{conversation_id}/handover:
    x-swagstar:
      name: Conversation Handover
    post:
      summary: Request handover from virtual assistant to an agent
      operationId: requestHandover
      tags:
        - Conversations
      description: |
        Initiates handover from virtual assistant to a human agent.
        **Failure Handling:**
        - If handover fails, conversation remains OPEN with the VA continuing to handle it.
      security:
        - nabAuth:
            - contactcntr:conversations:assist_svc
      x-swagstar:
        apiTarget:
          - partner
          - service
        apiAuth: jwt
        plugins:
          route-rate-limiting:
            second: "{{SWAGSTAR_ENV_NONSTRING_routeRateLimit_second_requestHandover}}"
          openid-connect-v2:
            acr:
              - '0'
            audience_required:
              - b2bapi
            scopes_required:
              - contactcntr:conversations:assist_svc
            tls_bound_token: true
            cert_whitelist: "{{SWAGSTAR_ENV_NONSTRING_certThumbprints}}"
            cert_header_name: x-client-cert
      parameters:
        - $ref: "#/components/parameters/CorrelationId"
        - $ref: "#/components/parameters/XNabAccessToken"
        - name: conversation_id
          in: path
          required: true
          description: UUID of the conversation
          schema:
            type: string
            format: uuid
      requestBody:
        required: false
        content:
          application/json:
            schema:
              type: object
              properties:
                routing:
                  type: object
                  description: Routing information for queue assignment
                  properties:
                    product:
                      type: string
                      maxLength: 250
                      description: Product identifier for routing to appropriate team or queue
                      example: "cards"
                    action:
                      type: string
                      maxLength: 250
                      description: Action type indicating the nature of the handover request
                      example: "fraud_dispute"
                summary:
                  type: object
                  description: Conversation context for the agent
                  properties:
                    content:
                      type: string
                      maxLength: 2000
                      description: |
                        AI-generated narrative summary of the VA conversation.
                        Use newline characters (\n) for line breaks when rendering as bullet points.
                      example: "The customer reported an unauthorised withdrawal. \nVA explained dispute and scam-reporting options. \nCustomer asked to message a banker."
                    structured:
                      type: object
                      description: VA-collected Summary on Handover (SoH) - structured information gathered by VA scripts
                      properties:
                        title:
                          type: string
                          maxLength: 250
                          description: SoH category or heading
                          example: "Close credit card"
                        content:
                          type: string
                          maxLength: 2000
                          description: |
                            SoH collected details.
                            Use newline characters (\n) for line breaks when rendering as bullet points.
                          example: "Last 4 digits of card: 0993"
            example:
              routing:
                product: "cards"
                action: "fraud_dispute"
              summary:
                content: "The customer reported an unauthorised withdrawal. \nVA explained dispute and scam-reporting options. \nCustomer asked to message a banker."
                structured:
                  title: "Close credit card"
                  content: "Last 4 digits of card: 0993"
      responses:
        "202":
          description: Handover request accepted
        "400":
          $ref: "#/components/responses/BadRequest"
        "401":
          $ref: "#/components/responses/Unauthorized"
        "403":
          $ref: "#/components/responses/Forbidden"
        "404":
          $ref: "#/components/responses/NotFound"
        "422":
          description: Semantic validation error
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/ErrorProperties"
              examples:
                closedConversation:
                  summary: Cannot handover a closed conversation
                  value:
                    errorId: "CS-422-1010"
                    message: "Conversation must be OPEN to request handover"
                handoverInProgress:
                  summary: Handover already in progress
                  value:
                    errorId: "TBD"
                    message: "Handover already in progress for this conversation"
        "429":
          $ref: "#/components/responses/TooManyRequests"
        "500":
          $ref: "#/components/responses/InternalServerError"
        "503":
          $ref: "#/components/responses/ServiceUnavailable"
        "504":
          $ref: "#/components/responses/GatewayTimeout"

  /conversations/{conversation_id}/cursors:
    x-swagstar:
      name: Conversation Cursors
      plugins:
        cors:
          origins: "{{SWAGSTAR_ENV_corsOrigins}}"
          methods: PATCH
          headers: Origin, Authorization, Content-Type, Accept, x-correlationid, x-hungtran-client-info, x-canary, traceparent, baggage, x-appd-operation-name, x-hungtran-traceid
          exposed_headers: ADRUM_0, ADRUM_1, ADRUM_2, ADRUM_3, ADRUM_4, ADRUM_5, ADRUM_6, ADRUM_7, ADRUM_8, ADRUM_9, ADRUM_10, ADRUM_11, ADRUM_12, ADRUM_13, ADRUM_14, ADRUM_15, ADRUM_16, ADRUM_17, ADRUM_18
          max_age: 300
          credentials: true
    options:
      summary: Preflight for Conversation Cursors
      description: Allow Cross-Origin requests to preflight PATCH calls to this API
      operationId: conversationCursorsOptions
      x-swagstar:
        apiTarget:
          - customer
        apiAuth: noAuth
        plugins:
          route-rate-limiting:
            second: "{{SWAGSTAR_ENV_NONSTRING_routeRateLimit_second_updateCursors}}"
      parameters:
        - name: conversation_id
          in: path
          required: true
          description: UUID of the conversation
          schema:
            type: string
            format: uuid
      responses:
        "204":
          description: Successful OPTIONS call, No Content
    patch:
      summary: Update read and delivered cursor positions
      operationId: updateCursors
      tags:
        - Conversations
      description: |
        Updates the read and/or delivered cursor positions for a conversation.
        Cursors track the customer's position for bookmark and unread indicator functionality.

        **Cursor Semantics:**
        - `lastReadMessageId`: Tracks the latest read position in the conversation
          - Viewport updates: advance when Agent or VA messages are viewed
          - Send side effect: a successful `sendMessage` also advances it to the newly created customer message
        - `lastDeliveredMessageId`: The most recent Agent message rendered to the customer

        **Response:**
        Returns the resolved cursor state after applying the update. The returned values reflect the authoritative server state, which may differ from submitted values if another session (e.g. a different device) advanced the cursor further (regression no-op). Clients should reconcile their local cursor to the returned values.

        **Client Guidance:**
        - Use intersection observer to detect when messages enter viewport
        - For viewport tracking, update `lastReadMessageId` for Agent and VA messages only (skip Customer and System)
        - Do not send a cursor PATCH just because the user sent a message; `sendMessage` already advances `lastReadMessageId`
        - Track `lastDeliveredMessageId` for Agent messages only (skip VA, Customer, System)
        - Debounce cursor updates (2s after scroll stops / last message received)
        - Flush pending cursor on beforeunload or mini-app unmount (best-effort)
        - On response, if returned cursor is ahead of submitted value, update local state to server value
      security:
        - nabAuth:
            - contactcntr:conversations:message_usr
      x-swagstar:
        apiTarget:
          - customer
          - service
        apiAuth: jwt
        plugins:
          route-rate-limiting:
            second: "{{SWAGSTAR_ENV_NONSTRING_routeRateLimit_second_updateCursors}}"
          openid-connect-v2:
            acr:
              - '2'
              - '0'
            audience_required:
              - nabapi
            scopes_required:
              - contactcntr:conversations:message_usr
            user_only_scopes:
              - contactcntr:conversations:message_usr
            tls_bound_token: false
      parameters:
        - $ref: "#/components/parameters/CorrelationId"
        - $ref: "#/components/parameters/XNabAccessToken"
        - name: conversation_id
          in: path
          required: true
          description: UUID of the conversation
          schema:
            type: string
            format: uuid
      requestBody:
        required: true
        content:
          application/merge-patch+json:
            schema:
              $ref: "#/components/schemas/CursorUpdate"
            example:
              lastReadMessageId: "a1b2c3d4-e5f6-4890-abcd-ef1234567890"
              lastDeliveredMessageId: "b2c3d4e5-f6a7-4901-bcde-f12345678901"
      responses:
        "200":
          description: |
            Cursor updated successfully. Response contains the resolved cursor state, which may differ from submitted values if another session advanced the cursor further.
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/CursorState"
              examples:
                accepted:
                  summary: Cursor advanced as submitted
                  value:
                    lastReadMessageId: "a1b2c3d4-e5f6-4890-abcd-ef1234567890"
                    lastDeliveredMessageId: "b2c3d4e5-f6a7-4901-bcde-f12345678901"
        "400":
          description: Bad request - invalid message ID
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/ErrorProperties"
              examples:
                messageNotFound:
                  summary: Message ID does not exist in conversation
                  value:
                    errorId: "TBD"
                    message: "Message not found in conversation"
                emptyBody:
                  summary: Request body is empty
                  value:
                    errorId: "TBD"
                    message: "At least one cursor field is required"
        "401":
          $ref: "#/components/responses/Unauthorized"
        "403":
          $ref: "#/components/responses/Forbidden"
        "404":
          $ref: "#/components/responses/NotFound"
        "429":
          $ref: "#/components/responses/TooManyRequests"
        "500":
          $ref: "#/components/responses/InternalServerError"
        "503":
          $ref: "#/components/responses/ServiceUnavailable"
        "504":
          $ref: "#/components/responses/GatewayTimeout"

  /conversations/{conversation_id}/typing:
    x-swagstar:
      name: Conversation Typing
      plugins:
        cors:
          origins: "{{SWAGSTAR_ENV_corsOrigins}}"
          methods: POST
          headers: Origin, Authorization, Content-Type, Accept, x-correlationid, x-hungtran-client-info, x-canary, traceparent, baggage, x-appd-operation-name, x-hungtran-traceid
          exposed_headers: ADRUM_0, ADRUM_1, ADRUM_2, ADRUM_3, ADRUM_4, ADRUM_5, ADRUM_6, ADRUM_7, ADRUM_8, ADRUM_9, ADRUM_10, ADRUM_11, ADRUM_12, ADRUM_13, ADRUM_14, ADRUM_15, ADRUM_16, ADRUM_17, ADRUM_18
          max_age: 300
          credentials: true
    options:
      summary: Preflight for Conversation Typing
      description: Allow Cross-Origin requests to preflight POST calls to this API
      operationId: conversationTypingOptions
      x-swagstar:
        apiTarget:
          - customer
        apiAuth: noAuth
        plugins:
          route-rate-limiting:
            second: "{{SWAGSTAR_ENV_NONSTRING_routeRateLimit_second_startTypingIndicator}}"
      parameters:
        - name: conversation_id
          in: path
          required: true
          description: UUID of the conversation
          schema:
            type: string
            format: uuid
      responses:
        "204":
          description: Successful OPTIONS call, No Content
    post:
      summary: Start typing indicator for participant
      operationId: startTypingIndicator
      tags:
        - Conversations
      description: |
        Indicates that a participant has started typing in a conversation belonging to the authenticated customer (or current session for anonymous users).

        **Implicit Stop Design:**
        - No explicit stop request needed
        - Typing indicators automatically expire after 10 seconds
        - Typing indicators are also dismissed when a new message is received from the typing participant
        - Re-send this request to extend the typing indicator if user continues typing
      security:
        - nabAuth:
            - contactcntr:conversations:message_usr
            - contactcntr:conversations:assist_svc
      x-swagstar:
        apiTarget:
          - customer
          - service
          - partner
        apiAuth: jwt
        plugins:
          route-rate-limiting:
            second: "{{SWAGSTAR_ENV_NONSTRING_routeRateLimit_second_startTypingIndicator}}"
          openid-connect-v2:
            acr:
              - '2'
              - '0'
            audience_required:
              - nabapi
              - b2bapi
            scopes_required:
              - contactcntr:conversations:message_usr
              - contactcntr:conversations:assist_svc
            user_only_scopes:
              - contactcntr:conversations:message_usr
            tls_bound_token: true
            cert_whitelist: "{{SWAGSTAR_ENV_NONSTRING_certThumbprints}}"
            cert_header_name: x-client-cert
      parameters:
        - $ref: "#/components/parameters/CorrelationId"
        - $ref: "#/components/parameters/XNabAccessToken"
        - name: conversation_id
          in: path
          required: true
          description: UUID of the conversation
          schema:
            type: string
            format: uuid
      responses:
        "204":
          description: Typing indicator started successfully
        "400":
          $ref: "#/components/responses/BadRequest"
        "401":
          $ref: "#/components/responses/Unauthorized"
        "403":
          $ref: "#/components/responses/Forbidden"
        "404":
          $ref: "#/components/responses/NotFound"
        "422":
          $ref: "#/components/responses/UnprocessableEntity"
        "429":
          $ref: "#/components/responses/TooManyRequests"
        "500":
          $ref: "#/components/responses/InternalServerError"
        "503":
          $ref: "#/components/responses/ServiceUnavailable"
        "504":
          $ref: "#/components/responses/GatewayTimeout"

  /conversations/unread-status:
    x-swagstar:
      name: Conversations Unread Status
      plugins:
        cors:
          origins: "{{SWAGSTAR_ENV_corsOrigins}}"
          methods: GET
          headers: Origin, Authorization, Accept, x-correlationid, x-hungtran-client-info, x-canary, traceparent, baggage, x-appd-operation-name, x-hungtran-traceid
          exposed_headers: ADRUM_0, ADRUM_1, ADRUM_2, ADRUM_3, ADRUM_4, ADRUM_5, ADRUM_6, ADRUM_7, ADRUM_8, ADRUM_9, ADRUM_10, ADRUM_11, ADRUM_12, ADRUM_13, ADRUM_14, ADRUM_15, ADRUM_16, ADRUM_17, ADRUM_18
          max_age: 300
          credentials: true
    options:
      summary: Preflight for Conversations Unread Status
      description: Allow Cross-Origin requests to preflight GET calls to this API
      operationId: conversationsUnreadStatusOptions
      x-swagstar:
        apiTarget:
          - customer
        apiAuth: noAuth
        plugins:
          route-rate-limiting:
            second: "{{SWAGSTAR_ENV_NONSTRING_routeRateLimit_second_getUnreadStatus}}"
      responses:
        "204":
          description: Successful OPTIONS call, No Content
    get:
      summary: Check if customer has any unread messages
      operationId: getUnreadStatus
      tags:
        - Conversations
      description: |
        Returns a lightweight status indicator of whether the customer has any unread messages across all their conversations.
        Designed for showing notification badges/dots without needing to fetch the full conversation list.
        The `contactcntr:app:retail-mb` scope allows this endpoint to be called by the MIB app client, enabling checks for the MIB chat icon.
      security:
        - nabAuth:
            - contactcntr:conversations:message_usr
            - contactcntr:app:retail-mb
      x-swagstar:
        apiTarget:
          - customer
          - service
        apiAuth: jwt
        plugins:
          route-rate-limiting:
            second: "{{SWAGSTAR_ENV_NONSTRING_routeRateLimit_second_getUnreadStatus}}"
          openid-connect-v2:
            acr:
              - '2'
              - '0'
            audience_required:
              - nabapi
            scopes_required:
              - contactcntr:conversations:message_usr
              - contactcntr:app:retail-mb
            user_only_scopes:
              - contactcntr:conversations:message_usr
            tls_bound_token: false
      parameters:
        - $ref: "#/components/parameters/CorrelationId"
        - $ref: "#/components/parameters/XNabAccessToken"
      responses:
        "200":
          description: Unread status for the customer
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/UnreadStatus"
              examples:
                hasUnread:
                  summary: Customer has unread messages
                  value:
                    hasUnread: true
                noUnread:
                  summary: No unread messages
                  value:
                    hasUnread: false
        "400":
          $ref: "#/components/responses/BadRequest"
        "401":
          $ref: "#/components/responses/Unauthorized"
        "403":
          $ref: "#/components/responses/Forbidden"
        "429":
          $ref: "#/components/responses/TooManyRequests"
        "500":
          $ref: "#/components/responses/InternalServerError"
        "503":
          $ref: "#/components/responses/ServiceUnavailable"
        "504":
          $ref: "#/components/responses/GatewayTimeout"

  /conversations/events:
    x-swagstar:
      name: Conversation Events (SSE)
      regexPriority: 100
      plugins:
        cors:
          origins: "{{SWAGSTAR_ENV_corsOrigins}}"
          methods: GET
          headers: Origin, Authorization, Accept, x-correlationid, x-hungtran-client-info, x-canary, traceparent, baggage, x-appd-operation-name, x-hungtran-traceid
          exposed_headers: ADRUM_0, ADRUM_1, ADRUM_2, ADRUM_3, ADRUM_4, ADRUM_5, ADRUM_6, ADRUM_7, ADRUM_8, ADRUM_9, ADRUM_10, ADRUM_11, ADRUM_12, ADRUM_13, ADRUM_14, ADRUM_15, ADRUM_16, ADRUM_17, ADRUM_18
          max_age: 300
          credentials: true
    options:
      summary: Preflight for Conversation Events (SSE)
      description: Allow Cross-Origin requests to preflight GET calls to the SSE events endpoint
      operationId: conversationEventsOptions
      x-swagstar:
        apiTarget:
          - customer
        apiAuth: noAuth
        plugins:
          route-rate-limiting:
            second: "{{SWAGSTAR_ENV_NONSTRING_routeRateLimit_second_subscribeEvents}}"
      responses:
        "204":
          description: Successful OPTIONS call, No Content
    get:
      summary: Subscribe to real-time events for all active conversations via Server-Sent Events (SSE)
      operationId: subscribeToCustomerConversationEvents
      tags:
        - Events
      security:
        - nabAuth:
            - contactcntr:conversations:message_usr
      x-swagstar:
        apiTarget:
          - customer
          - service
        apiAuth: jwt
        plugins:
          route-rate-limiting:
            second: "{{SWAGSTAR_ENV_NONSTRING_routeRateLimit_second_subscribeEvents}}"
          openid-connect-v2:
            acr:
              - '2'
              - '0'
            audience_required:
              - nabapi
            scopes_required:
              - contactcntr:conversations:message_usr
            user_only_scopes:
              - contactcntr:conversations:message_usr
            tls_bound_token: false
      parameters:
        - $ref: "#/components/parameters/CorrelationId"
        - $ref: "#/components/parameters/XNabAccessToken"
      description: |
        Subscribe to real-time events for active conversations belonging to the authenticated customer (or current session for anonymous users).

        ## Event Types
        The following event types are emitted:
        - `MESSAGE_CREATED`: New message in any customer conversation
        - `MESSAGE_RECEIPT`: Delivery/failure status update for a message
        - `TYPING`: A participant has started typing in any customer conversation (implicit stop design - auto-expires after 10 seconds)
        - `CONVERSATION_UPDATED`: Conversation has been closed
        - `HEARTBEAT`: Keep-alive signal sent every 30 seconds

        ## Event Structure
        All events use an envelope pattern with two top-level fields:
        - `type`: Event type discriminator (one of: `MESSAGE_CREATED`, `MESSAGE_RECEIPT`, `CONVERSATION_UPDATED`, `TYPING`, `HEARTBEAT`)
        - `data`: Event payload (structure varies by event type)

        ## Heartbeat Mechanism
        The server sends a heartbeat event every 30 seconds to keep the connection alive and allow clients to detect connection failures. Clients should implement a timeout mechanism that reconnects if no events (including heartbeats) are received for 45 seconds.
      responses:
        "200":
          description: SSE stream of conversation events
          content:
            text/event-stream:
              schema:
                oneOf:
                  - $ref: "#/components/schemas/SSEMessageEvent"
                  - $ref: "#/components/schemas/SSEMessageReceiptEvent"
                  - $ref: "#/components/schemas/SSEConversationUpdatedEvent"
                  - $ref: "#/components/schemas/SSETypingEvent"
                  - $ref: "#/components/schemas/SSEHeartbeatEvent"
                discriminator:
                  propertyName: type
                  mapping:
                    MESSAGE_CREATED: "#/components/schemas/SSEMessageEvent"
                    MESSAGE_RECEIPT: "#/components/schemas/SSEMessageReceiptEvent"
                    CONVERSATION_UPDATED: "#/components/schemas/SSEConversationUpdatedEvent"
                    TYPING: "#/components/schemas/SSETypingEvent"
                    HEARTBEAT: "#/components/schemas/SSEHeartbeatEvent"
              examples:
                messageCreated:
                  summary: New message event
                  value:
                    type: "MESSAGE_CREATED"
                    data:
                      conversationId: "550e8400-e29b-41d4-a716-446655440000"
                      id: "a1b2c3d4-e5f6-4890-abcd-ef1234567890"
                      sender:
                        id: "987e6543-e89b-42d3-a456-426614174000"
                        name: "Sarah"
                        type: "AGENT"
                      content:
                        type: "TEXT"
                        text: "Hello! How can I help you today?"
                      createdAt: "2024-01-01T10:15:00Z"
                conversationUpdated:
                  summary: Conversation state change event
                  value:
                    type: "CONVERSATION_UPDATED"
                    data:
                      id: "550e8400-e29b-41d4-a716-446655440000"
                      brandId: "HungTran"
                      state: "CLOSED"
                      createdAt: "2024-01-01T10:00:00Z"
                      updatedAt: "2024-01-01T10:15:00Z"
                typing:
                  summary: Typing indicator event
                  value:
                    type: "TYPING"
                    data:
                      conversationId: "550e8400-e29b-41d4-a716-446655440000"
                      sender:
                        id: "987e6543-e89b-42d3-a456-426614174000"
                        name: "Sarah"
                        type: "AGENT"
                heartbeat:
                  summary: Keep-alive heartbeat event
                  value:
                    type: "HEARTBEAT"
                    data: {}
                messageReceiptDelivered:
                  summary: Message delivered receipt event
                  value:
                    type: "MESSAGE_RECEIPT"
                    data:
                      conversationId: "550e8400-e29b-41d4-a716-446655440000"
                      messageId: "a1b2c3d4-e5f6-4890-abcd-ef1234567890"
                      receipts:
                        - status: "DELIVERED"
                          timestamp: "2024-01-01T10:15:02Z"
                messageReceiptFailed:
                  summary: Message delivery failed receipt event
                  value:
                    type: "MESSAGE_RECEIPT"
                    data:
                      conversationId: "550e8400-e29b-41d4-a716-446655440000"
                      messageId: "b2c3d4e5-f6a7-8901-bcde-f12345678901"
                      receipts:
                        - status: "FAILED"
                          timestamp: "2024-01-01T10:16:05Z"
        "400":
          $ref: "#/components/responses/BadRequest"
        "401":
          $ref: "#/components/responses/Unauthorized"
        "403":
          $ref: "#/components/responses/Forbidden"
        "406":
          $ref: "#/components/responses/NotAcceptable"
        "429":
          $ref: "#/components/responses/TooManyRequests"
        "500":
          $ref: "#/components/responses/InternalServerError"
        "503":
          $ref: "#/components/responses/ServiceUnavailable"
        "504":
          $ref: "#/components/responses/GatewayTimeout"

components:
  parameters:
    CorrelationId:
      name: x-correlationid
      in: header
      required: true
      schema:
        type: string
        pattern: '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[4][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$'
      description: 'A unique ID (UUID v4) for each atomic API request which SHOULD be originated by API consumers. If performance and latency are a concern (e.g. UI in browser/mobile), this header may be disregarded, and will be injected by HungTran API Gateways. [go/nabapi](http://go/nabapi) for further details.'
      example: '497f6eca-6276-4993-bfeb-53cbbbba6f08'
    XNabAccessToken:
      name: x-hungtran-accesstoken
      in: header
      required: false
      schema:
        type: string
        minLength: 1
        maxLength: 8192
      description: 'Required when calling from a BFF (i.e. must be propagated). A header which is used only by HungTran backend services and BFFs to propagate client and logged in user security context when making internal East-West API calls. [go/nabapi](http://go/nabapi) for further details.'

  schemas:
    UuidV4:
      title: UUID v4
      description: |
        Universally Unique Identifier (UUID) version 4 as described in RFC 9562. Aside from the bits allocated to describe the version and variant of the UUID, the remaining bits must be randomly generated using a secure random number generator.
        UUID version 4 is the preferred schema for generating identifiers for API resources. An appropriately designed UUID version 8 schema may also be acceptable. Use of other UUID versions for resource identification may be prohibited or restricted in accordance with the HungTran Cryptographic Standards.
        APIs should be case-insensitive when accepting UUIDs, but should only produce UUIDs as lower case.
        - [RFC 9562](https://www.rfc-editor.org/rfc/rfc9562)
        - [HungTran Cryptographic Standards](https://nabcts.sharepoint.com/sites/intraGS35/SitePages/HungTran-Cryptographic-Standards.aspx)
      type: string
      pattern: '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[4][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$'
      example: '497f6eca-6276-4993-bfeb-53cbbbba6f08'

    DateTime:
      description: >-
        A valid date-time representation as defined by RFC 3339, section 5.6. Note that the regular expression cannot reject all invalid dates, but only provide guidance. Unlike RFC 3339, we do define a practical (if impractically precise) length limit on the number of fractional seconds. It's worth noting that RFC 3339 is a profile of the ISO 8601 date-time standard. This means, for instance, that seconds are mandatory, although fractional seconds are not.
      type: string
      format: date-time
      example: '2004-05-02T13:30:00Z'

    UnreadStatus:
      title: Unread Status
      description: |
        Lightweight status indicator of whether the customer has any unread messages across all their conversations. Used for notification badges/dots.
      type: object
      required:
        - hasUnread
      properties:
        hasUnread:
          type: boolean
          description: True if the customer has at least one unread message in any conversation

    ErrorProperties:
      title: Error Properties
      description: Error properties
      type: object
      required:
        - errorId
        - message
      properties:
        errorId:
          title: Error Id
          description: 'Human readable, unique name of the error'
          type: string
          minLength: 1
          example: ERROR01
        message:
          title: Error Message
          description: 'Message describing the error'
          type: string
          minLength: 1
          example: No account with that ID could be found
        details:
          title: Error Details
          description: Additional details for the error. Mandatory for client side 4xx errors
          type: array
          uniqueItems: true
          items:
            $ref: "#/components/schemas/ErrorDetail"

    ErrorDetail:
      type: object
      properties:
        field:
          title: Error Field
          type: string
          description: 'The field that caused the error. If the field is in the body, set this value to the JSON pointer to that field'
          example: account_id
        value:
          title: Error Field Value
          type: string
          minLength: 1
          description: The value of the field that caused the error
          example: 1234-1234
        issue:
          title: Error Issue
          type: string
          minLength: 1
          description: The reason for the error
          example: not found
        location:
          title: Error Location
          type: string
          minLength: 1
          description: 'The location of the field that caused the error, i.e. body'
          example: path

    Conversation:
      title: Conversation
      description: |
        A Conversation represents a messaging interaction between a customer and HungTran through virtual assistants and/or human agents.
      type: object
      required:
        - id
        - brandId
        - state
        - createdAt
        - updatedAt
      properties:
        id:
          type: string
          format: uuid
          description: Unique identifier for the conversation
        brandId:
          type: string
          description: |
            Brand identifier for this conversation (immutable).
            Determines bot routing and Connect queue assignment.
          enum:
            - HungTran
            - WLKOGAN
            - WLCOLES
            - WLMYCARD
            - WLQANTAS
            - WLBOQ
          example: HungTran
        subject:
          type: string
          nullable: true
          description: Optional subject line
        state:
          type: string
          enum:
            - OPEN
            - CLOSED
          description: |
            Current state of the conversation:
            - OPEN: Conversation is active
            - CLOSED: Conversation has ended
        createdAt:
          allOf:
            - $ref: "#/components/schemas/DateTime"
          description: When the conversation was created
        updatedAt:
          allOf:
            - $ref: "#/components/schemas/DateTime"
          description: |
            When the conversation was last updated (messages sent, state changes, etc.).
            Used for sorting conversations in the inbox - most recently active conversations appear first.
        closedAt:
          type: string
          format: date-time
          nullable: true
          description: When the conversation was closed
          example: '2024-01-01T10:30:00Z'
        lastMessage:
          allOf:
            - $ref: "#/components/schemas/Message"
          nullable: true
          description: Most recent message in the conversation (null for conversations with no messages)
        lastReadMessageId:
          type: string
          format: uuid
          nullable: true
          description: |
            ID of the last message the customer has read (Agent or VA messages only).
            Used for bookmark position and unread indicator calculation.
            Null if customer has not read any messages yet.
          example: "a1b2c3d4-e5f6-4890-abcd-ef1234567890"
        lastDeliveredMessageId:
          type: string
          format: uuid
          nullable: true
          description: |
            ID of the last Agent message delivered to the customer.
            Used for delivery receipt tracking to Connect.
            Null if no agent messages delivered yet.
          example: "b2c3d4e5-f6a7-4901-bcde-f12345678901"

    Message:
      title: Message
      description: |
        A Message represents a single communication within a conversation, sent by customers, agents, virtual assistants, or the system.
      type: object
      required:
        - id
        - sender
        - content
        - createdAt
      properties:
        id:
          type: string
          format: uuid
          description: Unique identifier for the message
        sender:
          type: object
          description: Information about the message sender
          required:
            - id
            - type
          properties:
            id:
              type: string
              format: uuid
              description: UUID of the participant who sent the message
            name:
              type: string
              description: |
                Display name of the sender, only present for AGENT messages. Omitted for all other sender types.
            type:
              type: string
              enum:
                - CUSTOMER
                - AGENT
                - VIRTUAL_ASSISTANT
                - SYSTEM
              description: Type of participant
        content:
          oneOf:
            - $ref: "#/components/schemas/TextMessageContent"
            - $ref: "#/components/schemas/ImageMessageContent"
            - $ref: "#/components/schemas/ButtonMessageContent"
            - $ref: "#/components/schemas/CarouselMessageContent"
            - $ref: "#/components/schemas/SystemMessageContent"
          discriminator:
            propertyName: type
          description: Message content (structure varies by content.type)
        createdAt:
          allOf:
            - $ref: "#/components/schemas/DateTime"
          description: When the message was created
        receipts:
          type: array
          minItems: 0
          maxItems: 2
          items:
            $ref: "#/components/schemas/MessageReceipt"
          description: |
            Delivery and failure receipts for this message.
            Only present for Customer messages (sender.type = CUSTOMER).
            For all other sender types, this property is omitted.
            Array is empty until delivery status is confirmed.

    MessageReceipt:
      title: Message Receipt
      description: |
        Represents a delivery receipt for a message.
        Receipts are created when status events occur (delivered or failed).
        Only applies to Customer messages.
      type: object
      required:
        - status
        - timestamp
      properties:
        status:
          type: string
          enum:
            - DELIVERED
            - FAILED
          description: |
            Receipt status:
            - delivered: Message successfully reached the recipient
            - failed: Delivery failed after retry attempts exhausted
            Note: 'read' status reserved for future implementation.
        timestamp:
          type: string
          format: date-time
          description: When the status event occurred
          example: '2024-01-15T10:15:02Z'

    CursorUpdate:
      title: Cursor Update
      description: |
        Partial update for conversation cursor positions.
        Uses JSON Merge Patch semantics (RFC 7386).
        At least one cursor field is required.
      type: object
      minProperties: 1
      properties:
        lastReadMessageId:
          type: string
          format: uuid
          description: |
            ID of the most recent Agent or VA message the customer has viewed.
            Client should skip Customer and System messages when tracking.
          example: "a1b2c3d4-e5f6-4890-abcd-ef1234567890"
        lastDeliveredMessageId:
          type: string
          format: uuid
          description: |
            ID of the most recent Agent message rendered to the customer.
            Used for delivery receipts to Connect.
            Client should only track Agent messages (skip VA, Customer, System).
          example: "b2c3d4e5-f6a7-4901-bcde-f12345678901"

    CursorState:
      title: Cursor State
      description: |
        Resolved cursor positions after applying the update.
        Values reflect the authoritative server state, which may differ from the submitted values if another device advanced the cursor further (regression no-op).
      type: object
      required:
        - lastReadMessageId
        - lastDeliveredMessageId
      properties:
        lastReadMessageId:
          type: string
          format: uuid
          nullable: true
          description: |
            Resolved read cursor position. May be ahead of the submitted value if another session advanced it.
          example: "a1b2c3d4-e5f6-4890-abcd-ef1234567890"
        lastDeliveredMessageId:
          type: string
          format: uuid
          nullable: true
          description: |
            Resolved delivered cursor position. May be ahead of the submitted value if another session advanced it.
          example: "b2c3d4e5-f6a7-4901-bcde-f12345678901"

    # Message Content Types
    TextMessageContent:
      type: object
      required:
        - type
        - text
      properties:
        type:
          type: string
          enum:
            - TEXT
          description: Message content type discriminator
        text:
          type: string
          minLength: 1
          maxLength: 1000
          pattern: '\S'
          description: >-
            Text content of the message. Must contain at least one non-whitespace character. Length measured in UTF-16 code units.
        quickReplies:
          $ref: "#/components/schemas/QuickReplies"

    ImageMessageContent:
      type: object
      required:
        - type
        - mediaUrl
      properties:
        type:
          type: string
          enum:
            - IMAGE
          description: Message content type discriminator
        mediaUrl:
          type: string
          format: uri
          description: URL of the image
        caption:
          type: string
          description: Optional caption for the image
        quickReplies:
          $ref: "#/components/schemas/QuickReplies"

    ButtonMessageContent:
      type: object
      required:
        - type
        - text
        - buttons
      properties:
        type:
          type: string
          enum:
            - BUTTON
          description: Message content type discriminator
        text:
          type: string
          description: Text content of the message
        buttons:
          type: array
          minItems: 1
          maxItems: 10
          items:
            $ref: "#/components/schemas/Button"
        quickReplies:
          $ref: "#/components/schemas/QuickReplies"

    CarouselMessageContent:
      type: object
      required:
        - type
        - items
      properties:
        type:
          type: string
          enum:
            - CAROUSEL
          description: Message content type discriminator
        items:
          type: array
          minItems: 1
          maxItems: 10
          items:
            type: object
            required:
              - title
            properties:
              title:
                type: string
                maxLength: 180
                description: Title of the carousel card
              subtitle:
                type: string
                maxLength: 500
                description: Subtitle of the carousel card
              imageUrl:
                type: string
                format: uri
                description: Image URL for the card
              buttons:
                type: array
                minItems: 1
                maxItems: 3
                items:
                  $ref: "#/components/schemas/Button"
        quickReplies:
          $ref: "#/components/schemas/QuickReplies"

    SystemMessageContent:
      type: object
      required:
        - type
        - text
      properties:
        type:
          type: string
          enum: [SYSTEM]
          description: Message content type discriminator
        text:
          type: string
          maxLength: 200
          description: |
            Pre-formatted system message text for display in the transcript.
            Standardised messages:
            - "{Agent} joined the chat" - Agent name substituted at runtime
            - "Chat timed out" - Conversation closed due to inactivity
            - "Chat ended" - Conversation explicitly closed
          example: "Sarah joined the chat"

    # Interactive Components
    Button:
      description: Interactive button that can open URLs, trigger postbacks, or initiate phone calls
      oneOf:
        - $ref: "#/components/schemas/WebUrlButton"
        - $ref: "#/components/schemas/PostbackButton"
        - $ref: "#/components/schemas/PhoneNumberButton"
      discriminator:
        propertyName: type
        mapping:
          WEB_URL: "#/components/schemas/WebUrlButton"
          POSTBACK: "#/components/schemas/PostbackButton"
          PHONE_NUMBER: "#/components/schemas/PhoneNumberButton"

    ButtonBase:
      type: object
      required:
        - type
        - title
      properties:
        type:
          type: string
          enum:
            - POSTBACK
            - WEB_URL
            - PHONE_NUMBER
          description: |
            Type of button action:
            - POSTBACK: Sends payload back to conversation
            - WEB_URL: Opens a URL in browser
            - PHONE_NUMBER: Initiates phone call
        title:
          type: string
          minLength: 1
          maxLength: 50
          description: Display text for the button

    WebUrlButton:
      allOf:
        - $ref: "#/components/schemas/ButtonBase"
        - type: object
          required:
            - url
          properties:
            url:
              type: string
              format: uri
              description: URL to open in browser

    PostbackButton:
      allOf:
        - $ref: "#/components/schemas/ButtonBase"
        - type: object
          required:
            - payload
          properties:
            payload:
              $ref: "#/components/schemas/PostbackPayload"

    PhoneNumberButton:
      allOf:
        - $ref: "#/components/schemas/ButtonBase"
        - type: object
          required:
            - payload
          properties:
            payload:
              type: string
              description: Phone number to call (E.164 format)
              example: "+61132265"

    QuickReplies:
      type: array
      description: Optional quick reply buttons displayed below a message
      items:
        type: object
        required:
          - text
          - payload
        properties:
          text:
            type: string
            minLength: 1
            maxLength: 100
            description: Display text for the quick reply button
          payload:
            $ref: "#/components/schemas/PostbackPayload"

    PostbackPayload:
      type: object
      description: |
        Payload data for postback interactions (quick replies, buttons).
        This data is defined by the sender and echoed back when clicked.
        Limited to 4KB when serialized to JSON.
      # Intentional: additionalProperties required for flexible vendor postback data
      additionalProperties: true
      example:
        passageId: "pHAx0qJFlU7TIC"
        nextPassage:
          passageId: "VQJ7eF9QLkBvqE"

    Metadata:
      type: object
      description: |
        Metadata containing context about the conversation or message origin.
        Documented fields represent the expected client contract, but additional client-defined metadata is permitted.
        Limited to 8KB when serialized to JSON.
      # Intentional: allow extensible client metadata beyond documented contract fields
      additionalProperties: true
      properties:
        pageUrl:
          type: string
          format: uri
          description: URL of the page where the conversation or message originated
          example: "https://hungtran.com.au/loans/home-loans/"
        platform:
          type: string
          description: Platform from which the conversation or message was initiated
          example: "WEB"
        entryPoint:
          type: string
          description: Entry point identifier for tracking conversation origin
          example: "home-loans-cta"
        authenticationStatus:
          type: string
          enum:
            - AUTHENTICATED
            - UNAUTHENTICATED
          description: Authentication state of the customer when the conversation or message was initiated
          example: AUTHENTICATED

    # SSE Event Schemas
    SSEMessageEvent:
      description: Server-sent event for a new message in a conversation.
      type: object
      required:
        - type
        - data
      properties:
        type:
          type: string
          enum: [MESSAGE_CREATED]
          description: Event type discriminator
        data:
          description: Message event payload
          allOf:
            - $ref: "#/components/schemas/Message"
            - type: object
              required:
                - conversationId
              properties:
                conversationId:
                  type: string
                  format: uuid
                  description: ID of the conversation this message belongs to

    SSEMessageReceiptEvent:
      description: |
        Server-sent event for message delivery/failure receipt updates.
        Receipts are only emitted for Customer messages (sender.type = CUSTOMER).
        **Client Handling:**
        - Append each receipt to the message's receipts array
        - Dedupe by status if needed (each status appears at most once per message)
        - Re-render the message to reflect updated delivery state
      type: object
      required:
        - type
        - data
      properties:
        type:
          type: string
          enum: [MESSAGE_RECEIPT]
          description: Event type discriminator
        data:
          type: object
          required:
            - conversationId
            - messageId
            - receipts
          properties:
            conversationId:
              type: string
              format: uuid
              description: ID of the conversation this message belongs to
            messageId:
              type: string
              format: uuid
              description: ID of the message this receipt is for
            receipts:
              type: array
              minItems: 1
              maxItems: 2
              items:
                $ref: "#/components/schemas/MessageReceipt"
              description: Array of receipts (typically one, but supports batching)

    SSEConversationUpdatedEvent:
      description: Server-sent event for conversation updates.
      type: object
      required:
        - type
        - data
      properties:
        type:
          type: string
          enum: [CONVERSATION_UPDATED]
          description: Event type discriminator
        data:
          $ref: "#/components/schemas/Conversation"

    SSETypingEvent:
      description: Server-sent event for typing indicators.
      type: object
      required:
        - type
        - data
      properties:
        type:
          type: string
          enum: [TYPING]
          description: Event type discriminator
        data:
          type: object
          required:
            - conversationId
            - sender
          properties:
            conversationId:
              type: string
              format: uuid
              description: ID of the conversation this event belongs to
            sender:
              type: object
              description: Information about the participant who is typing
              required:
                - id
                - type
              properties:
                id:
                  type: string
                  format: uuid
                  description: UUID of the participant who is typing
                name:
                  type: string
                  description: |
                    Display name of the sender, only present for AGENT messages. Omitted for all other sender types.
                type:
                  type: string
                  enum:
                    - CUSTOMER
                    - AGENT
                    - VIRTUAL_ASSISTANT
                    - SYSTEM
                  description: Type of participant

    SSEHeartbeatEvent:
      description: Server-sent keep-alive heartbeat event.
      type: object
      required:
        - type
        - data
      properties:
        type:
          type: string
          enum: [HEARTBEAT]
          description: Event type discriminator
        data:
          type: object
          description: Empty object for envelope consistency (reserved for future metadata)

  responses:
    BadRequest:
      description: Bad Request
      headers:
        x-correlationid:
          schema:
            type: string
            pattern: '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[4][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$'
          example: '497f6eca-6276-4993-bfeb-53cbbbba6f08'
          description: >
            A unique ID (UUID v4) for each atomic API request which SHOULD be originated by API consumers. If performance and latency are a concern (e.g. UI in browser/mobile), this header may be disregarded, and will be injected by HungTran API Gateways. [go/nabapi](http://go/nabapi) for further details.
          required: true
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/ErrorProperties'
          example:
            errorId: 'CS-400-1001'
            message: 'The request is invalid'
            details:
              - field: 'workstationId'
                value: '%12345'
                issue: 'Invalid workstation identifier'
                location: 'body'

    Unauthorized:
      description: Unauthorised
      headers:
        x-correlationid:
          schema:
            type: string
            pattern: '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[4][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$'
          example: '497f6eca-6276-4993-bfeb-53cbbbba6f08'
          description: >
            A unique ID (UUID v4) for each atomic API request which SHOULD be originated by API consumers. If performance and latency are a concern (e.g. UI in browser/mobile), this header may be disregarded, and will be injected by HungTran API Gateways. [go/nabapi](http://go/nabapi) for further details.
          required: true
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/ErrorProperties'
          example:
            errorId: 'CS-401-1002'
            message: 'Unauthorized'
            details:
              - issue: 'Invalid or missing token'

    Forbidden:
      description: Forbidden
      headers:
        x-correlationid:
          schema:
            type: string
            pattern: '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[4][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$'
          example: '497f6eca-6276-4993-bfeb-53cbbbba6f08'
          description: >
            A unique ID (UUID v4) for each atomic API request which SHOULD be originated by API consumers. If performance and latency are a concern (e.g. UI in browser/mobile), this header may be disregarded, and will be injected by HungTran API Gateways. [go/nabapi](http://go/nabapi) for further details.
          required: true
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/ErrorProperties'
          example:
            errorId: 'CS-403-1003'
            message: 'Forbidden to perform operation'
            details:
              - issue: 'Operation forbidden'

    NotFound:
      description: Not Found
      headers:
        x-correlationid:
          schema:
            type: string
            pattern: '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[4][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$'
          example: '497f6eca-6276-4993-bfeb-53cbbbba6f08'
          description: >
            A unique ID (UUID v4) for each atomic API request which SHOULD be originated by API consumers. If performance and latency are a concern (e.g. UI in browser/mobile), this header may be disregarded, and will be injected by HungTran API Gateways. [go/nabapi](http://go/nabapi) for further details.
          required: true
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/ErrorProperties'
          example:
            errorId: 'CS-404-1004'
            message: 'Resource not found'
            details:
              - field: 'sessionId'
                value: '123456'
                issue: 'not found'
                location: 'path'

    UnprocessableEntity:
      description: Unprocessable Entity
      headers:
        x-correlationid:
          schema:
            type: string
            pattern: '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[4][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$'
          example: '497f6eca-6276-4993-bfeb-53cbbbba6f08'
          description: >
            A unique ID (UUID v4) for each atomic API request which SHOULD be originated by API consumers. If performance and latency are a concern (e.g. UI in browser/mobile), this header may be disregarded, and will be injected by HungTran API Gateways. [go/nabapi](http://go/nabapi) for further details.
          required: true
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/ErrorProperties'
          example:
            errorId: 'CS-422-1038'
            message: 'Insufficient Funds'

    TooManyRequests:
      description: Too Many Requests
      headers:
        x-correlationid:
          schema:
            type: string
            pattern: '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[4][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$'
          example: '497f6eca-6276-4993-bfeb-53cbbbba6f08'
          description: >
            A unique ID (UUID v4) for each atomic API request which SHOULD be originated by API consumers. If performance and latency are a concern (e.g. UI in browser/mobile), this header may be disregarded, and will be injected by HungTran API Gateways. [go/nabapi](http://go/nabapi) for further details.
          required: true
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/ErrorProperties'
          example:
            errorId: 'CS-429-1008'
            message: 'Too many requests'
            details:
              - issue: 'API call exceeded rate limit due to too many requests'

    InternalServerError:
      description: Internal Server Error
      headers:
        x-correlationid:
          schema:
            type: string
            pattern: '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[4][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$'
          example: '497f6eca-6276-4993-bfeb-53cbbbba6f08'
          description: >
            A unique ID (UUID v4) for each atomic API request which SHOULD be originated by API consumers. If performance and latency are a concern (e.g. UI in browser/mobile), this header may be disregarded, and will be injected by HungTran API Gateways. [go/nabapi](http://go/nabapi) for further details.
          required: true
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/ErrorProperties'
          example:
            errorId: 'CS-500-1005'
            message: 'Internal Server Error'
            details:
              - issue: >-
                  The server encountered an unexpected condition that prevented it from fulfilling the request

    ServiceUnavailable:
      description: Service Unavailable
      headers:
        x-correlationid:
          schema:
            type: string
            pattern: '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[4][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$'
          example: '497f6eca-6276-4993-bfeb-53cbbbba6f08'
          description: >
            A unique ID (UUID v4) for each atomic API request which SHOULD be originated by API consumers. If performance and latency are a concern (e.g. UI in browser/mobile), this header may be disregarded, and will be injected by HungTran API Gateways. [go/nabapi](http://go/nabapi) for further details.
          required: true
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/ErrorProperties'
          example:
            errorId: 'CS-503-1006'
            message: 'Service temporarily unavailable'
            details:
              - issue: 'The service is not available'

    GatewayTimeout:
      description: Gateway Timeout
      headers:
        x-correlationid:
          schema:
            type: string
            pattern: '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[4][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$'
          example: '497f6eca-6276-4993-bfeb-53cbbbba6f08'
          description: >
            A unique ID (UUID v4) for each atomic API request which SHOULD be originated by API consumers. If performance and latency are a concern (e.g. UI in browser/mobile), this header may be disregarded, and will be injected by HungTran API Gateways. [go/nabapi](http://go/nabapi) for further details.
          required: true
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/ErrorProperties'
          example:
            errorId: 'CS-504-1007'
            message: 'Gateway timeout'
            details:
              - issue: >-
                  The gateway did not get a response in time from the upstream

    NotAcceptable:
      description: Not acceptable
      headers:
        x-correlationid:
          schema:
            type: string
            pattern: '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[4][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$'
          example: '497f6eca-6276-4993-bfeb-53cbbbba6f08'
          description: >
            A unique ID (UUID v4) for each atomic API request which SHOULD be originated by API consumers. If performance and latency are a concern (e.g. UI in browser/mobile), this header may be disregarded, and will be injected by HungTran API Gateways. [go/nabapi](http://go/nabapi) for further details.
          required: true
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/ErrorProperties'
          example:
            errorId: "TBD"
            message: "Client must accept text/event-stream content type for SSE connections"

  securitySchemes:
    nabAuth:
      type: oauth2
      description: HungTran DAF Auth. Refer go/daf
      flows:
        clientCredentials:
          tokenUrl: "https://prod01.idp.intapi.ext.national.com.au/v1/idp/oauth/token"
          scopes:
            contactcntr:conversations:message_usr: User conversation management for customers and bankers
            contactcntr:conversations:assist_svc: AI/VA assistance - write-only access for automated customer support
            contactcntr:app:retail-mb: Retail mobile banking app access for unread message status

tags:
  - name: Conversations
    description: Operations related to conversations
  - name: Events
    description: Real-time event streaming endpoints
```

---

## Feature Specifications

### F01 - Messaging Mini-App Enhancements
**Status:** `DONE` | **Requirements:** E2 - F01 - Business Requirements

#### 1. Hyperlinks in Message Contents (`R01` - `CLOSED`)
* URLs sent and received by the customer are stored and retrieved by the service as-is in text content, with no additional special handling required by the microservice.
* Messaging clients will detect URLs in plain text content (e.g. `https?:\/\/[^\s]+`), and render them as clickable links. Security requirements around user notifications when clicking links are to be specified by our security architect.
* **Out of scope for Epic 2:**
  * Labelled links will be able to be sent by bankers via markdown content type support.
  * Link previews.

#### 2. Rich Content Types (`R02` - `CLOSED`)
* Rich content types for the messaging service have been in the Epic 1 API spec, along with design rationale for basing our content types on Meta's rich content type structures. *Note: They are only able to be sent by the VA, not the customer.*
* Messaging clients will render the rich content types returned by the API in the transcript.
* **Related:** When implementing writing VA conversations into Connect, these rich content types will have to be translated into a format compatible with Connect. Designers have decided to convert it to plain text, covered out in F08 below.

#### 3. Typing Indicators (`R04, F05 R41` - `CLOSED`)
* Typing indicators were covered in detail in the Epic 1 SD (prior to clarification of Epic 1 scope), including design rationale: `RO40 Feature Design - Customer Assist - Conversational Messaging Service#id15`
* See full API spec for the new typing endpoint: `POST /conversations/{id}/typing`

**Client Behaviour:**
* Chat clients send a start typing request to the messaging-service when the user starts typing.
* If a participant continues typing after 10 seconds, clients can send another typing request.
* Participants receiving a typing event auto-expire the typing indicator after 13 seconds.
* Hide the current active typing indicator immediately on receipt of a message from the participant.

**Server Implementation:**
* The messaging-service broadcasts typing indicators to all other non-VA participants in the conversation via SSE. *(There's no need to notify inGenious of a user typing, since it isn't an event currently used in their system.)*
* Delivery to Connect should be `@Async`, not waiting on a reply from Connect before returning a response to the client *(though exceptions should still be caught and logged for visibility)*.
* Stale typing events from Connect, where the `AbsoluteTime` is > 10 seconds from the current time are ignored, since they are no longer relevant. This can happen due to ingestion delays / processing from Connect.
* For resiliency, implement a typing-indicator rate limiter scoped per participant per conversation to prevent faulty clients or bad actors from degrading delivery of other indicators to Connect:
  * Implement using a Redis expiring key with a configurable limit of one event every 9 seconds (slightly below the current 10-second dispatch cadence to account for network jitter).
  * **Key:** `typing:{conversationId}:{participantId}`
  * **Command:** `SET typing:{conversationId}:{participantId} 1 NX PX 9000`
  * **Behaviour:**
    * If `SET` succeeds, forward typing to Connect and return `204`.
    * If `SET` fails (key exists), suppress forwarding as an accepted no-op and still return `204`.
  * *Note:* Ideally only typing indicator request errors, including rate limiting should be logged, otherwise logging all requests generates unnecessary log volume for the service.

**Implementation Sequence Diagram:**
```plantuml
@startuml typing-indicator-sequence-diagram
!pragma layout smetana
/'
Title: Customer Assist - Conversational Messaging Service - Typing Indicator Sequence Diagram
Author: Dylan Ferguson
Updated: 17-02-2026
Description: Sequence diagram showing typing indicator flow
Version History:
- 1.8: Added stale Connect typing event drop condition (AbsoluteTime age > 10s)
- 1.7: Added participant+conversation rate-limited typing coalescing scenario (Redis NX PX, 204 no-op)
- 1.6: Updated timing (dispatch 10s, TTL 13s)
- 1.5: Split Connect and Softphone participants to show ChatJS event flow, updated timing (dispatch 5s, TTL 8s)
- 1.4: Added typing event frequency timing (dispatch 5s, TTL 8s) with latency buffer explanation
- 1.3: Fixed async patterns - upstream calls initiated before API response, added activation lifetimes for agent typing
- 1.2: Clarified agent typing comes via Connect SNS event (not API call), separated from VA typing (API call)
- 1.1: Synced with API spec v0.10.0 - SSE envelope pattern, replaced Agent App with AWS Connect for Epic 1
- 1.0: Initial version typing indicators
'/
scale max 900 width
autonumber
skinparam {
  roundcorner 8
  defaultFontName arial
  ArrowColor #a51538
  Shadowing false
  SequenceLifeLineBorderColor #a51538
}
participant {
  BackgroundColor #E1F5FE
  BorderColor #0277BD
}
note {
  BackgroundColor #FFF3E0
  BorderColor #FF8F00
}
footer Generated at %date()
title Customer Assist - Conversational Messaging Service - Typing Indicator Sequence Diagram

participant "Client" as CC
participant "Messaging Service" as CS
participant "AWS Connect" as CON
participant "Softphone" as SP
participant "Virtual Assistant" as VA

== Customer Typing ==
note over CC: Customer begins typing\nin message input
CC -> CS: POST /v1/contactcntr/conversations/{id}/typing
activate CS
CS ->> CON: AWS Connect SendEvent API\nPOST /participant/event\n{\n "ContentType": "application/vnd.amazonaws.connect.event.typing",\n "Content": "{\"ParticipantRole\": \"CUSTOMER\"}"\n}
CS --> CC: 204 No Content
deactivate CS
CON ->> SP: ChatJS onTyping() callback
note over CS: **Note:** For VA conversations,\nMessaging Service does NOT forward\ntyping indicators to inGenious

== Typing Refresh (Optional) ==
note over CC: Customer continues typing\n(after 10s dispatch interval)
CC -> CS: POST /v1/contactcntr/conversations/{id}/typing
activate CS
CS ->> CON: AWS Connect SendEvent API\nPOST /participant/event\n{\n "ContentType": "application/vnd.amazonaws.connect.event.typing",\n "Content": "{\"ParticipantRole\": \"CUSTOMER\"}"\n}
CS --> CC: 204 No Content
deactivate CS
CON ->> SP: ChatJS onTyping() callback

== Typing Refresh (Rate-Limited) ==
note over CC: Client sends extra typing signal\n(within 9s coalescing window)
CC -> CS: POST /v1/contactcntr/conversations/{id}/typing
activate CS
CS -> CS: Redis gate\nSET typing:{conversationId}:{participantId} 1 NX PX 9000
note over CS: Key exists -> suppressed (no-op)\nNo Connect SendEvent
CS --> CC: 204 No Content
deactivate CS

== Message Received - Typing Indicator Hidden ==
note over CC: Customer finishes typing\nand sends message
CC -> CS: POST /v1/contactcntr/conversations/{id}/messages\n{\n "content": {\n "type": "TEXT",\n "text": "..."\n }\n}
activate CS
CS ->> CON: AWS Connect SendMessage API\nPOST /participant/message\n{\n "ContentType": "application/vnd.amazonaws.connect.event.message.plain",\n "Content": "..."\n}
CS --> CC: 201 Created
deactivate CS
CON ->> SP: ChatJS onMessage() callback

== Agent Typing (Connect Event via SNS) ==
note over SP: Agent begins typing\nresponse message
SP ->> CON: ChatJS sendTypingEvent()
CON ->> CS: **Connect Event via SNS**\n{\n "Type": "TYPING",\n "ParticipantRole": "AGENT",\n "AbsoluteTime": "2026-03-02T01:02:03.456Z"\n}
activate CS
note over CS: Messaging Service receives\nevent via SNS subscription
CS -> CS: Freshness check\nnow - AbsoluteTime <= 10s?
alt Fresh event (<=10s)
  CS ->> CC: SSE:\ndata: {\n "type": "TYPING",\n "data": {\n "conversationId": "{conversation-id}",\n "sender": {\n "id": "agent-uuid",\n "name": "Ivan Ilyich",\n "type": "AGENT"\n }\n }\n}
else Stale event (>10s)
  note over CS: Drop stale typing event\n(no SSE emitted)
end
deactivate CS
note over CC: Show typing indicator\nAuto-expire after 13s TTL

== Virtual Assistant Typing (API Call) ==
note over VA: VA begins generating\nresponse message
VA -> CS: POST /v1/contactcntr/conversations/{id}/typing
activate CS
CS ->> CC: SSE:\ndata: {\n "type": "TYPING",\n "data": {\n "conversationId": "{conversation-id}",\n "sender": {\n "id": "va-uuid",\n "name": "AI Assistant",\n "type": "VIRTUAL_ASSISTANT"\n }\n }\n}
CS --> VA: 204 No Content
deactivate CS
note over CC: Show VA typing indicator\nAuto-expire after 13s TTL
@enduml
```
**Updates:**
* `25/2` - Added rate limiting implementation detail via idea from @Jack Ryan. *Note: this isn't critical for Epic 2, and can be deferred to later epics as part of pre-prod hardening.*
* `2/3` - Noted ignore of delayed typing events from Connect.
* `10/4` - Correct typo in the sequence: Invoke `SendMessage` for message requests to Connect, not `SendEvent`.

---

#### 4. Global Banner, Operational Feature Flags (`R05, R12` - `CLOSED`)
The global banner will be implemented via LaunchDarkly client-side flags. While a LaunchDarkly server-side implementation with SSE push is possible, the additional effort and implementation complexity dwarfs a simple client-side implementation. LD client-side feature flags is also how other departments/apps throughout the bank toggle outage notifications and banners.

**Naming Convention:**
CB has previously set up a LD integration, with defined naming conventions (ref), though we should adjust it now our team matches with the org. Including the app name ensures no flag key clashes in the future, as LD flag keys are global to the org (e.g. other mini-apps need to implement an outage banner or operational toggle).
Flags should also be tagged with the App ID and CMDB name, e.g.:
* `APP-20205`
* `conversational-messaging-mini-app`

**Suggested Implementation:**
We can leverage LD native features to do per-brand targeting for outages.
* **Type:** JSON variation, client-side SDK enabled.
* **Payload contract, example:**
```json
{
  "enabled": true,
  "version": 1,
  "message": "Payment services are currently unavailable."
}
```
* **Targeting:** Brand targeting is handled via LaunchDarkly rules using a brand context attribute (e.g. `ib`, `nabmob`, `wlkogan`, `wlcoles` etc). These brand IDs are already defined in the user context by HungTran-X (see: HungTran-X's Feature Flagging docs).
* **Variations:**
  * `Enabled`: banner visible with custom message.
  * `Disabled`: banner hidden (safe default + fallback).
* **Incident lifecycle:**
  * Flag stays On permanently; default rule serves Disabled.
  * To activate: add a targeting rule (brand-specific or all traffic) serving the Enabled variation.
  * To deactivate: remove or update the rule. Banner clears on next evaluation.
* **Extensibility:**
  * Schema version field supports safe payload evolution (e.g. A severity attached to the payload to show UI variations).
  * Additional variations can be created for concurrent outage types if needed.
  * We can also extend targeting to authenticated vs unauthenticated customers, via the user context.

**Testing:**
* Verified implementation in our previous Content LD org, `[messaging-mini-app] Outage Banner` with demo: LD outage banner toggle.
* **Banner Feature Flag:** `Flag: [messaging-mini-app] Outage Banner`
* **Chat Enabled Feature Flag:** `Flag: [OPERATIONAL] Conversational Messaging Mini App` — Description: Enables Conversational Messaging Mini App in Account Summary when set to `true`.

**Updates:**
* `25/2` - After major chat incidents, recommended a single toggle for the web widget managed by CCT. To be added by @Florence / @Basit to the requirements. Updated demo to show additional boolean flag.

---

#### 5. System Generated Messages Display (`R06` - `CLOSED`)
* Given the requirement to display system-generated messages as being sent by the VA, while also storing the message as having been sent by the system, it's the mini-app's responsibility to change the message rendering. There should be no changes required to be made to the microservice to support this requirement.

---

#### 6. Maximum Character Limits (`R11` - `CLOSED`)
* The 1000 character message limit for messages (specifically 1000 UTF-16 code points), noted in the Epic 1 API spec, should be enforced by the microservice as part of request validation.
* The API should also enforce a minimum character count of one (1) non-whitespace character for text message contents.
* *Note:* The frontend, backend and Connect need to be consistent what constitutes a character count, so we don't get validation mismatch between the different application layers.
* Connect's `SendMessage` API notes: *"For text/plain and text/markdown, the Length Constraints are Minimum of 1, Maximum of 1024."* Testing against Connect's APIs confirms that is measured as UTF-16 code units, which matters because characters outside the Basic Multilingual Plane (emoji, some CJK) consume 2 UTF-16 code units per character.
* For the mini-app this is `.length` in JavaScript, and `String.length()` in Java in the MS. No special code point counting is needed.

**Updates:**
* `23/2` - Confirmed UTF-16 code units is how Connect measure string lengths through testing. It's noted in the API spec for completeness.
* `24/3` - Noted minimum character handling too for completeness.

---

#### 7. Message Delivery Receipts (`R10` - `CLOSED`)
In order to meet the requirement of delivery and failed delivery tracking per message, we will extend the message model to also have receipts. A receipts model allows us to also add read receipts (required in another feature), and can also be extended to support a multi-party chat model if ever needed.

**Implementation:**
The MS database will have a new `message_receipts` table:

| Column | Purpose |
| :--- | :--- |
| `id` | Primary key (UUIDv7) |
| `message_id` | FK to messages |
| `status` | `delivered` or `failed` (`read` reserved for future) |
| `created_at` | When we recorded the receipt, returned as `timestamp` in the API response |

* **Unique constraint:** One receipt per status per message.
* **Partitioning:** Partition by ID.
* **For anonymous messages, clean up will occur via cascade:**
  * `conversations` -> `messages` (`ON DELETE CASCADE`)
  * `messages` -> `message_receipts` (`ON DELETE CASCADE`)

The message object will now have receipts attached that clients can use to indicate delivered and failed delivery status:
```json
{
  "conversationId": "conv-456",
  "id": "msg-123",
  "content": { "type": "TEXT", "text": "Hello" },
  "createdAt": "2024-01-15T10:15:00Z",
  "receipts": [
    { "status": "DELIVERED", "timestamp": "2024-01-15T10:15:02Z" }
  ]
}
```
A new `MESSAGE_RECEIPT` event is to be created. It's a delta event, only sends the new receipt(s), not the full message. It should only send one item, but the array model allows us to support batching (e.g. Connect dispatches multiple delivered or read receipts in a multi-party conversation) if needed without further client changes:
```json
{
  "type": "MESSAGE_RECEIPT",
  "data": {
    "conversationId": "conv-456",
    "messageId": "msg-123",
    "receipts": [
      { "status": "DELIVERED", "timestamp": "2024-01-15T10:15:02Z" }
    ]
  }
}
```
**Client handling:**
* Append each receipt to the message's receipts array.
* Dedupe by status if needed.
* Re-render message to show updated delivery state.

**Full sequence:**
```plantuml
@startuml message-receipt-sequence-diagram
!pragma layout smetana
/'
| Title: Customer Assist - Conversational Messaging Service - Message Receipt Flow
| Author: Dylan Ferguson
| Updated: January 19, 2026
| Description: Message delivery flow with receipts (2 retries).
| Version: 1.0
'/
scale max 900 width
autonumber
skinparam {
  roundcorner 8
  defaultFontName arial
  ArrowColor #a51538
  Shadowing false
  SequenceLifeLineBorderColor #a51538
}
participant {
  BackgroundColor #E1F5FE
  BorderColor #0277BD
}
note {
  BackgroundColor #FFF3E0
  BorderColor #FF8F00
}
footer Generated at %date()
title Customer Assist - Conversational Messaging Service - Message Receipt Flow

participant "Client" as Client
box "Messaging Service" #E3F2FD
  participant "API" as API
  participant "Database" as DB
  participant "Worker" as Worker
end box
participant "Upstream" as Upstream

== Send Message ==
Client -> API: POST /v1/contactcntr/conversations/{id}/messages
activate API
API -> DB: Save message
API -> API: Queue delivery job
API --> Client: 201 Created\n{receipts: []}
deactivate API

== Delivery: Success ==
Worker -> Upstream: Deliver message
activate Worker
Upstream --> Worker: 200 OK
Worker -> DB: INSERT message_receipt\n(status='delivered')
Worker ->> API: Publish SSE event
deactivate Worker
API ->> Client: SSE: MESSAGE_RECEIPT\n{status: 'delivered'}

== Delivery: Failure (2 retries) ==
Worker -> Upstream: Attempt 1
activate Worker
Upstream --x Worker: 500 Error
Worker -> Upstream: Attempt 2
Upstream --x Worker: 500 Error
Worker -> DB: INSERT message_receipt\n(status='failed')
Worker ->> API: Publish SSE event
deactivate Worker
API ->> Client: SSE: MESSAGE_RECEIPT\n{status: 'failed'}
@enduml
```
**Updates:**
* `3/2` - Dropped `timestamp` field from database schema, using `created_at` value for the `timestamp` field in the receipt object API response. Realistically, we're only going to see minor differences between when a receipt event occurs and when the client informs us (a few seconds at most). And given Connect doesn't take event time, it's not required. For upstream delivery, insertion and event time would be effectively the same, and is rendered to minute precision on clients regardless.

---

### F02 - Customer Authentication
**Status:** `DONE` | **Requirements:** EPIC 2 F02 - Business Requirements

#### 1. Authenticated Conversations (`R01, R03` - `CLOSED`)

**Messaging Clients:**
* `messaging-service` APIs required by customers will be published to the customer gateway, in order for web and mobile clients to be able to consume them.
* Customer messaging clients will use the standard HungTran-X mini-app token exchange via the shell to retrieve bearer tokens. The scopes set by the client will give a customer read and write access to their conversations via the `messaging-service` API. Clients include the bearer token in all messaging service API requests via the authorisation header.
* *Cross-design reference:* Originally detailed in id#11 in the Epic 1 design.

```plantuml
@startuml hungtran-x-token-exchange-sequence-diagram
/'
| Title: HungTran-X Token Exchange - Messaging Mini-App
| Author: Dylan Ferguson
| Updated: January 19, 2026
| Description: High-level token exchange flow for Messaging Mini-App developers.
|              Shows how Mini-Apps obtain tokens via Shell's token exchange mechanism.
|              Assumes seed token is already cached by Shell.
| Source: https://github.aus.thenational.com/pages/HungTran-X/hungtran-x-quickstarts/features/miniapp/token-exchange.html
|         https://confluence.dss.ext.national.com.au/spaces/NABX/pages/1140523338/HungTran-X+Token+Exchange+design
| Version: 1.0
'/
title HungTran-X Token Exchange - Messaging Mini-App
scale max 900 width
autonumber
footer Generated at %date()
skinparam {
  roundcorner 8
  defaultFontName arial
  Shadowing false
  SequenceLifeLineBorderColor #a51538
  ArrowColor #a51538
}
participant {
  BackgroundColor #E1F5FE
  BorderColor #0277BD
}
note {
  BackgroundColor #FFF3E0
  BorderColor #FF8F00
}

participant "Messaging\nMini-App" as Miniapp
participant "HungTran-X Shell" as Shell
participant "Messaging\nMini-App NGINX" as Static
participant "DAF API" as DAF
participant "Messaging\nService API" as API

== Token Exchange ==
Miniapp -> Shell: authenticate()
activate Shell
Shell -> Shell: Get seed token from cache
Shell -> Static: GET scopes.json
Static --> Shell: Return Mini-App scopes and client ID
Shell -> DAF: Request token exchange\n(seed token + Mini-App scopes + client ID)
DAF --> Shell: Exchanged Mini-App token\n(scoped to Mini-App)
Shell --> Miniapp: Mini-App token
deactivate Shell

== Call Messaging Service API ==
Miniapp -> API: GET /conversations\nAuthorization: Bearer {mini-app-token}
activate API
API --> Miniapp: 200 OK
deactivate API
@enduml
```

**Messaging Service:**
* **User creation:** First time authenticated messaging users of the new service will have a participant record created in the database, with a composite external ID made of both their DAF tenancy and user ID, sourced from the customer JWT. The user ID is the NIN for IB and CGID for all other white label channels.
  * *Note:* For context, the full rationale for the user ID decision is documented in id#18 in the Epic 1 design. The details on participant creation is documented in id#28 in the Epic 1 design.
* **Mapping customers to their conversations:** A UUID will serve as an internal primary ID for participants, which will be used for all FK relationships within the database.
* Each conversation will have a customer ID assigned on creation, based on the user ID in the JWT for authenticated customers.
* On fetch of conversation history by clients, the messaging service will map the customer identity in the JWT to the conversations they own via the tenancy and user ID.
* *Note:* the entity diagram documented in Epic 1 documents the entities required to support authenticated customers.

```plantuml
@startuml authenticated-session-sequence-diagram
!pragma layout smetana
/'
| Title: Customer Assist - Authenticated Session Flow
| Author: Dylan Ferguson
| Updated: January 20, 2026
| Description: Sequence diagram showing how an authenticated customer starts session and accesses their conversation history.
| Version: 1.0
'/
scale max 900 width
autonumber
skinparam {
  defaultFontName arial
  roundcorner 8
  ArrowColor #a51538
  Shadowing false
  SequenceLifeLineBorderColor #a51538
}
participant {
  BackgroundColor #E1F5FE
  BorderColor #0277BD
}
note {
  BackgroundColor #FFF3E0
  BorderColor #FF8F00
}
footer Generated at %date()
title Customer Assist - Authenticated Customer - Session Initialisation

participant "Client" as Client
box "Messaging Service" #E3F2FD
  participant "Messaging\nService API" as API
  participant "Database" as DB
end box

== Establish SSE Connection ==
Client -> API: GET /events\nAuthorization: Bearer {token}
activate API
API -> API: Extract tenancy + user ID from JWT\n(user ID = NIN for IB, CGID for white label)
API -> DB: Lookup participant by\ncomposite external ID\n(tenancy + user ID)
activate DB
alt First-time user
  DB --> API: Participant not found
  API -> DB: Create participant record
else Returning user
  DB --> API: Participant found
end
DB --> API: Return participant
deactivate DB
API --> Client: SSE connection established
deactivate API

== Load Conversation History ==
Client -> API: GET /conversations\nAuthorization: Bearer {token}
activate API
API -> API: Extract tenancy + user ID from JWT
API -> DB: Lookup participant by\ncomposite external ID
activate DB
DB --> API: Return participant
API -> DB: Fetch conversations\nfor participant
DB --> API: Return conversations
deactivate DB
API --> Client: 200 OK\n{ conversations: [...] }
deactivate API
@enduml
```

---

#### 2. Conversation Access Control (`R02` - `CLOSED`)
* A conversation is owned by the customer who creates it. Only that customer has read and write access to that conversation. IB Accounts do not have access to the conversations belonging to other accounts they are linked to.
* The messaging service will enforce this access for every authenticated request. Access control for API requests will be enforced by ensuring the customer identity in the JWT is the same as the messaging participant that owns the conversation.
* *Note:* Lightweight integration with AuthZ (requested by Architecture) for the purposes of access control has been deferred until Epic 3, and is out of scope for Epic 2.

```plantuml
@startuml conversation-access-control-sequence-diagram
!pragma layout smetana
/'
| Title: Customer Assist - Conversation Access Control
| Author: Dylan Ferguson
| Updated: January 20, 2026
| Description: Sequence diagram showing how the messaging service enforces conversation ownership - only the customer who created a conversation can access it.
| Version: 1.0
'/
scale max 900 width
autonumber
skinparam {
  defaultFontName arial
  roundcorner 8
  ArrowColor #a51538
  SequenceLifeLineBorderColor #a51538
}
participant {
  BackgroundColor #E1F5FE
  BorderColor #0277BD
}
note {
  BackgroundColor #FFF3E0
  BorderColor #FF8F00
}
footer Generated at %date()
title Customer Assist - Conversation Access Control

participant "Client" as Client
box "Messaging Service" #E3F2FD
  participant "Messaging\nService API" as API
  participant "Database" as DB
end box

== Access Conversation ==
Client -> API: GET /conversations/{id}/messages\nAuthorization: Bearer {token}
activate API
API -> API: Extract tenancy + user ID from JWT
API -> DB: Lookup participant by\ncomposite external ID
activate DB
DB --> API: Return participant
deactivate DB
API -> DB: Fetch conversation by ID
activate DB
DB --> API: Return conversation\n(includes owner participant ID)
deactivate DB
API -> API: Verify participant owns conversation
alt Owner matches
  activate DB
  API -> DB: Fetch messages for conversation
  DB --> API: Return messages
  deactivate DB
  API --> Client: 200 OK\n{ messages: [...] }
else Owner does not match
  API --> Client: 403 Forbidden
end
deactivate API
@enduml
```

---

#### 3. Customer Multi-Session Message Synchronisation (`R03` (originally `F01 R09`) - `CLOSED`)

**Background:**
Connected clients currently receive all non-customer messages (system, VA, banker). However, we don't yet explicitly push customer-sent messages when a customer has multiple sessions open. This is needed to have a consistent message history across multiple connected clients.

**Implementation:**
```plantuml
@startuml customer-message-multi-session-echo-sequence-diagram
/'
Title: Customer Assist - Customer Message Multi-Session Echo
Author: Dylan Ferguson
Updated: March 23, 2026
History:
- 0.1: Initial version
'/
title Customer Assist - Customer Message Multi-Session Echo
scale max 900 width
autonumber
hide footbox
footer Generated at %date()
skinparam {
  roundcorner 8
  defaultFontName arial
  ResponseMessageBelowArrow true
  ArrowColor #a51538
  Shadowing false
  SequenceLifeLineBorderColor #a51538
}
participant {
  BackgroundColor #E1F5FE
  BorderColor #0277BD
}
note {
  BackgroundColor #FFF3E0
  BorderColor #FF8F00
}
skinparam sequenceMessageAlign left
skinparam ParticipantPadding 30
skinparam boxPadding 10
skinparam LifeLineStrategy solid

actor "Customer\n(Device A)" as DeviceA
actor "Customer\n(Device B)" as DeviceB
box "Messaging Service" #E3F2FD
  participant "API" as API
  participant "Redis Pub/Sub" as Redis
end box
participant "Database" as DB

== Customer Message Multi-Session Echo ==
note over DeviceA, DeviceB
  **Precondition:** Both devices have active SSE connections.
end note

DeviceA -> API: POST /messages\n{content: {type: "TEXT", text: "..."}}
activate API
API -> DB: Validate & persist message
activate DB
DB --> API: Message saved
deactivate DB
API --> DeviceA: 201 Created {message}
DeviceA -> DeviceA: Render own message\n(has server-assigned message ID)
API -> Redis: PUBLISH customer:{customer_id}\n{type: MESSAGE_CREATED, data: {message}}
deactivate API
activate Redis
note right of API
  Best effort: publish failure does not block.
  Other devices catch up via GET /messages on reconnect.
end note
Redis ->> DeviceA: SSE: MESSAGE_CREATED
Redis ->> DeviceB: SSE: MESSAGE_CREATED
deactivate Redis
DeviceA -> DeviceA: Deduplicate by message ID\n(already rendered - discard)
DeviceB -> DeviceB: Render new message
note over DeviceA, DeviceB
  Both devices now have identical message history.
end note
@enduml
```
**Actions:**
* Confirm with Florence / Leanne if this is the correct home for the sync requirement (context, annotation):
  > *"What will happen if one NIN have multiple active logins? (Multiple IB, mobile phone not counted yet). Must there be a synchronization between them?"*
  > *"Yes, if the same NIN has multiple active logins, there should be in synch between the different sessions. Jasmine to add a requirement for this & Leo to speak to Dylan about this."*

**Updates:**
* `23/3` - Confirmed with Florence / Leanne to keep as part of E2 F02. While it is more of sync feature than an auth feature, it's kept here to avoid impacts to SD or test references.

---

### F03 - Customer Notifications
**Status:** `DONE` | **Requirements:** EPIC 2 F03 - Business Requirements

#### 1. Unread Messages Indicator (`R02` - `CLOSED`)
*Note: It's recommended to read through the read tracking solution below first, as they provide context to how the unread count is derived.*

The messaging widget FAB must display a visual indicator to indicate there are unread messages waiting for a customer. It's also required in the HungTran mobile app, for the chat icon in the top right corner of the app.
To support this feature we will implement a new, (quite) simple unread status API endpoint. The boolean status returned will be derived based on the read tracking implementation detailed below. We're returning a flag as the requirements don't require an exact count, just an indicator of any unread VA or agent messages. For API details, see full spec above for the new endpoint:
```text
GET /v1/contactcntr/conversations/unread-status

Response: 200 OK
{
  "hasUnread": true
}
```
It will be called from two client contexts:
* **Web mini-app:** to be called by the shell to pass as state to the messaging mini-app, without requiring additional load for DAF (i.e. an additional token exchange will not be required for the mini-app to fetch the unread status).
* **Mobile app:** The mobile client calls the unread status endpoint and conditionally renders the unread messages indicator. This state is only initialised on app load, and not polled for unread status changes.
  * *Note:* Due to DAF's client scope limitation, we will need to assign the app-centric scope of `contactcntr:app:retail-mb` access to the endpoint. *(Confirming IDG approval process here)*

**Implementation:**
The server will derive an unread status based on the last unread message used for read tracking, by querying the database if there's been any new VA or agent messages received since the `lastReadMessageId` stored against the conversation. At a high level, the query runs:
* across all open conversations for a customer
* if no open conversations, query the last closed conversation for any unread
  * *note:* For future inbox support, when multiple concurrent conversations are supported, update logic to check all open conversations + closed conversations within a time window (e.g., 14 days) rather than just the most recently closed. Exact logic will need to be determined with product owners, noting trade-offs of accuracy and performance of querying historical conversations.
* for any new VA or agent messages
* using the UUIDv7 IDs for comparison (as they're timestamp ordered and PK-indexed)

```plantuml
@startuml unread-status-logic-diagram
!pragma layout smetana
/'
| Title: Customer Assist - Unread Status Logic
| Author: Dylan Ferguson
| Updated: February 10, 2026
| Description: Visual explanation of how hasUnread is derived from the data model.
| Version: 1.0
'/
scale max 900 width
skinparam {
  roundcorner 8
  defaultFontName arial
}
rectangle {
  BackgroundColor #FAFAFA
  BorderColor #37474F
}
note {
  BackgroundColor #FFF3E0
  BorderColor #FF8F00
}
title Customer Assist - Unread Status Logic

legend top left
  |= Color |= Meaning |
  | <back:#C8E6C9>   </back> | Read (at or before cursor) |
  | <back:#FFCDD2>   </back> | Unread (after cursor) |
  | <back:#E0E0E0>   </back> | Ignored (Customer/System) |
endlegend

rectangle "**Message Timeline**" as Timeline {
  rectangle "m1\nCustomer" as m1 #E0E0E0
  rectangle "m2\nVA" as m2 #C8E6C9
  rectangle "m3\nCustomer" as m3 #E0E0E0
  rectangle "**m4**\nAgent" as m4 #C8E6C9
  rectangle "m5\nAgent" as m5 #FFCDD2
  rectangle "m6\nSystem" as m6 #E0E0E0
  rectangle "m7\nVA" as m7 #FFCDD2

  m1 -r-> m2
  m2 -r-> m3
  m3 -r-> m4
  m4 -r-> m5
  m5 -r-> m6
  m6 -r-> m7

  note bottom of m4
    **Cursor position**
    last_read_message_id = m4
  end note
}

note as Rules
  == Rules
  1. Only **Agent** and **VA** messages count
  2. **Customer** and **System** messages are ignored
  3. Messages **after** the cursor are unread

  == Result
  |= Message |= Sender |= Status |
  | m2 | VA | Read / |
  | m4 | Agent | Read / (cursor) |
  | m5 | Agent | **Unread** |
  | m7 | VA | **Unread** |

  **hasUnread = true**
end note
@enduml
```

Clients will call the status on init, to populate the unread indicator:
```plantuml
@startuml unread-status-sequence-diagram
!pragma layout smetana
/'
| Title: Customer Assist - Unread Status API Flow
| Author: Dylan Ferguson
| Updated: March 10, 2026
| Description: Unread status check for FAB indicator. Includes closed conversation handling to ensure customers see unread messages from conversations that auto-closed while they were offline.
| Version: 1.1
| - v1.1: Added closed conversation fallback logic. If customer has no open conversation, check the most recently closed conversation for unread messages. Ensures customers don't miss agent responses when conversations auto-expire (4-day inactivity closure).
| Future Considerations:
| - Inbox support: When multiple concurrent conversations are supported, update logic to check all open conversations + closed conversations within a time window (e.g., 14 days) rather than just the most recently closed.
'/
scale max 900 width
autonumber
skinparam {
  defaultFontName arial
  roundcorner 8
  Shadowing false
  ArrowColor #a51538
  SequenceLifeLineBorderColor #a51538
}
participant {
  BackgroundColor #E1F5FE
  BorderColor #0277BD
}
note {
  BackgroundColor #FFF3E0
  BorderColor #FF8F00
}
footer Generated at %date()
title Customer Assist - Unread Status API Flow

participant "Shell / MIB" as Shell
participant "Mini-App" as MiniApp
box "Messaging Service" #E3F2FD
  participant "API" as API
  participant "Database" as DB
end box

== Fetch Unread Status ==
Shell -> API: GET /conversations/unread-status
activate API
note right of Shell
  Fetched on load
  No extra DAF token exchange
end note
API -> DB: Check for unread agent/VA messages
note right of DB
  Check for unread agent/VA messages in:
  1. Open conversation (if exists), OR
  2. Most recently closed conversation (fallback)
  Unread = message after last_read_message_id
end note
DB --> API: hasUnread = true
API --> Shell: 200 OK\n{"hasUnread": true}
deactivate API

alt Mini-App
  Shell -> MiniApp: Pass via appState context
  MiniApp -> MiniApp: Show FAB indicator
else MIB
  Shell -> Shell: Render chat icon with\nunread indicator (mobile)
end
@enduml
```

**Actions:**
* Get MIB scope approval via IDG: Approvals required from IDG, Providing API Service Owner, Consuming Client Service Owner and Security Architecture.
  * `11/2` - Meeting with IDG, Andrew Saunders to review use case.
  * `12/2` - Approved use case via Andrew, moving ahead with approvals for app-centric scope use.
  * `2/3` - Scope approvals from client and API service owners, pending SecArch approval from Matt Ang tomorrow.
* Token exchange in IB unread API: If chat should be scoped as part of IB's seed token (which is approaching the 30 scope limit) vs. chat can do a token exchange on IB login, despite the additional load and higher TPS for DAF.
  * `10/2` - Collaborating with IB SD, @Hao He, to confirm IB scope to be used.
  * `27/2` - IB up against the 30 scope limit in non-prod, with 26 scopes in prod. First exhausting the avenue that DAF won't take on additional load before IB considers adding our scope.
  * *Note:* Vigi pointed out that if IB is going to use our scope in their seed token, it may as well be used by our app, to avoid an additional token exchange request when a user interacts with chat. We need to confirm the security implications of this first (including the token exchange request for the iG access token to be used by actions).
  * `18/3` - Mahadev Patil from DAF is looking into the possibility of an additional 20 TPS added to our client for the token exchange after the IB web login.
  * `19/3` - Need to confirm p95 TPS for IB login, then raise a support request with DAF via this process. DAF will run a perf test with the increased load then and confirm we can move ahead with the increase.

**Updates:**
* `18/2` - Incorporated endpoint feedback from SD walkthrough, update sub-resource from `/unread` to `/unread-status` to avoid ambiguity that it was a status filter on conversation resources.
* `10/2` - Noted handling of closed conversations in single-thread model.

---

#### 2. Read Tracking (`R03, R04` - `CLOSED`)
To support read tracking requirements, we will need to:
* Track where the customer is in the conversation, and maintain this across sessions.
* Provide this position in the conversation in the initial conversation load, so the client is able to render the transcript at the first unread message.
* Allow this implementation to be extended in the future to include read receipt forwarding to Connect.
* Also take into consideration delivery tracking for messages sent by bankers to customers (as they're related concerns).

In terms of broader design goals, we want to minimise client and server complexity where we can, produce a scalable design with low storage requirements, but allow the implementation to support features slated for future releases, such as read receipts for banker sent messages.

**Implementation:**
To support read tracking for each conversation, we will implement a read mark (like Slack) or cursor, tracked via a new `/cursors` endpoint (documented in full in the epic 2 spec above). This endpoint will also serve for delivered (and eventually, read) receipt tracking of agent messages (see below on Softphone requirements). At a high level the endpoint will look like this:
```text
PATCH /v1/conversations/{conversation_id}/cursors
Content-Type: application/merge-patch+json

{
  "lastReadMessageId": "m42",
  "lastDeliveredMessageId": "m45"
}

Response: 200 OK
{
  "lastReadMessageId": "m42",
  "lastDeliveredMessageId": "m45"
}
```
The read message ID will be tracked as `last_read_message_id` in the database, and exposed on the conversations API as `lastReadMessageId`. Clients will call the cursors endpoint, updating the customer read position against VA and agent messages (skipping system messages) as they progress through the conversation. For performance reasons, it should be debounced.

*Note:* For the initial message load and scroll of the last read message into view, it's recommended that the client just fetch the most recent page of messages (e.g., last 20) on initial load rather than fetching "after lastReadMessageId". If the user is already caught up, fetching after `lastReadMessageId` returns an empty set of results, forcing a second fetch, which will be the case for a majority of conversations. In the rare case it's not in the first page, the client can page back through history.

**Visualising the client logic for read tracking:**
```plantuml
@startuml read-tracking-logic-diagram
!pragma layout smetana
/'
| Title: Customer Assist - Read Tracking Cursor Logic
| Author: Dylan Ferguson
| Updated: February 10, 2026
| Description: Visual explanation of how the read cursor is advanced by the client.
| Version: 1.1
| Version: 1.1 - Clarified viewport tracking rules vs sendMessage cursor side effect
'/
scale max 900 width
skinparam {
  roundcorner 8
  defaultFontName arial
  Shadowing false
}
rectangle {
  BackgroundColor #FAFAFA
  BorderColor #37474F
}
note {
  BackgroundColor #FFF3E0
  BorderColor #FF8F00
}
title Customer Assist - Read Tracking Cursor Logic

legend top left
  |= Color |= Meaning |
  | <back:#C8E6C9>   </back> | Advances cursor (Agent/VA) |
  | <back:#E0E0E0>   </back> | Skipped (Customer/System) |
  | <back:#BBDEFB>   </back> | Current cursor position |
endlegend

rectangle "**Viewport Scroll Simulation**" as Timeline {
  rectangle "m1\nCustomer" as m1 #E0E0E0
  rectangle "m2\nVA" as m2 #C8E6C9
  rectangle "m3\nCustomer" as m3 #E0E0E0
  rectangle "**m4**\nAgent" as m4 #BBDEFB
  rectangle "m5\nSystem" as m5 #E0E0E0
  rectangle "m6\nAgent" as m6 #C8E6C9
  rectangle "m7\nVA" as m7 #C8E6C9

  m1 -r-> m2
  m2 -r-> m3
  m3 -r-> m4
  m4 -r-> m5
  m5 -r-> m6
  m6 -r-> m7

  note bottom of m4
    **Current cursor**
    last_read_message_id = m4
  end note
}

note as ScrollEvents
  == As User Scrolls Down
  |= Enters Viewport |= Sender |= Action |= New Cursor |
  | m5 | System | Skip | m4 |
  | m6 | Agent | **Advance** | m6 |
  | m7 | VA | **Advance** | m7 |

  == Key Rules
  1. **Viewport tracking only**: Agent/VA messages advance cursor
  2. **Customer/System** messages are skipped
  3. **Cursor never regresses** (scroll up = no change)
  4. **Debounce 2s** before PATCH to server
  5. **sendMessage side effect**: successful send also advances cursor to sent message ID
  6. **On unmount**: flush pending cursor (best-effort)
end note
@enduml
```

**End-to-end flow:**
```plantuml
@startuml read-tracking-sequence-diagram
!pragma layout smetana
/'
| Title: Customer Assist - Read Cursor Tracking Flow
| Author: Dylan Ferguson
| Updated: March 23, 2026
| Description: Client read cursor tracking for bookmark position.
| Version: 1.0
| Version: 1.1 - Aligned cursor PATCH field to lastReadMessageId (matches Conversation schema)
| Version: 1.2 - Response changed from 204 to 200 with resolved cursor state for multi-device reconciliation
| Version: 1.3 - Documented sendMessage side effect that advances last_read_message_id
'/
scale max 900 width
autonumber
skinparam {
  roundcorner 8
  defaultFontName arial
  Shadowing false
  ArrowColor #a51538
  SequenceLifeLineBorderColor #a51538
}
participant {
  BackgroundColor #E1F5FE
  BorderColor #0277BD
}
note {
  BackgroundColor #FFF3E0
  BorderColor #FF8F00
}
footer Generated at %date()
title Customer Assist - Read Cursor Tracking Flow

participant "Client" as Client
box "Messaging Service" #E3F2FD
  participant "API" as API
  participant "Database" as DB
end box

== Load + Scroll to First Unread ==
Client -> API: GET /conversations/{id}
API --> Client: {"lastReadMessageId": "m42"}
Client -> API: GET /conversations/{id}/messages
API --> Client: [m40, m41, m42, m43, m44, m45, ...]
note right of Client
  If lastReadMessageId in batch
  -> scroll to first unread
  Else -> scroll to top of batch
end note
Client -> Client: Find first Agent/VA after m42\nScroll m43 into viewport

== Client-Side Tracking ==
Client -> Client: Intersection observer fires\n(m43 enters viewport)
note right of Client
  **Track (viewport)**: Agent + VA only
  **Skip**: Customer + System
  **Note**: sendMessage may also advance cursor
end note
alt Agent or VA message
  Client -> Client: Update cursor: m43
else Customer or System
  Client -> Client: Skip
end
Client -> Client: Debounce (2s)
... 2 seconds ...

== Cursor Update ==
Client -> API: PATCH /conversations/{id}/cursors\n{"lastReadMessageId": "m43"}
activate API
API -> DB: Validate message in conversation
DB --> API: Message found (type: VA)
API -> DB: Persist last_read_message_id = m43
DB --> API: Updated
API --> Client: 200 OK\n{\n "lastReadMessageId": "m43",\n "lastDeliveredMessageId": ...\n}
deactivate API
note right of API
  **Server validation**:
  - Message must exist in conversation (else 400)
  - Invalid type (Customer/System) -> accept, no-op
  - Idempotent: same cursor -> no-op
  - Regression (older cursor) -> accept, no-op
  **Response**: Returns resolved cursor state.
  If another device advanced the cursor,
  returned value will be ahead of submitted.
  Client should reconcile local state.
  **Related side effect**:
  A successful sendMessage also advances
  last_read_message_id to the created message ID.
end note

== Scroll Through Remaining ==
Client -> Client: User scrolls down
note right of Client
  m44 (system) -> skip
  m45 (agent) -> cursor = m45
  m46 (customer) -> skip
  m47 (agent) -> cursor = m47
end note
... 2s after scroll stops ...
Client -> API: PATCH /conversations/{id}/cursors\n{"lastReadMessageId": "m47"}
activate API
API -> DB: Validate + Persist\nlast_read_message_id = m47
DB --> API: Updated
API --> Client: 200 OK\n{\n "lastReadMessageId": "m47",\n "lastDeliveredMessageId": ...\n}
deactivate API
note right of Client
  **Optimisation**: On beforeunload or mini-app unmount,
  fire async fetch if pending cursor not yet flushed.
  Best-effort; cursor catches up next session if missed.
end note
@enduml
```
**Updates:**
* `24/3` - Return latest cursor state in response body, to better support multi-device scenarios in the future.
* `14/4` - Incorporated mini-app TL feedback, `last_read_message_id` definition has expanded to include customer messages, too, to serve as a placeholder for where the customer was last up to in a conversation.
  * *Implementation change:* The microservice will update `last_read_message_id` as a side effect of a successful send message request, to the value of the created message. This simplifies client process of loading from the last read message ID, without having to skip any customer messages after the `lastReadMessageId`.

---

### F04 - Virtual Assistant (VA)
**Status:** `DONE` | **Requirements:** EPIC 2 F04 - Business Requirements

#### 1. Channel/Context-specific Content (`R01, R02, R03` - `CLOSED`)
* No changes required to the `messaging-service` to meet these requirements, as they all leverage metadata which passes through the service to inGenious. The feature depends on the chat clients setting the relevant metadata for the conversation on init and each message thereafter.
* Detailed in the VA solution design: `E61134 - Virtual Assistant - Feature Design#2.MultichannelConfig(Sc02)`

---

#### 2. Authenticated Actions (`R04` - `CLOSED`)
* **VA Design:** `E61134 - Virtual Assistant - Feature Design#4.Actions(Sc04)`
* **Original Auth Design:** `Authentication Detailed Design`
* In order to allow inGenious to perform authenticated actions on behalf of a customer, we need to supply a bearer token only once on conversation creation (like Khoros does today). We will perform a token exchange with DAF, and forward that on to inGenious as part of the conversation creation flow.
* *Note:* Sequence is focused on the token exchange and propagation to inGenious.

**Implementation:**
```plantuml
@startuml ingenious-actions-customer-auth-context-propagation-sequence-diagram
/'
| Title: Customer Assist - InGenious Actions - Customer Auth Context Propagation
| Author: OpenAI Assistant
| Created: 2026-02-06
| Description: Messaging Service exchanges x-hungtran-accesstoken with DAF, obtains an InGenious token, and creates a conversation event in InGenious.
| Version: 1.1
| Change: Updated DAF token-exchange audience as advised by DAF.
'/
title InGenious Actions - Customer Auth Context Propagation
scale max 900 width
autonumber
hide footbox
footer Generated at %date()
skinparam {
  roundcorner 8
  defaultFontName arial
  ResponseMessageBelowArrow true
  ArrowColor #a51538
  Shadowing false
  SequenceLifeLineBorderColor #a51538
}
participant {
  BackgroundColor #E1F5FE
  BorderColor #0277BD
}
note {
  BackgroundColor #FFF3E0
  BorderColor #FF8F00
}
skinparam sequenceMessageAlign left
skinparam ParticipantPadding 30
skinparam LifeLineStrategy solid

participant "Client\nvia Kong" as Client
participant "Messaging Service\nAPI" as API
participant "DAF API" as DAF
participant "InGenious (iG)\nEvents API" as VA

== Conversation Creation ==
Client -> API: POST /v1/contactcntr/conversations\nAuthorization: Bearer {access_token}
activate Client
activate API
API -> API: Extract access token\n(from x-hungtran-accesstoken header)
API -> DAF: JWT bearer token exchange\nPOST /v1/idp/oauth/token
activate DAF
note right of DAF
  header: x-hungtran-authaudience = virtualAssistant
  audience = virtualAssistant
  client_id = {{client_id}}
  grant_type = urn:ietf:params:oauth:grant-type:token-exchange
  requested_token_type = urn:ietf:params:oauth:token-type:jwt
  subject_token_type = urn:ietf:params:oauth:token-type:access_token
  subject_token = {{customer_access_token}}
end note

alt DAF Success
  DAF --> API: Customer bearer token
else DAF Failure (timeout, 4xx/5xx)
  DAF --> API: Error response / timeout
  API -> API: Log DAF failure\n(continue without customer token)
end
deactivate DAF

API -> API: Get InGenious auth token\n(cache or POST /auth)
API -> VA: POST /events (iG endpoint)\nAuthorization: Bearer {ingenious_token}
activate VA
note right of VA
  type = conversation_state_change
  payload.state.new = initializing
  metadata.customerAuthenticationContext.bearerToken = {customer_bearer_token} **Omitted if DAF failed**
  metadata.customerAuthenticationContext.nabInteractionTraceId = {trace_id}
end note
VA --> API: 201 Created\n{conversationId}
deactivate VA
API --> Client: 201 Created\n{conversationId}
deactivate API
deactivate Client
@enduml
```
**Actions:**
* Confirm with Joe / iG field for bearer token (`9/2` - Added to sequence above).
* Confirm new audience value for token exchange request, changed from `khoros`:
  * `9/2` - Will be `virual_assistant`.
  * `16/3` - DAF re-review with @Joe Guinee confirmed this should be `virtualAssistant`. Sequence updated.
* Add failure mode handling (`10/2` - Added to sequence).
* Confirm load changes with DAF, via @Joe Guinee (`25/2` - Shared current expected TPS based on current conversation creation for authenticated customers (query). Average TPS of 0.104, Max TPS of 28. The max is possibly skewed by batching of received messages from Khoros, as the p99 TPS of 4 shows).

---

#### 3. VA Summaries - LLM and Summary on Handover (SoH) (`R06, F05 R27` - `CLOSED`)
**VA Design:** `E61134 - Virtual Assistant - Feature Design#6.SummaryOnHandover(Sc06)`

The VA today has two summaries:
* **LLM Summary:** Generated by inGenious via an LLM run on the whole transcript. This is generated at handover time and is meant to provide a quick summary of the VA conversation for bankers.
* **Summary on Handover (SoH):** An internally created feature, it's a collection of VA scripts that prompt the user for data, writes response to inGenious context, before sending it all on to the banker. It automates collection of information that bankers would need to ask for otherwise for things like card closure.

Both sets of notes are added to the banker transcript via Khoros' notes API. In our Connect-backed system, we will pass these through to Connect as contact attributes/messages, ultimately to be consumed and rendered by the Softphone.

The Epic 1 iteration of the handover API covered receiving the LLM handover, but not the SoH:
```json
POST /conversations/{conversation_id}/handover
{
  "summary": "Customer inquiring about mortgage rates and eligibility...",
  "routing": {
    "product": "mortgage",
    "action": "rate_inquiry"
  }
}
```
We need to extend this to support the SoH, and think about extensibility for any other handover data.

**Implementation:**
Iterating on the epic 1 endpoint, we can better represent the domain (of handing over notes to bankers) and give the API more extensibility in the future. It will require breaking changes, but fortunately we're still pre-prod. For API details, see full spec above for the updated endpoint:
```json
POST /conversations/{conversation_id}/handover
{
  "summary": {
    "content": "The customer reported an unauthorised withdrawal. \nVA explained dispute and scam-reporting options. \nCustomer asked to message a banker.",
    "structured": {
      "title": "Close credit card",
      "content": "Last 4 digits of card: 0993"
    }
  },
  "routing": {
    "product": "mortgage",
    "action": "rate_inquiry"
  }
}
```

**Softphone Rendering:**
The Softphone will need to render these notes differently from the rest of the message transcript (ref: Figma design). Options considered:
* **Contact attributes:** Given the potential large amount of text a VA summary can produce, there's no appetite to risk coming up against Connect's 32KB limit for contact records.
* **Plain text CUSTOM_BOT message:** Limited to 1024 characters. Would need to add text metadata as a directive to the Softphone to parse the message differently. Would also need to indicate message sequences to split long summaries over multiple messages.
* **JSON CUSTOM_BOT messages:** The structure allows the entire summaries to be sent (12000 character limit on send message for `application/json` messages via `SendMessage`), and give a structured type to allow the Softphone to parse the different summary types. This has also been validated to not impact Connect sentiment analysis or agent interaction summaries.

The VA summary JSON object written to Connect will look like:
```json
{
  "type": "va_summary",
  "content": "The customer reported an unauthorised withdrawal. \nVA explained dispute and scam-reporting options. \nCustomer asked to message a banker."
}
```
And the Summary on Handover (SoH) will look like:
```json
{
  "type": "va_structured_summary",
  "title": "Close credit card",
  "content": "Last 4 digits of card: 0993"
}
```

**Handover Process:**
With the addition of the `CUSTOM_BOT` participant to write VA messages into Connect, Ritesh has advised of using `DisconnectParticipant` to handle the transfer to an agent queue. This needs to be done anyway, as dictated by Connect's constraints (documented here: *Customize chat flow experiences in Amazon Connect by integrating custom participants*):
* Only one custom participant can be present on a contact.
* A custom participant cannot be added to a chat when an agent or Amazon Lex bot is already present on the contact.
* A custom participant will be disconnected when an agent or Amazon Lex bot joins a contact.

*Note:* This demo project allows you to step through this agent handover flow, using the Contact flow developed by Ritesh: `custom-bot-messaging-demo`

Assuming the current async model, handover should look like:
```plantuml
@startuml va-handover-sequence-diagram
!pragma layout smetana
/'
Title: Customer Assist - VA to Banker Handover
Author: Dylan Ferguson
Updated: March 10, 2026
Description: Sequence diagram showing handover from Virtual Assistant to banker via Connect.
             Summaries sent as JSON bot messages (va_summary, va_structured_summary),
             routing passed as a single routingIntent contact attribute, then bot
             disconnects to trigger queue routing.
             Async processing for Connect API throughput control.
             Includes failure handling: non-blocking for summaries/routing, rollback to VA on DisconnectParticipant failure.
Version: 1.5
Change log:
- v1.5: Updated handover routing contact attributes to single 'routingIntent' attribute (stringified object containing 'product' and 'action').
- v1.4: Added event payload structure for VA state changes, including handover failure metadata to enable VA script routing to "Unable to transfer" passage.
- v1.3: Added Connect failure handling - non-blocking for summaries/routing, rollback to VA on DisconnectParticipant failure with customer notification.
- v1.2: Finalised contact attribute names for routing to 'product' and 'action'.
- v1.1: Updated payload structure - summaries as separate JSON messages, routing as contact attributes. Added conditional opt blocks.
- v1.0: Initial version.
'/
scale max 900 width
autonumber
skinparam {
  roundcorner 8
  defaultFontName arial
  Shadowing false
  ArrowColor #a51538
  SequenceLifeLineBorderColor #a51538
}
participant {
  BackgroundColor #E1F5FE
  BorderColor #0277BD
}
note {
  BackgroundColor #FFF3E0
  BorderColor #FF8F00
}
footer Generated at %date()
title Customer Assist - VA to Banker Handover (Async)

participant "InGenious\nBot API" as VA
box "Messaging Service" #E3F2FD
  participant "API / Worker" as MS
  participant "Database" as DB
end box
participant "Amazon\nConnect" as Connect

== Handover Request ==
VA -> MS: POST /conversations/{id}/handover\n{ routing, summary }
activate MS
MS --> VA: 202 Accepted

== Async: Process Handover ==
MS -> VA: POST /events\n{\n "type": "conversation_state_changed",\n "state": {\n "old": "VA_ACTIVE",\n "new": "HANDOVER_IN_PROGRESS"\n }\n}
activate VA
VA --> MS: 200 OK
deactivate VA

note over MS, Connect
  Optional operations below are non-blocking:
  failures are logged but handover continues.
end note

opt summary.content present
  MS -> Connect: SendMessage (Bot)\n{ contentType: application/json }
  activate Connect
  note right of Connect
    LLM-generated summary
    {
      "type": "va_summary",
      "content": "..."
    }
  end note
  Connect --> MS: 200 OK
  deactivate Connect
end

opt summary.structured present
  MS -> Connect: SendMessage (Bot)\n{ contentType: application/json }
  activate Connect
  note right of Connect
    VA-collected SoH details
    {
      "type": "va_structured_summary",
      "title": "...",
      "content": "..."
    }
  end note
  Connect --> MS: 200 OK
  deactivate Connect
end

opt routing present
  MS -> Connect: UpdateContactAttributes\n(ContactId, attributes)
  activate Connect
  note right of Connect
    Contact attributes for routing:
    - routingIntent: "{\"product\":\"...\",\"action\":\"...\"}"
  end note
  Connect --> MS: 200 OK
  deactivate Connect
end

MS -> Connect: DisconnectParticipant\n(BotParticipantId)
activate Connect
alt Disconnect Success
  note right of Connect
    Bot disconnect triggers flow:
    - BotParticipantDisconnected event
    -> UpdateContactTargetQueue
    -> TransferContactToQueue
    -> Contact routed to agent queue
  end note
  Connect --> MS: 200 OK
  deactivate Connect
  MS -> DB: UPDATE conversation\nstate -> QUEUED
  activate DB
  DB --> MS: OK
  deactivate DB
else Connect Unreachable (timeout / 5xx)
  Connect --> MS: Error / Timeout
  deactivate Connect
  MS -> MS: Log handover failure
  MS -> DB: UPDATE conversation\nstate -> VA_ACTIVE
  activate DB
  DB --> MS: OK
  deactivate DB
  MS -> VA: POST /events\n{\n "type": "conversation_state_changed",\n "state": {\n "old": "HANDOVER_IN_PROGRESS",\n "new": "VA_ACTIVE"\n },\n "handover": {\n "status": "FAILED",\n "error": "Connect Unreachable"\n }\n}
  activate VA
  note right of VA
    metadata.handover presence signals failure.
    VA routes to "Unable to transfer" passage.
  end note
  VA --> MS: 200 OK
  deactivate VA
end
deactivate MS
@enduml
```
**Actions:**
* `5/2` - Clear up with SD team handling of handover fields:
  * Writing summaries into the Connect transcript with structured JSON.
  * Writing routing attributes into Connect. Confirm exact contact attributes with Neeth.
  * Finalise approach and payload with @Neeth and @Brett.
* `5/2` - Confirm API field naming for `/handover`.
* `6/2` - Update API spec once above is confirmed, socialise BREAKING CHANGES.
* `9/2` - Incorporated handover failure handling based on updated requirements, including notifying the VA (documented in `E61134 - Virtual Assistant - Feature Design#10.HandoverFailure(Sc10)`).

**Updates:**
* `5/3` - Generated a proxy server demo (`custom-bot-messaging-demo`) to send JSON bot payloads into Connect, to assess impact to Contact Lens evaluations. Waiting for non-prod Connect instance access to verify and share test contact IDs with Contact Lens POs.
* `10/3` - Sample transcript for Contact Lens eval of `CUSTOM_BOT` messages. We can see in the contact details (`hungtran-dev`, `6fccdb81-14ec-43b3-a3ae-e3f12343953d`) there's no impact on sentiment analysis or pollution of the agent interaction summary. Finalising use of JSON for handover summary messages with Faisal and Neeth. Downstream files:
  * Chat analysis: `/Analysis/Chat/2026/03/11/6fccdb81-14ec-43b3-a3ae-e3f12343953d_analysis_2026-03-11T03:32:02Z.json`
  * Chat transcript: `/connect/hungtran-dev-zg9qu3np/ChatTranscripts/2026/03/11/6fccdb81-14ec-43b3-a3ae-e3f12343953d_20260311T03:33_UTC.json`
* `12/3` - Meeting with Neeth finalised the decision to use JSON content type in the transcript for the Softphone.
  * Downstream consumers of transcripts and analysis can filter out the summaries if needed. We will ensure it's made clear during solution stage of reporting. Specifics of message filtering:
    * `ParticipantRole`: `CUSTOM_BOT`
    * `ContentType`: `application/json`
  * *Further context from Neeth on the differences between analysis and transcript:* Not all the BU's will have contact lens enabled, which means not all the chat transcripts are available at analysis folder `axt-cxi-develop-connect-recordings/Analysis/Chat/`. Means for chat purposes, we need to use pure transcripts `axt-cxi-develop-connect-recordings/connect/hungtran-dev-zg9qu3np/ChatTranscripts/`. So technically, a voice call will have voice recordings in `recordings` folder, likewise a chat has chat transcript (technically a recording of chat) in `ChatTranscripts` folder. And if contact lens is enabled for a call/chat only those transcripts will be available in analysis folder.
* `23/3` - Confirming with @Manish Lalsangi from Concord (squad working on the chat contact flows, previously was Ring) on the exact handover mechanism. Suggested `RemoveParticipant`, still reviewing.
* `26/3` - Confirmed handover mechanism with @Manish Lalsangi (`DisconnectParticipant`).
* `16/4` - Cleared up `202` API response for handover has no body.
* `22/4` - Noted update that routing attributes will be passed in to Connect as a `routingIntent` stringified object.

---

#### 4. Conversation Flush / Conversation Closure Job (`R08` (original epic 1 req) - `CLOSED`)
**Notes:**
* Feature was originally called 'VA Flush'. To avoid confusion that this was a VA-initiated conversation closure, it's been renamed to 'Conversation Flush' in the requirements (ref).
* Original design rationale for implementation was noted in the Epic 1 SD.
* **VA Design:** `E61134 - Virtual Assistant - Feature Design#8.VAFlush(Sc08)`
* **Requirement:** If the customer has not handed over to a banker four days after a conversation was opened, the conversation is auto-closed, and no survey is triggered.

**Actions required to implement the conversational closure job, on a schedule:**
* Query the database for open conversations that:
  1. are assigned to the VA
  2. where the customer has not handed over to a banker, four days since the conversation was created
* For each conversation:
  * Broadcast closed message to SSE clients
  * Update the state to closed
  * Broadcast the state change to SSE clients
  * Dispatch a state change event to inGenious
  * Stop the contact in Connect *(Note: This will generate a `chat.ended` event being emitted from Connect that can be ignored, based on the closed conversation state.)*

**Implementation:**
```plantuml
@startuml conversation-flush-inactivity-auto-close-sequence-diagram
/'
Title: Customer Assist - Conversation Flush - Auto-Close
Author: Dylan Ferguson
Created: January 15, 2026
Description: Sequence diagram showing how stale VA-assigned conversations are automatically closed if not handed over to a banker within 4 days of conversation start.

Flow Summary:
1. Scheduled job (hourly) queries stale VA-assigned conversations not handed over to a banker within 4 days of opening
2. Conversation IDs are enqueued to Redis work queue
3. Workers process each conversation closure
4. For each: update DB, broadcast to clients, notify inGenious & Connect

Error Handling Notes:
- Scheduler uses ShedLock (DB provider) to ensure only one pod runs at a time in multi-pod deployment.
- DB state transition is atomic (transactional) and idempotent (skip/no-op if already closed).
- Side effects (inGenious/Connect) use retry policy; on retry exhaustion, error is logged and worker continues (best effort side effects).
- Replay path must remain idempotent to tolerate duplicate delivery.

Version: 1.3.2
Change Log:
- v1.1.0: Renamed feature from "VA Flush" to "Conversation Flush".
- v1.1.0: Updated stale criteria to VA-assigned conversations with no banker handover 4 days after conversation start.
- v1.2.0: Record `closed_at` when updating conversation state to closed.
- v1.3.0: Added explicit error handling notes (ShedLock, retries, DLQ, idempotent replay).
- v1.3.1: Removed DLQ handling; use persisted failure state for monitoring/manual replay.
- v1.3.2: Retry exhaustion now logs error and continues (no failure persistence/manual replay).
'/
title Customer Assist - Conversation Flush / Scheduled Auto-Close
' Keep diagram reasonably sized in Confluence
scale max 900 width
autonumber
footer Generated at %date()
skinparam backgroundColor #FEFEFE
skinparam {
  roundcorner 8
  defaultFontName arial
  Shadowing false
  ArrowColor #a51538
  SequenceLifeLineBorderColor #a51538
  ParticipantPadding 2
}
participant {
  BackgroundColor #E1F5FE
  BorderColor #0277BD
}
note {
  BackgroundColor #FFF3E0
  BorderColor #FF8F00
}

box "Messaging Service" #E8F4FD
  participant "Scheduler\n(Enqueue Job)" as Enqueue
  participant "Worker\n(Close Job)" as Worker
  participant "Database" as DB
  participant "Redis" as Redis
end box
participant "inGenious" as IG
participant "Connect" as Connect

== Hourly: Discover Stale Conversations ==
Enqueue -> DB: Query stale VA-assigned conversations\n(no banker handover 4 days after start)
DB --> Enqueue: Conversation IDs
note over Enqueue, DB
  Scheduler runs under ShedLock (DB provider):
  only one pod can acquire lock and enqueue jobs.
end note
loop For each conversation
  Enqueue -> Redis: Enqueue close job
end

== Worker: Process Each Closure ==
Redis -> Worker: Deliver close job
note over Worker, DB
  DB updates are transactional and idempotent:
  if conversation is already CLOSED, worker no-ops.
end note
Worker -> DB: Insert system message\n("Chat timed out")
DB --> Worker: OK
Worker -> Redis: Broadcast system message\n("Chat timed out")
Worker -> DB: Update state to closed\n(set closed_at = now())
DB --> Worker: OK
Worker -> Redis: Broadcast closure
Worker -> IG: POST /events\ntype = conversation_state_change\npayload.state.old = virtual_assistant\npayload.state.new = closed
alt inGenious succeeds
  IG --> Worker: 200 OK
else inGenious fails after retries exhausted
  IG --> Worker: 5xx / timeout
  Worker -> Worker: Log error and continue
end
Worker -> Connect: StopContact
alt Connect succeeds
  Connect --> Worker: 200 OK
else Connect fails after retries exhausted
  Connect --> Worker: 5xx / timeout
  Worker -> Worker: Log error and continue
end
note over Connect
  Connect emits chat.ended event.
  MS Connect event workers ignore
  if conversation already closed.
end note
@enduml
```
**Updates:**
* Took up feature rename to 'Conversation Flush' from 'VA Flush'.
* Noted logic change. Original requirements noted four days of customer inactivity while assigned to a VA. Updated to match the current requirement: Four days since a conversation was created, still assigned to the VA, and not handed over to a banker.
* `14/4` - Noted error handling after guidance request from dev.

---

### F05 - Softphone for Messaging
**Status:** `DONE` | **Requirements:** EPIC 2 F05 - Business Requirements

#### 1. Delivery Receipts for Bankers (`R42, R53` - `CLOSED`)
To support message delivery tracking requirements for the softphone, we need to be able to forward delivery confirmations from the client to Connect via the `messaging-service`. It should also be extensible enough to support read tracking in a future release.

**Implementation:**
As detailed in the read tracking feature of F03, we'll be implementing a new `/cursors` endpoint, to serve as markers in the conversation, including the last message delivered to a client. See API spec for full details:
```text
PATCH /v1/conversations/{conversation_id}/cursors
Content-Type: application/merge-patch+json

{
  "lastDeliveredMessageId": "m45"
}

Response: 200 OK
{
  "lastReadMessageId": "m42",
  "lastDeliveredMessageId": "m45"
}
```
Clients will progress the delivered cursor for agent messages as the conversation progresses:

```plantuml
@startuml delivery-tracking-cursor-logic
!pragma layout smetana
/'
| Title: Customer Assist - Delivery Tracking Cursor Logic
| Author: Dylan Ferguson
| Updated: February 10, 2026
| Description: Visual explanation of how the delivery cursor is advanced by the client.
| Version: 1.0
'/
scale max 900 width
skinparam {
  roundcorner 8
  defaultFontName arial
  Shadowing false
}
rectangle {
  BackgroundColor #FAFAFA
  BorderColor #37474F
}
note {
  BackgroundColor #FFF3E0
  BorderColor #FF8F00
}
title Customer Assist - Delivery Tracking Cursor Logic

legend top left
  |= Color |= Meaning |
  | <back:#C8E6C9>   </back> | Advances cursor (Agent only) |
  | <back:#E0E0E0>   </back> | Skipped (VA/Customer/System) |
  | <back:#BBDEFB>   </back> | Current cursor position |
  | <back:#FFF9C4>   </back> | New (via SSE) |
endlegend

rectangle "**Messages Fetch**" as Timeline {
  rectangle "m1\nCustomer" as m1 #E0E0E0
  rectangle "m2\nAgent" as m2 #BBDEFB
  rectangle "m3\nVA" as m3 #E0E0E0
  rectangle "m4\nAgent" as m4 #C8E6C9

  m1 -r-> m2
  m2 -r-> m3
  m3 -r-> m4

  note top of m2
    <size:10>(from conversation fetch)</size>
    lastDeliveredMessageId = **m2**
  end note

  note top of m4 #C8E6C9
    <size:10>(after PATCH)</size>
    lastDeliveredMessageId = **m4**
  end note
}

rectangle "**New Messages (SSE)**" as SSE {
  rectangle "m5\nSystem" as m5 #FFF9C4
  rectangle "m6\nVA" as m6 #FFF9C4
  rectangle "m7\nAgent" as m7 #FFF9C4

  m5 -r-> m6
  m6 -r-> m7
  m4 -[dashed]r-> m5 : <size:10>SSE</size>

  note top of m7 #C8E6C9
    <size:10>(after PATCH)</size>
    lastDeliveredMessageId = **m7**
  end note
}

note as DeliveryRules
  == As Messages Are Delivered
  |= Rendered |= Sender |= Action |= Cursor |
  | m3 | VA | Skip | m2 |
  | m4 | Agent | **Advance** | m4 |
  | m5 | System | Skip | m4 |
  | m6 | VA | Skip | m4 |
  | m7 | Agent | **Advance** | m7 |

  == Key Rules
  1. **Only Agent** messages advance cursor
  2. **VA/Customer/System** messages are skipped
  3. **Cursor never regresses** (re-render = no change)
  4. **Debounce 2s** before PATCH to server
  5. **On unmount**: flush pending cursor (best-effort)

  == Why Agent Only?
  Delivery receipts go to **Connect** so the banker sees "Delivered" in Softphone.
  VA messages don't originate from Connect.
end note
@enduml
```

On receiving the request, the server will forward the delivery receipt for that message (and all messages since the previous delivered message tracked by the server), on to Connect via the `SendEvent` API with the content type of `application/vnd.amazonaws.connect.event.message.delivered`. We backfill delivery receipts as calling the endpoint is debounced by the client, and the requirement is that 'Each message shows "Delivered"'. This same design can be applied for read receipts in the future by using the read cursor. As usual, we asynchronously send requests to Connect via workers to control throughput and avoid hitting Connect's rate limits.

*Note:* We need to also start tracking the Connect message ID, for banker-sent messages only, alongside messages as `external_message_id` as it's required for receipt requests to Connect. We currently have no use case for storing the message ID for all other messages.

```plantuml
@startuml delivery-tracking-sequence-diagram
!pragma layout smetana
/'
| Title: Customer Assist - Delivery Cursor Tracking Flow
| Author: Dylan Ferguson
| Updated: March 24, 2026
| Description: Delivery cursor tracking with server backfill to Connect.
| Version: 1.0
| Version: 1.1 - Aligned cursor PATCH field to lastDeliveredMessageId (matches Conversation schema)
| Version: 1.2 - Documented Connect SendEvent retry + recovery semantics, clarified idempotency
| Version: 1.3 - Response changed from 204 to 200 with resolved cursor state for multi-device reconciliation
| Version: 1.4 - Best-effort enqueue (non-blocking) + newest-first backfill ordering
'/
autonumber
scale max 900 width
skinparam {
  roundcorner 8
  defaultFontName arial
  Shadowing false
  ArrowColor #a51538
  SequenceLifeLineBorderColor #a51538
}
participant {
  BackgroundColor #E1F5FE
  BorderColor #0277BD
}
note {
  BackgroundColor #FFF3E0
  BorderColor #FF8F00
}
footer Generated at %date()
title Customer Assist - Delivery Cursor Tracking Flow

participant "Client" as Client
box "Messaging Service" #E3F2FD
  participant "API" as API
  participant "Database" as DB
  participant "Queue" as Queue
  participant "Worker" as Worker
end box
participant "Connect" as Connect

== Client Receives Messages ==
Client -> API: GET /conversations/{id}
API --> Client: {lastDeliveredMessageId: m40, ...}
Client -> Client: New agent message arrives\n(via fetch or SSE)
Client -> Client: m45 > lastDeliveredMessageId?\nAgent type? -> Track
note right of Client
  **Track**: Agent messages only
  **Skip**: Already delivered
  **Skip**: VA, Customer, System
end note
Client -> Client: Update cursor + debounce (2s)
... 2 seconds ...

== Cursor Update ==
Client -> API: PATCH /conversations/{id}/cursors\n{"lastDeliveredMessageId": "m45"}
activate API
API -> DB: Validate message in conversation
DB --> API: Message found (type: Agent)
API -> DB: Persist last_delivered_message_id = m45
DB --> API: Updated
note right of API
  **Validation**:
  - Must exist in conversation (else 400)
  - Non-agent -> accept, no-op
  - Regression -> accept, no-op
  - Idempotent: same cursor -> no-op
end note

== Backfill + Enqueue ==
API -> DB: Query agent messages in range\n(old cursor -> new cursor)
DB --> API: [m41, m43, m45] with external_message_id
note right of API
  **Enqueue semantics (best-effort)**:
  - Enqueue is attempted inline (before API responds)
  - Enqueue failure does not block cursor update response
  - Log + metric on enqueue failure for observability
  - Process messages newest -> oldest (backfill window is small; typically <=3)
end note
loop For each agent message (newest -> oldest)
  API -> Queue: Enqueue job\n{conversationId, participantId,\nexternalMessageId, eventType}
end
API --> Client: 200 OK\n{\n "lastReadMessageId": ...,\n "lastDeliveredMessageId": "m45"\n}
deactivate API

== Connect Delivery ==
Queue -> Worker: Dequeue job
activate Worker
Worker -> DB: Lookup connection token\n(by conversationId + participantId)
DB --> Worker: {connectionToken}
loop SendEvent (max 2 attempts; 1 retry)
  Worker -> Connect: SendEvent API\nContentType: message.delivered\nContent: {messageId: $externalMessageId}
  alt 200 OK
    Connect --> Worker: 200 OK
  else timeout / 5xx
    Connect --> Worker: timeout / 5xx
    Worker -> Worker: Backoff then retry (once)
  end
end
alt Delivered (within retries)
  note left of Connect
    Agent sees "Delivered" indicator
    Connect Participant SendEvent API
  end note
  Worker -> Queue: Ack
else Retries exhausted
  Worker -> Queue: Ack (drop job)\nNote: this message won't show as delivered;\nlater messages may after Connect recovers
end
deactivate Worker
... More jobs (rate-limited) ...
@enduml
```
**Updates:**
* `24/2` - Noted retry policy and behaviour when retries exhausted (message won't show as delivered in Connect, later messages may after Connect recovers).
* `24/3` - Update cursor endpoint response to include latest cursors.
* Updated sequence with enqueuing failure handling.

---

#### 2. Banker-Initiated Chat Closure (`R28` - `CLOSED`)
Processing banker-initiated closure requires these steps to process the `chat.ended` event:
* Push closed system message to clients
* Update conversation state
* Update inGenious on conversation state
* Push closed state to clients

**Implementation:**
```plantuml
@startuml banker-initiated-chat-closure-sequence-diagram
!pragma layout smetana
/'
| Title: Customer Assist - Banker-Initiated Chat Closure
| Author: Dylan Ferguson
| Updated: February 5, 2026
| Description: Banker closes chat via Softphone -> Connect event -> customer notification.
| Version: 1.2
| V1.0: Initial banker-initiated chat closure flow.
| V1.1: Record `closed_at` with `now()` (system commit time), notify client immediately after DB close. Prevents messages being created with timestamps after the recorded `closed_at` due to Connect event-lag race windows.
| V1.2: Updated 'Chat closed' to 'Chat ended' in system messages, syncing with Figma design changes.
'/
scale max 900 width
autonumber
skinparam {
  defaultFontName arial
  roundcorner 8
  Shadowing false
  ArrowColor #a51538
  SequenceLifeLineBorderColor #a51538
}
participant {
  BackgroundColor #E1F5FE
  BorderColor #0277BD
}
note {
  BackgroundColor #FFF3E0
  BorderColor #FF8F00
}
footer Generated at %date()
title Customer Assist - Banker-Initiated Chat Closure

participant "Softphone" as Agent
box "AWS" #FFF3E0
  participant "Connect" as Connect
  participant "SNS -> SQS" as EventQueue
end box
box "Messaging Service" #E3F2FD
  participant "Event Worker" as Worker
  participant "Database" as DB
end box
participant "InGenious\nBot API" as VA
participant "Client" as Client

== Banker Closes Chat ==
Agent -> Connect: End chat session
Connect --> Agent: Chat ended

== Process Closure ==
Connect -> EventQueue: CHAT_ENDED event\n{AbsoluteTime, InitialContactId}
EventQueue -> Worker: Event delivered
activate Worker
note right of Worker
  **Note**: Only process if conversation is still open.
  The conversation flush results in a CHAT_ENDED event,
  so duplicates are possible. Skip if already closed.
end note
Worker -> DB: INSERT message\n{type: SYSTEM, text: "Chat ended"}
DB --> Worker: Message stored
Worker ->> Client: SSE: MESSAGE_CREATED\n{type: SYSTEM, text: "Chat ended"}
Worker -> DB: UPDATE conversation\n{state: CLOSED, closed_at: now()}
note over DB
  Use `now()` so closed_at reflects
  when our system commits closure,
  avoiding Connect event-lag race conditions.
end note
DB --> Worker: Conversation updated
Worker ->> Client: SSE: CONVERSATION_UPDATED\n{state: CLOSED}
Worker -> VA: POST /events\ntype = conversation_state_change\npayload.state.old = agent_active\npayload.state.new = closed
alt Success
  VA --> Worker: 200 OK
else Failure (non-blocking)
  VA --> Worker: Error
  note left of VA
    iG sessions are automatically
    cleaned up - continue regardless
  end note
end
Worker -> EventQueue: Ack + delete
deactivate Worker
@enduml
```
**Actions:**
* `5/2` - Pending decision with POs whether to keep or drop the `'<Agent> left the chat'` events.
* `6/2` - Confirmed with Leanne we're no longer including `participant.left` events in the transcript.

**Updates:**
* `25/2` - Noted `now()` as the time to record conversation closure, to avoid received messages being recorded as created after the banker-initiated closure time.
* `29/4` - Took up Figma design change, updated system message for `"Chat closed"` to `"Chat ended"`.

---

#### 3. Obscenity Filtering (`R45` - `CLOSED`)
Specifically, filtering of agent messages sent via the Softphone. I talked with Leanne and confirmed this is an extreme edge case to consider, where the banker bypasses the softphone implemented block. Decision made to leave this for now.

---

### F08 - My Banker ID Roles
**Status:** `DONE` | **Requirements:** EPIC 2 F08 - Business Requirements

#### 1. VA Conversations in Connect (`F04 R09` (was `F08 R04`), `F05 R19, F05 R32`, Error Handling: `F01 R13` (was `F08 R05`) - `CLOSED`)

**Implementation:**
As part of Epic 2, we need to write both customer and VA messages into Connect. This provides transcript analysis and visibility into the VA conversation for bankers when escalated to Connect.
This requires a Connect contact to be created at the start of every chat, not just on VA handover as was done in Epic 1. We do this by adding a `CUSTOM_BOT` participant to the contact, following AWS's `CUSTOM_BOT` integration guide.
We also need to supply the relevant customer attributes on contact creation, with values sourced from the claims in customer access tokens (JWT) (ref: OAuth Access Token v4.11), for both the owning and authorised customer identities, based on the predefined field prefixes.

*Note on all authorised identity (`aid`) sourced claims, use the `xid` first, then fall back to the `aid` claim. From DAF's guidance, OAuth Access Token v4.11#1.2.2 The "aid" and "xid" Claims:*
> *"All new IB services consuming the DAF access token are expected to use "xid" claim if it is present in the token (not null / not empty). If "xid" is not present in the token, they are expected to use "aid" claim. This will ensure that the new IB services will use the correct AMEID values both during the AMEID remediation and after the AMEID remediation with no impact."*

**Init contact attributes:**

| Attribute Key | Source | Applies To | Description |
| :--- | :--- | :--- | :--- |
| `externalMessagingConversationId` | MS database: Conversation ID | ALL | Used for analytics, context via @Joe Guinee:<br>• The MS conversation ID will flow into Contact Lens<br>• When team leads pick up a survey, they need a way to find the chat transcription in Qualtrics.<br>• Ask is to inject those 2 new contact attributes in the Contact Lens payload so they can query on the conversation ID in Contact Lens / snowflake / quicksight. As long as they are searchable in Contact Lens, it will serve the purpose. |
| `externalMessagingCustomerId` | MS database: Participant ID | ALL | Used for analytics |
| `customerMeid` | JWT: `xid` \| `aid`, `"M"`-prefixed field | AUTH ONLY | Customer Authorised MEID |
| `customerOmeid` | JWT: `oid`, `"M"`-prefixed field | AUTH ONLY | Customer Owning MEID |
| `customerAmeid` | JWT: `xid` \| `aid`, `"M"`-prefixed field | AUTH ONLY | Customer Authorised MEID |
| `customerCgid` | JWT: `xid` \| `aid`, `"O"`-prefixed field | AUTH ONLY | Customer Authorised CGID |
| `customerOcgid` | JWT: `oid`, `"O"`-prefixed field | AUTH ONLY | Customer Owning CGID |
| `customerAcgid` | JWT: `xid` \| `aid`, `"O"`-prefixed field | AUTH ONLY | Customer Authorised CGID |
| `customerNin` | JWT: `usr` claim | AUTH ONLY | Customer NIN (username), only applicable for IB customers |
| `customerProfileType` | JWT: `profiletype` | AUTH ONLY | Profile type:<br>• `"P"` (Personal)<br>• `"O"` (Organisation)<br>*Note: Use single letter claim for attribute.* |
| `tenantId` | JWT: `tnt` claim | AUTH ONLY | DAF tenancy, e.g. `ib` for Redstar, `wlkogan` for Kogan |
| `brand` | Brand ID field on conversation creation | ALL | Brand values are defined with the onboarding of new brands to CCT, e.g. phone numbers (source).<br>Mapped to CCT brand values. Values include (verbatim):<br>• `HungTran`<br>• `Kogan`<br>• `Coles`<br>• `Qantas`<br>• `Bank of Queensland`<br>• `Virgin Money Australia`<br>• `myCard` |
| `devicePlatform` | Sourced from Metadata | ALL | Values include:<br>• `Android`<br>• `iOS`<br>• `Web` |

*\*The Softphone also sources some other customer auth values, but it's not a MS responsibility to supply these. Documented here: Interaction Auth Mini App SD (pdf export for reference).*
*\*\*Attributes that don't apply (e.g. auth attributes for anonymous customers) should be omitted, not included with null / empty values.*
*\*\*\*Notes on other customer profile attributes and their source:*
* Customer ID: Determined by the Softphone, based on the ID attributes passed in above.
* Customer First Name, Last Name: To be added to contact attributes via Customer Profile contact flow module (calling CIS).
* Queue Name: Determined by Rulebook responsibility.

**Handover contact attributes:**

| Attribute Key | Source | Description |
| :--- | :--- | :--- |
| `routingIntent` | Handover request payload from inGenious | Routing attributes, currently just `product` and `action`.<br>Passed as a stringified object of key-value pairs. e.g. a request from iG:<br>`{ "product": "<product>", "action": "<action>" }`<br>Will be passed to Connect as a `routingIntent` attribute:<br>`"{\"product\":\"<product>\",\"action\":\"<action>\"}"` |

**Conversation Creation Sequence Diagram:**
```plantuml
@startuml conversation-creation-sequence-diagram
!pragma layout smetana
/'
Title: Customer Assist - Conversational Messaging Service - Conversation Creation
Author: Dylan Ferguson
Updated: March 24, 2026
Description: High-level conversation creation flow with VA initialization and rollback on any step failure (VA or Connect).

Flow Summary:
1. Create participant if not exists (from JWT)
2. Map brandId to virtual assistant (config lookup)
3. Get VA auth token (cached or fetch new)
4. Create conversation record (state: INITIALIZING)
5. Notify VA of conversation_created (state: INITIALIZING)
6. Create Connect contact and participant connections
7. Update conversation state to VA_ACTIVE
8. Notify VA of state change (INITIALIZING -> VA_ACTIVE) - triggers welcome flow
9. Return success to client

Failure Modes:
- VA failure (conversation_created) -> Rollback conversation record, return 503
- Connect failure -> Best-effort StopContact (if contact created), rollback conversation record, return 503
- VA failure (state_changed) -> Best-effort StopContact, rollback conversation record, return 503
- Any step failure after conversation creation -> Rollback appropriate resources, return 503

Rollback Strategy:
- Synchronous request: all steps must succeed for 201 response
- Best-effort StopContact if contact was created, log outcome
- DELETE conversation record - cascade deletes child records (ConnectContact, ConnectParticipantConnection for customer + bot)
- If StopContact fails, Connect contact auto-expires via TTL (safety net)
- InGenious session (from conversation_created) auto-expires if never activated
- Client receives clear error response and may retry

Design Note:
- Current: Sequential Connect calls for simplicity (~3-5s total response time)
- Future optimization: Parallel VA init + Connect contact creation to reduce latency

Virtual Assistant Integration:
- Structured identifier (external_va_id) format: <vendor>:<environment>:<bot_id>
- Examples: "ingenious:prod:hungtran-bot", "ingenious:staging:hungtran-bot"
- Webhook URLs and auth credentials mapped by external_va_id in application config

Version History:
- 3.1: Made Connect API response subsets explicit (fields consumed/persisted)
- 3.0: VA failures now trigger rollback; Rollback strategy includes best-effort StopContact cleanup; Documented cascade delete of child DB records; Connect TTL retained as safety net
- 2.9: Renamed contact init attribute platform -> devicePlatform
- 2.8: Renamed msConversationId -> externalMessagingConversationId, msCustomerId -> externalMessagingCustomerId
- 2.7: Added msConversationId and msCustomerId to contact init attributes
- 2.6: Explicit VA event ordering: conversation_created (INITIALIZING) -> Connect setup -> conversation_state_changed (VA_ACTIVE)
- 2.5: Added failure handling with conversation rollback on Connect API failures
- 2.4: Documented contact init attributes supplied in StartChatContact
- 2.3: Removed VA participant creation step; Added Connect custom participant creation; Interleaved persistence
'/
title Customer Assist - Conversation Creation - Connect Contact Initialization
' Keep diagram reasonably sized in Confluence
scale max 900 width
autonumber
hide footbox
footer Generated at %date()
skinparam {
  roundcorner 8
  defaultFontName arial
  ResponseMessageBelowArrow true
  ArrowColor #a51538
  Shadowing false
  SequenceLifeLineBorderColor #a51538
}
participant {
  BackgroundColor #E1F5FE
  BorderColor #0277BD
}
note {
  BackgroundColor #FFF3E0
  BorderColor #FF8F00
}
skinparam sequenceMessageAlign left
skinparam ParticipantPadding 30
skinparam boxPadding 10
skinparam LifeLineStrategy solid

participant "Client\n(Browser/App)" as Client
box "Messaging Service" #E3F2FD
  participant "Messaging Service\nAPI" as API
  participant "Database" as DB
end box
participant "InGenious Bot\nAPI" as VA
participant "Amazon\nConnect" as Connect

== Conversation Init ==
Client -> API: POST /v1/contactcntr/conversations\n{brandId, subject, metadata}
activate Client
activate API
API -> API: Auth, participant lookup,\nbot config resolution

note over API, Connect
  **Failure Handling**: Any VA or Connect API failure in this flow triggers rollback:
  1. Best-effort StopContact (if contact created)
  2. DELETE conversation (cascades to ConnectContact + ConnectParticipantConnection records)
  3. Return 503 to client
  - If StopContact fails, Connect contact auto-expires via TTL.
  - InGenious requires no action/event to move to CLOSED state if Connect init fails:
    the session (created on conversation_created) simply expires if never activated.
end note

group Conversation
  API -> DB: Create conversation record\n(state: INITIALIZING)
  activate DB
  DB --> API: conversation
  deactivate DB
  API -> VA: POST /events\ntype: conversation_created\nstate: INITIALIZING
  activate VA
  VA --> API: 202 Accepted
  deactivate VA
  note right of VA
    VA prepares session but
    does NOT start welcome flow yet.
    Session auto-expires if never activated.
  end note
end

group Contact Creation
  API -> Connect: StartChatContact\n(with contact init attributes)
  activate Connect
  note right of API
    Contact attributes are supplied on contact init:
    Authenticated customers only:
    - customerMeid
    - customerOmeid
    - customerAmeid
    - customerCgid
    - customerOcgid
    - customerAcgid
    - customerNin
    - tenantId
    - customerProfileType
    All customers:
    - devicePlatform
    - brand
    - externalMessagingConversationId
    - externalMessagingCustomerId
  end note
  Connect --> API: {ContactId, ParticipantId, ParticipantToken}
  deactivate Connect
  API -> DB: Create ConnectContact record\n(persist response subset)\n- ContactId\n- ParticipantId\n- ParticipantToken
  activate DB
  DB --> API: OK
  deactivate DB
  API -> Connect: StartContactStreaming
  activate Connect
  Connect --> API: Streaming initiated
  deactivate Connect
end

group Customer Connection Creation
  API -> Connect: CreateParticipantConnection\n(Type = CONNECTION_CREDENTIALS, ConnectParticipant = true)
  activate Connect
  Connect --> API: ConnectionCredentials:\n{ConnectionToken, Expiry}
  deactivate Connect
  API -> DB: Create ConnectParticipantConnection record\n(persist response subset)\n- ParticipantId (from StartChatContact)\n- ParticipantToken (from StartChatContact)\n- ConnectionToken (from CreateParticipantConnection)\n- Expiry (from CreateParticipantConnection)
  activate DB
  DB --> API: OK
  deactivate DB
end

group Bot Role Creation
  API -> Connect: CreateParticipant\n(ParticipantRole = CUSTOM_BOT)
  activate Connect
  Connect --> API: {ParticipantId, ParticipantToken}
  deactivate Connect
  API -> Connect: CreateParticipantConnection\n(Type = CONNECTION_CREDENTIALS, ConnectParticipant = true)
  activate Connect
  Connect --> API: ConnectionCredentials:\n{ConnectionToken, Expiry}
  deactivate Connect
  API -> DB: Create ConnectParticipantConnection record\n(persist response subset)\n- ParticipantId (from CreateParticipant)\n- ParticipantToken (from CreateParticipant)\n- ConnectionToken (from CreateParticipantConnection)\n- Expiry (from CreateParticipantConnection)
  activate DB
  DB --> API: OK
  deactivate DB
end

group Activate Conversation
  API -> DB: UPDATE conversation\nstate: VA_ACTIVE
  activate DB
  DB --> API: OK
  deactivate DB
  API -> VA: POST /events\ntype: conversation_state_changed\nstate: {old: INITIALIZING, new: VA_ACTIVE}
  activate VA
  VA --> API: 202 Accepted
  deactivate VA
  note right of VA
    VA now starts welcome flow
  end note
  API --> Client: 201 Created
end
deactivate API
deactivate Client
@enduml
```

**Rationale for writing rich content as plain text / markdown into Connect:**

| Option | Notes |
| :--- | :--- |
| **(1) Use Connect's native interactive message types (N/A)** | • Unfortunately, the `SendMessage` API doesn't support `application/vnd.amazonaws.connect.message.interactive` content types, only `text/plain` and `text/markdown`, and fails out when attempting to send interactive templates as a `CUSTOM_BOT` participant. The interactive content type is specifically tied to the Lex integration, from the interactive message docs: *"Interactive messages are created with Amazon Lex and configured through Amazon Lex using an AWS Lambda function"*.<br>• If valid, this option would have meant leveraging Connect's native rich content format, but allowing us to render the customer's chosen rich content as plain text, as per the designer's requirements. |
| **(2) Push VA rich content type into Connect as JSON** | • Contact Lens transcripts for VA passages become JSON blobs which aren't human readable.<br>• Further impact to downstream consumers (analytics, QA, WFM) would need updates to parse new JSON types, whereas they currently expect readable transcripts.<br>• Requires the Softphone client to be aware of and render the VA-message types.<br>• Primary benefit is the larger content size limit of 12000 characters for JSON vs 1024 for plain text, so no requirement for the microservice to split larger VA messages when written into Connect.<br>• Example contact (`hungtran-dev` instance): `3dc07573-26f0-42ca-8651-51a448342841` |
| **(3) Microservice formats rich content into plain text / markdown format before writing into Connect** | • Requires microservice to perform transform before writing into Connect.<br>• Due to the 1024 character limit on plain/markdown messages, this requires splitting of larger messages into multiple `SendMessage` calls. This should generally be rare, with the exception of carousels for actions. Note on handling message splitting:<br>  • Keep each outbound Connect message under 1024 characters by chunking rich content before sending.<br>  • For carousels, add full cards sequentially until the limit is reached, then send remaining cards in subsequent message(s).<br>  • For quick replies, prioritize the core message text first; if reply options exceed the limit, send them as a follow-up message.<br>  • Prefer splitting at content boundaries (card/reply group) rather than mid-item to keep the transcript readable.<br>• Results in plain text / markdown version of rich content in Connect transcripts and Contact Lens. This means all existing downstream systems (Softphone, QA, WFM, analytics) continue working unchanged. |

**VA Message Write-Through Sequence Diagram:**
```plantuml
@startuml va-message-write-through-connect-sequence-diagram
!pragma layout smetana
/'
Title: Customer Assist - VA Message Write-Through to Amazon Connect
Author: Dylan Ferguson
Updated: April 1, 2026
Description: Persist VA messages and mirror them into Amazon Connect so agents have full transcript context on handover.

Flow Summary:
1. VA webhook delivers message to Messaging Service
2. Message stored in DB as a VA message
3. Send message using CUSTOM_BOT connection token
4. Update message with external ID (Connect MessageId)

Failure Modes:
- Connect contact missing -> Return error (should not happen in this flow)
- Token expired -> Refresh via token-management flow, retry
- SendMessage failure -> Mark delivery failed and retry via job

History:
- 1.3: Changed ContentType from text/plain to text/markdown so Softphone renders VA lists cleanly.
- 1.2: Added compact Connect formatting guidelines for length, chunking, and markdown list structure.
- 1.0: Initial version
'/
title Customer Assist - VA Message Write-Through to Amazon Connect\n(Transcript Mirroring)
' Keep diagram reasonably sized in Confluence
scale max 900 width
autonumber
footer Generated at %date()
hide footbox
skinparam {
  roundcorner 8
  defaultFontName arial
  ResponseMessageBelowArrow true
  ArrowColor #a51538
  Shadowing false
  SequenceLifeLineBorderColor #a51538
}
participant {
  BackgroundColor #E1F5FE
  BorderColor #0277BD
}
note {
  BackgroundColor #FFF3E0
  BorderColor #FF8F00
}
skinparam sequenceMessageAlign left
skinparam boxPadding 10
skinparam ParticipantPadding 30
skinparam LifeLineStrategy solid

participant "InGenious Bot\nAPI" as VA
box "Messaging Service" #E3F2FD
  participant "Messaging Service\nAPI" as API
  participant "Database" as DB
end box
participant "Amazon\nConnect" as Connect

== VA Message Mirrored into Connect ==
VA -> API: POST /v1/conversations/{conversation_id}/messages\n{message}
activate VA
activate API
API -> API: Validate conversation + map VA sender\n(virtual_assistant participant)
API -> DB: Insert message record\n(participant=virtual_assistant)
activate DB
DB --> API: message_id
deactivate DB
API -> DB: Fetch Connect contact + CUSTOM_BOT participant connection
activate DB
DB --> API: contact_id, connection_token
deactivate DB
API -> API: Normalize message for Connect\n(rich content -> markdown)
note right of API
  Connect formatting guidelines:
  - Keep each message < 1024 chars; send overflow as follow-ups.
  - Chunk by logical blocks (carousel cards, quick replies).
  - Use compact markdown-compatible lists: "-", 2-space nesting, no extra whitespace.
  - Use ASCII dashes (not Unicode bullets); client may render to HTML bullet lists.
end note
API -> Connect: SendMessage\n(ConnectionToken, ContentType='text/markdown', Content)
activate Connect
alt SendMessage OK
  Connect --> API: 200 OK (MessageId)
  deactivate Connect
  API -> DB: Update message\n(external_message_id = MessageId)
  activate DB
  DB --> API: OK
  deactivate DB
else SendMessage failed
  Connect --x API: Error / timeout
  deactivate Connect
  note right of API
    Message remains stored in DB for transcript continuity.
    Write-through failed.
  end note
end
API --> VA: 200 OK
deactivate API
deactivate VA
@enduml
```
**Actions:**
* `6/2` - Confirm with Neeth / Faisal if customer attributes need to be passed in here or at handover. And what attributes that should be, including naming conventions. Also if Customer IDs are just for the authorised customers.
  * Required contact attributes defined above.
  * Customer attributes passed on contact init.
  * Customer IDs including both owning and authorised customer IDs.

**Updates:**
* `23/2` - Confirmed all contact attributes, except for `platform`. Pending a conversation with @Shruti Khunte on E24 F04.
* `26/2` - Confirmed we're moving ahead with `platform` attribute.
* `9/3` - Incorporated additional failure handling based on updated requirements.
* `11/3` - Added additional MS-related contact attributes for analytics.
* `13/3` - Updated MS-related contact attributes after sync between @Joe Guinee and @Zayn Nguyen:
  * Renamed `msConversationId` -> `externalMessagingConversationId`
  * Renamed `msCustomerId` -> `externalMessagingCustomerId`
* `16/3` - Finalising all rich content -> plain text formats from designers.
* `17/3` - Finalised plain text form of rich content for Connect provided by Helen (Figma designs).
* `23/3` - Clarified rollback strategy for Contact creation and VA sessions.
* `24/3` - Confirmed with Leo Gui that we don't need to explicitly send a CLOSED state update during failed initialisation, as all sessions auto-expire after 4 days.
* `24/3` - Confirmed with Faisal that we don't supply null/empty values for contact attributes that don't apply; they should be omitted.
* `31/3` - Explicit note in sequence and SD on how to handle messages longer than Connect's message limit.
* `1/4` - Confirmed with Softphone team that we would provide markdown-compatible formatting for VA rich content, that they can parse and render cleanly in the Softphone. Use a content type of `text/markdown`.
* `1/4` - Confirmed with Leanne that VA links in the Softphone are treated as plain text.
* `22/4` - Moved from individual routing attributes (`product`, `action`) being added to Contact attributes, to grouping them together into a single JSON stringified `routingIntent` contact attribute.

---

## 5. Integration View

| ID | New / Existing | What does it do? | Type of Flow | Pattern or Query Type | Resource or endpoint | Link to Stargaze API/Events Specification | Comments or Special Requirements (e.g. Authorisation) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| INT-001 | NEW | Return exchanged token to propagate to VA for authenticated VA features | QUERY | N/A | `POST /v1/idp/oauth/token` | IDP Auth Tokens (v1.1) | N/A |

---

## 6. Monitoring and Logging Requirements
*Note: We have initial monitoring in-place in the Epic 1 observability design. We will finalise all of monitoring in Epic 3 and Epic 4 before prod, when the user journeys are documented.*

---

## 7. Design Decisions

| ID | Decision | Rationale | Status |
| :--- | :--- | :--- | :--- |
| DEC-01 | Simplify Conversation API states to `OPEN` \| `CLOSED` | We currently expose multiple conversation states to the client via the conversation model in the API:<br>• `INITIALIZING`: Connecting to provider<br>• `VA_ACTIVE`: Virtual assistant handling conversation<br>• `HANDOVER_IN_PROGRESS`: Transferring to Connect<br>• `QUEUED`: In Connect queue awaiting agent<br>• `AGENT_ACTIVE`: Agent handling conversation<br>• `CLOSED`: Conversation ended<br><br>As part of state transitions, these are pushed to the client via SSE. However, the client has no use for these, as there's no conditional logic on the client that hinges on these states, and state transitions are covered in system messages pushed to the client. The client simply needs to be aware if a conversation is either `OPEN` or `CLOSED`, in order to create new conversations if needed.<br><br>The only case could be made is that sending typing indicators when the conversation is VA assigned is redundant, as the VA doesn't consume them, but existing server-side handling and client rate limiting make this a non-issue. If it becomes an issue, we can potentially add a field to indicate whether the current handler is an agent or the VA.<br><br>Implementing this breaking change well in advance of go-live in epic 2 is recommended, as it avoids major versioning of the API. | CLOSED |

---

## 8. Changelog
* `24 Jan 2026` v01 - F01, F02 complete
* `04 Feb 2026` v02 - F03 complete