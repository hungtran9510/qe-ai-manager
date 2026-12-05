# 01 AutoX Framework - Architecture Overview (C4 Context and Container)

> **Info:** This page is the entry point of a seven-page series that reverse-engineers the AutoX Java test automation framework (repository `QE/autox-java`) so a team can understand it and rebuild it from scratch. It covers the whole repository at C4 Level 1 (System Context) and Level 2 (Container). Pages 02 to 07 go down to Component and Code level per module. Every statement here is taken from the source code, poms and docs in the repository.

---

## 1. Purpose and audience

AutoX Java is a Java 17 library set for functional test automation across several channels: web browsers, REST/SOAP/GraphQL APIs, Kafka, databases, IBM 3270 mainframes, mobile apps (Perfecto) and Windows desktop applications. It is not a runnable application and not a project template. It ships as independent JAR artifacts (Maven group `com.hungtran.qeautomation`) that a consumer test project adds as dependencies. The README describes it as *"shipped as JAR dependencies for use in existing Java projects"* and points to the template project `QE/autox-java-testng-template` for full working examples.

| Audience | What they use AutoX for |
| :--- | :--- |
| **Test engineers in delivery squads** | Write TestNG (or Cucumber / JUnit 5) tests that call AutoX through a project-local `qe()` facade. |
| **QE platform team (framework maintainers)** | Maintain the modules, release them in lockstep to HungTran Artifactory, and own the EQE reporting integration. |
| **Engineering leads / dashboards** | Consume per-test execution metrics that AutoX listeners publish to the EQE metrics service. |

### Design goals visible in the code and README
* **Use only what you need:** each channel is a separate JAR so a REST-only microservice project does not pull Selenium, Appium or mainframe dependencies.
* **One entry point per test project:** a thread-safe `Library.qe()` facade, *"similar to NABX/AutoX Node"*.
* **Configuration by properties file:** `autox.properties` plus environment overlays, user-home secrets and `-D` overrides.
* **Reporting built in:** Allure steps, Extent reports, and automatic metrics publishing to the EQE dashboard through TestNG/JUnit listeners registered with Java `ServiceLoader`.

---

## 2. C4 Level 1 - System Context

The system in scope is **"AutoX Java"** (the libraries) running inside a consumer test project's JVM. 

**Diagram description:** A test engineer writes a test project that depends on AutoX Java; the project runs locally or on a CI agent (Jenkins in the repository, Harness for consumers); AutoX drives the systems under test (web apps through browsers, APIs, Kafka, databases, mainframe, mobile and desktop apps); it reads artifacts and certificates from HungTran Artifactory at build time; and it writes Allure/Extent/Surefire reports locally and posts execution metrics to the EQE metrics service. Optional integrations include qTest, AWS S3, Perfecto cloud, Jenkins REST and e-mail/FTP utilities.

```plantuml
@startuml
title C4 Context
skinparam componentStyle rectangle
left to right direction

component "Consumer test project\nTestNG / Cucumber / JUnit5" as proj
actor "Test engineer" as tester
component "AutoX Java libraries\ncom.hungtran.qeautomation:autox-java-*" as autox
actor "CI agent\nJenkins / Harness" as ci

component "REST, SOAP, GraphQL APIs" as api
component "Web apps via Edge/Chrome/Firefox/IE\nor Perfecto VM" as web
component "Kafka + Schema Registry" as kafka
database "PostgreSQL / Oracle / MariaDB" as db
component "Windows desktop apps" as desk
component "Mobile devices on Perfecto cloud" as mob
component "IBM 3270 mainframe" as mf

component "EQE metrics service\nNABServ" as eqe
component "Allure / Extent / Surefire reports" as rep
database "HungTran Artifactory\nQE-AUTOSDK-build / release" as art
component "qTest, AWS S3, Jenkins REST, SMTP, FTP" as ext

ci --> proj : runs
tester --> proj : writes tests, runs mvn/gradle
proj --> autox : depends on
autox --> web : Selenium WebDriver
autox --> kafka : kafka-clients + Confluent Avro
autox --> api : REST Assured / HttpClient5
autox --> mf : wc3270 -httpd REST, ZTI via PowerShell
autox --> db : JDBC
autox --> mob : Appium java-client
autox --> desk : AutoIt, UIA, WinAppDriver, Sikuli, SAP GUI
autox --> eqe : HTTPS POST execution metrics
autox ..> ext : optional
autox --> rep : writes
art --> proj : resolves JARs
@enduml
```

### 2.1 External systems and how AutoX reaches them

