# 07 AutoX Framework - Build, CI/CD, Scaffold and Rebuild Guide

> **Info:** This page is the final reference in the AutoX Java series. It covers how the repository is built, tested, scanned, versioned and published; how local infrastructure (`devstack`) and the project generator (`scaffold`) work; and how to rebuild the whole framework from scratch. Every statement comes from the repository files. Paths are relative to the repository root (`autox-java`).

---

## 1. Repository layout

```text
autox-java/
├── pom.xml                        # parent POM (com.hungtran.qeautomation:autox-java:0.0.0-SNAPSHOT)
├── mvnw, mvnw.cmd, .mvn/wrapper/  # Maven Wrapper (Maven 3.9.9) + Artifactory settings.xml
├── Jenkinsfile.groovy             # main CI build, test and deploy pipeline
├── Jenkinsfile-snyk.groovy        # Snyk security scan pipeline
├── ci/utils.groovy                # shared Jenkins helpers (Docker image, Maven, Snyk)
├── Makefile                       # shortcuts for devstack and Snyk
├── devstack/                      # Docker Compose files for Kafka, LocalStack (S3), Postgres
├── scaffold/                      # interactive macOS project generator (autox-project-generator.sh)
├── scripts/                       # create-release.sh, generate-versions-html.sh
├── docs/                          # autox-local-config.md, autox-versioning.md, encryption-guide.md, retry-failed-tests.md
├── autox-commons/                 # core library (config, listeners, reporting, utils)
├── autox-rest/                    # REST, SOAP, GraphQL, Kafka clients
├── autox-gui/                     # Selenium WebDriver automation + axe-core
├── autox-mobile/                  # Appium / Perfecto automation
├── autox-db/                      # JDBC PostgreSQL client
├── autox-mainframe/               # IBM 3270 (ZTI + legacy wc3270)
├── autox-desktop/                 # Windows desktop (excluded from reactor)
└── autox-playwright/              # empty placeholder (.mvn/ only, excluded from reactor)
```

---

## 2. Maven reactor and build lifecycle

### 2.1 Parent POM (`pom.xml`)
* **Coordinates:** `com.hungtran.qeautomation:autox-java:0.0.0-SNAPSHOT`, packaging `pom`.
* **Java version:** 17 (`java.version`, `maven.compiler.source`, `maven.compiler.target`).
* **Modules in reactor:** `autox-commons`, `autox-db`, `autox-gui`, `autox-mainframe`, `autox-mobile`, `autox-rest`. `autox-desktop` is commented out; `autox-playwright` is not listed.
* **Lockstep versioning:** `<autox.commons.version>${project.version}</autox.commons.version>`. Every sibling module references `autox-java-commons` using `${autox.commons.version}`, so all six modules always share one version.
* **Shared dependencies (inherited by every module):** `assertj-core` 3.27.7, `lombok` 1.18.30, `allure-cucumber7-jvm` / `allure-testng` / `allure-rest-assured` / `allure-assertj` 2.24.0, `testng` 7.9.0, `jackson-core/databind/annotations` (via `jackson-bom` 2.21.1), `logback-classic` 1.5.25 (`slf4j-api` 1.7.36).
* **Dependency management:** Selenium 4.37.0, Jackson BOM 2.21.1, Logback 1.5.25, SLF4J 1.7.36, `commons-codec` 1.14, `plexus-utils` 4.0.1.

### 2.2 Plugins and lifecycle bindings

| Plugin | Version | Phase | Configuration |
| :--- | :--- | :--- | :--- |
| `maven-compiler-plugin` | 3.13.0 | `compile` | Java 17 |
| `maven-checkstyle-plugin` | 3.3.0 | `validate` | `google_checks.xml`, `consoleOutput=true`, `failsOnError=true`, `violationSeverity=error` |
| `maven-surefire-plugin` | 3.5.2 | `test` | `forkCount=1`, `reuseForks=false`, `forkedProcessTimeoutInSeconds=600`, `testFailureIgnore=false` |
| `allure-maven` | 2.10.0 | `site` / manual | `reportVersion=2.27.0`, downloads Allure zip from HungTran Artifactory |
| `maven-surefire-report-plugin` | 3.5.2 | `site` / manual | `aggregate=true` |
| `versions-maven-plugin` | 2.17.1 | manual / CI | `mvn versions:set -DnewVersion=...` |

