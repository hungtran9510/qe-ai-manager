# AutoX — Reporting (Allure Reports & EQE PowerBI Dashboard)

> **Note:** Extracted and deduplicated from OCR transcripts (`_TAT_CA_4.txt`, IMG_5534 – IMG_6320).


---

### Source: `docs/Reporting/Allure`

Enterprise Quality Engineering Dashboard

---

### Source: `docs/Report`

Note: this is UNRELATED to the ® SIT Environment Dashboard
Request access to the reporting via MylD using Power BI Reporting (EQE Metrics-PROD) - Vlewer - AUR
Access
Then: ® Click here to go to the EQE dashboard
other notable pages;
• € https://confluence.dss.ext.national.com.au/spaces/QE/pages/3575810832/EQE+Dashboard
Overview
The ASk
The Technology leadership team is interested in understanding the overall autom
test execution happening within the
8 - 27% Analyzing sources
portectly with the Playwright dependency voraion.
Allure Reports

---

### Source: `docs/Reporting/Allure`


---

### Source: `docs/Reporting/EQEDashboard/index.`

bank. Currently, these executions are fragmented and lack central oversight. HungTran requires the transparency of test
The Technology leadership team is interested in understanding the overall automated test execution happening within the
metrics to allow for oversight and planning of test effort.
With test automation it is extremely important to show the value of automation and what it provides to HungTran every day.
To address this, AGA proposed building a dashboard that provides central oversight of the automated test
executions across the bank. The dashboard will consolidate data from all automation frameworks within the bank.
The implementation
minimal impact on the user of the framework and maximum value to stakeholders and teams.
To achieve this, the AGA has worked through examples and models to achieve the EQE Dashboard implementation that has
The current example dashboard (July 2024) is for discussion and improvement and the next stage will be to share to all (
post September 2924). Sample images of the example dashboard are supplied below.
In future phases, it will also include coverage data from Olest and Rally,
EDE Dashboard Architecture Diagram
The framework architecture for the reporting dashboard uses PostoreSOL RDS as the central database la manage lest
execution data from various automation frameworks.
SDKs extract and convert data from these frameworks into a standardized format, which is then ingested into the RDS
9-37% (Found (Found errors) Compiling conversational-messaging-ms-ms-SSE/ temp/
database by microservices.
PowerBI accesses this centralized data to generate dashboards, providing insights into automation execution, manual test
coverage, and requirement coverage for informed decision-making.
EQE Purpose
• All test case execution, on local or through Ci/CD, will push data to a central datastore.
• This data is then parsed for various destination dashboards allowing for various views to be created and shared.
NOTE:
• Users in test execution will not be impacted by data push fallure.
• Users will all have access to the end state dashboards and data and be able to contribute to the dashboards and re-use
the data for their own dashboards for team delivery,
Users will be required to add their Asset Team information to a specific file. This is then used
How do me use it?
with the test results and pushed to the dashboard data store where it will be used as a constant source for Dashboard
creation,
NOTE: AssetTeam contains a large number of Assets, so make sure you choose the right Asset and dont give credit to the
wrong team;)
Enabled for?
B - 77% (Found 19941 errors) Compiling conversational me
Node MDID lest Plasmriaht Onores
9-ms-ms-SSE/worktr
D/SK
NOTE:
How do we use it?
creation.
wrong team ;)
• Node (WDIO, Jest, Playwright, Cypress)
version: 1.0.32 and any future release
AutoSK
version: auto-sok-analytics 500-SNAPSHOT and any future release
autox Jave
version: autox-java-commons 102-SNAPSHOT and any future release
version; autox-karate-reporting 100-SNAPSHOT and any future release
Karate
EGE Reporting for Java

---

### Source: `docs/Reporting/EOEDashboard/java.mdx`

Autox-Jaya EQE Dashboard wrapper enables users to send their automation execution data to the Enterprise QE
Dashboard, With this wrapper enabled, all tests run locally or via Cl can push the data to the dashboard.
autox-Java Report Listener is a TestNG event listener that listens to test executions happening using the autox-Java
Framework
- 27% (Fpund 53507 errors) Compiling conversational.
Data captured includes the name of the testcase, the ex
d/Failed etc.), the starttimestamp.
autox Java

---

### Source: `docs/Reporting/EQEDashboard/java.`

