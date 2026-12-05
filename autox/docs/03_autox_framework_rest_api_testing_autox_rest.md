# 03 AutoX Framework - REST API Testing (`autox-rest`)

> **Info:** This page documents the `autox-rest` module of AutoX-Java (Maven `com.hungtran.qeautomation:autox-java-rest`, parent `com.hungtran.qeautomation:autox-java:0.0.0-SNAPSHOT`). All facts come from the repository source code. File paths are relative to the repository root. Diagrams are PlantUML, with a text description under each one.

---

## 1. Overview

`autox-rest` is the API-testing module of AutoX-Java. It gives a test team three things:
* A fluent wrapper around REST Assured (`com.hungtran.autox.rest.RestClient`). Each request is logged to SLF4J, Allure and ExtentReports.
* A script-less, keyword-driven Cucumber engine (package `com.hungtran.automation.restassured`). A spreadsheet or Cucumber DataTable describes the request, the validations and the extractions.
* Other protocol clients that share the same reporting and variable model: SOAP (`SoapClient`, NTLM), GraphQL (`ApiGraphQLImpl`), Kafka and Avro Kafka (`KafkaClient`, `AvroKafkaClient`), and a local mock HTTP server (`SimpleHttpServer`).

| Feature (from `autox-rest/README.md`) | Status in README |
| :--- | :--- |
| `RestClient` fluent API | IN PROGRESS |
| Script-less API testing (Cucumber + datasheet keywords) | MAINTAINED |
| Kafka / Avro Kafka | AVAILABLE |

### 1.1 Maven coordinates and key dependency versions
Source: `autox-rest/pom.xml` and the root `pom.xml`.

| Artifact | Version | Role |
| :--- | :--- | :--- |
| `com.hungtran.qeautomation:autox-java-rest` | `0.0.0-SNAPSHOT` (inherits parent) | This module |
| `com.hungtran.qeautomation:autox-java-commons` | `${autox.commons.version}` = `project.version` | `BootStrap` (Extent logger), `TestArtifacts`, `EnvProperties`, `DataUtil`, enrichers, `ValidationEngine` |
| `io.rest-assured:rest-assured`, `json-path` | 5.4.0 | HTTP engine and JSON/XML path |
| `io.qameta.allure:allure-rest-assured` | 2.24.0 (root pom allure version) | `AllureRestAssured` filter |
| `com.jayway.jsonpath:json-path` | 2.9.0 | JSON path in the script-less engine |
| `net.minidev:json-smart` | 2.6.0 | JSON parsing |
| `org.apache.httpcomponents.client5:httpclient5`, `httpcore5` | 5.2.1 | NTLM SOAP calls |
| `org.apache.kafka:kafka-clients` | 3.9.1 | Kafka client |
| `org.apache.avro:avro` | 1.11.4 | Avro records |
| `io.confluent:kafka-streams-avro-serde` | 8.0.0 | Schema-registry serialisers |
| `auto-sdk-analytics` | `300-SNAPSHOT` (`auto-sdk-commons` excluded) | Analytics |
| `org.testng:testng` | 7.9.0 | Test runner (root pom) |
| `maven-surefire-plugin` | `forkCount` 1, `reuseForks` false, `forkedProcessTimeoutInSeconds` 600 | Test execution |
| `jacoco-maven-plugin` | 0.8.12 | Coverage of the module itself |

The module targets Java 17. Snapshots publish to Artifactory repository `QE-AUTOSDK-build` and releases to `QE-AUTOSDK-release`. `autox-rest/Jenkinsfile.groovy` builds inside the HungTran docker image `sdk-docker-ui-test:2.4` from the `qe-autosdk-docker-build` registry and runs `mvn install / deploy` with `-DskipTests`.

---

## 2. C4 Level 1 and 2 - Context and Container

```plantuml
@startuml
title C4 Context - autox-rest in a consumer test project
skinparam componentStyle rectangle
left to right direction

component "QE engineer / CI pipeline" as QE
component "Consumer test project\nTestNG or Cucumber" as Suite
component "autox-rest JAR" as Rest
component "autox-commons JAR\nBootStrap, TestArtifacts, EnvProperties, DataUtil" as Commons
component "Service under test\nREST / SOAP / GraphQL" as SUT
component "Kafka broker + Schema Registry" as Kafka
database "target/allure-results" as Allure
database "Extent Report.html" as Extent
database "console, logs/app.log,\nsurefire TEST-*.xml" as Logs

QE --> Suite : mvn test
Suite --> Rest : qe().rest / step defs
Rest --> Commons : uses
Rest --> SUT : HTTP/HTTPS, mTLS, proxy
Rest --> Kafka : Kafka protocol
Commons --> Extent : HTML
Rest --> Allure : attachments
Rest --> Logs : SLF4J + System.out
@enduml
```

**Diagram description:** A consumer test project (TestNG or Cucumber) depends on the `autox-rest` JAR, which depends on `autox-commons`. `autox-rest` calls the system under test over HTTP(S), SOAP, GraphQL or Kafka. Each call produces three kinds of evidence: Allure results (filter plus HTML attachment), an Extent report entry (through `autox-commons` `BootStrap`), and log lines (SLF4J and the REST Assured `System.out` request log captured by Surefire).