| External system | Role | Integration point in code |
| :--- | :--- | :--- |
| **Web application** | System under test | `com.hungtran.automation.web.DriverFactory` creates Edge, Chrome, Firefox, IE or Perfecto VM drivers (`EdgeDriverImpl`, `ChromeDriverImpl`, `FireFoxDriverImpl`, `IEDriverImpl`, `PerfectoVMImpl`). Selenium 4.37.0. |
| **HTTP APIs (REST, SOAP, GraphQL)** | System under test | `com.hungtran.autox.rest.RestClient` (REST Assured 5.4.0, adds `AllureRestAssured` filter), `com.hungtran.autox.soap.*`, `com.hungtran.autox.graphql.ApiGraphQLImpl`. |
| **Kafka and Schema Registry** | System under test / event source | `com.hungtran.autox.kafka.KafkaClient`, `AvroKafkaClient` (`kafka-clients` 3.9.1, Avro 1.11.4, Confluent `kafka-streams-avro-serde` 8.0.0). |
| **Relational databases** | System under test / data setup | `com.hungtran.autox.postgres.PostgresClient`; drivers for PostgreSQL 42.7.7, Oracle `ojdbc8` 19.3.0.0, MariaDB 2.6.0. |
| **IBM 3270 mainframe** | System under test | `com.hungtran.autox.mainframe.X3270Driver` starts `wc3270` with `-httpd <port>` and drives it over `http://localhost:<port>/3270/rest/`; `ZTIEmulatorClient`/`ZTIServer` drive the ZTI emulator through PowerShell. |
| **Perfecto (mobile)** | Device farm cloud | `com.hungtran.autox.mobile.DriverFactory` (`android(...)`, `ios(...)`), Appium `java-client` 10.0.0, Reportium (`reportium-java` 1.1.22). Properties `perfecto.url`, `perfecto.securityToken`. |
| **Windows desktop apps** | System under test | `com.hungtran.automation.infrastructure.{autoit, uia, winapp, sikuli, sap}`. Module is excluded from the reactor build. |
| **EQE metrics service (NABServ)** | Reporting sink | `com.hungtran.autox.listeners.AutoXReportListener` posts JSON to `eqe-metrics-service/v1/execution-metrics/upload` using client truststores bundled under `autox-commons/src/main/resources/qereportclient/`. |
| **Extent / Allure / Surefire** | Local reports | Allure 2.24.0 adapters in the parent pom, `AllureReportGenerator` (`allure-generator` 2.36.0), `core.engine.BootStrap` (ExtentReports 5.1.1), `maven-surefire-report-plugin`. |
| **CI (Jenkins)** | Builds/publishes AutoX itself; runs consumer tests | `Jenkinsfile.groovy`, `Jenkinsfile-snyk.groovy`, `ci/utils.groovy`. Listener reads `BUILD_URL`/`GIT_URL` style env vars to tag metrics. |
| **HungTran Artifactory** | Artifact repository | `distributionManagement`: `QE-AUTOSDK-build` (snapshots) and `QE-AUTOSDK-release` (releases). |
| **Optional services** | Utilities | `com.hungtran.autox.utils.QTestUtil`, `AWSS3Util` (AWS SDK 2.40.17), `com.hungtran.qeautomation.sdk.jenkins.JenkinsRestExecutor`, `EmailService`, `FTPUtils`. |

---

## 3. C4 Level 2 - Containers (Maven modules)

For a library, the C4 "containers" are the deployable units: the Maven modules, each published as one JAR. The consumer test project is the runtime container that loads them into a single JVM.

| Directory | Maven `artifactId` | In reactor build | Responsibility | Detail page |
| :--- | :--- | :--- | :--- | :--- |
| `/` (root `pom.xml`) | `autox-java` (packaging `pom`) | Parent | Parent pom: Java 17, shared dependency versions, shared test/report dependencies, plugin versions, `testng`/`junit` profiles, Artifactory distribution. | 07 |
| `autox-commons` | `autox-java-commons` | Yes | Mandatory core: configuration (`EnvProperties`), per-thread test data (`TestArtifacts`), reporting (`BootStrap`, `AllureUtil`), TestNG/JUnit listeners, retry, utilities (JSON, XML, CSV, Excel, Faker, S3, encryption, qTest), locator model, Cucumber data steps. | 02 |
| `autox-rest` | `autox-java-rest` | Yes | REST client, SOAP client, GraphQL, Kafka (plain and Avro), simple mock HTTP server. | 03 |
| `autox-gui` | `autox-java-gui` | Yes | Selenium web automation: `GUI` facade, driver factory, CSV locators, waits, shadow DOM, assertions, axe-core accessibility (`AllyUtil`), screenshots. | 04 |
| `autox-playwright` | *none* | No | Placeholder only. The directory contains a Maven wrapper (`.mvn/`) and no pom or source code. | 04 |
| `autox-mobile` | `autox-java-mobile` | Yes | Appium/Perfecto mobile automation: `Mobile`, `DriverFactory`, `GestureUtil`, `Reportium`. | 05 |
| `autox-desktop` | `autox-java-desktop` | No (commented out in root `<modules>`) | Windows desktop automation: AutoIt, UI Automation, WinAppDriver, SikuliX, SAP GUI (JACOB). | 05 |
| `autox-db` | `autox-java-database` | Yes | JDBC database client with SQL files keyed by query name (`PostgresClient`). | 06 |
| `autox-mainframe` | `autox-java-mainframe` | Yes | 3270 terminal automation: `MainframeDriver`, `X3270Driver`, ZTI emulator client, screen/coordinate helpers. | 06 |

> **Supporting directories (not shipped):** `ci/` (Jenkins shared groovy), `devstack/` (docker compose for Kafka, LocalStack, Postgres driven by Makefile), `scaffold/` (interactive macOS project generator script), `scripts/` (`create-release.sh`, `generate-versions-html.sh`), `docs/` (process guides). See page 07.

