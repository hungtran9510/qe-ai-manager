# 02 AutoX Framework - Core (`autox-commons`)

> **Info:** This page is part of the AutoX Java framework series. It describes the core module, `autox-commons`, from the high-level design down to individual classes, and ends with a guide to rebuilding it from scratch. Every statement is taken from the source in the `autox-java` repository (module folder `autox-commons/`). File paths are relative to `autox-commons/src/main/java` unless stated otherwise.

---

## 1. Purpose and position in the framework

`autox-commons` is the shared foundation that every other AutoX module depends on. It does not drive a browser, a REST API or a database by itself. It provides the services those modules need:
* Configuration loading with environment files and runtime overrides (`EnvProperties`).
* Per-thread test data storage (`TestArtifacts`).
* TestNG and JUnit 5 listeners that register themselves automatically.
* Reporting to Allure, ExtentReports, and the HungTran EQE metrics dashboard.
* Test data readers (CSV, JSON, XML, Excel), random data enrichment, an assertion keyword engine, encryption of secrets, locator files, and an AWS S3 helper.
* The legacy keyword engine ("Auto-SDK") that the GUI, Mobile, Desktop and Mainframe modules extend.

Every sibling module declares a dependency on it. The artifact appears in the `pom.xml` of `autox-db`, `autox-desktop`, `autox-gui`, `autox-mainframe`, `autox-mobile` and `autox-rest`.

### 1.1 Maven coordinates

| Item | Value | Source |
| :--- | :--- | :--- |
| **Parent** | `com.hungtran.qeautomation:autox-java:0.0.0-SNAPSHOT` (packaging `pom`) | `pom.xml` (root) |
| **Module artifact** | `com.hungtran.qeautomation:autox-java-commons` | `autox-commons/pom.xml` |
| **Java level** | 17 | root `pom.xml` |
| **Distribution** | Artifactory repositories `QE-AUTOSDK-build` (snapshots) and `QE-AUTOSDK-release` | root `pom.xml` |
| **Active sibling modules** | `autox-commons`, `autox-db`, `autox-gui`, `autox-mainframe`, `autox-mobile`, `autox-rest` (`autox-desktop` is commented out) | root `pom.xml` `<modules>` |

### 1.2 Key dependency versions

| Area | Libraries and versions |
| :--- | :--- |
| **Test runners** | TestNG 7.9.0; JUnit 5.10.0 BOM (`junit-jupiter`, `junit-platform-launcher`); Cucumber 7.15.0 (`cucumber-java`, `cucumber-junit`, `cucumber-testng`) |
| **Reporting** | Allure 2.24.0 (`allure-testng`, `allure-cucumber7-jvm`, `allure-rest-assured`, `allure-assertj`); `allure-generator` 2.36.0; ExtentReports 5.1.1; `com.hungtran.qeAutomation:eqe-metrics-java-sdk:0.0.3` |
| **Assertions and logging** | AssertJ 3.27.7; SLF4J 1.7.36; Logback 1.5.25; Lombok 1.18.30 |
| **JSON and data** | Jackson BOM 2.21.1; `org.json` 20231013; `json-simple` 1.1.1; Apache POI `poi-ooxml` 5.4.0; `commons-csv` 1.5; `javafaker` 1.0.2 (`snakeyaml` excluded) |
| **Utilities** | Guava 33.3.1-jre; `commons-lang3` 3.17.0; `commons-text` 1.12.0; `commons-io` 2.18.0; `commons-net` 3.9.0; `commons-beanutils` 1.11.0; `commons-codec` 1.14; `commons-lang` 2.6; `maven-model` 3.6.3; `javax.mail` 1.5.0-b01 |
| **Cloud, security, database** | AWS SDK v2 `s3` and `sts` 2.40.17; Jasypt 1.9.3; PostgreSQL driver 42.7.7 |
| **Declared but not used** | Spring 6.2.11 is declared in properties, but the dependency is commented out. `CommonConfig` (a Spring bean class) is also fully commented out. |

---

## 2. C4 Level 1 and 2: where the core sits

At system level, a consumer test project (owned by a delivery team) depends on one or more AutoX modules from Artifactory. All of them pull in `autox-commons` transitively. At runtime, the core talks to three external systems: the local file system (reports and NDJSON/JSON data files), the NABServ EQE metrics service (HTTPS with mutual TLS), and optionally AWS S3 or a LocalStack container.

```plantuml
@startuml
title C4 Level 2 - containers around autox-commons
skinparam componentStyle rectangle

actor "Test engineer" as dev

node "Consumer test project\n(Maven/Gradle, TestNG or JUnit 5 or Cucumber)" as consumer {
  component "Test classes / step definitions" as tests
  component "Project Library class\n(ThreadLocal qe())" as lib
  
  node "AutoX modules (Artifactory JARs)" as autox {
    component "autox-gui" as gui
    component "autox-rest" as rest
    component "autox-mobile" as mobile
    component "autox-db" as db
    component "autox-mainframe" as mf
    component "autox-java-commons\n(this page)" as commons
  }
}

database "File system\nallure-results, Report.html,\nautox-elk-data.ndjson,\nautox-eqe-data.json" as fs
cloud "EQE metrics service\n(NABServ, mTLS)" as eqe
cloud "AWS S3 / LocalStack" as s3

dev --> tests
tests --> lib
lib --> gui
lib --> rest
lib --> mobile
lib --> db
lib --> mf
lib --> commons

gui --> commons
rest --> commons
mobile --> commons
db --> commons
mf --> commons

commons --> fs
commons --> eqe
commons --> s3
@enduml
```

---

## 3. C4 Level 3: components inside `autox-commons`

The module holds two generations of code side by side:
* **The current AutoX API under `com.hungtran.autox.*`:** a static facade, listeners, utilities and support classes.
* **The legacy Auto-SDK under `com.hungtran.qeautomation.sdk.*`, `core.engine`, `core.framework` and `recovery`:** a keyword and datasheet engine. It is still load-bearing. `EnvProperties` and `TestArtifacts` live here, and sibling modules import these classes heavily.

The legacy packages hold about 6,000 of the roughly 8,800 lines in `src/main`.