| Container | Technology | Responsibility |
| :--- | :--- | :--- |
| **Consumer test project** | Java 17, TestNG 7.9 or Cucumber 7 | Owns the `Library` / `qe()` facade, the tests, `autox.properties` and the test data |
| **`autox-rest` JAR** | REST Assured 5.4.0, Allure, Kafka, Avro, `httpclient5` | Builds and sends requests, logs and reports them, and saves values into test artifacts |
| **`autox-commons` JAR** | ExtentReports, Cucumber, properties, validation engine | Shared run context: report logger, artifacts map, environment properties, datasheets |
| **Reports** | Allure results, Extent Spark HTML, logback | Evidence for humans and for coverage tooling |

> **Note — How `qe().rest` is exposed:** The framework does not ship a `qe()` entry point. The root `README.md` tells each consumer to write its own `Library` class. The reason given is that AutoX modules are separate JARs, and one entry point would pull every module's dependencies. `qe().rest` is a public field, not a method.

```java
// README.md - consumer-owned facade
public class Library {
    private static final ThreadLocal<Library> instance = ThreadLocal.withInitial(Library::new);
    public RestClient rest;
    public GUI gui;
    public AllureUtil log;

    // Add only modules you need
    public static Library qe() {
        return instance.get();
    }
}
```

---

## 3. C4 Level 3 - Components

```plantuml
@startuml
title Components inside autox-rest
skinparam componentStyle rectangle
top to bottom direction

package "Fluent API - com.hungtran.autox.rest" {
  component "RestClient" as RC
  component "mock.SimpleHttpServer" as MOCK
}

package "com.hungtran.autox.internal" {
  component "RestClientUtil\nvariable substitution, files, certs, Faker" as RCU
  component "ApiReportGenerator\n@Attachment HTML table" as ARG
  component "Constants\nCSS + JS strings" as CONST
}

package "com.hungtran.automation.restassured + stepdefinition" {
  component "ApiStepDefinitions" as SD
  component "ApiTestStepsProcessor" as PROC
  component "APIFactory / SOAPFactory" as FAC
  component "ApiRestImpl" as REST
  component "graphql.ApiGraphQLImpl" as GQL
  component "ApiConfigurationDetails" as CFG
  component "RestPayloadEnricher" as ENR
  component "ApiValidations" as VAL
  component "PerformanceValidator" as PERF
}

package "soap" {
  component "SoapClient" as SC
  component "ApiSoapImpl" as SIMPL
  component "HttpClientUtil NTLM" as HCU
}

package "kafka" {
  component "AutoXRESTLibrary ThreadLocal holders" as LIB
  component "KafkaClient" as KC
  component "AvroKafkaClient" as AKC
}

RC --> ARG
RC --> RCU
ARG --> CONST
SC --> HCU
SC --> RCU
SD --> PROC
PROC --> FAC
FAC --> REST
FAC --> GQL
FAC --> SIMPL
PROC --> CFG
CFG --> ENR
PROC --> VAL
REST --> PERF
LIB --> KC
LIB --> AKC
@enduml
```

**Diagram description:** The fluent path is `RestClient` plus two internal helpers: `RestClientUtil` for `{placeholder}` substitution, file loading and certificate paths, and `ApiReportGenerator` for the HTML request/response table, whose CSS and JS live in `Constants`. The script-less path starts at the Cucumber `ApiStepDefinitions`. `ApiTestStepsProcessor` dispatches each datasheet row by keyword. `APIFactory` picks the REST or GraphQL implementation, and `SOAPFactory` always returns `ApiSoapImpl`. `ApiConfigurationDetails` collects auth, headers, query and body, `ApiValidations` asserts and extracts, and `PerformanceValidator` checks response time. `SoapClient` and the Kafka clients are separate fluent clients. `AutoXRESTLibrary` holds the Kafka clients in ThreadLocals.

| Component | Source file | Responsibility |
| :--- | :--- | :--- |
| `RestClient` | `.../com/hungtran/autox/rest/RestClient.java` | Fluent builder around REST Assured, Allure/Extent/SLF4J reporting, saves response values to artifacts |
| `RestClientUtil` | `.../com/hungtran/autox/internal/RestClientUtil.java` | `substituteVariable`, `getBodyFromFile`, `getCertificateAbsolutePath`, random data (Faker `en-AU`) |
| `ApiReportGenerator` | `.../com/hungtran/autox/internal/ApiReportGenerator.java` | Renders the request/response HTML table, attaches it to Allure, and can write a standalone HTML file |
| `Constants` | `.../com/hungtran/autox/internal/Constants.java` | Inline CSS and JS (toggle, copy, JSON/XML pretty-print) for the HTML table |
| `AutoXRESTLibrary` | `.../com/hungtran/autox/AutoXRESTLibrary.java` | ThreadLocal accessors `kafkaClient()`, `avroKafkaClient()`, `cleanup()` |
| `ApiStepDefinitions` | `.../com/hungtran/qeautomation/stepdefinition/ApiStepDefinitions.java` | Cucumber glue for script-less API tests (`@API` hooks) |
| `ApiTestStepsProcessor` | `.../com/hungtran/automation/restassured/ApiTestStepsProcessor.java` | Keyword switch over `ValidAPIKeywords` |
| `ApiRestImpl` / `ApiGraphQLImpl` / `ApiSoapImpl` | `.../restassured`, `.../graphql`, `.../soap` | Implementations of `ApiOperations` / `SoapOperations` |
| `SoapClient` | `.../com/hungtran/autox/soap/SoapClient.java` | Fluent SOAP client, with optional NTLM through `httpclient5` |
| `KafkaClient`, `AvroKafkaClient` | `.../com/hungtran/autox/kafka/` | Produce, consume and assert on Kafka messages (String, JSON, Avro `GenericRecord`) |
| `SimpleHttpServer` | `.../com/hungtran/autox/rest/mock/SimpleHttpServer.java` | JDK `HttpServer` on port 8080 used by the module's own tests |