### 3.1 Container diagram

**Diagram description:** The consumer test project contains its own `Library` class exposing `qe()`. That class calls the static per-module factories (`AutoXCommonLibrary`, `AutoXGUILibrary`, `AutoXRESTLibrary`, `AutoMobileLibrary`). Every channel module depends only on `autox-java-commons`; there are no dependencies between channel modules. Commons listeners are discovered automatically by TestNG and JUnit through `ServiceLoader` files.

```plantuml
@startuml
title C4 Container
skinparam componentStyle rectangle
top to bottom direction

package "Consumer test project JVM" {
  component "Test classes / step definitions" as tests
  component "Project Library class\nstatic qe() ThreadLocal facade" as lib
  
  package "AutoX Java JARs - com.hungtran.qeautomation" {
    component "autox-java-commons\nconfig, artifacts, reporting, listeners, utils" as commons
    component "autox-java-gui\nSelenium web" as gui
    component "autox-java-rest\nREST, SOAP, GraphQL, Kafka" as rest
    component "autox-java-mobile\nAppium / Perfecto" as mobile
    component "autox-java-database\nJDBC" as db
    component "autox-java-mainframe\n3270" as mf
    component "autox-java-desktop\nnot in reactor" as desk
  }
  
  component "TestNG / JUnit Platform" as testng
}

tests --> lib
lib --> commons
lib --> gui
lib --> rest
lib --> mobile
lib --> db
lib --> mf

gui --> commons
rest --> commons
mobile --> commons
db --> commons
mf --> commons
desk --> commons
commons ..> testng : ServiceLoader
@enduml
```

---

## 4. Module dependency graph from the poms

### 4.1 Parent pom (`com.hungtran.qeautomation:autox-java:0.0.0-SNAPSHOT`)

* **Packaging:** `pom`; modules: `autox-commons`, `autox-db`, `autox-gui`, `autox-mainframe`, `autox-mobile`, `autox-rest` (`autox-desktop` commented out).
* **Java:** `java.version=17`, `maven.compiler.source/target=17`.
* **Lockstep versioning:** Child modules reference commons as `${autox.commons.version}`, which the parent sets to `${project.version}`. All modules therefore share one version (lockstep). The committed version is the placeholder `0.0.0-SNAPSHOT`; Jenkins sets the real version with `versions:set` (see section 9 and page 07).
* **Dependency management:** There is no separate BOM artifact. The parent's `dependencyManagement` pins Selenium 4.37.0 (`selenium-java/api/remote-driver/support`), `logback-classic` 1.5.25, `slf4j` 1.7.36, `commons-codec` 1.14, `plexus-utils` 4.0.1 and imports `com.fasterxml.jackson:jackson-bom:2.21.1`. Consumers of the published JARs do not inherit this management; they get versions transitively.
* **Transitive dependencies:** The parent's `<dependencies>` (inherited by every module, so they leak transitively to consumers): `assertj-core` 3.27.7, `lombok` 1.18.30, `allure-cucumber7-jvm` / `allure-testng` / `allure-rest-assured` / `allure-assertj` 2.24.0, `testng` 7.9.0, `jackson-core/databind/annotations`, `logback-classic`.
* **Build plugins:** `compiler` 3.13.0, `surefire` 3.5.2 (`forkCount` 1, `reuseForks` false, 600 s timeout), `checkstyle` 3.3.0 with `google_checks.xml` bound to `validate`, `allure-maven` 2.10.0 (report 2.27.0 downloaded from Artifactory), `surefire-report` 3.5.2 (aggregate), `versions-maven-plugin` 2.17.1.
* **Profiles:** `testng` (active by default; `surefire-testng` provider) and `junit` (JUnit Platform provider; includes only `**/testingJunit/**/*Test*.java`). Two runners coexist because commons ships both a TestNG and a JUnit reporting listener.

### 4.2 Per-module key third-party libraries