```plantuml
@startuml
title C4 Level 3 - components of autox-commons
skinparam componentStyle rectangle

package "com.hungtran.autox (current API)" {
  component "core\nAutoXCommonLibrary\n(static facade)" as facade
  component "listeners\nAutoXReportListener, AutoXSuiteListener,\nAutoXRetryListener, AutoXRetryTransformer" as tng
  component "listeners.junit\nAutoXReportingJunitListenerService,\nAutoXReportingJunitListener" as junit
  component "utils\nAllureUtil, DataUtil, EncryptUtil, JsonUtil,\nCsvUtil, XMLUtil, OSUtil, PathUtil, AWSS3Util" as utils
  component "support\nResourceLoader, LocatorReader,\nAllureReportGenerator, SSLClient,\nAssetInfoMappingReader, ExecutionDataWrapper" as support
  component "model\nLocator, AssetInfo, ExecutionData, Metric" as model
}

package "Legacy Auto-SDK" {
  component "core.engine\nBootStrap (Extent), GenericTestStep,\nLogLevel" as boot
  component "sdk.root\nEnvProperties, TestArtifacts, PerformanceArtifacts" as root
  component "sdk.interfaces / sdk.engine\nFrameworkTestElement, ElementProcessor,\nAbstractFrameworkDefaultElementProcessor, BaseType" as engine
  component "core.framework\nAbstractCommonElements, ScenarioElements,\nUserDefinedTask" as fw
  component "sdk.enrichment / sdk.generators\nTestArtifactsEnricher, RandomValuesEnricher,\nCustomFunctionEnricher, RandomDataGenerator" as enrich
  component "sdk.utils\nSDKClassLoader, CSV/Excel/JSON utilities,\nEmailService, FTPUtils, Screenshot ..." as sdkutils
  component "sdk.engine.validation\nValidationEngine, ValidationKeywords" as valid
  component "recovery\nFrameworkException" as rec
}

facade --> boot : extentTest()
facade --> root : properties(), artifacts()
facade --> utils : log()
tng --> root
junit --> root
tng --> support
support --> model
utils --> root
utils --> enrich
engine --> root
engine --> enrich
engine --> valid
valid --> boot
fw --> engine
enrich --> root
engine ..> rec
root --> support : ResourceLoader
@enduml
```

---

## 4. Package-by-package breakdown

| Package | Responsibility | Key classes |
| :--- | :--- | :--- |
| `com.hungtran.autox.core` | Single static entry point for consumer projects | `AutoXCommonLibrary` |
| `com.hungtran.autox.listeners` | TestNG listeners: metrics collection and upload, Allure report generation at suite end, retry | `AutoXReportListener`, `AutoXSuiteListener`, `AutoXRetryListener`, `AutoXRetryTransformer`, `ListenerMisc` |
| `com.hungtran.autox.listeners.junit` | JUnit Platform `TestExecutionListener` that uploads metrics through the EQE SDK | `AutoXReportingJunitListenerService`, `AutoXReportingJunitListener`, `TestReportingHandler`, `JunitListenerMisc` |
| `com.hungtran.autox.utils` | Stateless helpers for tests | `AllureUtil`, `DataUtil`, `EncryptUtil`, `JsonUtil`, `CsvUtil`, `XMLUtil`, `OSUtil`, `PathUtil`, `AWSS3Util`. `FakerUtil` is commented out, and `QTestUtil` is an empty placeholder with a TODO. |
| `com.hungtran.autox.support` | Framework internals: classpath loading, locator files, Allure HTML generation, mTLS client, asset mapping, EQE payload | `ResourceLoader`, `LocatorReader`, `AllureReportGenerator`, `SSLClient`, `AssetInfoMappingReader`, `ExecutionDataWrapper` |
| `com.hungtran.autox.model` | Plain data classes | `Locator`, `AssetInfo`, `ExecutionData`, `Metric` |
| `com.hungtran.qeautomation.sdk.root` | Configuration and per-thread state | `EnvProperties`, `TestArtifacts`, `PerformanceArtifacts` |
| `com.hungtran.qeautomation.sdk.interfaces` | Contracts of the keyword engine | `FrameworkTestElement`, `ElementProcessor`, `AbstractFrameworkDefaultElementProcessor`, `DatasourceHandler`, `AuthManagement` |
| `com.hungtran.qeautomation.sdk.engine` and `.validation` | Base element types and the assertion keyword engine | `BaseType`, `AbstractTestElement`, `FrameworkBaseElement`, `ValidationEngine`, `ValidationKeywords`, `ElementValidationDetails` |
| `com.hungtran.qeautomation.sdk.enrichment`, `.generators` | Placeholder replacement and random data | `TestArtifactsEnricher`, `RandomValuesEnricher`, `CustomFunctionEnricher`, `MultiValuesEnricher`, `RandomDataGenerator`, `RandomDataConstants`, `CustomFunctionConstants`, `PhoneticStringProducer` |
| `com.hungtran.qeautomation.sdk.utils` | Legacy utilities and reflection loader | `SDKClassLoader`, `Constants`, `CSVUtilities`, `ExcelUtilities`, `JSONUtilities`, `DataTableUtilities`, `DataSourceUtilities`, `EmailService`, `FTPUtils`, `SimpleTextTable`, `TableFormatter`, `JenkinsRestExecutor`, `UpdateELK`, `Screenshot`, `TabularDataHolder`, `SystemUtils`, `PomReader`, `Configurations` |
| `core.engine` | ExtentReports bootstrap and the step model | `BootStrap`, `GenericTestStep`, `LogLevel`, `CustomEventListener` (Cucumber) |
| `core.framework` | Element registry used by keyword-driven modules | `AbstractCommonElements`, `ScenarioElementGenerator`, `ScenarioElements`, `UserDefinedTask` |
| `recovery` | Checked framework exception | `FrameworkException(String, Exception)` |
| `unittesthelper` | Detects duplicate element names in a page-element package | `UnitTestSupport.performTest(String packageName)` |

### 4.1 What sibling modules actually import

A count of import statements from commons packages across the sibling module sources (`autox-rest`, `autox-gui`, `autox-mobile`, `autox-db`, `autox-mainframe`, `autox-desktop`) shows which classes form the real contract:

| Class | Import count |
| :--- | :--- |
| `recovery.FrameworkException` | 49 |
| `core.engine.BootStrap` | 44 |
| `com.hungtran.qeautomation.sdk.root.EnvProperties` | 31 |
| `com.hungtran.qeautomation.sdk.interfaces.FrameworkTestElement` | 26 |
| `com.hungtran.qeautomation.sdk.root.TestArtifacts` | 13 |
| `BaseType`, `ElementProcessor`, `TestArtifactsEnricher`, `SDKClassLoader`, `CustomFunctionEnricher`, `FrameworkBaseElement`, `AutoXCommonLibrary` | 6 to 9 each |
| `ValidationEngine`, `AbstractFrameworkDefaultElementProcessor`, `RandomValuesEnricher`, `DataUtil`, `LocatorReader`, `Locator`, `OSUtil`, `AllureUtil` | 1 to 5 each |