### 2.3 Maven profiles
* `testng` (`activeByDefault=true`): adds `surefire-testng` 3.5.2 to Surefire.
* `junit` (activated with `-Pjunit`): switches Surefire to `surefire-junit-platform` 3.5.2 and includes only `**/testingJunit/**/*Test*.java` (used by `autox-commons` JUnit 5 listener tests).

### 2.4 Repositories and distribution
* **Wrapper:** `.mvn/wrapper/maven-wrapper.properties` downloads Maven `3.9.9` from `https://artifactory.aus.thenational.com/artifactory/hungtran-maven-central/`.
* **Settings:** `.mvn/wrapper/settings.xml` mirrors `*` to `https://artifactory.aus.thenational.com/artifactory/hungtran-maven-central` and configures `QE-AUTOSDK-build` and `QE-AUTOSDK-release` with `${env.ARTIFACTORY_USER}` and `${env.ARTIFACTORY_API_KEY}`.
* **Publish targets (`distributionManagement`):**
  * Releases: `QE-AUTOSDK-release` -> `https://artifactory.aus.thenational.com/artifactory/QE-AUTOSDK-release`
  * Snapshots: `QE-AUTOSDK-build` -> `https://artifactory.aus.thenational.com/artifactory/QE-AUTOSDK-build`

### 2.5 Common build commands

```bash
# Build all six reactor modules without running tests (matches README.md)
./mvnw clean install -DskipTests -s .mvn/wrapper/settings.xml

# Run checkstyle only
./mvnw checkstyle:check -s .mvn/wrapper/settings.xml

# Run autox-commons tests (both runners)
./mvnw test -pl autox-commons -Ptestng -s .mvn/wrapper/settings.xml
./mvnw test -pl autox-commons -Pjunit -s .mvn/wrapper/settings.xml

# Run unit tests of another module (e.g. mainframe mocks)
./mvnw test -pl autox-mainframe -s .mvn/wrapper/settings.xml
```

---

## 3. CI/CD pipelines (Jenkins)

### 3.1 Pipelines in the repository

| File | Trigger / purpose | Stages |
| :--- | :--- | :--- |
| `Jenkinsfile.groovy` | Main pipeline on `main` and PRs. Runs inside Docker image `qe-autosdk-docker-build.artifactory.aus.thenational.com/sdk-docker-ui-test:2.4` (`ci/utils.groovy`). | 1. **Build:** `mvn clean install -DskipTests -s .mvn/wrapper/settings.xml` (on `main`, first sets version `0.1.${BUILD_NUMBER}`).<br>2. **Code Quality:** `mvn checkstyle:check`.<br>3. **Unit Tests:** `mvn test -pl autox-commons -Ptestng` (note: only `autox-commons` is tested in CI; other modules need external services or browsers).<br>4. **Deploy to Artifactory** (`main` only): `mvn deploy -DskipTests`.<br>5. **Generate Release** (`main` only): `./scripts/create-release.sh` (creates a GitHub release with `gh`). |
| `Jenkinsfile-snyk.groovy` | Scheduled / manual security scan. | Runs Snyk test and `snyk monitor` on `pom.xml` with `--all-projects --exclude=autox-desktop` (`ci/utils.groovy`). |
| `autox-commons/Jenkinsfile.groovy`, `autox-rest/Jenkinsfile.groovy`, `autox-mobile/Jenkinsfile.groovy` | Per-module pipelines (legacy / standalone). | Single-module build and deploy using the same Docker image. |