| Module | Depends on AutoX | Key third-party libraries (version) |
| :--- | :--- | :--- |
| `autox-java-commons` | *none* | `allure-generator` 2.36.0, `cucumber-java/testng/junit` 7.15.0, `extentreports` 5.1.1, `guava` 33.3.1-jre, `poi-ooxml` 5.4.0, `javafaker` 1.0.2, `commons-text` 1.12.0, `commons-lang3` 3.17.0, `commons-csv` 1.5, `commons-io` 2.18.0, `commons-net` 3.9.0, `json-simple` 1.1.1, `org.json` 20231013, `javax.mail` 1.5.0-b01, `maven-model` 3.6.3, AWS SDK `sts/s3` 2.40.17, `jasypt` 1.9.3, `postgresql` 42.7.7, `junit-jupiter` + `junit-platform-launcher`, `com.hungtran.qeAutomation:eqe-metrics-java-sdk:0.0.3` |
| `autox-java-rest` | `autox-java-commons` | `rest-assured` + `json-path` 5.4.0, `kafka-clients` 3.9.1, `jayway json-path` 2.9.0, `json-smart` 2.6.0, `avro` 1.11.4, Confluent `kafka-streams-avro-serde` 8.0.0, `httpclient5/httpcore5` 5.2.1, `com.hungtran.qeautomation:auto-sdk-analytics:300-SNAPSHOT` |
| `autox-java-gui` | `autox-java-commons` | `selenium-java` (4.37.0 via parent), `webdrivermanager` 6.3.2, `axe-core selenium` 4.10.2, `selenium-shutterbug` 1.5, `xml-apis` 1.4.01 |
| `autox-java-mobile` | `autox-java-commons` | Appium `java-client` 10.0.0, Perfecto `pm-webdriver` and `http-client` 18.6.0.0, `reportium-java` 1.1.22, `httpclient` 4.5.13, `guava` 32.1.2-jre |
| `autox-java-database` | `autox-java-commons` | `ojdbc8` 19.3.0.0, `mariadb-java-client` 2.6.0, `postgresql` 42.7.7 |
| `autox-java-mainframe` | `autox-java-commons` | *none* beyond commons (`testng` and `mockito-core` 5.5.0 in test scope); the 3270 emulator is an external executable |
| `autox-java-desktop` | `autox-java-commons` | `autoit` 0.1.50, `jacob` 1.18, JNA 5.6.0, `uia-desktop` 0.1, `bridj` 0.7.0, `sikulixapi` 2.0.4, Appium `java-client` 8.6.0, `auto-sdk-analytics:200-SNAPSHOT` |

```plantuml
@startuml
title Module dependency graph
skinparam componentStyle rectangle
top to bottom direction

component "autox-java parent pom\nJava 17, TestNG 7.9.0, Allure 2.24.0,\nAssertJ, Lombok, Jackson BOM 2.21.1, Logback" as parent
component "autox-java-commons" as commons
component "autox-java-gui" as gui
component "autox-java-rest" as rest
component "autox-java-db" as db
component "autox-java-mobile" as mobile
component "autox-java-mainframe" as mf
component "autox-java-desktop" as desk

commons --> parent
gui --> commons
rest --> commons
db --> commons
mobile --> commons
mf --> commons
desk ..> commons : excluded from reactor

gui --> parent
rest --> parent
db --> parent
mobile --> parent
mf --> parent
@enduml
```

---

## 5. Entry point and facade pattern

AutoX uses a two-level facade:
1. **Per-module static factories inside AutoX.** Each module exposes a class with static accessors that hand out one instance per thread through `ThreadLocal`, plus a `cleanup()` method that removes it.
2. **A project-local `Library` class written by the consumer**, holding a `ThreadLocal<Library>` and a static `qe()` method. It aggregates only the modules the project depends on. The README explains why this class is not shipped: *"including all modules in a single entry point would force projects to download unnecessary dependencies"*.

| Module facade class | Static accessors |
| :--- | :--- |
| `com.hungtran.autox.core.AutoXCommonLibrary` | `extentTest()`, `artifacts()`, `properties(String)`, `log()` (returns `AllureUtil`), `cleanup()` |
| `com.hungtran.autox.gui.core.AutoXGUILibrary` | `gui()` returns `GUI`, `ally()` returns `AllyUtil`, `cleanup()` |
| `com.hungtran.autox.AutoXRESTLibrary` | `kafkaClient()`, `avroKafkaClient()`, `cleanup()`. `RestClient` is created by the consumer with `new RestClient()`. |
| `com.hungtran.autox.mobile.core.AutoMobileLibrary` | `mobile()`, `reportium()`, `cleanup()` |
| `com.hungtran.autox.mainframe.core.AutoXMainframeLibrary` | Empty class. The mainframe module instead ships `com.hungtran.autox.mainframe.Library` in `src/main` with its own `qe()` exposing `ZTIEmulatorClient zti` and a `VerifyUtil`. |
| `com.hungtran.autox.postgres.PostgresClient` | No facade; constructed directly: `new PostgresClient(server, database, user, password)`. |

**Core facade in commons (`autox-commons/src/main/java/com/hungtran/autox/core/AutoXCommonLibrary.java`):**
```java
public class AutoXCommonLibrary {
    public static ExtentTest extentTest() { return BootStrap.getInstance().getLogger(); }
    public static Map<String, String> artifacts() { return TestArtifacts.instance.artifacts(); }
    public static String properties(String property) {
        return EnvProperties.getInstance().getProperty(property);
    }
    public static void cleanup() { TestArtifacts.destroy(); }
    public static AllureUtil log() { return new AllureUtil(); }
}
```

**Typical module factory (same shape in GUI, REST and Mobile — `autox-gui/src/main/java/com/hungtran/autox/gui/core/AutoXGUILibrary.java`):**
```java
public class AutoXGUILibrary {
    private static final ThreadLocal<GUI> guiThreadLocal =
        ThreadLocal.withInitial(GUI::new);
    public static GUI gui() { return guiThreadLocal.get(); } // null check in source is redundant
    public static void cleanup() { guiThreadLocal.remove(); }
}
```

