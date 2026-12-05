# AutoX Java — Configuration, Setup, Guides & FAQs

> **Note:** Extracted and deduplicated from OCR transcripts (`_TAT_CA_4.txt`, IMG_5534 – IMG_6320).


---

### Source: `docs/Java/index.mdx`

FA
FO
al Window
• Ketire other central trameworks
• Retire redundant libraries
• Retire Licensed tools such as Postman, UFT
• Phase out low usage tools such as UFT, SOATest
Java

---

### Source: `docs/Java/index.mdx`

HungTran's Automation Experience for Java projects
Mainframe and Desktop applications.
autox Java is a Test Automation Framework designed to cater test automation requirements across API/Microservices,
Developed to support Java projects, the framework provides users with a simple and easy-to-understand approach to test
case development.
The framework simplifies the testing process for both experienced testers and newcomers to test automation. Autox-java's
power is in its simplified code experience for the development of test.
Like all autox solutions, autox-java supports Jenkins and Harness continuous integration and delivery and supports
container execution using Docker. This makes it an ideal choice for teams looking to streamline their testing process.
AUTOX-Java
• © README complain if you cant see this and need to
• @ Documentation
• © Solution Repository
• © Template Repository
Architecture

---

### Source: `docs/Java/Architecture.mdx`

catip
This architecture diagram provides a high-level view of autox Java test automation framework, highlighting its design
and the integration of various testing layers to foster standardisation and alignment.
alt text
About
Source: docs Java
Back-End/about.mdx
ning
FA
FB
FO
AUTOX Java
• © Documentation

---

### Source: `docs/Java/Architecture.mdx`

sHip
It text
About

---

### Source: `docs/Java/Configuration/artifactory-cert-gradle.md›`

Accessing Java dependencies from Artifactory requires setting up a certificate in the Java Keystore.To streamline
this, we have integrated the Artifactory certificate directly into the Cradle Wrapper, eliminating the need for manual keystore
configuration.
By embedding the Artifactory certificate in the Gradle Wrapper, we ensure that the Gradle build process
=tip
automatically resolves the certificate and downloads dependencies seamlessly. Users only need to run the Gradle build
command using the wrapper.
Certificate Setup
• cacerts file which contains artifactory certificate: Located in the gradle directory.
The gradle properties file has been updated with the following entries:
Gradle Properties
systemProp.javax.net.ssl.trustStorePassword=changeit
systemProp.javax.net. ssl. trustStore=gradle/cacerts
Usage
To build the project with dependencies:
ing
Marinato in the ariant Alrantani
FB
FO
Y
U
Usage
1. Navigate to the project directory.
2. Run the Gradle command using the wrapper:
/gradlew build
For Windows
Environment Configuration

---

### Source: `docs/Java/Configuration/Environment`

autox operates on a principle where each environment is configured with a dedicated properties file, named
sip
according to the convention [environment) properties.
Based on key en/Tolse in autox properties file autox dynamically selects the appropriate
properties file,
environment's identifier (e.g,, test,
typically matching the
sit, uat).
cainio
All environment properties files should be placed in
src/test/resources folder,
Confiauration Example
Q
C Ag
FA
FB
T
U

---

### Source: `docs/Java/Configuration/Environment`

stip
environment's identifier (e.g, test, sit, (uat).
sinfo
Consider an application with configurations for different environments: development (dev), testing (test ), and production
(prod). Each of these environments has a unique database URL and a debugging mode that needs to be configured.
File Structure:
• autox properties - Contains default configurations applicable to framework + environment.
• dev. properties - Overrides or supplements properties for the development environment.
• test-properties - Contains testing-specific configurations.
• prod. properties - Holds production-specific settings.
autox. properties:
envTolse-test
dev properties:
qtestUrl-https://qtest.dev.ext.national.com.au/
test properties:
prod properties:
When the test configured to run in TEST environment, the envTolse is set to test.
ing
GA
FA
F1C
R
Y
environment propertes mes shoula be placen in
infiguration Example
le Structure:
utox properties:
envToUse-test
lev properties:
est properties:
prod.properties:
Consequently, the framework loads properties from test. properties.
Read Property values
// Below method will determine the property file to be read based on envoUse' value in
// import com. hungtran.geautomation.sdk. root.EnvProperties;
String qtestUrl = EnvProperties-get Instance() -getProperty ("qtestUrl"):
autox-properties file
Framework Configuration