> **Note:** The legacy classes form most of the dependency surface. If you rebuild the framework, keep their contracts (or provide adapters) before moving everything to the newer `com.hungtran.autox` packages.

---

## 5. Entry point and how modules plug in

### 5.1 `AutoXCommonLibrary`: the static facade
`com/hungtran/autox/core/AutoXCommonLibrary.java` is a thin static facade over the singletons:

```java
public static ExtentTest extentTest()            { return BootStrap.getInstance().getLogger(); }
public static Map<String, String> artifacts()    { return TestArtifacts.instance.artifacts(); }
public static String properties(String property) { return EnvProperties.getInstance().getProperty(property); }
public static AllureUtil log()                   { return new AllureUtil(); }
public static void cleanup()                     { TestArtifacts.destroy(); }
```

### 5.2 The `qe()` pattern in consumer projects
The module README describes how a consumer project composes the modules. AutoX does not ship a single "god object". Instead, the consumer writes its own `Library` class that holds only the modules it needs, keeps one instance per thread, and exposes a static `qe()` accessor. Because each module is a separate JAR, a project that only tests REST APIs never pulls Selenium onto its classpath.

```java
// Consumer-side pattern (shape taken from the README)
public class Library {
    private static final ThreadLocal<Library> INSTANCE = ThreadLocal.withInitial(Library::new);
    public RestClient rest; // from autox-rest, only if needed
    public GUI gui;         // from autox-gui, only if needed
    public AllureUtil log = AutoXCommonLibrary.log();

    public static Library qe() { return INSTANCE.get(); }
}
// in a test: qe().rest...; qe().log.step("...");
```

### 5.3 Plug-in points used by sibling modules

| Extension point | How a module uses it |
| :--- | :--- |
| `FrameworkTestElement` / `AbstractTestElement` / `FrameworkBaseElement` | GUI, Mobile and Desktop implement element types (for example `core.engine.TestElement`, `MobileTestElement`) that carry name, value, repository page, step description and type. |
| `ElementProcessor` / `AbstractFrameworkDefaultElementProcessor` | A module implements `processElements(List<FrameworkTestElement>)` to execute the steps. It reuses the built-in handling for `REPEAT`/`END` blocks, static waits, artifact updates and timing blocks, and overrides `takeScreenShot` for its own driver. |
| `AbstractCommonElements` and `ScenarioElements` | Page-element repositories register elements with `registerElement` / `addElementInMap`. Built-in elements are pre-registered: `Repeat`, `End`, `captureScreenshot`, `updateCapturedValue`, `staticWait`, `ExecutionTimeBlockStart`, `ExecutionTimeBlockEnd`, and `accessibilityTest`. `generateTestElements(List<GenericTestStep>)` turns datasheet steps into elements. |
| `SDKClassLoader` | Finds the element generator for a portal by reflection. It uses property `<portal>.repoPath` together with `findElementGenerator` and `findImplementingClassFromRepo`. |
| `UserDefinedTask` | A custom step hook: `runTask(FrameworkTestElement)`. |
| `LocatorReader` and `Locator` | GUI and Mobile read locator repositories from JSON or CSV. |
| `BootStrap` and `ValidationEngine` | Modules log steps to Extent and evaluate assertion keywords on captured values. |

---

## 6. Configuration and properties loading

`com/hungtran/qeautomation/sdk/root/EnvProperties.java` is a lazily created singleton (double-checked locking). Its private constructor builds one merged `Properties` object in a fixed order.

```plantuml
@startuml
title Property loading sequence
start
:load autox.properties from classpath\n(ResourceLoader.loadProperties);
:envToUse = System property "envToUse"\nor value from autox.properties;
:find "<envToUse>.properties" anywhere on classpath\n(e.g. src/test/resources/envProps/sit1.properties)\nand merge with putAll;
:merge ~/.autox from the user home directory;
:add debug values bwb.skipToPage,\nbwb.submissionId, bwb.submissionStatus if supplied;
:override from -D system properties\n(only keys that already exist);
:copy every property into System properties;
:-Dtest.artifacts=k:v,k2:"v2"\n-Dfile.artifacts=<csv of key,value> -> TestArtifacts;
stop
@enduml
```

### 6.1 Precedence (lowest to highest)
1. `autox.properties` (classpath, normally `src/test/resources`).
2. `<envToUse>.properties`. The file is found by name anywhere on the classpath, so `envProps/sit1.properties` works.
3. `~/.autox` in the user home directory. Use it for machine-local secrets such as `encryption.key`.
4. `bwb` debug properties, when supplied.
5. JVM `-D` system properties. These override **only keys that already exist** after steps 1 to 4. A `-D` for a new key is not added to the merged set. It is still visible to `System.getProperty`, but `getProperty` will not see it.

```java
// EnvProperties.overridePropertiesFromSystemProperties (excerpt)
for (Entry<Object, Object> entry : System.getProperties().entrySet()) {
    if (defaultProperties.getProperty(entry.getKey().toString()) != null) {
        defaultProperties.setProperty(entry.getKey().toString(),
            entry.getValue().toString().trim());
        // values whose key contains "pass" or "pwd" are masked in the log
    }
}
```

### 6.2 Lookup API

| Method | Behaviour |
| :--- | :--- |
| `static EnvProperties getInstance()` | Singleton accessor. Loading happens once per JVM. |
| `String getProperty(String name)` | Exact key first, then a case-insensitive match. Returns `null` when the key is missing. |
| `String getCurrentEnvironmentProperty(String name)` | Reads `<envToUse>.<name>`. Throws when the key is missing. |
| `setProperty`, `getEnvToUse`, `getPortalInUse`, `getAll` | Mutation and introspection. `getPortalInUse` reads `portalInUse`. |
| `LogLevel getLogLevel()` | `log.level=FINE` returns `LogLevel.FINE`; any other value returns `NORMAL`. |

### 6.3 Properties the core reads