**Project-local facade, as used by the GUI module's own tests (`autox-gui/src/test/java/com/hungtran/autox/Library.java`) and documented in the README:**
```java
public class Library {
    private static final ThreadLocal<Library> instance =
        ThreadLocal.withInitial(Library::new);
    public GUI gui;
    public AllureUtil log;
    public ExtentTest extent;

    private Library() {
        gui = AutoXGUILibrary.gui();
        log = AutoXCommonLibrary.log();
        extent = AutoXCommonLibrary.extentTest();
    }

    public static Library qe() { return instance.get(); }
    public String properties(String key) { return AutoXCommonLibrary.properties(key); }
    public Map<String, String> artifacts() { return AutoXCommonLibrary.artifacts(); }
}

// in a test
qe().gui.launch("Edge");
qe().gui.configureLocators("locators/ToDoApp.csv");
qe().gui.goTo(properties("app.url"));
qe().gui.type("TaskName", "test").click("Add");
```

---

## 6. End-to-end lifecycle of a test run

The sequence below combines what TestNG, the `ServiceLoader`-registered listeners and the facades do during one run of a GUI test. REST, mobile and mainframe runs follow the same shape with a different client in the "create client" step.

```plantuml
@startuml
title Test run lifecycle
participant "TestNG runner" as TNG
participant "AutoXReportListener / AutoXSuiteListener" as RL
participant "Test method" as T
participant "Library.qe()" as Q
participant "EnvProperties (singleton)" as EP
participant "Allure + BootStrap (Extent)" as REP
participant "GUI (ThreadLocal)" as G
participant "DriverFactory / EdgeDriverImpl" as DF

TNG -> RL : ServiceLoader registers listeners (META-INF/services/org.testng.ITestNGListener)
TNG -> RL : onStart -> runID, suite_start_time
TNG -> RL : onTestStart -> record start time
TNG -> T : invoke
T -> Q : qe() first call on this thread -> new Library()
Q -> REP : AutoXCommonLibrary.extentTest() -> BootStrap.getInstance() creates Extent report
REP -> EP : properties("extent.report.path") - first use loads configuration
EP -> EP : autox.properties, then envToUse properties, ~/.autox, -D overrides, copy to System properties, -Dtest.artifacts into TestArtifacts
Q -> G : AutoXGUILibrary.gui()
T -> G : launch("Edge")
G -> DF : new DriverFactory().getDriver("Edge")
DF -> G : WebDriver stored in GuiGlobalHelper ThreadLocal
T -> G : goTo / type / click (@Step methods)
G -> REP : Allure steps, Extent log entries
T -> G : quit() (consumer @AfterMethod)
T -> Q : AutoXGUILibrary.cleanup(), AutoXCommonLibrary.cleanup() (TestArtifacts.destroy)
TNG -> RL : onTestSuccess/Failure/Skipped -> build metrics record
TNG -> RL : onFinish -> write target/autox-elk-data.ndjson and autox-eqe-data.json, POST to EQE if Asset_Team and App_ID set
TNG -> RL : AutoXSuiteListener.onFinish -> AllureReportGenerator.generateAllureReport()
@enduml
```

| Phase | What happens | Code |
| :--- | :--- | :--- |
| **1. Listener registration** | TestNG loads `AutoXReportListener` and `AutoXSuiteListener` automatically from the commons JAR. JUnit 5 loads `AutoXReportingJunitListenerService`. The GUI JAR adds an Allure `TestLifecycleListener`. Retry is opt-in by adding `AutoRetryTransformer` to `testng.xml`. | `autox-commons/src/main/resources/META-INF/services/*`, `gui/.../META-INF/services/io.qameta.allure.listener.TestLifecycleListener` |
| **2. Configuration load** | Lazy, on first `properties(...)` call. Double-checked-locking singleton. See section 7.1. | `com.hungtran.qeautomation.sdk.root.EnvProperties` |
| **3. Report bootstrap** | Extent Spark report at `extent.report.path` (default `Report.html`), optional `src/test/resources/extent-config.json`, `extent.offlineMode`. | `core.engine.BootStrap` |
| **4. Client/driver creation** | Per-thread facade objects; browser or device session created on explicit `launch(...)`. | `GUI.launch`, `com.hungtran.automation.web.DriverFactory`, `com.hungtran.autox.mobile.DriverFactory.launchSession`, `X3270Driver.launch`, `new RestClient()` |
| **5. Execution** | Fluent action methods annotated with Allure `@Step`; locators resolved by key from CSV files; test data shared through `artifacts()`. | `GUI`, `RestClient`, `LocatorReader`, `TestArtifacts` |
| **6. Logging** | SLF4J via Lombok `@Slf4j` backed by Logback; Allure steps through `AllureUtil`; Extent entries through `BootStrap`; REST requests attached by `AllureRestAssured`; `RestClient.logAll()` enables full REST Assured request logging. | `AllureUtil`, `BootStrap`, `RestClient` |
| **7. Teardown** | Consumer responsibility: quit driver, then call each module `cleanup()` to clear ThreadLocals (needed for thread reuse). | `GUI.quit()`, `*Library.cleanup()` |
| **8. Reporting** | Metrics file and EQE upload at context finish; Allure single-file HTML at suite finish (reads `allure.properties`). | `AutoXReportListener`, `AutoXSuiteListener`, `AllureReportGenerator` |

---

## 7. Cross-cutting concerns