---

## 4. The `RestClient` wrapper

### 4.1 Construction and state
`RestClient` is a stateful wrapper around one REST Assured `RequestSpecification`. It is created with `given()` and reset to a fresh `given()` after every send. The last `Response` is kept so that the `save*ToArtifact` methods can read it.

```java
// RestClient.java - fields and constructor
public class RestClient {
    private RequestSpecification request;
    private String requestMethod;
    private Response response;
    private boolean relaxedHTTPSValidation = false;

    public RestClient() {
        this.request = given();
        log.info("Initializing RestClient");
    }
}
```

### 4.2 Request builder API
Every builder method returns `this`. String inputs go through `RestClientUtil.substituteVariable` (section 5) before they are applied to the spec.

| Method | What it does (from the code) |
| :--- | :--- |
| `setBaseUri(String)`, `setBasePath(String)` | Applies substituted URI and path to `this.request` |
| `setFollowRedirects(boolean)` | `request.config(RestAssuredConfig.config().redirect(redirectConfig().followRedirects(b)))` |
| `setProxy(String host, int port)` | `request.proxy(host, port)` |
| `logAll()` | `request.log().all()`. REST Assured logs the full request to `System.out` when it is sent (section 6) |
| `filter(Filter)` | Adds any REST Assured `Filter` (extension point for OpenAPI validation, auth signing, custom logging) |
| `setCertificate(String certFilePath, String password)` | `@Step`. `request.keyStore(getCertificateAbsolutePath(path), password)`, with the path resolved under `src/test/resources`. This is the client certificate for mTLS |
| `withRelaxedHTTPSValidation()` | Sets a flag. The send step then adds `.relaxedHTTPSValidation()` |
| `setHeader(String, Object)`, `setHeader(Map<String, Object>)` | Headers, after substitution |
| `setQueryParam(String, Object)`, `setQueryParam(Map<String, String>)` | Query parameters, after substitution |
| `setFormParams(Map)` | Form parameters, after substitution |
| `setContentType(ContentType)` | `request.contentType(type)` |
| `setBody(String)` | Body string after substitution (JSON-aware, XML-aware or plain) |
| `setBodyFromPath(String)` | Reads a file relative to `src/test/resources` (`getBodyFromFile`), then substitutes variables |
| `setRequest(RequestSpecification)` | Replaces the internal spec, so consumers can pass in their own REST Assured spec |
| `get()`, `post()`, `put()`, `delete()`, `patch()` | Each calls `send("VERB")` and returns `io.restassured.response.Response` |
| `saveResponseDataToArtifact(name, jsonPath)` | `TestArtifacts.instance.artifacts().put(name, response.jsonPath().get(jsonPath))` |
| `saveResponseHeaderToArtifact(name, header)` | Saves the header value. Throws `RuntimeException("Header '%s' not found in response")` if it is missing |
| `saveResponseBodyToArtifact(name)` | Saves `response.body().asPrettyString()` |

### 4.3 The send pipeline

```java
// RestClient.java - send (abridged, lines 201-245)
@Step("Send HTTP Request {0}")
private Response send(String method) {
    QueryableRequestSpecification queryRequest = SpecificationQuerier.query(this.request);
    long startTime = System.currentTimeMillis();
    log.info("Sending {} request to {}{}", method, queryRequest.getBaseUri(), queryRequest.getBasePath());
    try {
        this.requestMethod = method.toUpperCase();
        RequestSpecification request;
        if (!this.relaxedHTTPSValidation) request = given(this.request).filter(new AllureRestAssured());
        else request = given(this.request).relaxedHTTPSValidation().filter(new AllureRestAssured());
        switch (this.requestMethod) { case "GET": this.response = request.get(); break; /* POST, PUT, DELETE, PATCH */ }
        String content = ApiReportGenerator.generateReportTable(this.request, this.response, this.requestMethod);
        BootStrap.getInstance().getLogger().log(Status.INFO, content);
        logResponseDetails(this.response, queryRequest); // status + correlation id
        log.info("API Response Time : {}", calculateElapsedTime(startTime));
        this.request = given(); // reset request object after http request is made
        return this.response;
    } catch (Exception e) {
        throw new RuntimeException(String.format("HTTP '%s' request failed. Reason %s", method, e.getMessage()), e);
    }
}
```

