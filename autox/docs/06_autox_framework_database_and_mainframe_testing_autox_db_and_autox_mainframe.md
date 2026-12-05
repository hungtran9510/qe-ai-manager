# 06 AutoX Framework - Database and Mainframe Testing (`autox-db` and `autox-mainframe`)

> **Info:** This page documents the two "back-end system" modules of AutoX Java: `autox-db` (relational database testing) and `autox-mainframe` (IBM 3270 mainframe terminal testing). It goes from the C4 container view down to class level, and ends with a guide for rebuilding both modules from scratch. Every statement is taken from the source code in the `autox-java` repository (root version `0.0.0-SNAPSHOT`, Java 17).
>
> Related pages in this series: 01 Architecture Overview, 02 Core (`autox-commons`), 03 REST, 04 Web UI, 05 Mobile and Desktop, 07 Build, CI/CD, Scaffold and Rebuild Guide. This page assumes the reader knows the `autox-commons` concepts (`EnvProperties`, `autox.properties`, `BootStrap`, `AllureUtil`, the `qe()` facade) described on page 02.

---

## 1. Purpose and scope

### 1.1 Module summary

| Item | `autox-db` | `autox-mainframe` |
| :--- | :--- | :--- |
| **Maven coordinates** | `com.hungtran.qeautomation:autox-java-database` | `com.hungtran.qeautomation:autox-java-mainframe` |
| **Parent** | `com.hungtran.qeautomation:autox-java:0.0.0-SNAPSHOT` (root `pom.xml`, both listed in `<modules>`) | `com.hungtran.qeautomation:autox-java:0.0.0-SNAPSHOT` |
| **Main package(s)** | `com.hungtran.autox.postgres` | `com.hungtran.autox.mainframe`, `com.hungtran.autox.mainframe.support`, `com.hungtran.autox.mainframe.core`, `com.hungtran.automation.mainframe` |
| **Production classes** | 1 (`PostgresClient`, 207 lines) | 16 files, about 2,580 lines (largest: `ZTIEmulatorClient` 950, `X3270Driver` 712, `ZTIServer` 346) |
| **Key dependencies** | `autox-java-commons`, `org.postgresql:postgresql:42.7.7`, `com.oracle.ojdbc:ojdbc8:19.3.0.0`, `org.mariadb.jdbc:mariadb-java-client:2.6.0` | `autox-java-commons` only (Jackson, Allure, AssertJ, Lombok, SLF4J come through commons and the parent pom); test: TestNG 7.9.0, Mockito 5.5.0 |
| **External runtime needed** | A reachable PostgreSQL server (local: `autox-db/docker-compose.yml` or `make devstack.postgres.start`, image `cd.artifactory.aus.thenational.com/postgres:14.10-ubi8`) | The ZTI/TNZ wrapper REST API on `localhost:${zti.port}` (started by `ZTIServer`), or for the legacy driver a local `wc3270` executable (Windows only) |
| **Distribution** | Artifactory `QE-AUTOSDK-build` (snapshots) and `QE-AUTOSDK-release` (releases) | Artifactory `QE-AUTOSDK-build` (snapshots) and `QE-AUTOSDK-release` (releases) |

---

## 2. C4 Level 1 and 2: where these modules sit

Both modules are thin client libraries loaded into the test JVM. Neither starts a server inside the JVM; they talk to an external system (a database over JDBC, or a terminal emulator over local HTTP). Both depend on `autox-commons` for configuration and reporting, but to very different degrees: `autox-db` uses almost nothing from commons, while `autox-mainframe` uses `AutoXCommonLibrary.properties()`, `OSUtil`, `Constants`, `BootStrap` and Allure.

```plantuml
@startuml
title C4 container view (db and mainframe)
skinparam componentStyle rectangle
left to right direction

actor "Test engineer / CI job" as tester

node "Test JVM - TestNG test project" as JVM {
  component "Test classes" as tests
  component "Project Library qe facade" as lib
  component "autox-java-database\nPostgresClient" as db
  component "autox-java-mainframe\nZTIEmulatorClient, ZTIServer,\nlegacy X3270Driver" as mf
  component "autox-java-commons\nEnvProperties, BootStrap, AllureUtil, OSUtil" as commons
}

database "PostgreSQL server" as pg
component "ZTI / TNZ wrapper REST API\nlocalhost:zti.port, default 8088" as zti
component "wc3270 emulator process\n-httpd REST port, Windows" as wc
node "IBM mainframe\nTN3270 host" as host
database "Allure results / target or build folder" as allure
component "GitHub Enterprise raw\nQE/tnz-wrapper-api bootstrap script" as ghe

tester --> tests
tests --> lib
lib --> db
lib --> mf
db --> pg : JDBC, DriverManager
db ..> commons : compile dependency only
mf --> zti : HTTP JSON
mf ..> wc : legacy HTTP GET
mf --> ghe : download bootstrap.sh / .bat at start
zti --> host : TN3270
wc ..> host : TN3270
mf --> commons
mf --> allure : steps, HTML screenshots
@enduml
```

**Diagram description:** The test project owns a `Library` class that exposes modules through `qe()`. `PostgresClient` opens a JDBC connection straight to PostgreSQL. The mainframe module sends HTTP JSON calls to a local ZTI/TNZ wrapper API that holds the real TN3270 session to the mainframe. `ZTIServer` downloads a bootstrap script from GitHub Enterprise and starts that API. The legacy path launches a `wc3270` emulator with its built-in HTTP server and sends it `x3270` action commands. Only the mainframe module writes to the Allure report.

---

## 3. `autox-db` (`autox-java-database`)

### 3.1 What is actually implemented
The module contains exactly one production class: `com.hungtran.autox.postgres.PostgresClient`. The pom ships three JDBC drivers, but only the PostgreSQL driver is used in code. The root README advertises `"PostgreSQL, Oracle database automation"`; Oracle and MariaDB support exist only as transitive drivers that a consumer could use directly with plain JDBC.

| Database | Driver on classpath | AutoX client class | Status |
| :--- | :--- | :--- | :--- |
| **PostgreSQL** | `org.postgresql:postgresql:42.7.7` (driver class `org.postgresql.Driver`) | `PostgresClient` | Implemented and tested (`TestPostgresClient`) |
| **Oracle** | `com.oracle.ojdbc:ojdbc8:19.3.0.0` | *none* | Driver only |
| **MariaDB / MySQL** | `org.mariadb.jdbc:mariadb-java-client:2.6.0` | *none* | Driver only |