### 7.1 Configuration and properties
`EnvProperties` builds one `java.util.Properties` in this order (later wins):
1. `autox.properties` from the classpath (mandatory; missing file throws `IllegalStateException`).
2. `<envToUse>.properties` from the classpath, where `envToUse` comes from `-DenvToUse` or the base file.
3. `~/.autox` in the user home (personal secrets such as decryption keys; documented in `docs/autox-local-config.md` and `docs/encryption-guide.md`).
4. Debug keys `bwb.skipToPage`, `bwb.submissionId`, `bwb.submissionStatus` from system properties.
5. Any `-Dkey=value` whose key already exists in the merged set.

All merged properties are then copied into `System` properties. `getProperty` tries an exact match first and then a case-insensitive match; `getCurrentEnvironmentProperty("app.url")` resolves `<env>.app.url`. Values whose key contains `pass` or `pwd` are masked in logs. Secret values in properties can be encrypted with `com.hungtran.autox.utils.EncryptUtil` (jasypt).

### 7.2 Test data (artifacts)
`TestArtifacts` holds a `ThreadLocal<HashMap<String, String>>` used to pass data between steps and into REST path parameters. It can be seeded at launch with `-Dtest.artifacts=key:value,key2:"v,2"` or `-Dfile.artifacts=<csv file>`. `printArtifacts()` masks password-like keys. Data generation and enrichment live in `com.hungtran.qeautomation.sdk.generators` and `...sdk.enrichment` (random values, JavaScript evaluation, phonetic strings) and `com.hungtran.autox.utils.FakerUtil`; file readers in `CsvUtil`, `JsonUtil`, `XMLUtil`, `ExcelUtilities`; Cucumber data steps in `com.hungtran.qeautomation.stepdefinition.DataSteps`.

### 7.3 Logging
All modules use SLF4J through Lombok `@Slf4j`; the parent pom adds `logback-classic` 1.5.25 to every module and pins `slf4j-api` 1.7.36. Only `autox-mainframe` ships its own `logback.xml` in `src/main/resources`, which can conflict with a consumer's configuration.

### 7.4 Reporting

| Channel | Mechanism |
| :--- | :--- |
| **Allure** | `AllureUtil.step/pass/failed/skipped/broken/attach`, `AllureRestAssured` filter, `allure-testng` / `allure-cucumber7-jvm` adapters, `@Step` on facade methods, `AllureReportGenerator.generateSingleFile`. |
| **Extent** | `BootStrap` singleton with a `ThreadLocal<ExtentTest>`, falls back to a shared default test named `"Test Steps"`. |
| **EQE dashboard** | `AutoXReportListener` (TestNG) and `AutoXReportingJunitListener` (JUnit) build per-test records (status, timings, environment, CI URL, Git repo, groups, `App_ID`, `Qtest_project_name`, BU/domain from `asset-mapping.json` via `Asset_Team`), write NDJSON and JSON to `target/` or `build/`, and upload when mandatory fields are present. |
| **Surefire** | Aggregated `target/site/surefire-report.html` via the parent pom. |
| **Perfecto** | `com.hungtran.autox.mobile.Reportium`. |
| **qTest** | `com.hungtran.autox.utils.QTestUtil`. |

### 7.5 Listeners and retry
* `AutoXReportListener` implements `ITestListener` — metrics collection and upload.
* `AutoXSuiteListener` implements `ISuiteListener` — Allure report generation on suite finish.
* `AutoXRetryListener` implements `IRetryAnalyzer` — retries up to `retry.count` (default `0`).
* `AutoRetryTransformer` implements `IAnnotationTransformer` — applies the retry analyzer to every `@Test` (see `docs/retry-failed-tests.md`).
* `com.hungtran.autox.listeners.junit.*` — JUnit Platform `TestExecutionListener` equivalents.
* `com.hungtran.qeautomation.sdk.cucumberplugins.CustomEventListener` — Cucumber event plugin.

### 7.6 Threading model
Parallel execution is supported by keeping per-test state in `ThreadLocal`s: the consumer `Library`, each module facade, `TestArtifacts`, the `WebDriver` in `GuiGlobalHelper`, and the Extent test in `BootStrap`. Configuration (`EnvProperties`) and the Extent report itself are process-wide singletons. The listener keeps `startTimes` in a plain `HashMap` keyed by method name, which is not thread-safe and collides for data-driven tests.

### 7.7 Package layout: two generations of code
The code base mixes an older SDK lineage and a newer AutoX API. Rebuilders should recognise which is which.

| Package root | Generation | Examples |
| :--- | :--- | :--- |
| `com.hungtran.autox.*` | Current public API | `core.AutoXCommonLibrary`, `gui.util.GUI`, `mobile.Mobile`, `mainframe.X3270Driver`, `rest.RestClient`, `kafka.KafkaClient`, `listeners.*`, `utils.*` |
| `com.hungtran.qeautomation.sdk.*` | Legacy SDK (still used internally) | `root.EnvProperties`, `root.TestArtifacts`, `utils.*` (27 classes), `engine.*`, `generators.*`, `enrichment.*` |
| `com.hungtran.automation.*` | Legacy channel implementations | `web.DriverFactory`, `web.EdgeDriverImpl`, `restassured.*`, `mobile.*`, `infrastructure.*` (desktop) |
| `core.engine`, `core.framework`, `recovery` | Legacy keyword engine (default-style top-level packages) | `core.engine.BootStrap`, `GenericTestStep`, `core.framework.ScenarioElements`, `recovery.FrameworkException` |