> **Info — Design choice:** `RestClient` returns the raw REST Assured `Response`. Assertions are the consumer's job, using `response.then()...` Hamcrest matchers or AssertJ. Status and body checks are not wrapped in the framework.

---

## 5. Variable substitution

`RestClientUtil.substituteVariable(String)` runs on `baseUri`, `basePath`, headers, query params, form params and bodies (also documented in `autox-rest/doc/VARIABLE_SUBSTITUTION.md`).
1. Try to parse the input as JSON. If that works, substitute string values recursively and re-serialise.
2. Otherwise, if the input starts with `<` and ends with `>`, treat it as XML and substitute text and attributes.
3. Otherwise, run a plain regex replace with `\{([^}]+)\}`.

| Placeholder | Resolved from |
| :--- | :--- |
| `{ds.columnName}` | `DataUtil.getTestData("columnName")`, the current datasheet row (for example `DataUtil.configureInputData("testdata/rest/input_data.csv", "TC100")`) |
| `{random.type}` | Faker with locale `en-AU`. Types: `firstname`, `lastname`, `fullname`, `email` (test domains), `phone` (`04xxxxxxxx`), `address`, `city`, `state`, `postcode`, `country` (`Australia`), `company`, `uuid`, `number`, `date` |
| `{anyKey}` | A case-insensitive map that merges `TestArtifacts.instance.artifacts()` and all `EnvProperties`. Environment-specific keys such as `sit4.restapi.baseURL` are handled by `isEnvironmentSpecificKey` / `getEnvKeyWithoutEnvName` |
| Unknown key | Left unchanged in the output |

```java
// Substitution in use (adapted from RestClientApiTests)
TestArtifacts.instance.artifacts().put("customerId", "878987"); // saved by an earlier step
new RestClient()
    .setBaseUri("{baseUri}")                                    // from autox.properties
    .setBasePath("/api/get-customers/{customerId}")
    .get();
```

---

## 6. Logging and reporting

Each `RestClient` request writes to several channels. Endpoint-coverage tooling reads the SLF4J lines and the REST Assured request log, so their exact format matters.

| Channel | Produced by | Content | Where it lands |
| :--- | :--- | :--- | :--- |
| **Allure HTTP step** | `new AllureRestAssured()` filter, added on every send | Request and response attachments (`allure-rest-assured` format) | `target/allure-results` (`allure.results.directory`) |
| **Allure HTML table** | `ApiReportGenerator.generateReportTable` (`@Attachment("API Details")`) | Two-column HTML table: Method, URI, Headers, Request Body / Status Code, Headers, Response Body | `target/allure-results` |
| **Extent report** | `BootStrap.getInstance().getLogger().log(Status.INFO, content)` | The same HTML table | Extent Spark HTML at `extent.report.path` (default `Report.html`) |
| **SLF4J (logback)** | `@Slf4j` in `RestClient` | Four fixed message templates, listed below | Console, `logs/app.log`, Surefire output |
| **REST Assured request log** | `logAll()`, which calls `request.log().all()` | Method, URI, proxy, params, headers, cookies, multiparts, body | `System.out`, captured into Surefire `TEST-*.xml` / `*-output.txt` |

### 6.1 Exact SLF4J message templates

```text
// RestClient log lines (in order of emission)
Initializing RestClient
Sending {method} request to {baseUri}{basePath}
API Response - Status Code: {statusCode}, Correlation ID: {correlationId}
API Response Time : {N Milliseconds | N.NNN Seconds}
```

The module's test logback configuration logs `com.hungtran` at `INFO` with these patterns:

```text
// Log patterns
console : %d{HH:mm:ss.SSS} [%t] %-5level %logger{36} - %msg%n
file    : logs/app.log    %d %p %c{1} [%t] %m%n
```

Example console line:
`10:42:13.517 [main] INFO  com.hungtran.autox.rest.RestClient - Sending POST request to http://localhost:8080/api/create-customer`

### 6.2 Correlation ID resolution
1. Check the response headers in this order: `X-CorrelationID`, `x-correlation-id`, `correlation-id`, `x-request-id`, `request-id`, `x-trace-id`, `trace-id`, `x-correlationid`.
2. If none is found, or the value is the zero UUID `00000000-0000-0000-0000-000000000000`, check the same names in the request headers, ignoring case.
3. If still not found, log `N/A`.

### 6.3 What `logAll` prints
`logAll()` registers REST Assured's `RequestLoggingFilter` (`LogDetail.ALL`) on the base spec. `send()` wraps that spec with `given(this.request)`, so the filter runs when the request is sent. It prints this block to `System.out`:

```text
// REST Assured LogDetail.ALL request block (standard REST Assured format)
Request method: POST
Request URI:    http://localhost:8080/api/create-customer
Proxy:          <none>
Request params: <none>
Query params:   <none>
Form params:    <none>
Path params:    <none>
Headers:        Accept=*/*
                Content-Type=application/json
Cookies:        <none>
Multiparts:     <none>
Body:
{ ... }
```

> **Note — Coverage-tooling notes:**
> * Coverage tooling that parses Surefire output should key on `Request method:` and `Request URI:` (from `logAll`) and on `Sending {method} request to` (always emitted).
> * Without `.logAll()`, only the SLF4J lines and the Allure/Extent attachments exist. The full request block is not printed.
> * Credentials in headers are printed as they are. Consumers must not log real tokens.
> * The response is not logged to `System.out`. Response status appears only in the SLF4J `API Response - Status Code` line and in the HTML table.