| Property | Used by | Default |
| :--- | :--- | :--- |
| `envToUse` | `EnvProperties`, report listeners (`Environment` field) | value in `autox.properties` |
| `retry.count` | `AutoXRetryListener` | `0` |
| `extent.report.path`, `extent.offlineMode` | `BootStrap` | `Report.html`; online |
| `encryption.key` | `EncryptUtil` | none (decrypt fails) |
| `Asset_Team`, `App_ID`, `Qtest_project_name` | Report listeners. `Asset_Team` selects BU, Domain and SubDomain from `asset-mapping.json`. | `"NA"`; upload is skipped when `Asset_Team` or `App_ID` is `"NA"` |
| `log.level`, `portalInUse`, `<portal>.repoPath` | Legacy engine | `NORMAL`; none |
| `allure.results.directory`, `allure.report.directory` (in `allure.properties`) | `AllureReportGenerator` | `build/allure-results`; `allure-report` |

The module's own test resources show a typical layout. `src/test/resources/autox.properties` sets `envToUse=sdk`, `extent.report.path=target/report.html` and `retry.count=1`, plus `App_ID`, `Qtest_project_name` and `Asset_Team`. Environment overlays are in `envProps/sdk.properties`, `envProps/sit1.properties` and `envProps/sit4.properties`.

---

## 7. Logging and reporting

The core feeds four reporting channels:

| Channel | Class | Output |
| :--- | :--- | :--- |
| **Allure steps** | `com.hungtran.autox.utils.AllureUtil` | `step(msg)`; `pass`, `failed`, `skipped` and `broken(msg, Object... args)` format the message with `MessageFormat` and call `Allure.step(text, Status.X)`; `attach(message, String... name)`. |
| **Allure HTML** | `com.hungtran.autox.support.AllureReportGenerator` | A single-file HTML report, produced at suite end through the `allure-generator` library: `new ReportGenerator(ConfigurationBuilder.bundled().build()).generateSingleFile(List.of(sc))`. A legacy `generate()` method works only with Gradle and shells out to the `allure` CLI. |
| **ExtentReports** | `core.engine.BootStrap` | A Spark HTML report at `extent.report.path`. It loads `src/test/resources/extent-config.json` when present. Each thread has its own `ExtentTest`. |
| **EQE metrics dashboard** | `AutoXReportListener` (TestNG) and `AutoXReportingJunitListener` (JUnit) | `target` or `build/autox-elk-data.ndjson` (Elasticsearch bulk format, index `qe-reporting-test_1`) and `autox-eqe-data.json`, followed by an HTTPS POST with mutual TLS to the EQE metrics service upload endpoint (`eqe-metrics-service/v1/execution-metrics/upload`, which expects HTTP 202). |

Plain logging uses SLF4J with Lombok `@Slf4j`. The test `logback.xml` writes to the console and to `logs/autox.log`, and turns off `org.openqa.selenium` and `org.json` logging.

### 7.1 Metrics record collected per test (TestNG)
`AutoXReportListener` builds one map per test. It contains:
* `Business_Unit`, `Domain` and `SubDomain` (from `asset-mapping.json` through `AssetInfoMappingReader.getBUInfo(Asset_Team)`), and `Environment`.
* `TestCaseName` (class name with dots replaced by underscores, then the method name and any data-provider parameters), `Status` (`PASSED`, `FAILED` or `SKIPPED`), start and end times in UTC, `Test_Path`, and `Test_Tag` (the TestNG groups).
* `Run_ID`, `executionID` (a UUID), `userName`, `CURL` (from the Jenkins build URL), and `Github_Repo` (the `GIT_URL` environment variable, else `.git/config`, else `git config`).
* `Platform`, `App_ID` and `Qtest_project_name`.

`onFinish(ITestContext)` writes the two data files and calls `SSLClient.makeHTTPSRequest`. The build folder is chosen by looking for `pom.xml` (giving `target`) or `build.gradle` (giving `build`).

---

## 8. TestNG and JUnit listeners

### 8.1 Automatic registration through `ServiceLoader`
Consumers do not need to declare the reporting listeners. The JAR ships Java `ServiceLoader` descriptors in `src/main/resources/META-INF/services`:

| Descriptor | Registered class |
| :--- | :--- |
| `org.testng.ITestNGListener` | `com.hungtran.autox.listeners.AutoXReportListener`, `com.hungtran.autox.listeners.AutoXSuiteListener` |
| `org.junit.platform.launcher.TestExecutionListener` | `com.hungtran.autox.listeners.junit.AutoXReportingJunitListenerService` |

`src/main/resources/junit-platform.properties` also sets `junit.jupiter.testclass.order.default = org.junit.jupiter.api.ClassOrderer$OrderAnnotation`, so JUnit classes run in `@Order` order by default.

### 8.2 Listener roles

| Class | Interface | Role |
| :--- | :--- | :--- |
| `AutoXReportListener` | `ITestListener` | Collects the metrics records and, in `onFinish`, writes NDJSON and JSON and uploads to EQE. |
| `AutoXSuiteListener` | `ISuiteListener` | `onFinish(ISuite)` calls `AllureReportGenerator.generateAllureReport()`. |
| `AutoXRetryListener` | `IRetryAnalyzer` | Re-runs a failed test up to `retry.count` times. |
| `AutoXRetryTransformer` | `IAnnotationTransformer` | Applies the retry analyzer to every `@Test` with `annotation.setRetryAnalyzer(AutoXRetryListener.class)`. It is not in the `ServiceLoader` file. Add it to `testng.xml` to switch retry on globally. |
| `AutoXReportingJunitListenerService` | `TestExecutionListener` | Delegates every callback to one shared `AutoXReportingJunitListener` (`theSingltonListenerForService()`). |
| `AutoXReportingJunitListener` | *(internal)* | Keeps a `TestReportingHandler` per `TestIdentifier` in synchronized maps. At plan end it builds `TestExecutionDetailsBuilder` and `TestMetricDetailsBuilder` objects and calls `new UploadResultToEqe().uploadMetrics(...)` from the EQE SDK. Tests whose id contains `_dontMetricMe` are not reported. |
| `CustomEventListener` | Cucumber `ConcurrentEventListener` | Logs failed scenarios to Extent. |

```java
// AutoXRetryListener.retry (excerpt)
public AutoXRetryListener() {
    String retryCountProperty = AutoXCommonLibrary.properties("retry.count");
    // parsed with a fallback to 0 on null or NumberFormatException
}

@Override
public boolean retry(ITestResult result) {
    if (retryCount < maxRetryCount) { retryCount++; return true; }
    return false;
}
```

There are no custom annotations in the module. Tests use the standard TestNG, JUnit 5 and Cucumber annotations. Cucumber glue for data loading is provided by `DataSteps`: `@Given("Input sheet is {string} and testcase id {string}")`.

---

## 9. Test data