---

## 8. Page map

| No. | Page | C4 level | Covers |
| :--- | :--- | :--- | :--- |
| **01** | **01 AutoX Framework - Architecture Overview (C4 Context and Container)** | Context, Container | This page. |
| **02** | **02 AutoX Framework - Core (`autox-commons`)** | Component, Code | Configuration, artifacts, reporting, listeners, utilities, legacy SDK. |
| **03** | **03 AutoX Framework - REST API Testing (`autox-rest`)** | Component, Code | `RestClient`, SOAP, GraphQL, Kafka/Avro, mock server. |
| **04** | **04 AutoX Framework - Web UI Testing (`autox-gui` and `autox-playwright`)** | Component, Code | `GUI` facade, drivers, locators, waits, shadow DOM, accessibility. |
| **05** | **05 AutoX Framework - Mobile and Desktop Testing (`autox-mobile` and `autox-desktop`)** | Component, Code | Appium/Perfecto, gestures, Reportium; AutoIt, UIA, WinApp, Sikuli, SAP. |
| **06** | **06 AutoX Framework - Database and Mainframe Testing (`autox-db` and `autox-mainframe`)** | Component, Code | JDBC client and SQL files; 3270 and ZTI emulator drivers. |
| **07** | **07 AutoX Framework - Build, CI/CD, Scaffold and Rebuild Guide** | Deployment | Maven build, Jenkins pipeline, versioning, devstack, scaffold, full rebuild guide. |

---

## 9. Build, versioning and delivery (summary)

* **Build:** Build with the Maven wrapper and the repository settings file: `./mvnw clean install -DskipTests -s .mvn/wrapper/settings.xml`.
* **Versioning & Release:** Lockstep versioning `0.1.<Jenkins build number>` (`docs/autox-versioning.md`); Jenkins runs `versions:set`, `install`, `checkstyle`, TestNG tests for `autox-commons`, deploy to Artifactory, then `scripts/create-release.sh` for a GitHub release. Release is triggered manually.
* **Devstack:** Local integration dependencies come from `devstack/` (Kafka, LocalStack, Postgres) through `make devstack.start`; images are pulled from `cd.artifactory.aus.thenational.com`.
* **Scaffold:** `scaffold/autox-project-generator.sh` generates a consumer project with only the selected modules (beta, macOS-only).

*Full detail is on page 07.*

---

## 10. Rebuild from scratch - high-level roadmap

### 10.1 Order of work

| Step | Build | Why in this order |
| :--- | :--- | :--- |
| **1** | **Parent pom:** Java 17, version properties, shared test dependencies, checkstyle, surefire with `testng`/`junit` profiles, Artifactory distribution, Maven wrapper with settings file. | Every module inherits it; fixes lockstep versioning from day one. |
| **2** | **Commons core:** `EnvProperties`-style config loader, `TestArtifacts`, `AutoXCommonLibrary` facade, `AllureUtil`, `ResourceLoader`. | All channel modules call `properties()` and `artifacts()`; nothing else compiles without them. |
| **3** | **Commons reporting:** Extent bootstrap (optional), TestNG/JUnit listeners registered via `META-INF/services`, retry analyzer and transformer. | Gives every later module reporting for free and lets you validate the listener contract early. |
| **4** | **`autox-rest`:** `RestClient` over REST Assured with the Allure filter, then Kafka clients. | Smallest dependency footprint, easiest to test against devstack, and the most widely used channel. |
| **5** | **`autox-gui`:** `IDriver` + `DriverFactory`, `GUI` facade, CSV locator model, waits and assertions. | Builds on the locator model in commons; highest consumer value after REST. |
| **6** | **`autox-db`:** Thin JDBC wrapper. | Reuses the "keyed resource file" idea from locators (SQL files keyed by query name). |
| **7** | **`autox-mobile`, `autox-mainframe`, `autox-desktop`.** | Need external infrastructure (Perfecto, `wc3270`/ZTI on Windows, Windows desktop) and serve fewer teams. |
| **8** | **Scaffold, devstack, CI pipeline and docs.** | Only valuable once the modules are stable. |

### 10.2 Minimal contracts to implement

```java
// commons
public final class Config {                                  // replaces EnvProperties
    public static Config get();                              // lazy, thread-safe singleton
    public String property(String key);                      // exact then case-insensitive
    public String envProperty(String key);                   // "<env>.<key>"
}

public final class Artifacts {                               // replaces TestArtifacts
    public static Map<String, String> current();             // ThreadLocal map
    public static void clear();
}

public final class CommonLibrary {                           // replaces AutoXCommonLibrary
    public static String properties(String key);
    public static StepLogger log();                          // Allure step wrapper
    public static Map<String, String> artifacts();
    public static void cleanup();
}

// each channel module
public final class GuiLibrary {                              // same shape for Rest/Mobile/Mainframe
    private static final ThreadLocal<Gui> TL = ThreadLocal.withInitial(Gui::new);
    public static Gui gui() { return TL.get(); }
    public static void cleanup() { TL.remove(); }
}

public interface IDriver { WebDriver getWebDriver(); }       // one impl per browser

// listeners, registered in META-INF/services/org.testng.ITestNGListener
public class SuiteListener implements ISuiteListener { }
public class ReportListener implements ITestListener { }
public class RetryTransformer implements IAnnotationTransformer { }
public class RetryAnalyzer implements IRetryAnalyzer { }
```