### 6.4 HTML report table
`ApiReportGenerator.generateReportTable` uses `SpecificationQuerier` to read URI, method and headers. It renders a two-column table with toggle and copy buttons. An empty request body shows `"No Request body"` and an empty response body shows `"No body"`. The JS in `Constants.JS` pretty-prints JSON and XML; the XML formatter uses jQuery. `generateHtmlReportFile(spec, resp, method, fileName, pageTitle)` writes the same table as a standalone HTML file. A screenshot is at `autox-rest/doc/img/scr_report.png`.

```plantuml
@startuml
title Sequence - test code to report
participant "Test (TestNG/Cucumber)" as T
participant "RestClient" as RC
participant "RestClientUtil" as U
participant "REST Assured" as RA
participant "AllureRestAssured" as AL
participant "Service under test" as SUT
participant "ApiReportGenerator" as AR
participant "SLF4J / System.out" as LG
participant "BootStrap Extent logger" as EX

T -> RC : qe().rest.setBaseUri("{baseUri}").setBasePath(..).setBody(..).logAll()
RC -> U : substituteVariable(each input)
U -> RC : resolved values (ds., random., artifacts, env props)
T -> RC : post()
RC -> LG : "Sending POST request to {baseUri}{basePath}"
RC -> RA : given(spec).filter(new AllureRestAssured()).post()
RA -> AL : filter chain
AL -> LG : RequestLoggingFilter prints request block (logAll)
AL -> SUT : HTTP request
SUT -> AL : HTTP response
AL -> RA : Allure request/response attachments
RA -> RC : Response
RC -> AR : generateReportTable(spec, response, "POST")
AR -> RC : HTML (also an Allure @Attachment "API Details")
RC -> EX : log(Status.INFO, html)
RC -> LG : "API Response - Status Code: 201, Correlation ID: ..."
RC -> LG : "API Response Time : 85 Milliseconds"
RC -> RC : request = given() (reset)
RC -> T : Response
T -> T : response.then().statusCode(201) / saveResponseDataToArtifact(..)
@enduml
```

**Diagram description:** The test builds the request through `qe().rest`. Each input is resolved by `RestClientUtil`. On `post()`, `RestClient` logs the `"Sending"` line, then REST Assured runs the filter chain: the `logAll` request filter prints to stdout and `AllureRestAssured` records attachments. After the response returns, `ApiReportGenerator` produces the HTML table, which goes into Allure as an attachment and into the Extent report through `BootStrap`. `RestClient` logs the status, correlation ID and elapsed time, resets the spec and returns the `Response` for the test to assert.

---

## 7. Response handling and assertions

| Need | How `autox-rest` supports it |
| :--- | :--- |
| **Status, body and header assertions** | Native REST Assured on the returned `Response`: `response.then().assertThat().statusCode(200).body("name", is("x"))` |
| **Reuse a value in a later request** | `saveResponseDataToArtifact(name, jsonPath)`, `saveResponseHeaderToArtifact` or `saveResponseBodyToArtifact`, then `{name}` in a later request |
| **Script-less validation** | Keyword `RESPONSE_VALIDATE` with element `STATUS_CODE` or `ASSERT` (full body), checked by `ValidationEngine.validate(ElementValidationDetails)` |
| **Script-less extraction** | Keyword `RESPONSE_EXTRACT` with `CAPTURE(name)`. Uses `JsonPath` or `XmlPath` depending on content type and stores the value in `TestArtifacts` |
| **Response time** | `PerformanceValidator`: properties `captureperformance.metrics` and `expectedresponseTime.<sheetName>`, compared with `response.getTime()` |

> **Warning — Gaps:** Not implemented: the source has no JSON Schema or XSD validation helper, no timeout configuration and no retry (a search of the `rest`, `internal` and `restassured` packages for `schema`, `timeout` and `retry` finds nothing). Consumers can add these themselves: REST Assured `matchesJsonSchemaInClasspath` (`json-schema-validator` from Artifactory), an OpenAPI validation filter through `filter(Filter)`, `HttpClientConfig` timeouts through `setRequest(spec)`, and Awaitility for polling.

---

## 8. Filters, SSL, proxy, mTLS and redirects

| Concern | Fluent `RestClient` | Script-less engine |
| :--- | :--- | :--- |
| **Filters** | `filter(Filter)`. `AllureRestAssured` is always added | None |
| **Trust all certificates** | `withRelaxedHTTPSValidation()` (scoped to the request) | Global `RestAssured.useRelaxedHTTPSValidation()` when no SSL key is configured |
| **Client certificate (mTLS)** | `setCertificate(path, password)` -> `keyStore`, path under `src/test/resources` | Keyword `SSL_AUTH` (`location`, `password`) sets the global `RestAssured.authentication = certificate(<JVM cacerts>, <default store password>, user.dir+location, pwd, ...)` |
| **Proxy** | `setProxy(host, port)` (scoped to the request) | `<env>.<api>.UseProxy=true` sets JVM `http(s).proxyHost/Port` from `api.proxyHost` / `api.proxyPort` |
| **Redirects** | `setFollowRedirects(boolean)` via `RedirectConfig` | Default |
| **Auth** | Headers, set by the consumer | Keyword `AUTHORIZATION`: `USERNAME` and `PASSWORD` (Basic, base64 built by the framework), `BEARER_TOKEN` (prefixed `"Bearer "`), or a raw token |

