# AutoX Java — Back-End (REST, Kafka, DB, AWS S3) & Mainframe (x3270, ZTI)

> **Note:** Extracted and deduplicated from OCR transcripts (`_TAT_CA_4.txt`, IMG_5534 – IMG_6320).


---

### Source: `docs/Java/Back-End/about`

Advanced Features

---

### Source: `docs/Java/Back-End/advanced.mdx`

Variable Substitution
-tip
Use curly braces to indicate variables, which are replaced from a autox TestArtifacts map and autox-properties file
//import static com.hungtran.autox. core.Library.qe;
customerId=878987
//Sample autox-properties entry
Response response = qe(). rest-setBaseUri (baseUrl)
•setBasePath("/api/get-customers/{customerId)") //variable substitution
•get ();
•setteader (*1d", 1)
response, then() -assertThat() .statusCode(200);
gel). log-step("API Test Complete");
qe(). Log,step("Response code " + response. statusCode()):
ning
Q
FA
FB
ms=SSE

---

### Source: `docs/Java/Back-End/advanced.`

BiSt
• get():
Automated Header and Response Management
stip
subsequent requests.
Easily save response headers,body and response attributes to the TestArtifacts for
Built-in Logging & Reporting
stip
Allure for html reports Slf4J for logging.
All API call details and responses are automatically logged into an Extent report and Allure.
Logging
stip
Restclient debug logs are avallable in template project template-project-root/logs/ directory. Logging is implemented
using
logback.
To access log instance in your java code you can use @S1f43 annotation as show in below example.
public class LogExample 1
public static void samplLog(RequestSpecification requestSpec) {
log. info("Logging request specification details");
ing
Reporting
A Gradle: Bulld Error
FA
FB
Fo
using
logback
@SLf49
autox uses Allure for Reporting.
details are logged in Allure automatically
When REST requests are invoked using RestClient, all request and response
Assertions

---

### Source: `docs/Java/Bacl`

assertiions.mdx
minio
By using assertions, you can ensure that the API behaves as expected and that the data returned by the API is accurate and
valid
autox REST client returns import io. restassured. response.Response object.
Check Best Assured Assertions. for detailed assertions
Sample Assertions
//.... Api Configuration here
RestClient restClient = new RestClient();
response.then() - assertThat()
response = restclient.post();
•Content Type(ContentType-JSON)
•body ("name", is (Matchers• notNullValue()"
•body ("name", equalTo ("Kyser"))
•body ("*", hasKey ("name"));
ing
Fa
FB
inal Window
gel). log-step("Response code " + response. statusCode()):
qe(). log step("API Test Complete"):

---

### Source: `docs/Java/Back-End/assertions.`

sinfo
valid
Devstack Setup

---

### Source: `docs/Java/Back-End/autox-devstack.mdx`

services locally.
Autox provides a set of docker compose files to spin up docker containers required to test kafka, postgres, and aws
Prerequisites
Before using this devstack, ensure you have the following installed:
• Docker
• Docker Compose
• Make
Video: /static/video/devstack.mov
Available Commands
Testing
rning
A Gradie: Build Error
FB
I Window

---

### Source: `docs/Java/Back-End/autox-devstack.mdx`

• make test - Runs gradle test from project root
Container Management
Start Containers
• make devstack.start - Start all containers
• make devstack. kafka-start - Start Kafka container only
• make devstack. localstack.start - Start LocalStack container only
• make devstack postgres.start - Start PostgreSQL container only
Stop Containers
• make devstack. stop - Stop all containers
• make help - Display all available Makefile commands
Services Included
ing
FA
FO
minal
x
Kafka
• Used for message queue testing and development
• Runs in a dedicated container
LocalStack
• Provides local AWS service emulation
• Supports services like:
• S3
• Other AWS services as configured in compose files
• Perfect for local testing without actual AWS resources
PostgresoL
• Local database instance for development and testing
• Useful for database-dependent automated tests
• Enables database integration testing without external dependencies
Usage
1. Ensure Docker is running on your machine
2. Use the appropriate make command to start the required services
3. Run your tests or development environment
4, Stop the services when finished
Varning
FA
Fo
FA
nal
• S3
PostgreSQL
Usage
Example workflow:
make devstack.start
# Start all services
# Run your tests
make test
make devstack.stop
# Stop all services when done
Notes
• All continers run in detached mode (-d flag)
• Services are defined in separate docker-compose files
• Make sure ports required by these services are not already in use on your machine
• Check Docker logs if you encounter any issues with container startup
AWS S3
Source: docs/ Java/Back-
The AWSSDKUtilTests class in commons module has test suite designed to test basic AWS S3 functionalities.This solution
is designed to work both with a local stack container containing an S3 bucket and the AWS-hosted S3 bucket.
Before running the tests, ensure that the required AWS credentials and configurations are set up correctly. This
involves setting environment variables or providing configuration files with the necessary AWS access keys, secret
keys, and other settings.
ning
FA
FO
inal

---

### Source: `docs/Java/Back-End/awss3.`

• The AWSS3Ut11, java class contains methods for interacting with the S3 bucket.
• Refer to the AWSS3Ut1 Test. java class for sample test cases demonstrating the usage of SUt11. These examples
include:
• Configuring the utility with the endpoint, region, access key ID, and secret access key.
• Creating a bucket.
• Checking if a bucket exists.
• Uploading an object to a bucket.
• Checking if a bucket contains a particular object.
• Downloading an object as a file.
• Deleting an object from a bucket.
sEinfo
Make sure to run localstack locally to get this test work, docker compose file : ci/compose/localstack.yml
Prerequisites
1. Docker and Docker Compose installed on your machine.
2. AWS CLI installed.
3. Docker daemon running.
4. For Rancher Desktop users, enable the Docker daemon with the command:
*sh
ocker context use rancher-desktop
Setup LocalStack with S3
1. In the autox-commons project, locate the localstack. yml file. This file contalns the setup required to spin up a
LocalStack with an S3 bucket.
2. Run the following command to start the LocalStack Docker container:
**sh
ocker-compose -f localstackym up
ning
A Gradie: Build Error
Fo
FO
F
minal
*sh
**sh
LocalStack Endpoint
• The default port configured in the Docker Compose file is 4566. This will be the LocalStack endpoint locally.
Interact with LocalStack S3 via Command Line
1. Set up the necessary environment variables for AWS access keys:
xport AWS_ACCESS_KEY_ID="anykeyldisfinebecauseitslocal"
xport AWS_DEFAULT REGION="us-east-1"
xport AWS_ SECRET_ACCESS_KEY="anykeyisfinebecauseltslocal"
2. List the S3 buckets in the LocalStack:
"sh
ws --endpoint-url=® http://localhost:4566 &3 is
Example usage
public class AWSSDKUt1lTests t
@rest
public void awsS3CreateBucketThenVerify() /
Region region = Region. US_EAST_1;
AWSS3Ut1l sUtility = new AWSS3Ut11("http://localhost:4566", region, "test", "test"):
String bucketName = UUID, randomUUID() • toString():
/arning
Fo
FB
FO
minal
**sh
"sh
@Test
boolean bucketExists = s3Ut111ty.bucketExists(bucketName);
s3Ut 1lity.createBucket (bucketName);
assertThat (bucketExists).describedAs ("bucket should exist")
•IsTrue();
Configuration

---

### Source: `docs/Java/Back-End/configurat1on.mdx`

stip
No additional setup required if you are using autox Template projects.
Please follow steps below for existing Java projecte
Create properties file.
satip
autox. properties file is used to configure api environment details such as baseUri, token etc.
This step is optional if api environment configuration is not required.
1, Create autox-properties in /src/test/resources
2, Paste following key value pairs.
autox properties #### Environment name. This will be used to determine environment properties file to use
irning
FA
FO
ninal
x
atlp
enviouse=siti
petstore.api.endpolnt=https://petstore3.swagger.lo
Database modules

---

### Source: `docs/Java/Back-End/Database`

Overview
PostgresClient
Introduction
PostgresClient is a Java utility designed to facilitate the interaction with PostgreSQL databases, streamlining the process
executing SQL queries from a file, simplifying the management and execution of complex SQL scripts. This client abstracts
of executing SQL queries, including creation, insertion, updating, deletion, and selection operations, It supports loading and
Java applications,
away the intricacies of database connectivity and operation execution, making it easier to perform database operations in
Features
• Connection Management: Automates the process of connecting to a PostgreSQL database by handling driver loading
and connection setup,
• SQL Flle Configuration: Enables configuring SQL queries through an external file, allowing for cleaner code and easier
query management.
• Dynamic Parameter Substitution: Supports dynamic substitution of parameters in SQL queries, enhancing flexiblity and
security by preventing SQL injection,
• Comprehensive Query Support: Facilitates executing a wide range of SQL operations, including but not limited to
CREATE, INSERT, UPDATE, DELETE, and SELECT queries.
ring
FA
FD
FO
FB
inal

---

### Source: `docs/Java/Back-End/Database`

Java applications.
• Result Handling: Offers methods for asserting the existence of records and retrieving query results as lists of maps,
simplifying data manipulation.
Setup and Configuration
To utilize the PostgresClient, include the PostgreSQL JDBC driver in your project's dependencies. Initialize the client with
your database's connection details (server, database name, username, password) and, optionally, configure it to load SQL
queries from an external file.
Public Methods Overview
• configureSQLFile(String filePath) : Configures the client to load SQL queries from the specified file path.
• createTable(String queryKey, Object... parameters) : Executes a table creation query identified by queryKey.
• insert(String querykey, Object..• parameters) : Performs record insertion using the query identified by
queryKey •
• update(String queryKey, Object... parameters) : Updates records using the query identified by queryKey.
• assertRecordExists(String querykey, Object... parameters) : Asserts the existence of records matching the
specified query.
• select (String queryKey, Object..• parameters) : Retrieves records as a list of maps based on the specified query.
Example Usage
Please make sure valid postgress db is setup before running the code below.
Query file
createTable=CREATE TABLE IF NOT EXISTS Employee (
id SERIAL PRIMARY KEY,
ning
AMAS
MADCUADIDECA
name VARCHAR (255) NOT NULL,
FA
FO
Paul Menius verview
querykey.
age INTEGER NOT NULL
email VARCHAR(255) NOT NULL,
userCreationl=INSERT INTO Employee (name, email, age) VALUES ('Spiderman',
'Spaidermasn1.Spiderman@Spiderman.com', 30);
userCreation3=INSERT INTO
Employee
(name, email,
(name, email, age) VALUES (?, 'mike.smith@example.com', 2):
age) VALUES ('Jane Doe', ?, 2);
selectQuery = SELECT * FROM public. employee where age = ? ORDER BY id ASC;
updateUser=UPDATE Employee set name =? where age =?;
deleteUser = Delete
FROM employee where age = ?;
Sample code
public void
@Test
postgresSQLClient(f
String
String server = "localhost:5432" ;
String user -"user";
database ="mydatabase";
String password ="password";
PostgresClient postgres = new PostgresClient (server, database, user, password):
postgres. configureSOLF1le("sql/seed, sql");
postgres.createTable("createTable");
postgres. insert("userCreationl");
postgres, insert ("userCreation3", "De11", 99);
',"joe. rose@friends1. com", 37);
postgres, delete("deleteUser", 30);
postgres, update ("updateUser", "Samsung", 99);
ning
netaree escortDorardFviete/leolarthuer" 00l.
FB
FO
ninal
т 13
postgres. insert ("userCreation2", "joe. rose@friends1. com", 37);
postgres. assertRecordExists ("selectQuery", 99):
List«MapeString, Object» records = postgres. select ("selectQuery", 37):
System. out. print in(record):
for (Map<String, Object» record : records) €
Examples

---

### Source: `docs/Java/Back-End/examples.mdx`

Rest client configuration
// import static com.hungtran.autox. core.Library.qe;
@Test
public void verifyPOSTRequestUsingRestClient () {
gel). rest.setBaseUri(baseUrl).
•setContentType(ContentType.JSON)
setBasePath("/api/create-customer")
• setHeader ("Content-Type", "application/json")
• setHeader ("Authorization", "Bearer AuthenticationToken")
•setHeader ("Accept", "*/**)
• setBodyFromPath("payload/create-customer.json"):
Response response = qe(). rest.post();
is("Success")):
response. then() assertThat() •statusCode (200) .defaultParser (Parser.JSON) -body ("Status",
Reference variables in RestClient
public void verifyPDSTRequestW2thBodyFromF1leUsingRestClient() {
@Test
qe() artifacts() • put ("name",
//artifacts() acts a a dictionary which is one per test/thread
"Rose");
arning
nA/1.artifarts().nut("AGF",
"99" ):
FB
FO
nai
quest
qe() artifacts() - put ("name", "Rose"):
qe() artifacts() •put ("newzip", "9876");
"99");
MapeString, Objects headers = new LinkedHashMape ():
•setBaseUri(baseUrl)
• setHeader (headers)
•setheader ("Accept"
• setHeader ("Content-Type",
"application/json")
• LogAl2() • post();
•setBodyFromPath("/payLoad/SampLeCustomerCreatePayload.json")
gel). rest.saveResponseBodyToArtifact ("response_customer");
response. then() assertThat() .statusCode(200)
•body("Status", is("Success")):
•defaultParser(Parser.JSON)
response. body() -print();
gel). rest
•saveResponseHeaderToArtifact ("Content-length", "Content-length");
•SaveResponseDataToArtifact ("CustomerId", "CustomerId")
Run API Test

---

### Source: `docs/Java/Back-End/execution.`

Run from Intellij IDEA
TestNG
Use TestNG XML or Intellij IDE built in feature to execute a
irning
A Gradle: Bulld Error
Q
FA
FB
1 RO
nal
т 13
response. body) printi:

---

### Source: `docs/Java/Back-End/execution.`

Installation

---

### Source: `docs/Java/Back-End/installation.mdx`

sip
auto Template Projects(TestNG) are preconfigured with REST Module
Please refer = Template Project Installation
If you want to add REST module to an existing Java project.
Add the following dependency to your build. gradle:
compile 'com. hungtran. geautomation:autox-java-rest:102-SNAPSHOT'
Kafka

---

### Source: `docs/Java/Back-End/kafke.mdx`

streamlined approach to interact with Apache Kafke for testing purposes, eliminating the complexity of direct Kafka client
autox Java Kafka Client is a testing automation library designed to simplify Kafka integration testing. It provides a
implementation,
KAFKA client is included in autox REST module
arning
FA
FO
nal
DA ingestion. esv
Ada the tollowing dependency to your bua ta graate:
Kafka

---

### Source: `docs/Java/Back-End/kafka.mdx`

implementation.
antip
Please use REST module 102-SNAPSHOT version
Key Features:
• Simple configuration management through java properties files.
• Fluent API for producing and consuming Kafka messages.
• Support for both string and avro message formats ( GenericRecord Object)
• Built-in assertion capabilities for message validation ( Assert))
• JSON path support for message content verification.
• Header management for Kafka messages.
• Integration with Allure reporting.
kafka-serialization
The library follows a straightforward workflow:
Configuration
Add the following properties to your autox. properties file in template project.
Replace sprefis with your destred configuration prefix (e.g., demo, demowithheader, demowithpojo).
Basic Kafka Configuration (Required)
‹prefix». kafka. bootstrapservers=localhost:9092
* Kafka broker address
prefix>. kafka-groupid-yourGroupId
‹prefix>. kafka. topic-your TopicName
# Consumer group ID
# Topic to produce/consume messages
‹prefix. kafka.schema.registry.url-http://localhost:8081 # Schema registry url
Serialization Configuration (Optional - DEFAULTS shown below)
‹prefix» kafka.keyserializer= org-apache. kafka. common, serialization.StringSerializer
< prefix>. kafka, valuedeserializer= org-apache. kafka, common serialization. StringDeserializer
Fo
naina-oei tansauvre
Usage Examples
Below example assumes that you have a KAFKA instance up and running. You can user docker compose files in autox
template project.
Sample Configuration
local. kafka.bootstrapServers=localhost:9093
local. kafka.schema.registry.url=http://localhost:8081
local. kafka.groupId=nabserv
local. kafka. topic=test-event. local
#Serializer for producing message ( key and value)
Local. kafka.keyserializer-io. confluent.kafka.streams.serdes.avro.GenericAvroSerializer
Local. kafka. security-protocol=SSL
# SSL properties
local. kafka.ssl.truststore.location=kafka.truststore.jks
# path should be relative to src/test/ resources
local. kafka.ssl. truststore.password=This!=P@sswd
local.kafka.ssl.keystore.location=kafka.keystore.jks
Local. kafka.ssl. key. password=This!-P@sswd
Local. kafka.ssl. keystore-password=This I=P@sswd
Simple produce with message as JSON String
warning
arning
A Gradle: Bulld Error
FA
FB
Examples given below uses import static com-hungtran.autox. core.Library ge: pattern where various automation features
are
accessible via the qe() method, enabled via Library.jeva defined in Java template project.
If you are using REST module without autox template, you can create a Library in your target project by following
example here: ® https://github.aus.thenational.com/QE/autox-java-testng-
template/blob/0df5b7267d692bfeae35188a30a5bca43b159592/src/main/java/com/hungtran/autox/core/Library.java
@test
public void kafkaTest_ ProduceMessageWithHeaders () ‹
String message = "(" +
("namel": ("<b>autox</b>|"," +
("phone)": |"0451421990)"," +
("email\": |"autox.kafka@nabtest.com.au)"," +
("gender)": \"Female)", " *
"3"g
\"age)": 23" +
Map«String, String> headers = Map.ofEntries(
entry("timeout", "3000")
entry ("Authorisation", "Bearer ey81988911998"),
qe(). kafka() • configure ("demowithHeader")
// Produce message with headers
•withheaders (headers)
• produce(message, MessageFornat. STRING)
• wait (Duration.ofMillis (10)):
qe() - kafka() • consume();
// Consume and verify message
// Assertions
<b>autox</b>");
qe(). kafka().assertThat ("$. name", value → value.equals ("<b>autox</b>"), "Customer name should be
qe(). kafka() •assertHeaderValue("Authorisation", "Bearer ey819889]j998");.
qe(). kafka().assertHeadersPresent ("Authorisation");
qe() . kafka() assertHeaderValue("timeout", "3000");
Produce as GenericRecord
Below example shows Kafka message produce and consume to NABServ KAFKA instance authenticated via SSL.
Test
public void verifyProduceMessageToKafkaTopicAndValidateConsumedMessage() <
//Additional properties can be added here. Create separate properties for Producer and Consumer if
Ager
FA
FB
FO
@Test
needed.
Properties properties = new Properties():
properties.put ("ssl.endpoint. identification.algorithm", "*?$
/I SSL handshake can fail in some in cases. Below is to fix that
qe(). kafka
GenericRecord recordToPublish = getGenericRecord():
required.
• configure("local") //withSSL() is now called by configure so explicit withsSL() call not
•WithAdditionalConsumerConfiguration(properties)
Client project should construct the request as GenericRecord using schema ( avsc) and send it using
• produceGenericRecord(recordToPublish): // this is to publish message as GenericRecord object.
// assignment optional. use if records to be validated separately.
// To consume messages from topic. All records will be consumed.
ConsumerRecords«GenericRecord, GenericRecord> records = qe() -kafka. consumeGenericRecord():
// use assertThatGenericRecord() only when you publish and consume GenericRecords to kafka topic
// Performs assertion on the latest record only
be 1");
qe() -kafka.assertThatGenericRecord("$-nabEventVersion", v->v.equals ("1.0"), "nabEventVersion should
Notes
• The framework uses String serializer/deserializer by default.
• For JSON serializer, please use 10. confluent kafka. serializers•KafkaJsonSerializer
• Headers are optional and can be added using the withHeaders () method.
• JSON path assertions are supported for message content verification.
About Serialization in Kafka
kafka-serialization
Run GUI Test
Source: docs/ Java/Back-
/x3270/execut ndx
Run from Intellij IDEA
TestNG
Use TestNG XML or Intells] IDE built in feature to execute a TestNG Test
ng
A Gradie: Build Error
Q
G Ag
FA
FB
FO

---

### Source: `docs/Java/Back-End/Mainframe/x3270/execution`

Sample Mainframe test Test run - Windows
TODO
endanger
Installation

---

### Source: `docs/Java/Back-End/Mainframe/x3270/installation.mdx`

cip
autox Template Projects(TestNG) are preconfigured with Mainframe Module
Please refer = Template Project Installation
If you want to add GUI module to an existing Java project.
Add the following dependency to your pon. xml:
‹dependency>
cartifactId-autox-java-mainframes/artifactId>
‹groupId>com. hungtran. geautomation</groupId>
<!-Version updates will be communicated via <b>autox</b> communication channels-->
</dependency>
<version>102-SNAPSHOT</version>
If you are using Gradie
PIT
FA
FB
FO
«dependency>
/dependency>
compile 'com. hungtran.geautomation: autox-java-mainframe:102-SNAPSHOT'
Getting Started

---

### Source: `docs/Java/Back-End/Mainframe/x3270/introduction.`

sainio
This automation solution requires a Windows operating system and is designed to work with the ® X3270 mainframe
emulator.
Architecture Overview
The core library initiates a Java process to run the X3270 emulator.
This emulator connects to the mainframe server using the provided host and port parameters.
Interactions with the mainframe occur through a REST API exposed on localhost, facilitating parallel execution of tests.
Mainframe Architecture
Write a Mainframe Test

---

### Source: `docs/Java/Back-End/Mainframe/x3270/write-test.mdx`

Given below is a sample TestNG Test written using autox Mainframe module.
Please follow the steps below:
Create a TestNG Test
Copy below test script into a test class.
A Grade: Bulld Error
FA
FB
FO
inal
sinfo

---

### Source: `docs/Java/Back-End/Nainframe/x3270/write-test.`

import static com.hungtran.autox.mainframe.cb>autox</b>MainframeLibrary.mainframe;
@Test
public void mainframeSessionTest) (
mainframe(). Launch ("tsys-au. thenational, com", 992, true):
mainframe() . forcelait (Duration.ofSeconds (20));
mainframe().sendKeys ("l nmmait");
mainframe() • captureScreenshot):
mainframe() • clearField(1,2);
Explanation
The mainframe() static method provides access to all methods to interact with Mainframe via x3270 emulator
All available methods can be found ® here
Method
Description
mainframe() launch ("host", port)e
Opens mainframe session and connect to server using
x8270 emulator
/arning
FA
FO
FO
I Window
x3270 emulator
gui() sendKeys ("text");
Type text to mainframe session
mainfrane() • forcelait (durationObject):
Wait for specified duration
mainfrane().clearField(1,2):
Clear text in the input field identified by coordinates
Capture screenshot
About

---

### Source: `docs/Java/Back-End/Mainfr`

ne/zti/about.mdx
What is 2 Ti?
ZTI (Z Terminal Interface) is an open-source 3270 terminal emulator developed by IBM for mainframe interactions.
Zm is part of the © TNZ package, which provides a modern, Python-based approach to interact with mainframes.
-tip
What is the TNZ Package?
The TNZ package consists of three main modules:
• zli: Provides a 3270 user interface through Windows Command Prompt or Unix/ASCII terminal
• ati: Automated Task Interpreter - enables easier 3270 terminal automation
• inz: Handles the interface to the 3270 data stream
Key Features
• Cross-Platform: Runs on multiple platforms including Windows, Linux, macOS, and z/OS
• Secure by Default: Uses secure telnet (TLS) connections
• Multi-Session Support: Manages multiple 3270 sessions simultaneously
• Lightweight: Does not duplicate standard terminal functions
• Automation-Friendly: Designed for scripting and test automation
• Standard Terminal Support: Works with standard terminal emulators
ning
A Gradie: Build Error
E AC
FA
Hel
The ATI module in TNZ helps with porting ATI code to Python and serves as the foundation for the ZTI tool.
Why 2Tl for Test Automation?
kntip
TNZ exposes the ATi module, which provides powerful automation capabllities for 3270 terminal interactions. Unlike
traditional mainframe emulators that require Windows-specific dependencies, ZTl offers:
• Python-based automation through the ATI module
• Platform independence
• Easy integration with modern test frameworks
• Scriptable terminal interactions
• Support for CICD pipelines
Additional Resources
For more detailed information about ZT1, refer to the ® IBM ZTI Guide.
Sample ATI Script

---

### Source: `docs/Java/Back-End/Mainfrane/zti/sample-ati-script.mdx`

Below is a sample Python script demonstrating mainframe automation using ATI. For more examples, check out the @ TNZ
=tip
examples repository.
from tnz.ati import ati
ati.set ("TRACE",
# Enable trace logging
ati,set ("LOGDEST", "example. 1og")
"ALL")
ati.set ("ONERROR", "1")
# Configure session settings
ati.set ("DISPLAY", "HOST")
ati.set("SESSION_HOST", "mvs1")
ati.set ("SESSION", "A")
# Start a new session
# scrhas - check if screen has text (assertion)
# wait - wait for a condition to be true
ati,wait(lambda: ati.scrhas("Enter: "))
ati,send("appl userid(enter]")
# send - type text into screen
ati.walt(lambdas ati.scrhas("Password
= "))
ning
Q
G AC
FA
FO
SS
inài
atlo set ("SESSION MOST", "mvs1")
ati-send ("appi useridienter)")
ati-wait(lambda:
ati send ("password (enter]")
ati. scrhas ("Password
= "))
# Wait for status message
ati.wait(lambda: ati. scrhas("ICH700011"'))
ati.wait( lambda: ati.scrhas("***"))
# Navigate through screens
ati send (" [enter]")
ati.wait(lambda: ati.scrhas("READY"))
ati. send (" logon (enter]")
ati wait(lambda: ati.scrhas("LOGGED OFF"))
ati.drop("SESSION" )
# drop - disconnect from host and kill session
ZTl Emulator for Manual Testing

---

### Source: `docs/Java/Back-End/Mainframe/zti/zti-manual-testing.mdx`

«tip
ZTI can be launched in Power Shell (Windows) or terminal (Mac), given ZTI is installed on the machine.
More details can be found here: © https://ibm.github.io/tnz/
Make sure to set correct environment variables for ZTI to work correctly on Windows Cloud PC.
astip
Sample for Windows PowerShell:
Senv:SESSION_SECLEVEL = "Q"
Senv:SESSION SSL_VERIFY = '1•
SenvASESSION_SSL_ MINIMUM_TLS = Snull
SENVeZTI_SECLEVEL = Snull
/arning
FA
FO
F
nai
T 13
Senv: SESSION_SSL MINTMUM TLS = $null
2T1 Terminal on Mac
Video: /static/video/zti-mac-term. mov
Challenge with Python Automation in QE

---

### Source: `docs/Java/Back-End/Mainframe/zts/python-challenge.`

The Integration Challenge
warning
HungTran'S QE automation frameworks are primarily built on Java and TypeScript-based solutions. Introducing ZTI for mainframe
automation requires adding Python to the technology stack, creating a multi-language environment.
Impact on Teams
For example, a team automating both API testing and mainframe testing would need to maintain test suites in both Java and
Python. This dual-language requirement adds unnecessary complexity to the automation ecosystem.
The Need for a Solution
To streamline automation efforts and maintain consistency across QE frameworks, there is a need for a Java-based wrapper
that can integrate TI capabilities into existing Java automation frameworks, eliminating the need for teams to work with
multiple programming languages.
ZTI Wrapper

---

### Source: `docs/Java/Back-End/Mainfrane/zt1/zti-wrapper.mdx`

Z Wrepper is a lightweight HTTP server that exposes ATI Python module functions as REST endpoints, enabling
catip
mainframe automation from any programming language.
Repository: © tnz-wrapper-api
Why ZTI Wrapper?
This API solves mainframe automation challenges faced by teams testing mainframe systems at HungTran:
ring A Gradie: Bulld Error
FA
FB
Fo
FIC
x

---

### Source: `docs/Java/Back-End/Mainframe/zti/zti-wrapper.mdx`

astip
• Security Compliance: X3270 emulator was blocked during software packaging due to being freeware without trusted
artifact management
• Enterprise Ready: TNZ is an IBM product available in Artifactory, meeting enterprise security requirements
• Framework Agnostic: Enables mainframe automation across multiple programming languages (Java, Python, Node.js)
through a single REST interface
• Simple Deployment: One-command setup eliminates complex installation procedures
• Seamless Integration: Clients connect to locally running REST service for mainframe automation without framework
dependencies
ZTi Wrapper Clients
Creating a client library for the ZTi server is straightforward, as the Tl Wrapper server provides Swagger documentation
that can be converted to client libraries using Amazon Q.
We have already created a ZTI Wrapper client in the autox-java-mainframe module, which is ready to use in any template
projects using the latest autox version.
ZTI Wrapper Java Client
The ZTl Wrapper Java Client is a Java library that calls ZTI Wrapper APis under the hood. This client is implemented in the
autox-java-mainframe module, enabling seamless mainframe automation within Java-based test frameworks.
Resources:
• Java client library: ® ZTlEmulatorClient.java
• Usage sample: ® ZTIEmulatorIntegrationTest.java
Architecture

---

### Source: `docs/Java/Back-End/Mainfrane/zt1/architecture.mdx`

FA
FB

---

### Source: `docs/Java/Back-End/Mainframe/zt1/architecture.mdx`

(Java, Python, Nodejs)
Glient Libraries
ZTl Wrapper API
(REST Service)
(IBM Mainframe Library)
Python TNZ/ATI
Mainframe System
Call TNZ Library
Connect & Execute
-__Response
Machine Setup

---

### Source: `docs/Java/Back-End/Mainfrane/zti/machine-setup.mdx`

TNZ ZTI is a Python-based solution. The following tools must be installed:
a tip Prerequisites
• Python 3.9 or later
• Git
Installation:
• Windows Cloud PC: Raise a service request for Python and Git installation
ning
5 Ag
* 91"
R
U
ninal
MA

---

### Source: `docs/Java/Back-End/Nainfrane/zt1/machine-setup.mdx`

• Git
• Mac: Use self-service installation
atip Setup Instructions
Once machine setup is complete, follow the instructions in the ® inz-wrapper-api README for one-command setup.
Writing Your First Test

---

### Source: `docs/Java/Back-End/Mainfrane/zt1/writing-first-test.mdx`

This guide demonstrates how to write tests using autox Java. The assumption is that you have the autox-java-mainframe
stip
dependency already installed.
Steps
1. Add 2TI Emulator Client to Library Class
Add the ZTI Emulator client to your template project's Library class:
public class Library {
private static final ThreadLocal‹Library> instance = ThreadLocal.withInitial(Library::new):
public TIEmulatorClient zti; // Add this
private Library() 1
zti = <b>autox</b>MainframeLibrary.mainframezti(): // ...And this
// rest of the code
2. Write Your Test
snote Windows Configuration
The Windows configuration includes additional SSL and TLS settings for mainframe server connection. This sample
: Warning
A Gradle: Bulld Error
FA
U
IDA Ingestion. cav
public TrEmuletorClient at&s // Add this
ata • «b›autox</b›NainframeLibrary.mainframezti()://..And this
I rest of the code
provides various configuration options to accommodate different Windows environments in the QE space - teams can
toggle those settings as needed. Mac setup is simpler and requires fewer configuration parameters.
package com. hungtran.autox. examples:
// Imports related to 2TI
import com.hungtran.autox.mainframe.SessionConfig;
import com. hungtran. autox mainframe. MainframeKeys;
import com.hungtran.autox.mainframe.2TIEmulatorClient.ScreenshotFormats
import com.hungtran.autox.maintrame.2TIEmulatorClient.SslVerifyMode;
import com. hungtran.autox.mainframe.2TIEmulatorClient.SessionSecLevel;
import com.hungtran.autox.mainframe.ZTIServer;
import static com. hungtran.autox. core. Library.qes
/I QE Library import. Could be different for different template projects
import com. hungtran.autox.utils.osutil;
// Other Imports
import Lombok. extern.slfaj.Stfaj;
import org. testng-annotations.AfterClass;
public class SamplezItest (
public static void startServerl) f
@BeforeClass
// Start the ZTI Wrapper API
ZTIServer.start();
@AfterClass
Varning
Q
FA
FB
Fo
FB
R
Y
U
1t vL Lavialy ampurta tuutu ue uatterent tut uaterent tempeate prujeuts
import org.testng.annotations.Beforeclass:
import org.testng•annotations. Test;
@slf4j
ZTiServer-start();
public static void stopServer() 1
ZIiServer-stop():
public void tsys_IMSTest_ validate_Clear _Screen_Functionality() €
SessionConfig config;
if (OsUtil.isWindows()) {
// INZ configuration for Windows Cloud PCs
config = SessionConfig.builder()
•waitFor ("APPLICATION NAME", 30)
host ("prod3270.au.thenational.com")
•sslVerify(SslVerifyMode.NONE)
•sessionSecLevel(SessionSecLevel.LEVEL_®)
•ztiSecLevel(ZtiSecLevel,LEVEL_O)
•SS lMinimumTls(TLsVersion.TLS_10)
7 else {
// Simplified TNZ configuration for Mac
•buitd():
qe()-zti. launch(config);
// Open a session based on config
qe().ztl, captureScreenshot ("Landing_screen*, ScreenshotFormat-HTML);
// Screen interaction methods
qel) .zt1.sendKey (MainframeKeys-ENTER);
qef) -zti. sendText ("imstest");
rning
FA
Fa
FO
R
U
Nop
if (ostit,isWindows ()) {
•tiSecLevel(2tiSecLevel, LEVEL, ®)
} else t
•buttd();
qe() -zti. sendKey (MainframeKeys. ENTER) ;
qe() •zti. sendKey(MainframeKeys.TAB) ;
qe() -zti. sendText ("SOMEPASSWORD" ):
qe() -zti. sendText ("SOMEPASSWORD [enter]");
qe() -ztl, sendText (" [clear]");
qe() -zti, captureScreenshot ("loggedIn_Screen", ScreenshotFormat.HTML):
qe() -zti. sendText ("nsappl [enter]");
qe() zti.sendText("/test mfs [enter]");
qe().zti. captureScreenshot ("NSsppl_Screen", ScreenshotFormat-HTML);
/I Terminate the session
qe().zti. terminateSession();
API Wrapper and Assertion

---

### Source: `docs/Java/Back-End/Mainframe/zt1/api-wrapper-assertion.mdx`

We've wrapped AssertJ text assert interface into ZTI so that you can assert the text captured from screen easily.
Sample Usage
ring
Q
FA
FO
R
U
x
qe().zt1.sendKey(MainframeKeys.TAB)g
четревавенивелья зимыгназними во
qe() 2ti.sendText (" [clear]");
gel). zti. sendText (* [enter]"):

---

### Source: `docs/Java/Back-End/Mainframe/zt1/apf-wrapper-assertion.mdx`

stip
qe().zti.verify-that("A").isEqualToIgnoringCase("a"). describedAs("It is what it is");
Where verify exposes AssertJ's AbstractStringAssert methods.
All available asserts given below:
Video: /static/video/zti-assert.mov
Reporting

---

### Source: `docs/Java/Back-End/Mainframe/zti/reporting.mdx`

success
Allure report will show screenshots and logs as it's the standard reporting supported by autox.
Screenshots
Standard Logs
Warning
qe(). log-step("Adding Items to TODO List"):
R
Y
U

---

### Source: `docs/Java/Back-End/Nainfrane/zt1/reporting.mdx`

INSUccess
Support and Maintenance Guide

---

### Source: `docs/Java/Back-End/Mainfrane/zti/support-maintenance.`

sudanger
This whole solution is built on top of IBM TNZ: @ https://github.com/IBM/tnz
So there could be issues with TNZ that get propagated to wrapper API and clients.
2. For Contributions
Getting Help
1. For Issues
Create a ticket in ® autox Support, and Contact Central QE
Development Contributions
For ZTI Java Client
Implement the feature/ change in ® autox-java and raise a PR
For ZTl Wrapper Codebase
Raise a PR to ® ZTI Wrapper project
Debugging Tests

---

### Source: `docs/Java/Back-End/Mainframe/zt:/debugging-tests.mdx`

Tests execute in headless mode by default. For debugging purposes, you can enable headed mode to visualize the terminal
stip
session during test execution. However, avoid using headed mode in Cl environments as it may cause failures due to display
limitations on EC2 instances,
I: Warning
FA
R
U
inal
IDA Ingestion. csv
For 21i Wrapper Codebase

---

### Source: `docs/Java/Back-End/Mainframe/ztl/debugging-tests.mdx`

stip
Enabling Debug Mode
To run tests in headed mode and observe terminal interactions, add the following property to your autox. properties file:
zti. debug.mode=true
When debug mode is enabled, the following message will appear in the console:
should NOT be used in CI/production as it can be flaky!
WARNING: ZTI debug mode enabled - visible terminal windows will open. This is for debugging only and
Debug Mode Behavior
When debug mode is active:
• The terminal window will open and display the session
• Test execution can be observed in real-time
• The terminal automatically closes upon test completion
Debug mode overrides the headless configuration. If your session is configured with headless (true):
warning Headless Override
confag = SessionConfig.buflder()
host ("prod3270.au. thenational. com")
• WaitFor ("APPLICATION NAME", 30)
• headless(true)
•build();
The following message will appear in the console:
Varning
A Gradle: Bulld Error
FA
PO
x
ati. debug. modestrue
•buildO);
•headless(true)
DEBUG MODE: Overriding headless-true to headless=false for visible session window
Methods

---

### Source: `docs/Java/Back-End/methods.`

Description
SetBaseUr1(String baseUrs)
Set the base URL for the API endpoints
setBasePath(String basePath)
setProxy(String host, int port)
Configure proxy settings by adding a proxy URL and port.
setCertificate(String certfilePath.
String
If required, set the file path of the certificate and the
password
password.
setteader (Map<String, Object> headers)
Add headers using a HashMap
ning
FA
FB
FO
al

---

### Source: `docs/Java/Back-End/methods.mdx`

password)
settleader (String name, Object value)
dd headers as key-value pairs.
setBody (String body)
Set the body as a string, which can be in JSON or XML
format
setBodyFromPath(String filepath)
The body can be loaded from a file. This file should be
located in the src/test/resources folder, and only a
relative path is needed.
setContentType(ContentType contenttype)
Set contentType for the API
setFornParams (Map<String, String> formParams)
Set Form Params for the API
get()
Invoke GET request
post!)
Invoke POST request
put ())
Invoke PUT request
patch()
delete?)
Invoke DELETE request
saveResponseDataToArtifact(String name, String
To save response json attribute value to
jsonPath)
TestArtifact. name is the artifact name, jsonPath is JSON
path to be retrieved.
To save response header to TestArtifact. name is the
headerName
artifact name, leaderNan
header name to be retrieved
saveResponseBodyToArtifact(String name)
To save entire response body to TestArtifact
arning
6ô 7 8 1.
getl
post)
put()
delete ()
isonPath)
headerva
artifact name, headerName header name to be retrieved
Reporting

---

### Source: `docs/Java/Back-End/reporting.mdx`

autox Supports Allure reports. Please refer autox reporting documentation for E reporting configuration
info
Rest Client module will log all api details such as request and response to Allure Report Automatically.
Allure
To log a custom step in allure report, use step method or @Step annotation at method level
Step method example
public String generateDAF() {
step("API Invoked successfully.");
// import static io.gameta.allure.Allure.step;
return token;
@Step annotation example
ng
A Gradie: Build Error
FB
FO
F1C
Gillen
@Step("I generate DAF token for Customer Creation")
String token = //API code goes here
return token:
‹Allure step log
Write a REST API Test

---

### Source: `docs/Java/Back-End/write-test.mdx`

Given below is a sample TestNG Test written using autox REST module.
For advanced features please refer E REST Client Advanced features
import static com.hungtran.autox.core.Library-qe;
import io. restassured. response.Response;
public void verifyGETRequestUsingRestClient () ‹
@Test
Response response = qel). rest.setBaseUri(baseUrl)
•setBasePath(*/api/get-customers/878987") //variable substitution
•setHeader ("id", 1)
•get;
qe(). log.step("Response code " + response statusCode());
response, then (). assertThat () .statusCode(200);
gel). log step("API Test Complete");
ng
FA
FO
@test
•get():
Artifactory Certificate Configuration