### 3.2 C4 Level 3: components inside `PostgresClient`
Although it is one class, `PostgresClient` has six distinct responsibilities. Treat them as components when rebuilding.

| Component | Implemented by | Responsibility |
| :--- | :--- | :--- |
| **Driver bootstrap and URL builder** | constructor `PostgresClient(String server, String database, String user, String password)` | Loads `org.postgresql.Driver` with `Class.forName`; prefixes `jdbc:postgresql://` if missing; builds `connectionUrl = server + "/" + database`; stores username and password in final fields. |
| **Connection factory** | `private Connection createConnection()` | `DriverManager.getConnection(url, user, password)`. A new physical connection for every call. No pool. |
| **Query catalogue (SQL file parser)** | `configureSQLFile(String filePath)`, field `Map<String, String> sqlQueries` | Reads a `key=value` SQL file from `${user.dir}/src/test/resources/<filepath>` and stores each named query. |
| **Query lookup** | `private String getQueryFromSqlFile(String queryKey)` | Returns the SQL text or throws `RuntimeException("Query key '...' not found in file: ...")`. |
| **Parameter binder** | `private void setStatementParameters(PreparedStatement, Object...)` | Maps Java types to typed `setXxx` calls on a `PreparedStatement`. |
| **Executor, result mapper and assertion** | `execute`, `createTable/insert/update/delete`, `select`, `assertRecordExists` | Runs DDL/DML, maps a `ResultSet` to `List<Map<String, Object>>`, or throws `AssertionError` when no row matches. |

```plantuml
@startuml
title autox-db component view
skinparam componentStyle rectangle
top to bottom direction

component "Test method" as test

package "PostgresClient" {
  component "Query catalogue\nconfigureSQLFile + sqlQueries map" as cat
  component "Public API\ncreateTable insert update delete\nexecute select assertRecordExists" as api
  component "getQueryFromSqlFile" as look
  component "createConnection\nDriverManager" as conn
  component "setStatementParameters" as bind
  component "ResultSet to List of LinkedHashMap" as map
}

database "src/test/resources/sql/*.sql" as sqlfile
database "PostgreSQL" as pg

test --> api
sqlfile --> cat
api --> look
look --> cat
api --> conn
conn --> pg
api --> bind
api --> map
@enduml
```

**Diagram description:** The test calls a public method with a query key and parameters. The client resolves the key against the in-memory catalogue loaded from the SQL file, opens a fresh JDBC connection, binds parameters, executes, and (for `select`) maps rows into ordered maps.

### 3.3 Connection management and pooling
* Every public call does `try (Connection conn = createConnection(); PreparedStatement stmt = conn.prepareStatement(sql))`. Connection and statement are closed by try-with-resources at the end of the call.
* There is no connection pool, no `DataSource`, no transaction control (auto-commit is the driver default), and no reuse between calls. This keeps the client stateless and thread-safe per call, at the cost of a TCP and authentication handshake per query.
* Query timeout: `stmt.setQueryTimeout(60)` is applied in `execute` and `select`, but not in `assertRecordExists`.

### 3.4 Credentials handling
* Credentials are constructor arguments and are kept in `private final` fields. The module does not read any property, environment variable or vault.
* The test `TestPostgresClient` and the README pass literal local values for the docker database. For real environments the consumer should read them from `autox.properties` via `AutoXCommonLibrary.properties(...)` or from a secret store, and never commit them.
* No credential is logged: all logging lines in the class are commented out.

### 3.5 SQL file format and parser rules
Queries live in a file under `src/test/resources`, one named query per entry, each terminated by a semicolon. Example from `autox-db/src/test/resources/sql/seed.sql`:

```sql
-- sql/seed.sql (excerpt)
createTable=CREATE TABLE IF NOT EXISTS Employee (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    age INTEGER NOT NULL
);

userCreation2=INSERT INTO Employee (name, email, age) VALUES ('Jane Doe', ?, ?);
updateUser=UPDATE Employee set name = ? where age = ?;
selectQuery = SELECT * FROM public.employee where age = ? ORDER BY id ASC;
deleteUser = Delete FROM employee where age = ?;
```

**Parser behaviour (`configureSQLFile`):**
1. The path is resolved as `Paths.get(System.getProperty("user.dir"), "src/test/resources", filePath)`. A missing file throws `RuntimeException("SQL Queries file not found in path ...")`. Classpath resources and jars are not supported.
2. Lines are trimmed; blank lines are skipped.
3. When no query is open and the line contains `=`, the text before the first `=` becomes the key and the rest starts the SQL. While a query is open, further lines (even ones containing `=`) are appended, joined with a single space.
4. A line ending with `;` closes the query. The trailing semicolon is removed before the SQL is stored.
5. Placeholders use standard JDBC `?` and are bound positionally from the varargs.
6. The method returns `this`, so it can be chained after the constructor.

### 3.6 Query execution API

| Method | Return | JDBC call | Errors |
| :--- | :--- | :--- | :--- |
| `configureSQLFile(String filePath)` | `PostgresClient` | *none* (file read) | `RuntimeException` if the file is missing or unreadable |
| `execute(String queryKey, Object... parameters)` | `boolean` (always `true` on success) | `PreparedStatement.execute()`, timeout 60 s | `SQLException` wrapped in `RuntimeException(className + message)` |
| `createTable`, `insert`, `update`, `delete` (same signature) | `boolean` | delegate to `execute`; names exist only for readability | as `execute` |
| `select(String queryKey, Object... parameters)` | `List<Map<String, Object>>` | `executeQuery()`, timeout 60 s | prints stack trace, throws `RuntimeException(message)` |
| `assertRecordExists(String queryKey, Object... parameters)` | `void` | `executeQuery()` then `resultSet.next()` | `AssertionError("No record found for query: '...'")`; `SQLException` wrapped in `RuntimeException` |

```java
// PostgresClient - public surface (from source)
package com.hungtran.autox.postgres;

public class PostgresClient {
    private static final String JDBC_PREFIX = "jdbc:postgresql://";
    private static final String POSTGRESQL_DRIVER = "org.postgresql.Driver";
    private final String connectionUrl, username, password;
    private final Map<String, String> sqlQueries = new HashMap<>();

    public PostgresClient(String server, String database, String user, String password)
    public PostgresClient configureSQLFile(String filePath)
    public boolean createTable(String queryKey, Object... parameters)
    public boolean insert(String queryKey, Object... parameters)
    public boolean update(String queryKey, Object... parameters)
    public boolean delete(String queryKey, Object... parameters)
    public boolean execute(String queryKey, Object... parameters)
    public List<Map<String, Object>> select(String queryKey, Object... parameters)
    public void assertRecordExists(String queryKey, Object... parameters)
}
```