### 9.1 `TestArtifacts`: per-thread key-value store
`com/hungtran/qeautomation/sdk/root/TestArtifacts.java` holds captured values (IDs, tokens, generated names) for the current thread:

```java
private static final ThreadLocal<HashMap<String, String>> artifacts = ThreadLocal.withInitial(HashMap::new);
public static final TestArtifacts instance = new TestArtifacts();

public Map<String, String> artifacts() // trims every value, then returns the live map
public static void destroy()           // artifacts.remove()
```

Helpers include `getFirstUnusedIndex(key)`, `printArtifacts()` (a text table that masks keys containing `"password"` or `"pwd"`) and `getArtifactsAsFormatedString(dataSep, lineSep)`. `PerformanceArtifacts` is the equivalent holder for timing values produced by execution-time blocks.

### 9.2 `DataUtil`: datasheet lookup with environment columns
`DataUtil.configureInputData(String dataSheetPath, String testCaseId)` stores the sheet path and test case id as artifacts (`datasheet`, `testcaseId`). `DataUtil.getTestData(String field)` reads a CSV whose first column is `Field`. A column named `<testCaseId>_<envToUse>` takes priority over the plain `<testCaseId>` column. The value is then enriched: `{key}` is replaced from `TestArtifacts` when the key exists, otherwise random keywords are expanded. Example from `src/test/resources/data/data.csv`:

```text
Field,tc100_sit1,tc100,TC101,TC102_sdk,TC102,TCRANDOM
Username,{FIRSTNAME},Smith,UnitTest,Kate,Ryan,{FIRSTNAME}
```

### 9.3 Enrichers and random data

| Class | Placeholder | Effect |
| :--- | :--- | :--- |
| `TestArtifactsEnricher` | `{key}` | Replaces the placeholder with the artifact value. It works on strings, Cucumber DataTables and maps (`enrichMapValues`, `enrichDataTable`, `enrich`) and can evaluate JavaScript through `JavaScriptEvaluator`. |
| `RandomValuesEnricher` | `{KEYWORD}`, `{KEYWORD, size}`, `{KEYWORD1}` (a trailing digit is parsed as an index) | Keywords come from `RandomDataConstants`: `FIRSTNAME`, `LASTNAME`, `ORGNAME`, `REALFIRSTNAME`, `REALLASTNAME`, `DOB`, `EMAIL`, `MOBILE`, `TIMESTAMP_IN_FORMAT`, `RANDOMNUMBER`, `RANDOMSTRING`. |
| `CustomFunctionEnricher` | function-style tokens | `CustomFunctionConstants`: `PHONETIC_NEW`, `EVALUATE_JS`, `RANDOM_FROM_CSV`. |
| `MultiValuesEnricher` | multiple values | Expands multi-value inputs for the keyword engine. |

### 9.4 File readers
* `CsvUtil.readCSVIntoListOfMaps(String csvFile)`.
* `JsonUtil.readJsonFileToMap`, `parseJsonFileToObject(String, Class<T>)`, `parseJsonStringToObject` and `parseJsonStringArrayToList` (Jackson).
* `XMLUtil.readXMLToString`, `generateXml(path, updates, outputFileName...)`, `xmlToHashMap(path, xpaths...)` and `updateSingleValue(path, xpath, value, outputFileName...)`.
* Legacy `ExcelUtilities` (Apache POI), `CSVUtilities`, `JSONUtilities` and `DataTableUtilities`.
* `LocatorReader.readFilesAsLocatorMap(String... filePaths)`. Files are resolved under `src/test/resources` and returned in a case-insensitive `TreeMap<String, Locator>`. JSON entries carry `key`, `selector`, `type` and `isShadow`. CSV headers are `key, selector [, type] [, isShadow]`. When `type` is empty, a selector starting with `/` or `(` is treated as XPath, and anything else as CSS.
* `AWSS3Util` has three constructors: region and keys; endpoint, region and keys (for LocalStack, with path-style access); and region only (the default credential chain). It also offers `assumeRole` through STS, plus bucket and object operations. See `doc/s3util.md` and `localstack.yml`.

---

## 10. Waits and retries

* **Test retry:** `AutoXRetryListener` with `retry.count` (section 8).
* **Static wait:** the built-in `staticWait` element in `AbstractFrameworkDefaultElementProcessor` calls `Thread.sleep` and logs a warning. The core has no polling or fluent wait. Driver-specific waits (`core.engine.AppSpecificWait`, `core.framework.UserDefinedWait`) live in the GUI and Mobile modules.
* **Repeat blocks:** `prepareRepeatElements` expands `REPEAT ... END` sections of a datasheet into repeated steps.

---

## 11. Assertions and validation

Tests can use AssertJ, with Allure integration through `allure-assertj`. The keyword engine also supports assertions written in the data. `ValidationEngine.validationApplicable(String value)` returns true when a value has the form `KEYWORD(expected)`, using a keyword from the `ValidationKeywords` enum:

```text
SHOULD_BE, SHOULD_BE_IGNORE_CASE, SHOULD_NOT_BE, SHOULD_NOT_BE_IGNORE_CASE,
CONTAINS, CONTAINS_IGNORE_CASE, SHOULD_NOT_CONTAIN, SHOULD_NOT_CONTAIN_IGNORE_CASE,
VALUE_PRESENT_IN, DATE_BETWEEN, DATE_FORMAT_SHOULD_BE, LESSTHAN, GREATERTHAN,
TABLE_CONTAINS_ROW, IS_ENABLED, WORD_COUNT_SHOULD_BE, SIZE
```

`validate(ElementValidationDetails evd)` compares the actual and expected values for the keyword and logs the result to the Extent test. There are also overloads for Cucumber DataTables against a `TabularDataHolder` (`validate(DataTable, TabularDataHolder)`) and for query results (`validateQueryResults`), which the DB module uses.

---

## 12. Encryption of secrets

`com.hungtran.autox.utils.EncryptUtil` wraps Jasypt `StandardPBEStringEncryptor`. The key is the property `encryption.key`, normally supplied through `~/.autox` or `-Dencryption.key` so that it never sits in the repository. Encrypted values are written as `ENC(....)` in property files.

```java
public static String decrypt(String text)    // strips ENC( ), throws if encryption.key is not set
public static String encrypt(String text)    // returns the encrypted text
public static String getEncryptionKey()
```

`sanitize` throws `IllegalArgumentException` when the value is not wrapped in `ENC()`.

---

## 13. ThreadLocal and parallel-execution design