---

## 9. Script-less keyword engine

This engine predates `RestClient` and is the `"MAINTAINED"` path in the README. Cucumber scenarios tagged `@API` drive it.

| Step (`ApiStepDefinitions`) | Behaviour |
| :--- | :--- |
| `@Before("@API")` | Sets the default `apiToUse` to `restful` |
| `I initialize the test config for "x"` | Sets `RestAssured.baseURI = property(<envToUse>.<x>.baseURL)` and `RestAssured.config = null`, and applies the optional proxy |
| `I switch to api engine "x"` | `restful`, `graphql` or `soap` |
| `I read payload and execute "sheet" and test steps from "path"` | `DataSourceUtilities.getTestStepsFromDatasource` |
| `I read payload and execute below test steps for "x"` | The steps come from a Cucumber DataTable |
| `@After("@API")` | On failure, prints artifacts and reports through `TestResultReporter` |

Processing order: `RandomValuesEnricher`, then `ApiTestElementGenerator` (rows become `ApiTestElement`), then the enrichers (`RestPayloadEnricher`, `Random`, `CustomFunctionEnricher`), then `ApiTestStepsProcessor.process()`.

| Datasheet column | `ApiTestElement` field | Meaning |
| :--- | :--- | :--- |
| `Test step description` | `testStepDesc` | Free text for the report |
| `RepoPage` | `apiTaskType` | Keyword from `ValidAPIKeywords` |
| `ElementName` | `apiAttribute` | Sub-key (for example `BEARER_TOKEN`, `STATUS_CODE`, `BODY_LOCATION`) |
| `ElementValue` | `apiStepValue` | Value, which may contain placeholders |

`ValidAPIKeywords`: `AUTHORIZATION`, `QUERY_PARAM`, `HEADER`, `BODY`, `GET`, `POST`, `PUT`, `DELETE`, `PATCH`, `RESPONSE_VALIDATE`, `RESPONSE_EXTRACT`, `SSL_AUTH`, `RESPONSE_BODY`, `SOAP_REQUEST`, `SOAP_REQUEST_WITH_AUTH`.

```text
// Illustrative datasheet shape (column semantics = ApiTestElement)
| Test step description | RepoPage          | ElementName   | ElementValue                   |
| Set bearer token      | AUTHORIZATION     | BEARER_TOKEN  | {accessToken}                  |
| Set header            | HEADER            | Content-Type  | application/json               |
| Load body             | BODY              | BODY_LOCATION | payloads/createCustomer.json   |
| Call endpoint         | POST              | endpoint      | /api/create-customer           |
| Check status          | RESPONSE_VALIDATE | STATUS_CODE   | 201                            |
| Capture id            | RESPONSE_EXTRACT  | id            | CAPTURE(customerId)            |
```

---

## 10. Other clients in the module

| Client | API surface | Notes |
| :--- | :--- | :--- |
| `SoapClient` | `setEndpoint`, `setSoapAction`, `setRequestBody`, `setRequestBodyFromFile(path[, vars])`, `setHeaders`, `withNTLMAuth(domain, user, pwd)`, `sendHttpRequest`, `save*ToArtifact(xmlPath)` | NTLM goes through `HttpClientUtil.sendNtlmSoapRequest` (`httpclient5`). Otherwise a REST Assured POST with `text/xml` |
| `ApiGraphQLImpl` | `postRequest` only | Wraps the payload as `{"query": payload}` and uses relaxed HTTPS. Other verbs throw. `ValidGraphQLKeywords`: `BODY`, `POST`, `RESPONSE_VALIDATE`, `RESPONSE_EXTRACT` |
| `KafkaClient` | `configure(configKey)`, `withSSL()`, `withHeaders`, `produce(..)`, `produceGenericRecord`, `consume(Duration...)`, `assertThat(jsonPath, predicate, desc, softAssert...)`, `assertHeaderValue`, `createTopic`, `waitForTopic`, `close` | Properties `<configKey>.kafka.topic|bootstrapServers|schema.registry.url|groupId|keySerializer|valueSerializer|ssl.*`. SSL stores live under `src/test/resources` |
| `AvroKafkaClient` | `configure()`, `produce(topic, keySchema, keyJsonPath, valueSchema, valueJsonPath)`, `getConsumedMessages(topic[, class][, timeout])` | Reads the standard Kafka config names, with defaults |
| `SimpleHttpServer` | `start()`, `stop()` | Port 8080. `/api/get-customers` serves `mockresponses/customers.json`. `/api/create-customer` returns 201 with an `id` |

---

## 11. Configuration properties

Properties are read through `autox-commons` `AutoXCommonLibrary.properties(key)` / `EnvProperties` from `autox.properties` and the `<envToUse>` environment file. Values below are the module's own test defaults. No secrets are shown.