### 3.7 Parameter binding and result mapping
* **Binding (`setStatementParameters`):** checks types in this order: `null` to `setObject(i, null)`, `String`, `Integer`, `Long`, `Double`, `Float`, `Boolean`, `Byte`, `byte[]`, `java.sql.Date`, `java.sql.Time`, `java.sql.Timestamp`, otherwise `setObject`. Index is 1-based (`index + 1`).
* **Mapping (`select`):** for each row a `LinkedHashMap` is filled with `metaData.getColumnLabel(i)` as key and `resultSet.getObject(i)` as value. Column order is preserved, values are raw JDBC objects (for example `Integer`, `String`, `Timestamp`). There is no POJO mapping and no type conversion.

### 3.8 Logging and reporting
The class carries a commented-out `//@Slf4j` and every log statement (configured URL, query key, formatted query, SQL error) is commented out. It does not call `BootStrap`, `AllureUtil` or `Allure.step`. As a result, database steps do not appear in the Allure or Extent report unless the test adds them itself, for example with `AutoXCommonLibrary.log()` from commons. This is the main gap to close when rebuilding.

### 3.9 Configuration

| Setting | Where | Notes |
| :--- | :--- | :--- |
| **Server, database, user, password** | constructor arguments | Not read from properties by the module. |
| **SQL file location** | `configureSQLFile("sql/seed.sql")` | Relative to `src/test/resources` of the working directory. |
| **Query timeout** | hard-coded 60 s | Not configurable. |
| **Report settings** | `autox-db/src/test/resources/autox.properties` | Only commons settings (`envToUse=sdk`, `extent.report.path`, `App_ID`, `Qtest_project_name`, `Asset_Team`); nothing database-specific. |
| **Local database** | `autox-db/docker-compose.yml`, `devstack/docker-compose-postgres.yml`, root `Makefile` targets `devstack.postgres.start/stop` | Image `cd.artifactory.aus.thenational.com/postgres:14.10-ubi8`, port 5432, env `POSTGRESQL_DATABASE`, `POSTGRESQL_USER`, `POSTGRESQL_PASSWORD`. |
| **Test runner** | `autox-db/pom.xml` profile `testng` (active by default) | Surefire 3.5.2 with `surefire-testng`, `forkCount=1`, `reuseForks=false`, `forkedProcessTimeoutInSeconds=600`. |

### 3.10 How it is exposed through the facade
There is no AutoX-provided accessor for the database client (no `AutoXDbLibrary`). The root README tells each test project to build its own `Library` class and add only the modules it needs, so database use is either a direct `new PostgresClient(...)` in the test (README `"Database Testing"` example) or a field added by the project. The scaffold script `scaffold/autox-project-generator.sh` treats the database as an optional feature: `DATABASE_FILES` removes `src/test/java/com/hungtran/autox/utilstest/PostgreSQLTests.java` and `DATABASE_PATTERNS` removes the `implementation.*autox-java-database.*` dependency line when the feature is not selected.

### 3.11 Sequence: one database query from test to report

```plantuml
@startuml
title Sequence of select("selectQuery", 37)
participant "Test method" as T
participant "PostgresClient" as C
participant "seed.sql file" as F
participant "java.sql.DriverManager" as DM
database "PostgreSQL" as PG
participant "Allure / Extent report" as R

T -> C : new PostgresClient(server, db, user, pwd)
C -> C : Class.forName("org.postgresql.Driver"), build jdbc URL
T -> C : configureSQLFile("sql/seed.sql")
C -> F : read user.dir/src/test/resources/sql/seed.sql
C -> C : parse key=SQL; entries into sqlQueries
T -> C : select("selectQuery", 37)
C -> C : getQueryFromSqlFile("selectQuery")
C -> DM : getConnection(url, user, pwd)
DM -> PG : TCP connect + authenticate
C -> PG : prepareStatement(sql), setInt(1, 37), timeout 60s, executeQuery
C -> C : map rows to LinkedHashMap by column label
C -> PG : close statement and connection (try-with-resources)
C -> T : List of Map rows
note over C, R : No report call is made by PostgresClient.\nThe test must assert and log the result itself.
T -> R : (optional) test-level assertion / log step
@enduml
```

**Diagram description:** The client is created once, the SQL catalogue is loaded once, and each query opens and closes its own connection. The report only sees what the test itself asserts or logs.

### 3.12 C4 Level 4: class diagram

```plantuml
@startuml
title autox-db classes

class PostgresClient {
  -{static} POSTGRESQL_DRIVER : String = "org.postgresql.Driver"
  -{static} JDBC_PREFIX : String = "jdbc:postgresql://"
  -connectionUrl : String
  -username : String
  -password : String
  -filePath : String
  -sqlQueries : Map<String, String>
  +PostgresClient(String server, String database, String user, String password)
  +configureSQLFile(String filePath) : PostgresClient
  +createTable(String queryKey, Object... p) : boolean
  +insert(String queryKey, Object... p) : boolean
  +update(String queryKey, Object... p) : boolean
  +delete(String queryKey, Object... p) : boolean
  +execute(String queryKey, Object... p) : boolean
  +select(String queryKey, Object... p) : List<Map<String, Object>>
  +assertRecordExists(String queryKey, Object... p) : void
  -createConnection() : Connection
  -setStatementParameters(PreparedStatement stmt, Object... p) : void
  -getQueryFromSqlFile(String queryKey) : String
}

class DriverManager
class PreparedStatement

PostgresClient ..> DriverManager : getConnection
PostgresClient ..> PreparedStatement : bind and execute
@enduml
```

### 3.13 Consumer usage (derived from `TestPostgresClient`)

```java
// Usage example
import com.hungtran.autox.postgres.PostgresClient;
import static com.hungtran.autox.core.AutoXCommonLibrary.properties;

@Test
public void employeeIsPersisted() {
    PostgresClient postgres = new PostgresClient(
        properties("db.server"), properties("db.name"),
        properties("db.user"), properties("db.password")) // values come from autox.properties / a secret store, not literals
        .configureSQLFile("sql/seed.sql");

    postgres.createTable("createTable");
    postgres.insert("userCreation2", "jane.citizen@example.com", 37);
    postgres.update("updateUser", "Samsung", 99);
    List<Map<String, Object>> rows = postgres.select("selectQuery", 37);
    assertThat(rows).extracting(r -> r.get("email")).contains("jane.citizen@example.com");
    postgres.assertRecordExists("selectQuery", 37);
    postgres.delete("deleteUser", 30);
}
```