framework.
Data captured includes the name of the testcase, the execution status(Passed/Failed etc.), the starttimestamp,
endtimestamp, as well as some static data required for reporting purposes. This includes Business unit, Domain,
subdomain, app ID, suite name, suite path, run ID, platform, GitHub repo, queue test project name, URL, and mobile_OS.
Steps to enable autox reporting Wrapper in autox-java TestNG template projects
1. Update project dependencies
• Gradle users: Run command gradle build --refresh-dependencies
• Maven users : Run command mvn install -U
2. Update autox. properties
Update your autox.properties file with the static data relevant to your project:
APP_ID= LAPPID of asset/app under test)
Asset_ Team= [Asset Team for subdomain]
Otest project-name-[Your Otest Project Name)
antip
Asset Team can be found ® here
By following these steps, your automation project template using autox-Java will be equipped with the autex Report
Listener, When the test execution happens, this listener will capture the required date and send it to the ELK Dashboard.
Note: No additional annotation/ set up is required in TestNG XML or Test Class to set up the listener as it is implemented via
ServiceLoader,
if above configuration is applied and data is pushed to Elastic Search, you will get the below message in console after the
test run,
Data successfully sent to foE service.
8 - 28% (Found 82901 errors) Compiling conversational messagin
:. tip
ServiceLoader.
test run.
EQE Reporting for Junit

---

### Source: `docs/Reporting/EQEDashboard/JUnit.mdx`

for Junit Tests.
autox-java-commons includes automatic reporting of tests to the EQE Test Metrics Dashboard
For more on the dashboard See:
• © https://confluence.clss.ext.national.com.au/display/~P685309/test+metric+dashboard
• © https://github.aus.thenational.com/pages/HungTran-X/hungtran-x-qe/utils/eqeDashboard
all Junit tests
will push test reporting data to the dashboard. This includes tests run locally or Via a pipeline.
Include the latest version of autox-jave as a dependency, Have your mvn.pom, build,gradle or build, gradle.kis te add the
To start using Junit test reporting
dependancy
com, hungtran, seautonation; autox-java: «LATESTVERSION»
Also ensure you i am cann
ory the ani
tory repository QE-AUTOSDK-build
-28% (Found 117632 errors) Compiling converse

---

### Source: `docs/Reporting/EQEDashboard/JUnit.mdx`