```plantuml
@startuml
title Jenkins main branch pipeline
skinparam componentStyle rectangle
left to right direction

component "Git push to main" as git
component "1. Build\nversions:set 0.1.BUILD_NUMBER\nmvn clean install -DskipTests" as b
component "2. Code Quality\nmvn checkstyle:check" as cs
component "3. Unit Tests\nmvn test -pl autox-commons -Ptestng" as ut
component "4. Deploy\nmvn deploy -DskipTests" as dep
component "5. Release\nscripts/create-release.sh" as rel
database "HungTran Artifactory\nQE-AUTOSDK-release" as art
component "GitHub Enterprise\nRelease + tag" as gh

git --> b
b --> cs
cs --> ut
ut --> dep
dep --> art
dep --> rel
rel --> gh
@enduml
```

### 3.2 Versioning and release scripts
* **Version scheme (`docs/autox-versioning.md`):** `0.1.<buildNumber>`, where `<buildNumber>` is the Jenkins `BUILD_NUMBER`. The committed `pom.xml` keeps `0.0.0-SNAPSHOT` so local builds never overwrite a published version.
* **`scripts/create-release.sh`:** Reads `<version>` from root `pom.xml` via `xmllint`, aborts if it is `0.0.0-SNAPSHOT` or if tag `v<version>` already exists, creates a GitHub release using `gh release create` with `--generate-notes`, and uploads `scripts/versions.html` if present.
* **`scripts/generate-versions-html.sh`:** Queries the Artifactory storage API for `com/hungtran/qeautomation/autox-java` and renders an HTML index of all published versions.

---

## 4. Local integration stack (`devstack/`)

`devstack/` lets developers run integration tests locally without connecting to shared environments. Everything is driven from the root `Makefile` using Docker Compose. Images come from HungTran's internal registry `cd.artifactory.aus.thenational.com`.

| Service | Compose file | Container / image | Ports | Makefile targets | Used by |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **PostgreSQL** | `devstack/docker-compose-postgres.yml` (and `autox-db/docker-compose.yml`) | `postgres:14.10-ubi8`, db `autoxdb` | `5432` | `devstack.postgres.start`, `devstack.postgres.stop` | `autox-db` `TestPostgresClient` |
| **LocalStack (S3)** | `devstack/docker-compose-localstack.yml` | `localstack/localstack:4.13.1`, service `s3` | `4566` | `devstack.localstack.start`, `devstack.localstack.stop` | `autox-commons` `AWSS3Util` / `AWSSDKUtilTests` |
| **Kafka + Zookeeper + Schema Registry** | `devstack/docker-compose-kafka.yml` | `cp-zookeeper:7.6.1`, `cp-kafka:7.6.1`, `cp-schema-registry:7.6.1` | `2181`, `9092`, `8081` | `devstack.kafka.start`, `devstack.kafka.stop` | `autox-rest` `KafkaClient` / `AvroKafkaClient` |
| **All services** | all three | — | — | `devstack.start`, `devstack.stop` | full local testing |

---

## 5. Project scaffold (`scaffold/`)

`scaffold/autox-project-generator.sh` is an interactive Bash script (documented in `scaffold/README.md`) that bootstraps a new consumer test project from a reference Gradle template repository (`autox-java-testng-template`).

### 5.1 What the script does
1. Checks prerequisites: `git`, `gh` (GitHub CLI, authenticated against `github.aus.thenational.com`), `java` (17+), and Gradle. Note: it uses BSD `sed -i ''` syntax, so it runs on macOS only.
2. Prompts for: project name, target directory, base Java package (e.g. `com.hungtran.myservice.tests`), `Asset_Team`, `App_ID`, `Qtest_project_name`, and Y/N toggles for each optional module (`autox-gui`, `autox-rest`, `autox-mobile`, `autox-db`, `autox-mainframe`). `autox-commons` is always included.
3. Clones the template repository (shallow `--depth 1`), strips `.git`, and re-initialises a clean repository.
4. For every **unselected** module, deletes its sample test files and removes its `implementation 'com.hungtran.qeautomation:autox-java-...'` line from `build.gradle` and its field/initialisation from `Library.java`.
5. Replaces the template package name, `App_ID`, `Asset_Team` and `Qtest_project_name` in `autox.properties` and `build.gradle`.
6. Runs `./gradlew clean test` to verify the generated project compiles and passes its smoke tests.