---

### Source: `docs/Java/Configuration/Framework`

autox framework configuration can be adjusted using autox. properties file located in src/test/resources folder.
stip
G Agen
= : = 11
FO
R
T
operties:
Urlehttps://qtest•prod.ext.national. com.au/
roperty values
roproperties file
• docs/Java/Configuration/Framework Configuration.mdx
figuration Parameter
Description
Supported Values
example
Touse
Specify Environment to use
Any
envToUse= siti
wserName
name
Configure selenium browser
Edge, Chrome, Safari, Fir
browserName= Edge
efox
Browseropen
Leave browser session open
true, false
keepBrowserOpen= true
after test
e Configuration
test/resources/allure properties file can be used to update allure report configuration.
ing (SIf4J) Configuration
test/resources/logback.xml file can be used to update logging configuration.
allel Execution
ce: docs/Java/Configuratio
execution.mdx
Q
FA
FB
FS
Y
P
e Framework Configuration
Any
envrouse= siti
rowserName
name
efox
browserName= Edge,
eepBrowserOpen
ure Configuration
arallel Execution
urce: docs/Java/Configuration/parallel-execution.mdx
tox framework supports parallel execution of tests across various applications, including web, mobile, and REST API-,
s designed to support parallel testing where possible, enhancing efficiency and reducing execution time.
ised applications.
owever, it's noted that certain environments like Mainframes and Desktop applications may not fully support
arallel execution due to session limitations
cessary listeners to enable parallel test execution. By setting the "parallel" flag to true" in the TestRunner class's TestNG
EPRECATED - Parallel Execution with Cucumber TestNG The Cucumber TestNG template project is pre-configured with all
ucumberRunner, tests can be executed in parallel. autox GUI, REST API, and core library methods are thread-safe, with
lebDriver sessions and other instances being local and specific to each test case, preventing cross-instance data leakage.
estRunner Configuration
package
demo;
import io. cucumber. testng.CucumberOptions;
import 10. cucumber.testng.AbstractTestNGCucumberTests;
import org.testng.annotations.DataProvider:
@CucumberOptions!
monochrome = true,
A Gradie: Build Error
E Agent S
R
U
package demo;
@CucumberOptions(
glue = "com. hungtran. geautomation.stepdefinition",
features = "src/test/java/demo",
tags = "@fluent",
{"com.hungtran.geautomation.sdk.cucumberplugins.CustomEventListener", "json: target/cucumber-json", *io-ganeta
plugin =
•allure. cucumber7jvm.AllureCucumber7Jvm"}
public class TestRunner extends AbstractTestNGCucumberTests
//highlight-next-line
@Override
(DataProvider (parallel = true)
public ObjectlIl] scenarios() €
return super-scenarios();
Parallel Execution with TestNG
Leveraging TestNG's native capabilities, the framework allows for parallel test execution at various levels, such as
classes and methods. The testng.xml file, located at the root of the template project, is used to configure
parallelization settings, including the number of threads.
This flexibility supports a wide range of testing scenarios and requirements.
TestNG XML Configuration
arning
FA
FS
FB
R
Y
U
x
«!DOCTYPE suite SYSTEM "http://testng.org/testng-1.0.dtd">
«suite name-"TestNG Suite" verbose="1" parallel="methods" thread-count="§">
< listeners>
< listener class-name="com.hungtran.geautomation.testng.<b>autox</b>TestNGGlobalHook"/>
«test name="TestNG Tests">
‹class name="tests.TestngApiTests" />
</suite>
Test Data Management

---

### Source: `docs/Java/Configuration/testdatamgmt.mdx`

• Test data can be configured in CSV format. See Sample CSV below
• Testcase ID can be specified as column name
Field, TC1000
PetName, Kyser
Append environment name to Testcase ID if the data is different for each environment.
etip
Example: TC1000_sit4 [autox will read its as Testcase ID TC1000 and Environment SIT4)
TestNG
Configure TestDate sheet at Test Level - TestNg
G Ager
FO
FA
R
T
U
stion. csv
waming
input datasheet paths should be relative to the test resources directory.
Input sheet paths should not start with a leading / as they are always relative, not absolute
DataUti1. configureinputData("testdata/gui/todoApp_data. csv", "TODOAPP01"):
//import com.hungtran.autox.utils;
Example Test
@Test
public void addTasksToToDoListWIthInputDataSheet() €
//Below method will configure test data and test case id to Context.
gui(). Launch (properties ("browserName"), properties("todo.url"));
// import static com.hungtran.autox. core. <b>autox</b>CommonLibrary-properties;
HomePage homePage = new HomePage();
String taskName = getTestData ("TaskName"):
String dueDate = getTestData ("DueDate");
String category = getTestData ("Category"):
homePage.addItem(taskName, duedate, category);
Read Test
ta from configured datasheet
To read t
st, use the syntax below
// import static com.hungtran.autox.utils.DataUtil.getTestData
// Datasheet should be configured before invoking this method.
testcase Id and the env name from autox.properties file to read the datasheet. Value in 'testData
String testData = getTestData("PetName"): //This method will use the configured TestData path,
variable will be "Kyser"
FAQS

---

### Source: `docs/Java/FAQs.mdx`

Q
G Agen
FB
FO
R
Y
x
read Test Data from configured datasheet
o read test data within the test, use the syntax below
FAQS

---

### Source: `docs/Java/FAQs.mdx`

SSL Certificate error(PKIX) while resolving dependencies from Artifactory?
This is due to artifactory certificate missing in Java Keystore. Please use gradle wrapper to build template project as it is
pre-configured to use artifactory certificate.
failed to resolve it?
A version of autox java artifact ex: REST module 100-SNAPSHOT is available in Artifactory but template project
build gradle file might be using mavenCentral() as local repository. Remove it and try again.
ref: © https://docs.gradle.org/current/userguide/declaring_repositories.html#sec:case-for-maven=local
Swing Desktop

---

### Source: `docs/Java/Guides/copy-appid-ios-perfecto.`

appid/bundleid can be used to launch an iOS app in perfecto
In auto-java mobile app can be launched using below command
Video: /static/video/copy_app_id_iphone.mov
Legacy Java solutions

---

### Source: `docs/Java/Legacy-mox`

Setup

---

### Source: `docs/Java/Setup/index.mdx`

Please complete Software installation before proceeding with autox java setup
sainto
FA
FB
R
T
U
P

---

### Source: `docs/Java/Legacy.mdx`

Setup

---

### Source: `docs/Java/Setup/index.mdx`

Software Product
Version
Mac Installation
Windows Installation
JDK
Self Serve
Service Nab
Git
Latest
IntelliJ IDEA Community
Edge Browser
Default Installation
autox docker images can be used to run tests inside container, autox docker images are shipped with JDK, Cit, Edge
sip
browser ete. and it's maintained by autox team
autox Java with TestNG

---

### Source: `docs/Java/Setup/TestNG`

Quickest way to get started is by using autox TestNG Template project.
stip
Clone Template project
Go to ® autox Java Template
Create a new repository from template project
Video: /static/video/Clone
plate-autox.mov
Install dependencies
ning
Windows
FA
FO
FB
FIO
R
Y
U
P
al
7. 13
x

---

### Source: `docs/Java/Setup/TestNG`

Video: /static/video/clone-tenplate-autox.mov
# Grade Wrapper is pre configured with Artifactory certificate and ‹b›autox</b> Artifactory
•/gradlew build
repository.
Mac/Linux
Open Project in Intellis
1. Open project as Gradle project
2. Make sure JDK is configured correctly in IntelliJ
3. Update project settings to use Gradle wrapper using Build Tools > Gradle
Run Tests
1. Run sample tests included in template project to ensure setup is done correctly. Use *src/test/resources/testng.
xmi®
2. Test results will be available in allure-results/index.html [Allure Report.] file in project root.
Node