The property names `db.server`, `db.name`, `db.user` and `db.password` are a suggested convention; the module itself defines no property names. The repository test (`TestPostgresClient`) skips itself in CI by checking `JENKINS_URL`, `BUILD_NUMBER`, `HARNESS_BUILD_ID` or `HARNESS_ACCOUNT_ID` because no database is available there.

---

## 4. `autox-mainframe` (`autox-java-mainframe`)

### 4.1 Two generations of mainframe driver
The module contains two independent implementations. New work should use the ZTI client; the `X3270` driver is kept for existing users and is described in `MIGRATION_GUIDE.md` as deprecated.

| Aspect | ZTI client (current) | X3270 driver (legacy) |
| :--- | :--- | :--- |
| **Main classes** | `ZTIEmulatorClient`, `ZTIServer`, `SessionConfig`, `com.hungtran.autox.mainframe.MainframeKeys`, `Library` | `IMainframeDriver`, `X3270Driver`, `Mainframe`, `MainframeDriverFactory`, `support.*`, `AutoXMainframeLibrary.mainframe()` |
| **Emulator / protocol** | External ZTI/TNZ wrapper REST API (repository `QE/tnz-wrapper-api`; key codes `"based on TNZ/ATI library documentation"`) that holds the TN3270 session | `wc3270` (Windows build of x3270) launched with `-httpd <port>`; commands are x3270 actions sent as HTTP GET to `/3270/rest/text/<action>` |
| **HTTP client** | `java.net.http.HttpClient` (connect timeout 30 s), Jackson `ObjectMapper` | `HttpURLConnection` |
| **Platforms** | Windows (PowerShell), macOS and Linux (bash) | Windows only (`cmd /c start`, `C:/Temp`) |
| **Reporting** | Allure steps for every action, HTML screenshot attachment | `@Step` on a few methods; screenshot returns an HTML iframe string; Extent logging stub |

### 4.2 C4 Level 2: mainframe containers

```plantuml
@startuml
title ZTI runtime containers
skinparam componentStyle rectangle
left to right direction

node "Test JVM" as JVM {
  component "Test class\n@BeforeClass ZTIServer.start" as test
  component "Library.qe().zti" as q
  component "ZTIEmulatorClient\none sessionId per instance" as client
  component "ZTIServer\nstatic process manager" as srv
  component "bootstrap.sh / bootstrap.bat\nwritten to working dir" as boot
}

component "ZTI wrapper REST API\nlocalhost:8088\n/health /tnz/..." as api
node "TN3270 mainframe host" as host
database "target or build folder\nscreenshot.html / txt" as out
database "Allure results" as al

test --> srv
srv --> boot : HTTPS GET raw script
srv --> boot : ProcessBuilder with PORT env
boot --> api
srv --> api : poll GET /health up to 60 times
test --> q
q --> client
client --> api : POST / GET / DELETE JSON
api --> host : TN3270
client --> out
client --> al
@enduml
```

**Diagram description:** The test starts `ZTIServer` once per class. It downloads the bootstrap script, runs it with a `PORT` environment variable and waits until `/health` returns 200. Each `ZTIEmulatorClient` then opens its own session through the REST API, which talks TN3270 to the host. Screenshots go to the build folder and to Allure.

### 4.3 C4 Level 3: components

| Component | Class | Responsibility |
| :--- | :--- | :--- |
| **Server lifecycle manager** | `ZTIServer` | Static `start()`, `start(int port)`, `stop()`. Picks an OS handler (Windows or Unix), downloads the bootstrap script, starts it headless or in a visible debug window, health-checks, and kills the process by port on stop. |
| **Session client** | `ZTIEmulatorClient` | Wraps every REST endpoint: session open/close, typing, keys, waits, screen reads, ATI variables, screenshots. Holds `sessionId`, `HttpClient`, `ObjectMapper`, and a public `verify` helper. |
| **Session configuration** | `SessionConfig` and `SessionConfig.SessionConfigBuilder` | Serialised as the JSON body of `POST /tnz/session`. Public fields `host`, `SESSION_SECLEVEL`, `SESSION_SSL_MINIMUM_TLS`, `SESSION_SSL_VERIFY`, `ZTI_SECLEVEL`, `headless`, `wait_for`, `wait_timeout`. |
| **Typed options** | enums nested in `ZTIEmulatorClient`: `ScreenshotFormat`, `SessionSecLevel`, `ZtiSecLevel`, `TlsVersion`, `SslVerifyMode` | Map Java constants to the string values the API expects (for example `TLS_1_2` to `"1.2"`, `CERT` to `"cert"`). |
| **Key catalogue** | `com.hungtran.autox.mainframe.MainframeKeys` | Enum of 3270 keys with ATI codes: `ENTER("[enter]")`, `TAB`, `BACKTAB`, `CLEAR`, `RESET`, `ERASE_EOF`, cursor keys, `PA1`–`PA3`, `PF1`–`PF24` (plus `PF01`–`PF09`); `fromString(String)`. |
| **Facade** | `Library` (module-level example) and `AutoXMainframeLibrary` | `Library.qe()` returns a `ThreadLocal<Library>` with public field `zti`. `AutoXMainframeLibrary` exposes `mainframe()`, `mainframezti()` and `cleanup()` backed by ThreadLocals. |
| **Assertion helper** | `ZTIEmulatorClient.VerifyUtil`, `Library.VerifyUtil` | `that(String)` returns AssertJ `AbstractStringAssert`; the `Library` variant also logs and adds an Allure step. |
| **Abstraction (unused)** | `MainframeEmulatorClient` | Interface with the ZTI method set. `ZTIEmulatorClient` does not declare `implements MainframeEmulatorClient` in the current code. |
| **Legacy driver** | `X3270Driver`, `Mainframe` (empty subclass), `MainframeDriverFactory` (ThreadLocal holder), `IMainframeDriver`, `support.Coordinates`, `support.ScreenContent`, `support.MainframeKeys`, `support.MainframeUtil` | Launches and drives `wc3270` through its HTTP action interface. |