| Key | Used by | Example / default |
| :--- | :--- | :--- |
| `envToUse` | Environment selection | `sit4` |
| `apiToUse` | Script-less engine type | `restful` (`graphql`, `soap`) |
| `baseUri`, `basePath`, `contentType` | Placeholders in `RestClient` tests | `http://localhost:8080`, `/api/create-customer` |
| `<env>.<api>.baseURL` | Script-less `initialize the test config` | `sit4.restapi.baseURL` |
| `<env>.<api>.UseProxy`, `api.proxyHost`, `api.proxyPort` | Script-less proxy | `true` / host / port |
| `captureperformance.metrics`, `expectedresponseTime.<sheet>` | `PerformanceValidator` | `true` / ms |
| `<configKey>.kafka.*` | `KafkaClient` | see section 10 |
| `extent.report.path`, `extent.offlineMode` | `autox-commons` `BootStrap` | `Report.html` |
| `allure.results.directory` (`allure.properties`) | Allure | `target/allure-results` |
| `App_ID`, `Qtest_project_name`, `Asset_Team` | Analytics / Test metadata | project values |

---

## 12. C4 Level 4 - Class diagram

```plantuml
@startuml
title Key classes and signatures

class RestClient {
  -request : RequestSpecification
  -requestMethod : String
  -response : Response
  -relaxedHTTPSValidation : boolean
  +setBaseUri(String) : RestClient
  +setBasePath(String) : RestClient
  +setHeader(String, Object) : RestClient
  +setHeader(Map<String, Object>) : RestClient
  +setQueryParam(String, Object) : RestClient
  +setFormParams(Map) : RestClient
  +setContentType(ContentType) : RestClient
  +setBody(String) : RestClient
  +setBodyFromPath(String) : RestClient
  +setCertificate(String, String) : RestClient
  +setProxy(String, int) : RestClient
  +withRelaxedHTTPSValidation() : RestClient
  +filter(Filter) : RestClient
  +setFollowRedirects(boolean) : RestClient
  +logAll() : RestClient
  +setRequest(RequestSpecification) : RestClient
  +get() : Response
  +post() : Response
  +put() : Response
  +delete() : Response
  +patch() : Response
  +saveResponseDataToArtifact(String, String) : RestClient
  +saveResponseHeaderToArtifact(String, String) : RestClient
  +saveResponseBodyToArtifact(String) : RestClient
  -send(String) : Response
}

class RestClientUtil {
  +{static} substituteVariable(String) : String
  +{static} getBodyFromFile(String) : String
  +{static} getCertificateAbsolutePath(String) : String
}

class ApiReportGenerator {
  +{static} generateReportTable(RequestSpecification, Response, String) : String
  +{static} generateHtmlReportFile(RequestSpecification, Response, String, String, String) : void
}

interface ApiOperations {
  +getRequest(ApiConfigurationDetails) : Response
  +postRequest(ApiConfigurationDetails) : Response
  +putRequest(ApiConfigurationDetails) : Response
  +patchRequest(ApiConfigurationDetails) : Response
  +deleteRequest(ApiConfigurationDetails) : Response
}

class APIFactory {
  +{static} getCurrentApi(String) : ApiOperations
}

class ApiRestImpl
class ApiGraphQLImpl

class ApiTestStepsProcessor {
  +process() : void
}

class BootStrap {
  +{static} getInstance() : BootStrap
  +getLogger() : ExtentTest
}

class TestArtifacts {
  +{static} instance : TestArtifacts
  +artifacts() : Map
}

RestClient ..> ApiReportGenerator
RestClient ..> RestClientUtil
RestClient ..> BootStrap
RestClient ..> TestArtifacts
ApiOperations <|.. ApiRestImpl
ApiOperations <|.. ApiGraphQLImpl
ApiTestStepsProcessor ..> APIFactory
APIFactory ..> ApiOperations
@enduml
```

**Diagram description:** `RestClient` depends on `RestClientUtil` for substitution, `ApiReportGenerator` for the HTML evidence, and two `autox-commons` singletons: `BootStrap` (thread-local Extent logger) and `TestArtifacts` (thread-local HashMap of saved values). In the script-less engine, `ApiOperations` is the strategy interface (REST and GraphQL implementations), `APIFactory` chooses the implementation, and `ApiTestStepsProcessor` drives it. `BootStrap` and `TestArtifacts` live in `autox-commons` (`core.engine` and `com.hungtran.qeautomation.sdk.root`).

---

## 13. Consumer usage example

```java
// TestNG consumer test (pattern from RestClientApiTests and README.md)
import static com.example.Library.qe; // consumer-owned facade (section 2)
import static org.hamcrest.Matchers.*;

public class CreateCustomerTest {
    @Test
    public void givenValidCustomer_whenCreate_thenReturn201() {
        DataUtil.configureInputData("testdata/rest/input_data.csv", "TC100"); // enables {ds.*}

        Response response = qe().rest
            .setBaseUri("{baseUri}")                                           // autox.properties
            .setBasePath("/api/create-customer")
            .setContentType(ContentType.JSON)
            .setHeader("x-correlation-id", "{random.uuid}")
            .setBodyFromPath("payloads/createCustomer.json")                   // contains {ds.firstName}
            .logAll()                                                          // full request block to stdout
            .post();

        response.then().assertThat().statusCode(201).body("id", notNullValue());
        qe().rest.saveResponseDataToArtifact("customerId", "id");

        qe().rest.setBaseUri("{baseUri}")
            .setBasePath("/api/get-customers/{customerId}")
            .logAll()
            .get()
            .then().statusCode(200);
    }
}
```