| State | Scope | Notes |
| :--- | :--- | :--- |
| `TestArtifacts.artifacts` | `ThreadLocal` map | Isolates data between parallel TestNG threads. Call `AutoXCommonLibrary.cleanup()` at the end of a test, because pooled threads are reused. |
| `BootStrap` `ExtentTest` and Cucumber `Scenario` | `ThreadLocal` | When no test is set for the thread, `getLogger()` falls back to one shared default test, `"Test Steps"`. The `ExtentReports` object itself is a singleton. |
| `EnvProperties` | JVM singleton | Read-mostly after loading. `setProperty` changes it for all threads. |
| Consumer `Library` | `ThreadLocal` (consumer code) | One driver or client per thread. |
| `AutoXReportListener.startTimes` | `static HashMap` | Not thread-safe, and keyed by method name. See the pitfalls in section 17. |
| JUnit handler maps | `synchronized` collections | Safe for parallel JUnit execution. |

The module's own parallel example is `src/test/resources/testng/extent-report-parallel-test.xml`.

---

## 14. Public API surface

| Class | Public members |
| :--- | :--- |
| `AutoXCommonLibrary` | `extentTest()`, `artifacts()`, `properties(String)`, `log()`, `cleanup()` |
| `EnvProperties` | `getInstance()`, `getProperty`, `getCurrentEnvironmentProperty`, `setProperty`, `getEnvToUse`, `getPortalInUse`, `getAll`, `getLogLevel`, static `loadProperties` |
| `TestArtifacts` | `instance`, `artifacts()`, `destroy()`, `getFirstUnusedIndex`, `printArtifacts`, `getArtifactsAsFormatedString` |
| `BootStrap` | `getInstance()`, `getReport()`, `createTest(String)`, `createTest(Scenario)`, `getLogger()`, `setLogger(ExtentTest)`, `getScenario()`, `setScenario(Scenario)` |
| `AllureUtil` | `step`, `pass`, `failed`, `skipped`, `broken`, `attach` |
| `DataUtil` | `configureInputData(String, String)`, `getTestData(String)` |
| `EncryptUtil` | `decrypt`, `encrypt`, `getEncryptionKey` |
| `JsonUtil`, `CsvUtil`, `XMLUtil`, `OSUtil`, `PathUtil` | static helpers listed in section 9.4; `OSUtil.getOS()`, `isMac()`, `isWindows()`, `isLinux()`, `isHeadlessOS()`; `PathUtil.buildPath(base, user)` |
| `AWSS3Util` | `assumeRole`, `createBucket`, `uploadObject`, `listObjects`, `bucketContainsObject`, `deleteObject`, `listAllBuckets`, `bucketExists`, `downloadObject` |
| `ResourceLoader` | `loadFileFromResources(String)`, `loadProperties(String)`, `fileExistsInResources(String)` |
| `LocatorReader`, `Locator` | `readFilesAsLocatorMap(String...)`; `Locator(key, selector, type, isShadow)` with getters and setters |
| `ValidationEngine` | `validationApplicable(String)`, `validate(ElementValidationDetails)`, `validate(DataTable, TabularDataHolder)`, `validateQueryResults(...)` |
| Engine contracts | `FrameworkTestElement`, `ElementProcessor`, `DatasourceHandler`, `ScenarioElements`, `UserDefinedTask`, `AbstractFrameworkDefaultElementProcessor`, `AbstractCommonElements` |

---

## 15. C4 Level 4: class diagrams

### 15.1 Configuration, state and facade

```plantuml
@startuml
title Facade, configuration and per-thread state

class AutoXCommonLibrary <<static>> {
  +extentTest() : ExtentTest
  +properties(String) : String
  +artifacts() : Map<String, String>
  +log() : AllureUtil
  +cleanup() : void
}

class EnvProperties <<singleton>> {
  -envToUse : String
  -defaultProperties : Properties
  +getInstance() : EnvProperties
  +getProperty(String) : String
  +getCurrentEnvironmentProperty(String) : String
  +getEnvToUse() : String
  +setProperty(String, String)
  +getLogLevel() : LogLevel
  -overridePropertiesFromSystemProperties()
  -loadAutoxFileFromUserHome()
}

class TestArtifacts {
  +{static} instance : TestArtifacts
  -{static} artifacts : ThreadLocal<HashMap<String,String>>
  +{static} destroy()
  +artifacts() : Map<String, String>
  +printArtifacts()
}

class BootStrap <<singleton>> {
  -logger : ThreadLocal<ExtentTest>
  -scenario : ThreadLocal<Scenario>
  -extent : ExtentReports
  +getInstance() : BootStrap
  +getLogger() : ExtentTest
  +setLogger(ExtentTest)
  +createTest(String) : ExtentTest
}

class ResourceLoader <<static>> {
  +loadProperties(String) : Properties
  +loadFileFromResources(String) : InputStream
}

class AllureUtil {
  +step(String)
  +pass(String, Object...)
  +failed(String, Object...)
  +attach(String, String...)
}

AutoXCommonLibrary ..> EnvProperties
AutoXCommonLibrary ..> BootStrap
AutoXCommonLibrary ..> TestArtifacts
AutoXCommonLibrary ..> AllureUtil
EnvProperties ..> ResourceLoader
EnvProperties ..> TestArtifacts : test.artifacts / file.artifacts
@enduml
```

### 15.2 Listeners

```plantuml
@startuml
title TestNG and JUnit listeners

interface ITestListener
interface ISuiteListener
interface IRetryAnalyzer
interface IAnnotationTransformer
interface TestExecutionListener

class AutoXReportListener {
  -{static} startTimes : HashMap
  +onTestStart(ITestResult)
  +onTestSuccess(ITestResult)
  +onTestFailure(ITestResult)
  +onTestSkipped(ITestResult)
  +onFinish(ITestContext)
  +getDomainSubdomainMapping(Map)
}

class AutoXSuiteListener { +onFinish(ISuite) }

class AutoXRetryListener {
  -retryCount : int
  -maxRetryCount : int
  +retry(ITestResult) : boolean
}

class AutoXRetryTransformer { +transform(ITestAnnotation, Class, Constructor, Method) }

class AutoXReportingJunitListenerService {
  +{static} theSingltonListenerForService() : AutoXReportingJunitListener
}

class AutoXReportingJunitListener {
  +executionStarted(TestIdentifier)
  +executionFinished(TestIdentifier, TestExecutionResult)
  +testPlanExecutionFinished(TestPlan)
  +publishReportingForSuite(TestIdentifier, TestPlan)
  +handlerForTest(TestIdentifier) : TestReportingHandler
}

class TestReportingHandler

class SSLClient <<static>> {
  +createSSLContext(String) : SSLContext
  +makeHTTPSRequest(String, String) : Map<String, String>
}

class AllureReportGenerator <<static>> { generateAllureReport() }

ITestListener <|.. AutoXReportListener
ISuiteListener <|.. AutoXSuiteListener
IAnnotationTransformer <|.. AutoXRetryTransformer
IRetryAnalyzer <|.. AutoXRetryListener
TestExecutionListener <|.. AutoXReportingJunitListenerService
AutoXReportingJunitListener "1" *-- "many" TestReportingHandler
AutoXReportingJunitListenerService --> AutoXReportingJunitListener
AutoXReportListener ..> SSLClient
AutoXSuiteListener ..> AllureReportGenerator
AutoXRetryTransformer ..> AutoXRetryListener
@enduml
```