```plantuml
@startuml
title autox-mainframe component view
skinparam componentStyle rectangle
top to bottom direction

package "Facade" {
  component "Library.qe().zti" as L
  component "AutoXMainframeLibrary\nmainframe() / mainframezti() / cleanup()" as AXL
}

package "ZTI path" {
  component "ZTIServer" as S
  component "ZTIEmulatorClient" as C
  component "SessionConfig + Builder" as CFG
  component "Option enums\nScreenshotFormat, SecLevels, TlsVersion, SslVerifyMode" as E
  component "MainframeKeys - ATI codes" as K
  component "VerifyUtil - AssertJ" as V
  component "MainframeEmulatorClient interface - not implemented" as I
}

package "Legacy X3270 path" {
  component "Mainframe" as M
  component "X3270Driver" as XD
  component "IMainframeDriver" as ID
  component "MainframeDriverFactory" as F
  component "support: MainframeUtil, Coordinates, ScreenContent, MainframeKeys" as U
}

package "autox-commons" {
  component "AutoXCommonLibrary.properties / EnvProperties" as P
  component "OSUtil" as O
  component "Constants.TEST_RESOURCES_DIR" as CO
  component "BootStrap logger - Extent" as B
}

L --> C
AXL --> C
AXL --> M
C --> CFG
C --> E
C --> K
C *-- V
C ..> I
S --> P
S --> O
C --> P
M --|> XD
XD ..|> ID
XD --> F
XD --> U
XD --> CO
XD --> B
@enduml
```

### 4.4 ZTI REST contract used by the client
Base URL is `http://localhost:${zti.port}/tnz` (default port 8088). Every call checks the HTTP status and throws `RuntimeException` with the response body on failure, except where noted.

| Client method | HTTP | Body / query | Response used |
| :--- | :--- | :--- | :--- |
| health check (private, and `ZTIServer`) | `GET http://localhost:{port}/health` | none | status 200 |
| `launch(SessionConfig)` / `openSession(SessionConfig)` | `POST /session` | Jackson-serialised `SessionConfig` | `session_id` stored in `sessionId` |
| `terminateSession()` | `DELETE /session/{id}` | none | status 200 |
| `sendText(text)`, `sendText(row, col, text)` | `POST /session/{id}/type` | `{"text"}` or `{"row", "col", "text"}` | status 200 |
| `sendSecureText(...)` | `POST /session/{id}/type-secure` | same as type | status 200; value is not logged by the client |
| `sendKey(key)`, `sendKey(row, col, key)` | `POST /session/{id}/send` | `{"command": "[enter]"}` (+ row/col) | status 200 |
| `waitForText(text, timeout)` | `POST /session/{id}/wait` | `{"text", "timeout"}` | `found` boolean; non-200 returns `false` |
| `hasText(text)` | `POST /session/{id}/scrhas` | `{"text"}` | `found`; non-200 returns `false` |
| `extractText(row, col, length)` | `POST /session/{id}/extract` | `{"row", "col", "length"}` | `text` |
| `getAllRows()`; `getRows(start, end)` | `GET /session/{id}/rows` | none | `rows` array (`getRows` slices it locally) |
| `getScreenInfo()` | `GET /session/{id}/screen` | none | raw JSON string |
| `waitForReady(timeout)` | `POST /session/{id}/wait-ready` | `{"timeout"}` | returns `status == 200` |
| `setVariable` / `getVariable` | `POST /session/{id}/set`, `/value` | `{"name", "value"}` / `{"name"}` | `value` |
| `getReturnCode()` | `GET /session/{id}/rc` | none | `rc` |
| `renameSession`, `say`, `logWrite` | `POST /session/{id}/rename`, `/say`, `/logwrite` | `{"name"}` / `{"message"}` | status 200 |
| `captureScreenshot(fileName, format)` | `GET /session/{id}/screenshot?format=html\|text` | none | body written to file |
| `static getActiveSessions()` | `GET /sessions` | none | JSON array of ids |

### 4.5 Session lifecycle
1. **Start the API:** `ZTIServer.start()` reads `zti.port` (default 8088). On non-Linux hosts it calls `disableSSLVerification()`. It downloads `bootstrap.bat` (Windows) or `bootstrap.sh` (others) from `https://github.aus.thenational.com/raw/QE/tnz-wrapper-api/main/` into the working directory, starts it with `PORT` set, and polls `/health` once per second for up to 60 attempts.
2. **Process start per OS:** Windows: PowerShell found via `zti.powershell.path`, `PATH` (`powershell.exe`, `pwsh.exe`) or standard install folders, then `Start-Process -WindowStyle Hidden` (or `Normal` in debug). Unix/macOS: `script -q /dev/null bash bootstrap.sh` with output to `zti-server.out` / `zti-server.err`; debug mode on macOS opens Terminal.
3. **Open a session:** `qe().zti.launch(config)` calls `openSession`: health check, then if `zti.debug.mode=true` it forces `headless=false`, then `POST /tnz/session` and stores `session_id`. `SessionConfig.wait_for` and `wait_timeout` let the API wait for an initial screen text.
4. **Interact:** Type, send keys, wait, read and capture as in sections 4.6 to 4.8.
5. **Close:** `terminateSession()` sends `DELETE /tnz/session/{id}`.
6. **Stop the API:** `ZTIServer.stop()` kills whatever listens on the port (Windows: `Get-NetTCPConnection ... Stop-Process`; Unix: `lsof -ti:PORT | xargs kill -9`; macOS debug also closes the Terminal window) and destroys the stored process.

### 4.6 Screen navigation and field read/write
* Positions are 1-based rows and columns in both ZTI calls and the legacy driver API (the legacy driver converts to 0-based internally).
* ZTI has no cursor or field API. Navigation is done by typing at a row/column, by `MainframeKeys.TAB`/`BACKTAB`, or by embedding ATI key tokens inside the text. The integration test types text ending in `[enter]` and the token `[clear]` through `sendText`, which shows the API interprets bracketed tokens.
* Reading: `extractText(row, col, length)` for a field, `getAllRows()` for the full screen, `getRows(start, end)` for a slice, `hasText` for presence anywhere on screen.
* Legacy X3270 adds field helpers that ZTI does not have: `findFieldByText` (finds a label in a `Snap(Ascii)` dump and returns the column after it), `sendValueToField`, `clearField` (`DeleteField`), `moveCursor`, `isCurrentFieldEditable` (parses `Snap(Status)`, third token `U` means unlocked), and `unlockAndSendKeys` (sends `Reset` then retries).

### 4.7 Waits