• com. hungtran-geautomation: autox-java:<LATESTVERSION>
• see
autox-java
Also ensure you include as a repository the artifactory repository QE-AUTOSDK-build
• fartifactory_contextUrl}/QE-AUTOSDK-build
Ensure you the project is updated
To configure Junit test reporting
specify the overall test context so reporting will have your info in it.
The only configuration that is required is in your «project_root>/src/test/autox. properties. Here you need to
Asset Team=[Asset Tean for subdomain)
stip
How to know it is working
During test runs expect the following output to the logger
Successfully uploaded metrics data
Problems you might have and how to fix
• error: cannot find symbol import in cucumbere
n9-ms-ms-SSE/worktrges/MCC-main/SA
sre.api.Scenario:
• Gradle users: Run command gradle build -refresh-dependencies
• Maven users: Run command myn install -U
(test project_name-(Your Qtest Project Namel
App_ ID= [APPID of asset/app under test]
= tip
Asset Team can be found ® here
• error: cannot find symbol import io.cucumber.core.api.Scenario;
• NOTE:Cucumber is not a supported choice for testing for HungTran QE personnel. Please seek advice from your QE leads.
• you are using code compatible with cucumber 4 and below and someone else specifies cucumber 5+. cucumber
5+ has
changed things
• fix by
1, fix your code to be compatible with cucumber 5+
2, force your required cucumber version eg
configurations. all
resolutionStrategy
force '10, cucumber: cucumber-core: 4,8.0'
• Could not download postgresgl-42,3.8,jar (org, postoresal:postoresql:42.2.8)
• this can happen - not sure why
0-2% (Found 125824 enters. CompilinGonsert tina m
• run /gradlew dependencies grep -1 postgres to see what is happening
ng-ms-ms-SSE/worktrees/ucc-main/s A Gradie: Build Error
o it chooses a wrong version often downgrading from a good version
• fix by adding an explicit dependancy on a version that is available (probabably the one downgraded from)
• for example testImplementation( 'org-postgresql:postgresql:42.7.5°)
EQE Reporting for Karate

---

### Source: `docs/Reporting/EQEDashboard/Karate.mdx`

bank. Currently, these executions are fragmented and lack central oversight.
The Technology leadership team is interested in understanding the overall automated test execution happening within the
To address this, we are building a PowerBl dashboard that provides central oversight of the automated test executions
across the bank. The dashboard will consolidate data from all automation frameworks within the bank.
dashboard. This is bullt to work with Karate Runner and is designed to be plug and play with minimal configuration to your
The autox-Karate reporting solution is a reporting library that will send the automation execution data to the ege powerbi
karate suites,
approve the changes, Once merged your test run data will be uploaded to ege dashboard.
Please follow the documentation below and raise a PR to your main branch. Once PR is raised, AGA will review and
Template Project Configuration to enable reporting
Stop 1, Update settings, aml used by your project to include autox artifactory repository
8 - 28% (Found 125824 errors) Compiling conversational messi
‹repositories?

---

### Source: `docs/Reporting/EQEDashboard/Karate.mdx`

< repositories>
‹repository>
«id-ge-autosdk-resources</id>
<ur l-https://art/factory.ext.national.com.au:443/artifactory/QE-AUTOSDK-build</url>
‹name ge-autosak-resources</ name>
</ repositories>
/ repository>
old the Reporting de
ancy to your pom.uml
‹dependency
cantifact.Idzautox-karate-renortings/artifactId>
ation</groupid>
8 - 78% (Found 125824 errors) Compiling conversational-messaging-ms-ms-SSE/ worktrees/ucc-main/sA
A Gradie: Build Error
karate suites.
‹repositories>
</ repository>
</repositories>
p z: Add the Reporting dependency to your pom.mi
‹dependency>
<groupId>com.hungtran.geautomation</groupId>
</dependency>
<version>100-SNAPSHOT</version>
Step 3: Update the project dependencies
Step 4: Add the autox reporting hook to your karate runner
void testParallel()
Runner, Builder rb = Runner.bu11der();
String env = System.getProperty(Constants.KARATE_ENV, "dev"). trim():
rb, tags("-@ignore");
rb-path ("classpath: com/app/tests");
rb. hook(new Karatellook()); //this will enable autox reporting listener
Results results = rb, parallel (1);
****** Steps & Add the below variables to your karate-config.j5
Nar config = 4
**javascript
enva eny,
can be more than one in which case it
ro. tags ("~@ignore");
Ннн Step5 : Add the below variables to your karate config.js
•••javascript
var config = (
App_ID: 'APP-8981', [App id for your application under test, can be more than one in which case it
env: env,
should be comma separated)
Qtest project_name: 'Sample_Project' (Your qtest project namel
Asset Team: 'ENTERPRISE_QUALITY _ENGINEERING", [Asset Team for subdomain based on asset_team_mapping ]
Step 6: Run your test using Karate Runner.
Verification: Make sure autox-elk-data.ndjson is generated in target/build folder with test run data and
output log Data successfully sent to EDE Service, Is printed.
console
minto
Il you encounter any lssues while integrating the listener with your karate projects, please reach out 1o
laxmi.valsalasubramanyan@hungtran.com.au.
EDE Reporting for Node

---

### Source: `docs/Reporting/E9EDashboard/node.mdx`

How to implement
the following pattern;
B -28% (Found 125824 errors) Compiling conversational mess
ng-ms-mm
IP/SA
sinfo

---

### Source: `docs/Reporting/EQEDashboard/node.mdx`

1. In your autox Node project, navigate to the autox.properties.ts file and edit the following pattern:
import { AssetTeam } from '@hungtran/hungtran-x-qe':
// ...
const ProjectProps: IProjectProps = €
dashboard: 4
assetTean: AssetTeam. EXAMPLE,
testPhase: TestPhase.SIT
appIDS: ['EXAMPLE-1234', ' EXAMPLE-4321'1,
2, You can also update certain values in your configuration files for your execution. This allows you to manipulate the data
captured for your dashboard in multiple ways to reflect your actual business patterns.
Example for updating the testPhase in the config file:
import { SharedConfig, TestPhase | from '@hungtran/hungtran-x-qe';
import merge from "Lodash, merge' ;
import ProjectProps from ',,/autox, properties'!
ProjectProps, dashboard, testPhase - process. env. EDE TEST_PHASE 11 TestPhase, SIT
I assumes the
process, env variable is supplied via command line, else uses a base value
ProjectProps, dashboard, AppID = process, eny, EDE_APPID I| ProjectProps.dashboard. appID
B (Found (Found errors) Compiling conversational-messaging-ms-ms-SSE/ worktrees/uCC-main/SA
const
geconfig
= QESharedConfig({
dashboard: +
import
merge from 'lodash-merge':
const geConfig = QESharedConfig({
geLiboverrides: {
projectProps: ProjectProps
... rest of file
Files
File
Purpose
Usage
User action
© qe.project.properties.ts
used for collating tests into
User supplied information
dashboardUtilts to collate
Used by the
- User adds AssetTeam®
appropriate Asset filtering.
before sending to data
Asset data and Test data
where it aligns to their
from the assetTeams.ts
store.
- User adds ApplDs sourced
Asset.
from their Hot, QEM or
directly from @ Service
- Any test will be
HungTran APM
automatically picked up
forward.
from any run from that point
© assetTeams.ts
User to choose AssetTeam
key for their team
dashboarduilts to derive
- User locates the related
BU/Asset information.
Asset Team value for their
the
team and adds it to add to
Files
Usage
the
s dashboard section.
© dashboardUtil.ts
Controls the information
collation and export of data
Called by hooks at
No action required.
to the dashboard data pool.
execution.
appropriate times in test
© hooksUtil,ts
the dashboardUtil.ts in the
Executes commands from
at required hook stage.
Called by execution process
afterTest, afterSuite, and
before Suite, beforeiest,
onComplete hooks,
Technology
Final:
• PowerBl
• autox Node solutions (WDIO, Cypress, Playwright, Jest)
• autox-Javal AutosoK
8 - 28% (Found 125824 errors) Compiling conversational
tion
ng-ms-m8-Sx
SE/ worktrees/ucc-maip/si
Mt
the
ge-project.properties.t
© hooksUtil.ts
onComplete hooks.
• PowerBI
Implementation
sinfo
Data is sent for both local and CI/CD runs
1. On completion of test the Allure Reports are generated.
2. Once the Allure result files available the EQE Dashboard data is scraped and tidied up for presentation. Values for the
3, Date is then published via api to the dashboard datastore.
user and execution details are also aggregated.
A, A data refresh happens daily on the PowerBI page - renewing the data from the datastore.
Here are some example pics of the dashboard:
Test counts per Asset
Test Execution counts per Asset
® Let us know if you require more information!
Reporting
Source; decs/Reporting/ reperting.
only you who wants to know, HungTran in general
In/SA

---

### Source: `docs/Reporting/reporting.mdx`

wants to know.
Whenever you run tests you want to know what happened. In fact, it is not only you who wants to know, HungTran in general
As a result we have two types of reporting.
Execution reports
• where your running test tool puts out files, logs and/or terminal output that allows you (or even a harness/jenkins
pipeline) to see what happened
• Read below for more information on our solution for autox using Allure
• All execution reports use the Allure report model. You can learn more about ® Allure Reporting online here
Enterprise reporting
• where autox provides tools that silently sweep up test results and store them globally so general information about tests
• All data is compiled from the existing Allure results generation, then pushed to a central database via microservice
can be analysed on the ERE Dashboards
• Dashboards are built on Poweral (hosted in Sharepoint) to guide discussions on qually
local report
Allure ne
see @ https://github,aus.thenational.com/pages/QE/autox-support/docs/Java/Reporting/Allure.mdx
wing
ng-ms-mS-SSE/ worktrees/uCc-main/sA
Gradie: Build Error
T

---

### Source: `docs/Reporting/reporting.mdx`

local reporting
Allure reporting
??? reporting
afglobal reporting
Allure Reporting in TestNG
*tip
and integration with multiple java libraries (rest assured, hamcrest, testng,).
autox supports Allure reports. Allure provides trends, history
TestiNG
Configurations
• Autox Allure report should work with template project as well as standalone jave projects as long as the autox.
• Use root/src/test/resources/allure properties file for allure report configuration.
configuration is done correctly
•Allure results will be generated in build/allure-results folder. This can be changed in allure,properties file.
Generate Report
Allure report will be automatically generated using TestNG listeners al the end of test run.
Listeners are defined in autox-co
nons module which are loaded into template projects using Service Loader
9 - 78% (Found 125824 error) Compiling conversational-messaging-ms-m-SSE/ worktrees/MCC-main/sA
PP? reporting
#global reporting
TestNG
tip
Listeners are defined in autox-commons module which are loaded into template projects using Service Loader
Adding @Step annotation to test script
Please refer ® allure step documentation for details.
Reporting
sinfo
autox Java supports both ExtentReports and Allure reports. Please refer autox reporting documentation for =
reporting configuration
Allure report example
PAllure Stop Log
Extent report example
Extent Report AP) Log
GUl module will dog Ul interactions Allure Report Automatically using @Step annotation.
Allure
To log a custom step in allure report, use step method or eStep annotation at method level
Step methes example
public void verifyLoggedint)
4/ import static 10, gameta, allure.Allure, step;
step Verify That user is logged inta
вуtip
sinfo
PAllure Step Log
// import static io.gameta.allure.Allure.step;
Step annotation example
< ad="toolsandsolutions-index*»/a>
# Automation Tools and Solutions

---

### Source: `docs/TopSAndSolutions/index-nex`

Me
Allure Step Log