### 5.2 Structure of a generated consumer project

```text
<project-name>/
├── build.gradle                     # declares only the selected autox-java-* JARs
├── settings.gradle
└── src/test/
    ├── java/<base-package>/
    │   ├── Library.java             # ThreadLocal qe() facade holding only selected modules
    │   └── ...Tests.java            # sample tests for selected modules
    └── resources/
        ├── autox.properties         # envToUse, App_ID, Asset_Team, Qtest_project_name
        ├── envProps/                # <env>.properties overlays
        └── locators/                # CSV / JSON locator files (if GUI or Mobile selected)
```

---

## 6. Consolidated configuration properties reference

All properties are resolved through `EnvProperties` (`autox.properties` -> `<envToUse>.properties` -> `~/.autox` -> `-D` overrides for existing keys).

| Category | Property key | Module | Default / example |
| :--- | :--- | :--- | :--- |
| **Core & env** | `envToUse` | `commons` | `sit1` / `sdk` |
| | `retry.count` | `commons` | `0` |
| | `encryption.key` | `commons` | set in `~/.autox` or `-D` |
| | `test.artifacts`, `file.artifacts` | `commons` (via `-D`) | `k:v,k2:v2` / CSV path |
| **Reporting & EQE** | `extent.report.path`, `extent.offlineMode` | `commons` | `Report.html`, `false` |
| | `Asset_Team`, `App_ID`, `Qtest_project_name` | `commons` | `"NA"` (EQE upload skipped if `"NA"`) |
| | `allure.results.directory`, `allure.report.directory` | `commons` (`allure.properties`) | `target/allure-results`, `allure-report` |
| **Web UI** | `browserName` | `gui` | `edge` (`chrome`, `firefox`, `ie`, `perfecto`) |
| | `useWebDriverManager` | `gui` | `true` (else Edge driver from Artifactory) |
| | `EXECUTION_MODE` (`execution.mode`) | `gui` | `local` or `remote` |
| | `grid.url` | `gui` | Selenium Grid hub URL |
| | `edgeHeadless`, `chromeHeadless`, `firefoxHeadless` | `gui` | `true` / `false` |
| | `browser.edge.arguments`, `edge.profile.name`, `usePrivateMode`, `browser-maximize` | `gui` | browser flags |
| | `useProxy`, `PROXY_URL`, `PROXY_PORT` | `gui` | proxy settings |
| | `browser.pageload.timeout`, `browser.implicitwait.timeout` | `gui` | `60` (seconds) |
| | `keepBrowserOpen` | `gui`, `playwright` | `false` |
| | `artifactory.username`, `artifactory.api.key` | `gui` | Artifactory creds (supply via secrets) |
| **REST & Kafka** | `<env>.<api>.baseURL`, `apiToUse` | `rest` | script-less API config |
| | `<configKey>.kafka.bootstrapServers`, `topic`, `groupId`, `schema.registry.url`, `ssl.*` | `rest` | Kafka client config |
| **Mobile** | `perfecto.url`, `perfecto.securityToken` | `mobile` | Perfecto cloud (token via secrets) |
| | `perfecto.reportium.enable`, `.projectName`, `.projectVersion`, `.tags` | `mobile` | Reportium config |
| **Mainframe** | `zti.port`, `zti.debug.mode`, `zti.powershell.path` | `mainframe` | `8088`, `false`, auto-detect |
| **Desktop** | `desktopFrameworkToUse`, `<app>.appPath`, `jacobDllVersionToUse` | `desktop` | `AUTOIT`/`UIA`/`SAP`/`SIKULI`/`WINAPP` |

---

## 7. Complete rebuild guide

If a team needs to rebuild AutoX Java cleanly from scratch while keeping full compatibility with existing consumer projects, follow this plan.