| Wait | ZTI client | Legacy X3270 |
| :--- | :--- | :--- |
| **Keyboard ready** | `waitForReady(int timeoutSeconds)`, server side, returns `boolean` | `waitForInputField(s)` sends `Wait(ms, InputField)`; `waitForScreenToLoad(s)` sends `Wait(ms, Unlock)` then `Wait(ms, Output)` |
| **Text appears** | `waitForText(String, int timeout)`, server side, anywhere on screen, returns `boolean` | `waitForText(row, col, text[, timeout])` polls `getText` and throws `RuntimeException` when not found; `isTextVisible` returns `boolean` |
| **Initial screen** | `SessionConfig.builder().waitFor(text, timeout)` | n/a |
| **Fixed delay** | `wait(Duration)`, `sendTextWithDelayedEnter(text, Duration)` | `wait(s)` (`Wait(n,Seconds)`), `hardWait(ms)`, `forceWait(Duration)` |

### 4.8 Screen capture and logging
* `ZTIEmulatorClient.logAction(...)` is called by most public methods. It logs via SLF4J and adds `Allure.step(message)`, truncated to 50 characters plus `"..."`.
* `sendSecureText` logs only `"Sending secure text (value not logged)"`. Plain `sendText` logs the full text, so secrets must always go through `sendSecureText`.
* `captureScreenshot(fileName, ScreenshotFormat)` writes `<fileName>.html` or `.txt` to `target/` if it exists, else `build/`, and for HTML also calls `Allure.addAttachment(fileName, "text/html", content, ".html")`, so the report shows the actual 3270 screen.
* Legacy: `captureScreenshot()` sends `PrintText(Html, String)` and wraps the HTML in an `<iframe srcdoc=...>` string; `logScreenshotInExtentReport` has its body commented out; private `extentLog` writes to `BootStrap.getInstance().getLogger()`.

### 4.9 Configuration properties

| Key | Read by | Default | Meaning |
| :--- | :--- | :--- | :--- |
| `zti.port` | `ZTIServer`, `ZTIEmulatorClient` via `AutoXCommonLibrary.properties` | `8088` | Port of the local ZTI wrapper API. |
| `zti.debug.mode` | both | `false` | Visible terminal windows; forces `headless=false`. For local debugging only, not CI. |
| `zti.powershell.path` | `ZTIServer` (Windows) | auto-detect | Explicit PowerShell executable. |
| `mainframe.x3270.driver` (Java system property) | `X3270Driver` | set by `setDriverPath()` to `src/test/resources/drivers/wc3270-1.exe` | Path to the emulator; copied to `C:/Temp/wc3270-1.exe` before launch. |

The module test `autox.properties` also carries commons keys (`envToUse`, `App_ID`, `Qtest_project_name`, `Asset_Team` and terminal repository paths). The legacy emulator is launched with `-httpd <free port> -title "AutoX Java Mainframe Session [port]" -noverifycert -model 3279-4 -oversize 85x43 L:<host>:<port>` (from `MainframeUtil.getCommand`; the free port comes from `MainframeUtil.getAvailablePort()`).

### 4.10 Legacy X3270 command mapping

| Driver method | `x3270` action sent to `http://localhost:{apiPort}/3270/rest/text/` |
| :--- | :--- |
| `sendKeys(text)` | `String("text")` (after `Wait(ms, InputField)` and an editability check) |
| `moveCursor(row, col)` | `MoveCursor(row-1, col-1)` |
| `sendKeys(MainframeKeys)` | `Enter`, `Tab`, `PF(n)` for F1–F12 (`CLEAR` and `RESET` return `null`) |
| `getText(row, col, len)`, `getRowText(row)` | `ascii(r, c, len)` |
| `getScreenContentAsText()` | `Snap(Save)` then `Snap(Ascii)` |
| `clearField(...)` | `DeleteField` |
| `captureScreenshot()` | `PrintText(Html, String)` |
| `quit()` | `Disconnect` |

### 4.11 How it is exposed through the facade and reuses `autox-commons`

```java
// Facade classes (from source, simplified)
public class Library { // com.hungtran.autox.mainframe.Library
    private static final ThreadLocal<Library> instance = ThreadLocal.withInitial(Library::new);
    public ZTIEmulatorClient zti;
    public VerifyUtil verify;
    public static Library qe() { return instance.get(); }
}

public class AutoXMainframeLibrary { // com.hungtran.autox.mainframe.AutoXMainframeLibrary
    public static ZTIEmulatorClient mainframezti() // ZTI client for this thread
    public static Mainframe mainframe()            // Legacy X3270 driver for this thread
    public static void cleanup()                   // remove the ThreadLocals
}
```

In a test project, the mainframe module is added to the project's own `Library` (the pattern described in the root README). The scaffold script removes the `AutoXMainframeLibrary.mainframe()` wiring, the `autox-java-mainframe` dependency line and the example `MainframeTests.java` when the mainframe feature is not selected. So the scaffold template wires the legacy `Mainframe` accessor; projects wanting ZTI add `AutoXMainframeLibrary.mainframezti()` or `Library.qe().zti` themselves.

| `autox-commons` element | Used by | Purpose |
| :--- | :--- | :--- |
| `com.hungtran.autox.core.AutoXCommonLibrary.properties(String)` (delegates to `EnvProperties.getInstance().getProperty`) | `ZTIServer`, `ZTIEmulatorClient` | Read `zti.*` keys from `autox.properties` |
| `com.hungtran.autox.utils.OSUtil` | `ZTIServer`, integration test | `isWindows()`, `isMac()`, `isLinux()` to choose process handler and session settings |
| `com.hungtran.qeautomation.sdk.utils.Constants.TEST_RESOURCES_DIR` | `X3270Driver` | Locate `drivers/wc3270-1.exe` |
| `core.engine.BootStrap` | `X3270Driver` | Extent report logger (`BootStrap.getInstance().getLogger()`) |
| `io.qameta.allure.Allure`, `@Step` | `ZTIEmulatorClient`, `X3270Driver`, `Library` | Step logging and HTML screen attachments |
| `org.assertj.core.api.Assertions` | `VerifyUtil` | Fluent string assertions |

### 4.12 Sequence: ZTI mainframe step from test to report