### 10.3 Key design decisions and trade-offs

| Decision in AutoX | Benefit | Cost / trade-off |
| :--- | :--- | :--- |
| **One JAR per channel, project-local `qe()`** | Consumers only download what they use. | Every project re-writes the same `Library` boilerplate; no compile-time guarantee that it is thread-safe or cleaned up. |
| **ThreadLocal facades** | Simple parallel TestNG execution. | Leaks if `cleanup()` is not called on pooled threads; state is invisible to async code on other threads. |
| **Properties file plus overlays, copied to System properties** | Familiar, works from CLI and CI. | Global mutable state; no typing or validation; every property becomes a JVM system property. |
| **Auto-registered listeners via ServiceLoader** | Reporting with zero consumer configuration. | Network side effect (EQE upload) on every run with `Asset_Team` and `App_ID` set; hard to opt out. |
| **Shared test/report dependencies in the parent pom** | Consistent versions inside the repo. | Every module, including mainframe and DB, drags TestNG, Allure (Cucumber and REST Assured adapters), AssertJ and Lombok into consumers. |
| **Locators and SQL in keyed resource files** | Non-code maintenance of selectors and queries. | Runtime-only failures for missing keys. |

### 10.4 Extension points
* **New channel:** create a module depending on commons, add a ThreadLocal factory class and expose it from the project `Library`.
* **New browser or device:** implement `com.hungtran.automation.web.IDriver` and register it in `DriverFactory`.
* **REST cross-cutting behaviour:** `RestClient.filter(Filter)` (for example OpenAPI validation).
* **New report sink:** add a TestNG/JUnit listener and list it in `META-INF/services`.
* **Data generation:** enrichers and generators in `com.hungtran.qeautomation.sdk.enrichment` / `generators`.

### 10.5 Pitfalls found in the code
* `AutoXReportListener` hard-codes `frameworkVersion = "102-SNAPSHOT"` and `Browser = "EDGE"`; read both from configuration/driver instead.
* `AutoXReportListener.startTimes` is a static `HashMap` keyed by method name: not thread-safe, and data-provider iterations overwrite each other.
* The facades use `ThreadLocal.withInitial(...)` and then also null-check; the null branch never runs. Pick one pattern.
* `AutoXMainframeLibrary` is empty while the mainframe module ships a `Library` with `qe()` in `src/main`, unlike every other module.
* `autox-commons/src/main/java/core/engine/BootStrap.java` has a file name that is not a valid Java class name; remove leftovers like this.
* `autox-playwright` is an empty placeholder and `autox-desktop` is outside the reactor build, so neither is built or tested by CI.
* `autox-mainframe` ships `logback.xml` in main resources, which can override a consumer's logging setup.
* Channel modules depend on `auto-sdk-analytics` SNAPSHOT versions (`300-SNAPSHOT` in rest, `200-SNAPSHOT` in desktop), which makes releases non-reproducible.
* Versions are duplicated: commons re-declares `java.version`, `allure.version`, `testng.version`, `lombok.version`; mobile uses Guava `32.1.2-jre` while commons uses `33.3.1-jre`. Centralise them in one BOM.
* Single-file Allure report generation depends on an `allure.properties` file in the consumer classpath, and the class warns that it is only enabled for AutoX Gradle templates.
* Sample properties in module resources (for example `autox-rest/src/main/resources/autox.properties`) are packaged into the JAR and can shadow or confuse a consumer's own `autox.properties` on the classpath.

---

## 11. Sources in the repository

* `README.md`, root `pom.xml`, each `autox-*/pom.xml`
* `docs/autox-local-config.md`, `docs/autox-versioning.md`, `docs/encryption-guide.md`, `docs/retry-failed-tests.md`, `scaffold/README.md`, `Makefile`, `Jenkinsfile.groovy`
* `autox-commons/src/main/java/com/hungtran/autox/core/AutoXCommonLibrary.java`, `.../listeners/*.java`, `com/hungtran/qeautomation/sdk/root/EnvProperties.java`, `TestArtifacts.java`, `core/engine/BootStrap.java`
* `autox-gui/src/main/java/com/hungtran/autox/gui/core/AutoXGUILibrary.java`, `.../gui/util/GUI.java`, `com/hungtran/automation/web/DriverFactory.java`, `IDriver.java`, `autox-gui/src/test/java/com/hungtran/autox/Library.java`
* `autox-rest/src/main/java/com/hungtran/autox/AutoXRESTLibrary.java`, `.../rest/RestClient.java`; `autox-mobile/.../core/AutoMobileLibrary.java`; `autox-mainframe/.../Library.java`, `X3270Driver.java`, `IMainframeDriver.java`; `autox-db/.../postgres/PostgresClient.java`