### 7.1 Target architecture improvements over the current repo
1. **Unify on one API generation:** Build only the fluent `com.hungtran.autox.*` APIs. Drop the legacy keyword engine (`com.hungtran.qeautomation.sdk.*`, `core.engine.*`, `WebInteractionUtility`, `X3270Driver`, `autox-desktop`) unless migrating existing keyword suites is a hard requirement—and if it is, isolate it in a separate `autox-legacy-sdk` JAR so modern consumers do not carry it.
2. **Publish a proper BOM (`autox-java-bom`):** Pin all third-party versions (Selenium, REST Assured, Appium, Jackson, Allure, TestNG, AssertJ, Logback) in a BOM that consumers import, instead of leaking test dependencies from the parent POM into every module JAR.
3. **Replace static singletons with a scoped `TestContext`:** Keep `EnvProperties` immutable once loaded, and hold `Artifacts`, `StepLogger`, and channel sessions inside a single `TestContext` `ThreadLocal` with one `TestContext.cleanup()` hook invoked automatically by the TestNG/JUnit listener on test finish—eliminating per-module `cleanup()` boilerplate and preventing thread-pool leaks.
4. **Harden security:** Remove every hard-coded keystore password, credential or token from source and test resources; load mTLS stores and tokens from external paths/secret managers; never copy all properties blindly into `System.getProperties()`.
5. **Fix concurrency bugs in reporting:** Replace `AutoXReportListener.startTimes` (`static HashMap` keyed by method name) with a `ConcurrentHashMap` keyed by `ITestResult` identity or `Thread.currentThread().getId()`, and read `frameworkVersion` and `Browser` dynamically instead of hard-coding `"102-SNAPSHOT"` and `"EDGE"`.

### 7.2 Step-by-step build order

| Phase | Deliverable | Key classes & verification |
| :--- | :--- | :--- |
| **1. Build & BOM** | Parent POM + `autox-java-bom` + Maven wrapper + Checkstyle + Jenkinsfile | Java 17, Artifactory repos, `testng` & `junit` profiles. Verify `./mvnw validate` passes on an empty reactor. |
| **2. Core (`autox-commons`)** | `ResourceLoader`, `EnvProperties` (immutable, `-D` allows new keys), `EncryptUtil`, `TestContext` (`Artifacts`, `StepLogger`), `AllureUtil`, `AutoXReportListener` (thread-safe), `AutoXSuiteListener`, `AutoXRetryListener` + `AutoRetryTransformer`, `DataUtil`, `LocatorReader`. | Verify with TestNG + JUnit 5 unit tests, parallel execution test, and `META-INF/services` auto-registration. |
| **3. API (`autox-rest`)** | `RestClient` (REST Assured + `AllureRestAssured` + timeouts + `RestClientUtil` variable substitution + HTML attachment), `KafkaClient` & `AvroKafkaClient`, `SimpleHttpServer` for self-tests. | Verify against `SimpleHttpServer` and `devstack` Kafka/Schema Registry. |
| **4. Web UI (`autox-gui` and/or `autox-playwright`)** | Shared `WebUi` interface; `IDriver` + `DriverFactory` + `DriverHolder` (`quitAndRemove()`); `GUI` fluent actions (fix dynamic locator copy bug); `AllyUtil` (axe-core); `AllureTestLifecycleListener` for failure screenshots. | Verify headless Edge/Chrome tests against local mock pages. |
| **5. Data & Mainframe (`autox-db`, `autox-mainframe`)** | `PostgresClient` (classpath SQL loading, SLF4J + Allure `@Step`, uniform query timeout); `MainframeClient` interface + `ZTIEmulatorClient` + `ZTIServer` (configurable bootstrap location, PID tracking). | Verify `autox-db` against `devstack` Postgres; verify `autox-mainframe` with mocked `HttpClient`. |
| **6. Mobile (`autox-mobile`)** | `ConfigLoader` (`mobile-devices.json`), `OptionsBuilder` (set all capabilities before driver creation), `DriverFactory`, `Mobile` fluent facade, `GestureUtil`, `Reportium`. | Verify catalog/capability unit tests + one smoke test per OS on device farm. |
| **7. Scaffold & Docs** | Cross-platform project generator (Python/Node or POSIX shell without macOS-only `sed -i ''`), `devstack` compose files, and consumer quickstart docs. | Generate a fresh project for each module combination and run its build end-to-end. |