```plantuml
@startuml
title ZTI session and step sequence
participant "TestNG class" as T
participant "ZTIServer" as S
participant "bootstrap script" as B
participant "ZTI REST API" as A
participant "Library.qe().zti" as C
node "TN3270 mainframe" as H
participant "Allure + target/" as R

T -> S : @BeforeClass ZTIServer.start()
S -> B : download from GitHub raw and start process
B -> A : start REST server on port 8088
S -> A : poll GET /health until 200
T -> C : launch(SessionConfig)
C -> A : POST /tnz/session
A -> H : open TN3270 session
A -> C : session_id
T -> C : sendText(2, 10, "CICS[enter]")
C -> A : POST /tnz/session/{id}/type
A -> H : send text + Enter
C -> R : logAction -> SLF4J + Allure.step
T -> C : waitForText("SIGNON", 10)
C -> A : POST /tnz/session/{id}/wait
A -> C : found = true
T -> C : extractText(4, 15, 20)
C -> A : POST /tnz/session/{id}/extract
A -> C : text
T -> C : verify.that(text).contains("USERID")
T -> C : captureScreenshot("signon", HTML)
C -> A : GET /tnz/session/{id}/screenshot?format=html
C -> R : write target/signon.html + Allure.addAttachment
T -> C : @AfterMethod terminateSession()
C -> A : DELETE /tnz/session/{id}
T -> S : @AfterClass ZTIServer.stop()
S -> A : kill process listening on 8088
@enduml
```

**Diagram description:** The server runs once per test class; each test method creates and closes its own TN3270 session through `ZTIEmulatorClient`. Actions write Allure steps, and screenshots produce an HTML attachment in Allure as well as a file on disk.

### 4.13 C4 Level 4: class diagram

```plantuml
@startuml
title autox-mainframe classes

class ZTIServer <<static>> {
  +{static} start() : void
  +{static} start(int port) : void
  +{static} stop() : void
  +{static} isRunning() : boolean
  +{static} isRunning(int port) : boolean
}

class ZTIEmulatorClient {
  -sessionId : String
  -baseUrl : String
  +verify : VerifyUtil
  +launch(SessionConfig) : ZTIEmulatorClient
  +openSession(SessionConfig) : String
  +terminateSession() : void
  +sendText(String) : void
  +sendText(int r, int c, String) : void
  +sendSecureText(String) : void
  +sendSecureText(int r, int c, String) : void
  +sendKey(MainframeKeys) : void
  +sendKey(int r, int c, MainframeKeys) : void
  +waitForText(String, int timeout) : boolean
  +hasText(String) : boolean
  +extractText(int r, int c, int len) : String
  +getAllRows() : List<String>
  +getRows(int start, int end) : List<String>
  +getScreenInfo() : String
  +waitForReady(int timeout) : boolean
  +setVariable(String, String) : void
  +getVariable(String) : String
  +getReturnCode() : int
  +captureScreenshot(String file, ScreenshotFormat) : void
  +{static} getActiveSessions() : List<String>
}

class SessionConfig {
  +host : String
  +SESSION_SECLEVEL : String
  +SESSION_SSL_MINIMUM_TLS : String
  +SESSION_SSL_VERIFY : String
  +ZTI_SECLEVEL : String
  +headless : boolean
  +wait_for : String
  +wait_timeout : Integer
  +{static} builder() : SessionConfigBuilder
}

enum MainframeKeys {
  ENTER
  TAB
  BACKTAB
  CLEAR
  RESET
  PA1..PA3
  PF1..PF24
  +getCode() : String
  +{static} fromString(String) : MainframeKeys
}

interface IMainframeDriver {
  +launch(String host, String port) : IMainframeDriver
  +sendKeys(String) : IMainframeDriver
  +sendKeys(MainframeKeys) : IMainframeDriver
  +getText(int r, int c, int len) : String
  +getScreenContentAsText() : String
  +waitForText(int r, int c, String, int... t) : IMainframeDriver
  +captureScreenshot() : String
  +quit() : void
}

class X3270Driver
class Mainframe

ZTIEmulatorClient --> SessionConfig
ZTIEmulatorClient --> MainframeKeys
X3270Driver ..|> IMainframeDriver
Mainframe --|> X3270Driver
@enduml
```

### 4.14 Consumer usage (from `ZTIEmulatorClientIntegrationTest`)

```java
// ZTI usage example (host and user credentials come from properties / secret store)
@BeforeClass
public void startZti() throws Exception {
    ZTIServer.start();
}

@Test
public void logonAndCheckBanner() {
    SessionConfig config = SessionConfig.builder()
        .host(properties("mainframe.host")) // host:port from properties, not a literal
        .sessionSecLevel(SessionSecLevel.TLS)
        .tlsVersion(TlsVersion.TLS_1_2)
        .sslVerify(SslVerifyMode.NO_VERIFY)
        .headless(true)
        .waitFor("ENTER APPLICATION", 30)
        .build();

    qe().zti.launch(config);
    qe().zti.sendText("CICS[enter]");
    assertThat(qe().zti.waitForText("SIGNON", 15)).isTrue();
    qe().zti.sendText(10, 25, properties("mainframe.user"));
    qe().zti.sendSecureText(11, 25, properties("mainframe.password"));
    qe().zti.sendKey(MainframeKeys.ENTER);
    qe().zti.captureScreenshot("after-logon", ScreenshotFormat.HTML);
}

@AfterMethod
public void closeSession() {
    qe().zti.terminateSession();
}

@AfterClass
public void stopZti() {
    ZTIServer.stop();
}
```

> **Note:** Unit tests in `autox-mainframe` (`ZTIEmulatorClientTest`, `ZTIEmulatorClientUnitTest`, `SessionConfigTest`, `MainframeKeysTest`) run under the default Maven `testng` profile using Mockito (`@Mock HttpClient` / `@Mock HttpResponse`). `ZTIEmulatorClientIntegrationTest` is excluded in `pom.xml` because it requires a live ZTI server and mainframe host.

---

## 5. Rebuild from scratch

### 5.1 Ordered steps for `autox-db`
1. Create a module depending only on `autox-java-commons` and the JDBC drivers you actually implement (PostgreSQL; add Oracle / MariaDB only when a client class exists for them).
2. Add a small `DbConfig` or property convention (`db.url`, `db.user`, `db.password`, `db.query.timeout`) read through `AutoXCommonLibrary.properties(...)`, while keeping the direct constructor for tests that manage their own credentials.
3. Keep the `SQLFileCatalogue` (loading `key=SQL;` from classpath `getResourceAsStream` first, falling back to `src/test/resources`, supporting `--` comments and multi-line statements).
4. Keep the stateless per-call `Connection` pattern (or add a lightweight pool if tests run hundreds of queries), with `setQueryTimeout` applied uniformly across all methods including `assertRecordExists`.
5. Bind parameters by Java type and map `ResultSet` rows to `List<Map<String, Object>>` using column labels.
6. Add SLF4J logging (never logging bound parameter values that could be secrets, or masking them) and Allure `@Step` annotations on `execute`, `select` and `assertRecordExists` so DB calls appear in the test report alongside REST and UI calls.
7. Add a `PostgresClient` field to the consumer `Library` template and scaffold if the team wants `qe().db` symmetry.