---

## 14. Rebuild from scratch

### 14.1 Ordered steps
1. Create a Maven module `autox-java-rest` on Java 17, depending on `rest-assured` 5.4.0, `allure-rest-assured`, `slf4j`/`logback`, and your commons module. Get every dependency from HungTran Artifactory only.
2. In commons, provide a thread-local artifacts map (`TestArtifacts`), a properties reader with environment overlay (`EnvProperties`), a datasheet reader (`DataUtil`) and a report logger singleton (`BootStrap` with `ThreadLocal<ExtentTest>`).
3. Write `RestClientUtil.substituteVariable`: JSON-aware, then XML-aware, then regex; resolve `ds.`, `random.`, then artifacts and properties ignoring case; leave unknown keys unchanged.
4. Write `RestClient` around one `RequestSpecification`: fluent setters that substitute, `logAll() = log().all()`, `filter()`, `setCertificate() = keyStore()`, and a relaxed-HTTPS flag.
5. Write `send()`: log `"Sending"`, wrap with `given(spec).filter(new AllureRestAssured())`, call the verb, build the HTML evidence, log status, correlation ID and time, reset the spec, and wrap failures in a `RuntimeException`.
6. Write `ApiReportGenerator` with `@Attachment(type="text/html")` and push the same HTML to the Extent logger.
7. Add `save*ToArtifact` helpers so later requests can chain values through placeholders.
8. Document the consumer `Library` / `qe()` ThreadLocal facade. Do not put it in the framework.
9. Optional: add the keyword engine (`ValidAPIKeywords`, strategy `ApiOperations` + factory, enrichers, validations), then SOAP, GraphQL and Kafka clients that follow the same pattern.
10. Add a local mock server (JDK `HttpServer`) and self-tests that run without network access.

### 14.2 Minimal class set

| Class | Minimum responsibility |
| :--- | :--- |
| `RestClient` | Builder, send, evidence, artifact save |
| `RestClientUtil` | Placeholders, file loading, certificate path |
| `ApiReportGenerator` + `Constants` | HTML evidence |
| `TestArtifacts`, `EnvProperties`, `BootStrap` (commons) | Run context |
| Consumer `Library` | ThreadLocal facade exposing `rest` |

### 14.3 Design decisions and trade-offs

| Decision | Benefit | Cost |
| :--- | :--- | :--- |
| **Wrap REST Assured instead of replacing it** | Full REST Assured power through `setRequest`, `filter` and the raw `Response` | Two ways to do things, and REST Assured version lock-in |
| **Return the raw `Response` and let the test assert** | No assertion DSL to maintain | No built-in schema or contract checks |
| **Placeholder substitution on every input** | Data-driven tests with no string concatenation | Can collide with literal braces. JSON re-serialisation may reorder keys |
| **Evidence to Allure, Extent and SLF4J** | Works with either report stack | HTML lives in Java strings, and the JS depends on jQuery |
| **Stateful client, reset after each send** | Short fluent chains | Not thread-safe without the consumer's `ThreadLocal` |
| **Consumer-owned `qe()` facade** | Consumers only pull the modules they use | Every project rewrites the same few lines |

### 14.4 Extension points
* `filter(Filter)`: OpenAPI or contract validation, request signing, custom coverage logging.
* `setRequest(RequestSpecification)`: inject a prepared spec (timeouts via `HttpClientConfig`, custom `ObjectMapper`).
* **New script-less protocols:** implement `ApiOperations` and register it in `APIFactory`; add a keyword to `ValidAPIKeywords`.
* **New placeholder sources:** extend `substituteVariable` or put values in `TestArtifacts`.
* **Report format:** change `Constants` CSS/JS or replace `ApiReportGenerator`.

### 14.5 Pitfalls found in the current code
* The script-less engine changes global REST Assured state (`baseURI`, `authentication`, relaxed HTTPS, `config = null`) and JVM proxy system properties. This leaks between tests and is unsafe in parallel runs.
* `RestClient` holds mutable state. Share it across threads only through a per-thread holder.
* `ApiStepDefinitions` keeps `sheetname` in a static field, which is not thread-safe.
* The script-less mTLS path uses the JVM default `cacerts` and its default store password as the truststore.
* `ApiRestImpl` sends `Authorization: No Token` when no token is configured, and prints the Basic auth header with `System.out`. Do not copy either behaviour.
* `set(String)` duplicates `setBaseUri`.
* `SoapClient.logAll()` throws a `NullPointerException` because its `request` field is never initialised.
* There are no timeouts or retries, so a hung endpoint blocks until the Surefire fork timeout (600 s).
* A commented-out test in the module contains hard-coded client credentials. A rebuild must keep secrets out of source and use a vault or CI secret store.
* `RestClientUtil` contains a stray `main()` method. Remove it from library code.