### 15.3 Legacy keyword engine

```plantuml
@startuml
title Keyword engine contracts

interface FrameworkTestElement {
  +getUniqueName() : String
  +setValue(String)
  +getValue() : String
  +getRepoPage() : String
  +getType() : String
  +getTestStepDesc() : String
  +getProtectedValue() : String
  +isProtected(boolean)
}

abstract class AbstractTestElement
class FrameworkBaseElement

interface ElementProcessor {
  +processElements(List<FrameworkTestElement>) throws FrameworkException
}

abstract class AbstractFrameworkDefaultElementProcessor {
  #updateArtifacts(...)
  #takeScreenShot(...)
  #prepareRepeatElements(List<FrameworkTestElement>)
  #staticWait(...)
}

interface DatasourceHandler {
  +getTestSteps(String filePath, String envToUse) : List<GenericTestStep>
}

interface ScenarioElements {
  +generateTestElements(List<GenericTestStep>)
}

abstract class AbstractCommonElements {
  +registerElement(...)
  +addElementInMap(...)
  +getDuplicateEntries() : Map
}

interface UserDefinedTask { +runTask(FrameworkTestElement) }

class GenericTestStep {
  desc; repoPageName; elementName; elementValue
}

class BaseType <<constants>> {
  REPEAT; END; STATIC_WAIT; SCREENSHOT; UPDATE_ARTIFACT
  EXECUTIONTIMEBLOCKSTART; EXECUTIONTIMEBLOCKEND; ACCESSIBILITYTEST
}

class ValidationEngine {
  +validate(ElementValidationDetails) : boolean
  +validationApplicable(String) : boolean
}

class FrameworkException

FrameworkTestElement <|.. AbstractTestElement
AbstractTestElement <|-- FrameworkBaseElement
ScenarioElements <|.. AbstractCommonElements
ElementProcessor <|.. AbstractFrameworkDefaultElementProcessor
AbstractFrameworkDefaultElementProcessor ..> BaseType
DatasourceHandler ..> GenericTestStep
AbstractFrameworkDefaultElementProcessor ..> ValidationEngine
ElementProcessor ..> FrameworkException
ScenarioElements ..> GenericTestStep
@enduml
```

### 15.4 Keyword execution flow

```plantuml
@startuml
title Datasheet to execution
participant "Test / step def" as T
participant DatasourceHandler as DS
participant "Enrichers" as EN
participant "ScenarioElements\n(module repo)" as SE
participant "ElementProcessor\n(module impl)" as EP
participant ValidationEngine as VE
participant BootStrap as BS

T -> DS : getTestSteps(file, envToUse)
DS -> T : List<GenericTestStep>
T -> EN : enrich values ({key}, {FIRSTNAME}, functions)
T -> SE : generateTestElements(steps)
SE -> T : List<FrameworkTestElement>
T -> EP : processElements(elements)
EP -> EP : prepareRepeatElements / staticWait / updateArtifacts
EP -> VE : validationApplicable(value)? validate(details)
VE -> BS : getLogger().log(...)
@enduml
```

---

## 16. How the core is tested

* **TestNG tests** in `src/test/java/com/hungtran/qe/autox/tests`: `AllureUtilTests`, `AutoXPropertiesFileTests`, `DataUtilTests` (its tests are commented out), `EncryptUtilTests`, `JsonUtilTest`, `LocatorReaderTest`, `OSUtilTest`, `RetryListenerTest`, `XMLUtilTest` and `AWSSDKUtilTests`. These are run by Maven profile `testng` (`**/com/hungtran/qe/autox/tests/**/*Tests.java` and `*Test.java`, `forkCount` 1, `reuseForks` false).
* **JUnit 5 tests:** profile `junit` is active by default and runs packages containing `testingJunit` (for example `com.hungtran.testingJunit.metricsDashBoard`, which exercises the EQE reporting listener).
* **Legacy SDK tests** in `com.hungtran.qeautomation.sdk.utils` and its sub-packages cover the CSV, Excel and JSON utilities, environment properties, the validation engine, the enrichers and random data.
* **Exclusions:** Surefire excludes `AWSSDKUtilTests` and `TestToSeeIfTestsWriteToMetrics`. They depend on external services: an S3 endpoint such as the LocalStack container described in `doc/s3util.md`, and the metrics upload.
* **Fixtures:** `src/test/resources` holds `autox.properties`, `envProps`, `allure.properties`, `logback.xml`, `extent-config.json`, locator JSON and CSV files, CSV/JSON/XLSX data and `s3/orders.json`. `build-helper` adds `src/systemtests/java` and `src/systemtests/resources` as extra source folders.
* `RetryListenerTest` shows the retry contract; it fails on the first attempt and passes on the second when `retry.count=1`.

```bash
cd autox-commons
./mvnw test               # junit profile (default)
./mvnw test -Ptestng      # TestNG suite under com.hungtran.qe.autox.tests
```

The module also has a `Jenkinsfile.groovy`, a `Makefile` (`generateChangelog` builds release notes from git history) and a `CHANGELOG`. `doc/common-issues.md` explains that a 403 from Artifactory usually means a dependency was blocked by HungTran security policy.

---

## 17. Rebuild from scratch