### 5.2 Ordered steps for `autox-mainframe`
1. Define the `MainframeClient` interface first (`openSession`, `terminateSession`, `sendText`, `sendSecureText`, `sendKey`, `waitForText`, `hasText`, `extractText`, `getAllRows`, `captureScreenshot`), so unit tests and alternative implementations share one contract.
2. Implement `SessionConfig` (with builder) and `MainframeKeys` (enum mapping key names to ATI codes).
3. Implement `ZTIEmulatorClient` over `java.net.http.HttpClient` and Jackson, with SLF4J logging, `sendSecureText` masking, and Allure steps + HTML attachments.
4. Implement `ZTIServer` using `ProcessBuilder` with `redirectOutput` / `redirectError` to files, a configurable bootstrap URL property (defaulting to the internal GitHub raw URL, or a local binary path so CI does not need GitHub access), and clean PID tracking instead of killing everything on a port.
5. Expose `zti()` and `cleanup()` through `AutoXMainframeLibrary` using `ThreadLocal`, and update the project scaffold to wire `zti` instead of the deprecated `Mainframe` class.
6. Drop the legacy `X3270Driver` unless a team still depends on `wc3270` on Windows.

### 5.3 Minimal interfaces

```java
// Database
public interface SqlClient {
    SqlClient configureSQLFile(String classpathOrResourcePath);
    int update(String queryKey, Object... params);               // returns affected row count
    List<Map<String, Object>> select(String queryKey, Object... params);
    void assertRecordExists(String queryKey, Object... params);
}

// Mainframe
public interface MainframeClient {
    MainframeClient launch(SessionConfig config);
    void sendText(String text);
    void sendText(int row, int col, String text);
    void sendSecureText(int row, int col, String secret);
    void sendKey(MainframeKeys key);
    boolean waitForText(String text, int timeoutSeconds);
    boolean hasText(String text);
    String extractText(int row, int col, int length);
    List<String> getAllRows();
    void captureScreenshot(String fileName, ScreenshotFormat format);
    void terminateSession();
}
```

### 5.4 Design decisions and trade-offs

| Decision in the repo | Benefit | Trade-off |
| :--- | :--- | :--- |
| **External SQL file (`key=SQL;`) in `autox-db`** | Separates SQL from Java; queries are easy to review and reuse. | No compile-time check of keys or parameter counts; `=` inside an unclosed SQL line is safe, but a stray `;` inside a string literal splits the statement prematurely. |
| **New JDBC connection per call** | Zero shared state; completely thread-safe across parallel TestNG tests. | Higher latency per query; no multi-statement transaction support. |
| **Out-of-process ZTI REST wrapper for 3270** | Java code needs no native 3270 library and runs on Windows, macOS and Linux. | Extra moving parts: PowerShell/bash bootstrap, network download at test start, port management. |
| **Facade in consumer `Library` (`qe()`)** | Consumer projects only pull the modules they actually depend on. | Each project maintains its own `Library` boilerplate; `autox-db` has no AutoX-provided `ThreadLocal` wrapper at all. |

### 5.5 Extension points
* **New relational database in `autox-db`:** extract a base `JdbcClient` taking driver class, URL prefix and `DataSource` / `DriverManager`, then subclass or configure for Oracle (`ojdbc8` is already in `pom.xml`) and MariaDB.
* **Custom assertions in `autox-db`:** add `assertRowCount(queryKey, expected, params)` and `assertColumnEquals(...)` alongside `assertRecordExists`.
* **New mainframe emulator / transport:** implement `MainframeClient` and return it from `AutoXMainframeLibrary` based on a property (`mainframe.driver=zti|...`).
* **Screen object pattern on top of `ZTIEmulatorClient`:** small page/screen classes holding `(row, col, length)` constants for fields and calling `qe().zti`.

### 5.6 Pitfalls found in the current code (avoid when rebuilding)
* **`autox-db` silent execution:** all logging in `PostgresClient` is commented out and neither Allure nor Extent is called. Add `@Step` and SLF4J logging in a rebuild.
* **`autox-db` file resolution:** `configureSQLFile` hard-codes `user.dir + "/src/test/resources/" + filePath`, which breaks when tests run from packaged jars or another working directory. Load via `ClassLoader.getResourceAsStream` first.
* **`autox-db` missing query timeout in `assertRecordExists`:** `execute` and `select` set `setQueryTimeout(60)`, `assertRecordExists` does not.
* **`autox-db` unused drivers:** Oracle and MariaDB drivers are packaged into `autox-java-database` even though no code uses them.
* **`autox-mainframe` `logback.xml` in `src/main/resources`:** `autox-mainframe/src/main/resources/logback.xml` is packaged inside the library JAR and can clash with a consumer project's own Logback configuration (the other modules put `logback.xml` in `src/test/resources`). Keep logging configuration out of library `src/main` resources.
* **`autox-mainframe` global SSL disable:** `ZTIServer.disableSSLVerification()` installs a trust-all `SSLContext` and hostname verifier on `HttpsURLConnection` for the whole JVM, which weakens TLS for every other call in the same test run. Scope a custom `SSLContext` only to the download request if needed.
* **`autox-mainframe` runtime download from GitHub:** `ZTIServer` downloads `bootstrap.sh` / `.bat` from `github.aus.thenational.com` on every test run and writes it to the working directory. Allow a pre-installed path or Artifactory artifact so CI runs are deterministic and offline-safe.
* **`autox-mainframe` duplicate facade classes:** both `com.hungtran.autox.mainframe.Library` and `com.hungtran.autox.mainframe.core.AutoXMainframeLibrary` exist in `src/main/java`, while `MainframeEmulatorClient` is an interface that `ZTIEmulatorClient` forgets to implement. Unify on one library class and implement the interface.
* **`autox-mainframe` `NoSuchFieldException` in `SessionConfig`:** `ZTIEmulatorClient.openSession` uses reflection `config.getClass().getDeclaredField("headless")`, which throws `NoSuchFieldException` if `SessionConfig` is ever subclassed (for example by a Mockito spy). Use a normal getter instead.