### 17.1 Ordered steps
1. **Parent POM:** a Java 17 multi-module Maven build with dependency management for TestNG, JUnit 5, Cucumber, Allure, AssertJ, Jackson, SLF4J and Logback, and Lombok. Resolve everything from HungTran Artifactory only.
2. **Resource loading:** a `ResourceLoader` that reads from the context classloader and falls back to searching the classpath by file name. This lets environment files live in sub-folders.
3. **Configuration:** a singleton `EnvProperties` with the five-layer precedence in section 6. Decide early whether `-D` may add new keys (the current code does not allow it).
4. **Per-thread state:** `TestArtifacts` backed by `ThreadLocal`, with a `destroy()` method that is called from a teardown hook.
5. **Facade:** `AutoXCommonLibrary` with static accessors, plus the documented consumer `qe()` pattern.
6. **Reporting:** `AllureUtil`, then a suite-end `AllureReportGenerator`, then the Extent `BootStrap` with `ThreadLocal` tests (only if Extent is still required).
7. **Listeners:** TestNG and JUnit listeners registered through `META-INF/services`, and a retry analyzer with an opt-in annotation transformer.
8. **Metrics:** build the per-test record, write NDJSON and JSON locally, and upload through the EQE SDK. Prefer the SDK over a hand-rolled mTLS client.
9. **Data and utilities:** CSV, JSON and XML readers, `DataUtil` with environment columns, enrichers, `EncryptUtil` and `LocatorReader`.
10. **Keyword engine (only if datasheet-driven modules are kept):** `FrameworkTestElement`, `ElementProcessor`, `AbstractFrameworkDefaultElementProcessor`, `ScenarioElements`, `ValidationEngine` and `FrameworkException`.
11. **Tests:** TestNG and JUnit profiles, fixtures under `src/test/resources`, and exclusions for tests that need external services.

### 17.2 Minimal set of classes

| Class or interface | Minimum responsibility |
| :--- | :--- |
| `ResourceLoader` | Open a classpath file by name; load `Properties` |
| `EnvProperties` | Merge layered properties; `getProperty` |
| `TestArtifacts` | `ThreadLocal` `Map<String, String>` with `destroy()` |
| `AutoXCommonLibrary` | Static facade |
| `AllureUtil` | Steps with status and attachments |
| `AutoXRetryListener` and `AutoXRetryTransformer` | Configurable retry |
| `AutoXReportListener`, `AutoXSuiteListener`, JUnit service listener | Metrics and report generation |
| `EncryptUtil` | `ENC(...)` values decrypted with a key from outside the repository |
| `FrameworkException` | Common checked exception for modules |

### 17.3 Design decisions and trade-offs
* **Static facade and singletons:** simple to call from any layer, but hard to mock and to reset between tests. `EnvProperties` loads once per JVM, so changing `envToUse` after first use has no effect. This is why the property tests set system properties before first access.
* **Per-module JARs with a consumer-owned `qe()`:** small classpaths and clear ownership, at the cost of each project writing a small amount of glue.
* **ServiceLoader registration:** reporting cannot be forgotten, but it also cannot easily be switched off. Upload is skipped only when mandatory fields are `"NA"`.
* **Copying properties into System properties:** convenient for libraries that read `System.getProperty`, but it leaks every configuration value (including secrets) into the JVM-wide namespace.
* **Two report engines (Allure and Extent):** kept for backward compatibility. A rebuild can pick one.

### 17.4 Extension points to preserve
* **New random keywords:** add to `RandomDataConstants` and handle them in `RandomDataGenerator`.
* **Element type, processor and repository contracts** (section 5.3).
* **New assertion keywords:** add to `ValidationKeywords` and implement in `ValidationEngine`.
* **Asset ownership:** extend `asset-mapping.json` with new `Asset_Team` keys.
* **New report channels:** add another `ITestNGListener` or `TestExecutionListener` entry in `META-INF/services`.

### 17.5 Pitfalls found in the current code
> **Warning:**
* `ResourceLoader.fileExistsInResources` returns `loadFileFromResources(name) == null`, which is the inverse of its name.
* `AutoXReportListener` hardcodes `frameworkVersion` (`"102-SNAPSHOT"`) and `Browser` (`"EDGE"`). The JUnit listener hardcodes the browser, the qTest project name and placeholder tags.
* `AutoXReportListener.startTimes` is a static, non-synchronized `HashMap` keyed by method name. Parallel runs, or the same method name in two classes, can overwrite each other's start times.
* `SSLClient` and the legacy `Configurations` enum contain hardcoded keystore passwords and a service credential. A rebuild must load these from a secret store or the EQE SDK, never from source code.
* `EncryptUtil.decrypt` prints the encrypted input to standard output. `encrypt` returns the plaintext when encryption fails, instead of throwing.
* `-D` overrides apply only to keys that already exist, which surprises users who pass new keys.
* Every configuration value is copied into JVM `System` properties.
* `staticWait` uses `Thread.sleep`. Prefer condition-based waits in a rebuild.
* When no Extent test is set for a thread, all threads share the default `"Test Steps"` node, so parallel logs mix together.
* `TestArtifacts` values leak across tests on pooled threads unless `cleanup()` is called.
* Housekeeping issues: a stray file named `core/engine/BootStrap.java`; a commented-out `FakerUtil` and Spring `CommonConfig`; an empty `TestUtil`; and old and new packages that overlap in purpose (for example `CsvUtil` and `CSVUtilities`, `JsonUtil` and `JSONUtilities`).

---

## 18. Source references

| Topic | File |
| :--- | :--- |
| **Facade** | `com/hungtran/autox/core/AutoXCommonLibrary.java` |
| **Configuration** | `com/hungtran/qeautomation/sdk/root/EnvProperties.java`, `com/hungtran/autox/support/ResourceLoader.java` |
| **Per-thread state** | `com/hungtran/qeautomation/sdk/root/TestArtifacts.java`, `PerformanceArtifacts.java` |
| **Reporting** | `com/hungtran/autox/listeners/*`, `com/hungtran/autox/listeners/junit/*`, `com/hungtran/autox/support/AllureReportGenerator.java`, `SSLClient.java`, `core/engine/BootStrap.java` |
| **ServiceLoader files** | `autox-commons/src/main/resources/META-INF/services/` |
| **Data and enrichment** | `com/hungtran/autox/utils/DataUtil.java`, `com/hungtran/qeautomation/sdk/enrichment/*`, `com/hungtran/qeautomation/sdk/generators/*` |
| **Validation** | `com/hungtran/qeautomation/sdk/engine/validation/ValidationEngine.java`, `ValidationKeywords.java` |
| **Encryption** | `com/hungtran/autox/utils/EncryptUtil.java` |
| **Build and docs** | `pom.xml` (root), `autox-commons/pom.xml`, `autox-commons/README.md`, `autox-commons/doc/` |