# AutoX Node — WebdriverIO (WDIO) Complete Guide & Object Management

> **Note:** Extracted and deduplicated from OCR transcripts (`_TAT_CA_4.txt`, IMG_5534 – IMG_6320).


---

### Source: `docs/Node/WDIO/index,`

Start here!
@ https://github.aus.thenational.com/QE/autox-wdio-base
What is autox-wdio-base ??
A Gradie: Build Error
message copllot
ninal
To 13
Mt
CBI
Tam
both!
approvea it is quicker it you wait a coupie or nours alter approval, nen force a restart or update group poncy, or
• force a group policy update on the AVD using the following in the Command prompt: gpupdate /force then hit"
return" or "enter" key
o Once completed, in the command prompt, type shutdown -s -t 3 then hit "return" or "enter" key
• your AVD will restart quickly and if you wait 60 seconds and attempt to re-connect and login you should have
the correct policies applied for the software.
• You will find the software listed in Microsoft Software Center.
• Ensure all the items requested are installed.
© Let us know if you require more information!
Webdriver.IO (WDIO)

---

### Source: `docs/Node/WDIO/index.mdx`

Overview

---

### Source: `docs/Node/WDIO/browser.mdx`

autox WDIO framework is designed on top of WDIO, which enables users to perform web application testing in desktop &
mobile browsers.
WDIO allows cross browser testing to test in various browser like Edge, Chrome, Firefox, Safari and more.
BrowserUtils
Browser utility methods are available to add browser interactions that are not within the HTML Ul itself.
These functions are derived from the capabilities provided by the browser or driver objects supplied by WDIO solution.
Refer here for methods: @ browserUtil.ts.
For more information refer to WDIO site for ® Browser Object.
Browser Devlools
In the framework we are utilising the WDIO capabilities to drive execution against browsers. This capability is managed in ®
Capability
NOTE: The following ServerConfig solution is not in play until the Selenium Group update the management of Edge
browser.conf,ts in the BrowserConfig method.
browser,
8O
Q
ninal
т 13
TIUNHE MYTHON
Browser DevTools
browser.
An alternate solution for browser interaction was explored using the selenium-server solution. This allowed for multiple
managed in © browser.conf.ts in the ServerConfig method.
versions of the browser to be executed and was managed like a Selenium Grid service at run time. This capability is
For the ServerConfig method, BrowserNames and BrowserDetails are defined under types/browser/drivers.ts •
execution to be available at runtime.
In the ® browser.ts, we define the driver set up of the browser for different platforms and their versions. We set the
capabilities for the parameters passed for BrowserNames and BrowserDetails.
All the browsers are set to the latest OS version as default, it can be changed based on the use cases for the project. Any
changes must be defined in qe.projectproperties. ts to be picked up by the framework to replace the default values of
"latest', Example:
browserVersion: 1
// will use ' latest'
mac: 1
if no value is supplied
chrome:
head LessChrome: '100.0.4896',
*101.0.4951.54',
browserVersion is then consumed in @ browserts to ensure the correct browser is run at execution time.
error that can be tracked in the WDIO log files in the ,/build/logs directory.
NOTE: the version of the browser MUST be available in the execution environment. Any mismatch will throw an execution
To cater for user/project selection of toggles for development and test we added the following capability:
Toggles/flags
Q
ninal
T 13
'latest. Example:
// will use 'latest' if no value is supplied
browserVersion: {
mac: {
chrome: '101.0.4951.54',
browserVersion is then consumed in ®
browser.ts to ensure the correct browser is run at execution time.
Based on toggles that are found here: ® https://peter.sh/experiments/chromium-command-line-switches/
.. •ge-projectProps.browser.switches has been added to browser.config.ts in the capabilities for
wdio: devToolsOptions args to create the driver for execution for web.
Example of usage:
In the qe-project.properties.ts file:
const ProjectProps: IProjectProps = 1
// then... (example toggles
// other props go here
browser: {
only)
switches: [
'--no-first-run',
'--no-default-browser-check',
'--metrics-recording-only',
'--no-sandbox',
'--disable-extensions',
'--enable-features=NetworkService,NetworkServiceInProcess',
'--disable-default-apps',
'--disable-breakpad',
'--disable-hang-monitor',
'--disable-web-security',
'--disable-gpu',
--disable-dev-shm-usage',
'--ignore-certificate-errors',
• --no-sandbox',
s--animation-duration-scale=0*
-deny-permission-prompts',
A Gradie: Build Error
Message copllot
ninal
Mt
--disable-gpu',
The current framework is utilising the WDIO DevTools model for browser interaction. General execution details are captured
Execution
in the Execution Guide.
browser selection along with head or headless to run at runtime.
For Browser testing, variable values for the process.env var for BROWSER should be provided in the package.json for
Example for Headless Browser:
"test": "TARGET=local DATAKEY=ST BROWSER=headlessedge wdio •/build/config/conf.js",
Example for Browser:
® Let us know if you require more information!
WDIO Configuration model

---

### Source: `docs/Node/WDIO/config/config.mdx`

To solution follows an inheritance model where assumed capabilities are registered to the configuration, then over-written
Overview
by subsequent config files at runtime, allowing an aggregation of capability that expands beyond normal WDIO usage.
ninal
For test execution
For convenience, we would visually identify the file by adding "conf" as part of the name, like runner.conf.ts and store it
The file that controls the execution is the ‹my name>. js and can be located anywhere in the repository.
in a path like . /config/runner.conf.ts
The exports.config being the indicator for test and environment control.
This file can be named anything at all though, however the structure of the file must match the solution supplied by WDIO.
exports. config = {
specs: [
•/tests/**/*-js
Environment Properties

---

### Source: `docs/Node/WDIO/config/envProperties.mdx`

Properties used in test that are specific to the test environment, not the project. For autox we refer to environment
properties for values that will control execution for a specific test environment. By contrast, the project properties are used
across ALL environment use,
MiX Gradie: Billa Error
8D
Q
T Message copllot
ninal
specs: (
•/tests/**/*•js

---

### Source: `docs/Node/WDIO/config/envProperties.mdx`

NodeJS: process.env
The process.env property returns an object containing the user environment. See ® reference.
Those properties will be used at the RUNTIME not at the compile time.
The environment variables like path/names/password/appName/files/links can be captured in this space.
test directory of your project.
We are using these in the commands for the terminal, so if you want to see examples, please review the package.json in the
You can add as many variables as you like, all that is required is that the syntax matches the following:
e.g. TARGET=S1T4
‹parameter>=<value>
Files can be created to contain key/value pairs that can be used in test execution to control execution. For our purposes we
Environment Properties Files
pass the process.env. TARGET key/value pair at runtime to give the framework the correct environment configuration
values.
In the test project area, locate the ge, project, properties, ts file. There, you will need to add the path for the directory
Setup
and this will enable to locate the eny file.
Path needs to be added under ProjectProps & envPropsPath: '<your file path»'), for example: ProjectProps t
envPropsPath: / / env/'}
Files
may include local user, System Test, System Integration test (multiple SIT environments), production for BVT and TVT and
Environment properties files should be created to suit each of the test environments required for your project/product. This
others.
A Gradie: Build Error
8D
Q
ninal
08 13
e.g. TARGET=SIT4
Setup
Files
area>/<env>/<env>. properties, like: •/hungtran-x-qe/env/SIT,properties
For the files, add them to the path you added to the ProjectProps: i.e. under ‹root>/<test
At runtime, the process.env. TARGET value is specc'd as TARGET=SIT4 then the SIT properties file will be located and
used. If you supply TARGET=elephant then the solution will look for an environment properties file named
NOTE: If not found then the solution will throw a file not found error and exit the testing.
elephant-properties in the envPropsPath.
config and the values will change based on the runtime process. env. TARGET value supplied.
In the ‹env», properties file add the key-value pair data, where the key value will be used in the framework across tests or
The values can be changed based on the project requirements. All the external values to run the projects can be stored
under the env directory.
The core advantage in this framework is not to edit the config files for the environment changes. All the changes will be
incorporated under env directory.
The below are some example syntax from an ‹env>. properties file.
• oracleConfig,oracleClient=,•/resources/db/instantclient_18_1
• baselineURL=https://getbootstrap.com/docs/5.0/examples/checkout/
A sample file can be found in this ® link.
Environment files - specific for test execution
We require the ability to control test information for specific environment execution to allow the same test or suite of tests
Overview
to be executed across multiple development or test environments.
We allow for this in the framework with;
Q
T
Message copilot
ninal
т 13
• «environment>. properties files where ‹environment> can be anything the team describes.
• process.env. ‹variable> runtime parameters where ‹variable> can be anything the team describes.
Properties files for environment variables
to complete build of the test scripts, so these would be stored in local properties.
Commonly, users will require a "local" file so that when they are building test the environment values are what they require
If they are using a shared environment, they may use more general properties files like SIT4, properties or
SystemTest-properties.
This allows users to create and build the overall execution patterns for their own delivery.
or adding the process.env. TARGET variable in the configuration file for test.
These properties files are activated at execution time by passing the process. env. TARGET variable on the command line,
For example, in the example command line below, the TARGET variable will be translated internally by NODE as a
process, env. TARGET environment parameter that is available throughout the execution.
TARGET=STRelease DATAKEY=ST DEVICE=iPhone11 RUNTYPE=PERFECTO yarn test
The TARGET variable is then used by the framework to find the correct environment properties file for use in test and the
parameters within the properties file will be available in test scripting using the following syntax:
This allows, for example, for the same "baseURL" environment parameter to be used, but for the value to reflect the
ge, envProps, svariable>, i.e, qe.envProps, baseURL.
different test environment.
Other important runtime variables with process.env
A Gradle: Bulld Error
ninal
All process.env vars are declared with the following syntax in command line:
TARGET=SIT4
If in TS or JS file the following syntax is used:
process.env. TARGET='SIT4'
Options we use for process.env variables within the framework are:
• process.env.DATAKEY - examples: SIT, ST - default: configured by project
• process.env.DEVICE - examples: iPhone11,GalaxyS3 - no default
• process.env.DEVICES - idea: "Allows for multiple devices"- "¡Phone 11,GalaxyS3"
• process.env.BROWSER - examples: Chrome, Firefox,Safari,Edge - default Chrome. If DEVICE supplied then variable is
• process.env.OS - examples: MAC,Windows - default MAC - If DEVICE is supplied OS will be found on the device
required,
• process.env.RUNTYPE - examples: Appium, Perfecto, Local, Grid, Docker - default Local - if DEVICE is supplied, default is
variables.
Appium
More may be added as the solution expands or as required by the team building tests.
For System test environment and data
Example usage
TARGET=STRe Lease DATAKEY=ST BROWSER=head lessedge wdio ./build/config/conf.js
For SIT environment and data:
Q
ninal
• process.env.lAKUt | - exampies: SI 14,51 Kelease - detait: contigurea by project
required.
TARGET=SIT4 DATAKEY=SIT BROWSER=chrome wdio ./ config/conf.ts
For Appium on a virtual device:
DEVICE=pixel_xl RUNTYPE=Appium TARGET=local DATAKEY=ST wdio •/build/config/conf.appium.js
For Perfecto on a real device allocated in the Perfecto solution:
DEVICE=galaxyS10 RUNTYPE=perfecto TARGET=local DATAKEY=ST wdio •/build/config/conf.perfecto.js
@ Let us know if you require more information!
HOOKS: Before and After execution stages

---

### Source: `docs/Node/WDIO/config/hooks.mdx`

Hooks are lifecycle methods that run before or after specific events in a test's execution, like before test case start or end,
Overview
or session initialization, They help streamline repetitive tasks like test environment setup, logging, and resource cleanup.
autox WDIO framework extends most of the hooks given by WDIO. Further information on hooks can be found in the
Webdriver|® page, ® WDIO Hooks,
The following Test Execution Stages sequence diagram illustrates the order in which hooks are executed in autox-wdio
Code HOOKS
8D
ninal

---

### Source: `docs/Node/WDIO/config/hooks.mdx`

framework.
The sequence diagram obeys the following design rule:
Mermaid Syntax Error
• View diagram source
Test Execution Stages
NOTE:
IM] is a Mocha hook, all remaining hooks are WDIO
There are also Global Hooks that are available throughout execution:
• beforeHlook, afterHook
• run before/after any WDIO hook. The WDIO hook name is an input value to the method which allows very granular
• beforeCommand, afterCommand
control,
• run before/after a wdio command.
Q
ninal
autox-support.d X
NOTE:
control.
List of Available Hooks - WDIO
apply a single function to it or an array of methods. If one of them returns with a promise, WebdriverlO will wait until that
WebdriverlO provides several hooks you can use to enhance the test process and build services around it. You can either
promise is resolved to continue.
Gets executed once before all workers get launched.
onPrepare
onComplete
Gets executed after all workers have shut down and the process is about to exit.
An error thrown in the onComplete hook will result in the execution falling.
Gets executed before a worker process is spawned and can be used to initialize specific service for that worker as well as
onWorkerStart
modify runtime environments in an async fashion.
onWorkerEnd
Gets executed just after a worker process has exited.
Gets executed just before initializing the webdriver session and test framework. It allows you to manipulate configurations
beforesession
depending on the capability or spec,
afterSession
Gets executed right after terminating the webdriver session.
A Gradie: Bulld Error
Q
ninal
Mt
before
Gets executed before a test file execution begins. At this point you can access to all global variables like browser. It is the
perfect place to define custom commands.
after
Gets executed after all tests in a file are done. You still have access to all global variables from the test.
beforeSuite
Gets executed before the suite starts.
afterSuite
Gets executed after the suite has ended.
beforeTest
This gets executed before an individual test.
afterTest
There are also Global Hooks that are available throughout execution:
WDIO Global hooks
onReload
Gets executed when a refresh happens,
beforeHook
Runs before calling before, beforeEach, after, afterlach in Mocha.
afterHook
Q
T
Message copilot
ninal
т 13
beforeCommand
Runs before a WebdriverlO command is executed.
afterCommand
List of Available Hooks - Mocha
advantage of these hooks as they are for the user to control individual test outcomes.
These are hooks that are only active for the individual test file describe block. The automation framework does not take
These are actively used in the describe and you can have multiple describe in a single test file.
Before all the tests in the describe
beforeEach
Before every test in the describe
afterEach
after
After all tests in the describe
® Let us know if you require more information!
Desktop Automation
8D
Message copllot
ninal
CBI
Tu:
after

---

### Source: `docs/Node/WDIO/desktop.`

Work in progress!
The current Appium capability supports Desktop applications so we did not need to do much to extend support to desktop
Configuration of WDIO for desktop use
automation.
All change is applied in the @hungtran/hungtran-x-qe/config/devices/desktop.conf.ts
The config requires the app name to be captured in the environment properties file as:
desktop.macos=Calculator
desktop.windows=Microsoft.WindowsCalculator_8wekyb3d8bbwe!App
In execution, for the command we need to add the RUNTYPE parameter with the value desktop, i.e. RUNTYPE=desktop or
in a full example, in package, json scripts:
"scripts";
"win:desktop";
#set RUNTYPE=desktop&& set TARGET=local&& set DATAKEY=ST&& wdio
•/ config/conf.desktop.ts"
A Gradie: Bulla Error
T
ninal
Mt
CBV
Tu: I
Arter every test in the descride
after

---

### Source: `docs/Node/WDIO/desktop.mdx`

"scripts":
"win: desktop":
Test creation and execution
patterns. This is base autox capability and remains unchanged.
All test creation and execution configuration remains the same, with the ability to tag tests and have tailored test execution
How do I identify objects
Object selectors are required similar to any other automation pattern for web or mobile.
In this case we would need to have (on Windows) a third party application to reveal the DOM object properties.
The most useful of those we have found is Inspect provided by Microsoft which we can make available to individuals or
teams,
For more on using Inspect and identifying objects, please visit # https://learn.microsoft.com/en-
Capturing the selector
T
Message copilot
ninal
Mt
CBI
Tu: I
"scripts": {
"win:desktop": "set RUNTYPE=desktop&& set TARGET=local&& set DATAKEY=ST&& wdio
teams.
us/windows/win32/winauto/inspect-objects
When you are familiar with the Inspect application, we require a pattern for object capture using key/value pairs stored in
either *json or *properties in the appropriate object path in your project.
These will be in Path format so the driver can translate them correctly into selectors for objects.
you will need to combine a few options from the Data View of Inspect to get the object correctly. It all depends upon the
Note: We will often just use the Automationld supplied as it is the unique identifier for us in the program but sometimes
development of the solution.
For the Calculator application for Windows, we have a number of objects
Example:
Object on screen
Description
Xpath
Friendly name
Equals Button
[@AutomationId="equalBut
equals
ton")
Nine Button
[@AutomationId="num9Butt
nine
on*)
And our object properties file will contain;
equals+/A*I@AutomationId="equalButton")
A Gradle: Bulld Error
T
ninal
M+
CBV
Tu:
Xpath
ton"]
nine
on"']
nine=//*[@AutomationId="num9Button"]
All methods and abilities of the qe.desktop.* as provided will allow interaction with the desktop objects similar to the web
Object interaction
and mobile in the qe. ui library.
@ Let us know if you require more information!
WDIO Mocha test model

---

### Source: `docs/Node/WDIO/exampLes.`

The solution will execute tests captured in any typescript file using the spec format like the following:
describe( 'Example spec solution', () » 1
it(' example test to execute', ()
44 code goes here
Examples
ninal

---

### Source: `docs/Node/WDIO/examples.mdx`

code
goes here
® You can find them all here
These examples are kept simple to demonstrate the ideas and concepts delivered by the capabilities of the frameworks.
They are not the full capability list, nor are they designed to be complete solution for test.
capability of Typescript is available to you to fulfill your goals for quality.
Use them to enable your testing, but understand that you are in control of your test and how it functions; the full
FAQS - WDIO

---

### Source: `docs/Node/WDIO/FAQs/index,`

A E tool comparison has been created to cover most of the aspects that concern teams.
How do I choose which framework model to use?
In terms of framework improvement, what should we do when there is a new update from any autox
framework?
shared with the users via teams and other distributions and in the release notes.
We do our best to minimise impact and make the code changes backwards compatible, but each change is logged and
ninal
7. 13
Mt

---

### Source: `docs/Node/WDIO/FAQs/index.mdx`

Where an item will negatively impact known use cases it will be highlighted and you can check your solution when you
update to the latest version numbers.
In case we need support, how do we reach out?
support or plan to support the issue discussed.
Support is directly managed through chat initially, confirming the issue is in scope of the toolset and that we either already
Then where required an issue can be raised ® here.
If the support is "how to..?" or "can we add...?" then the best support will be found by creating a discussion ® here
Can we use the gherkin/cucumber language with the autox framework?
reflects real world use so there is no learning challenge and no real need for the gherkin/cucumber patterns. In the reports
DEPRECATED. There was Gherkin support, but it is user driven and not centrally supported. autox syntax is simple and
we do very granular step reporting so for the business this is more than adequate to prove functionality completion.
logging capability to give you the ability to add further content to the reporting.
If you require further documentation of your steps to advise business users or fellow testers there are functions in the
How have we addressed Accessibility?
We have utilised the recommended (by the HungTran A11y team) libraries for Accessibility and added them to both the WDIO and
Cypress models, The solution is configurable and extendable as the Accessibility needs of the business change over time.
How about the integration with vendor products like Applitools, Perfecto for visual testing or devices and
Cross browser testing?
Applitools and Perfecto solutions are covered in the WDIO model with easy to follow guides for use and unique
configuration design that can be modified by the project to meet the needs of delivery.
Please bear in mind that Applitools and Perfecto have costs associated with use.
How do you support pipeline testing of devices?
A Gradie: Bulla Error
Q
Message copllot
ninal
Inen where requireu an issue can ve raiseu o neit.
Appium has been added for local or pipeline device support. This can be used within a docker model to allow for pipeline
execution for a refined list of devices.
Future state will include Docker images for common device use cases with Appium.
Perfecto is the solution of choice for device testing for HungTran. Please go to ® https://go/perfecto to get access to the
solution and reach out to your People Lead or Quality Manager for advice on the devices and browsers available to your
team in the solution.1
AVD support
Setting up AVD for MAC user
Check that you have access to the new AVD solution.
1, Ensure you have MICROSOFT REMOTE DESKTOP solution installed from Self Service.
3. Paste the following url into the provided field and click ADD
2, Open the application and under the Connections menu, select Add Workspace.
4, If you receive this error message You're alread subscribed to this workspace, exit the dialog and ensure you
https://rdweb.wvd.microsoft.com/api/arm/feeddiscovery
delete any existing relevant workspace. If there is no error please proceed.
Please enter your data carefully to ensure you set up correctly for your AURDEV account not your AUR account.
5. You will receive a number of standard HungTran Microsoft Dialogs for allowing access.
For sign in enter your AURDEY email.
NOTE; the "d" must be on the username. Usernames without the "d" will not work.
Example: P987321d@nabdey.com.au
6, Enter your AURDEY password.
ninal
Mt
CBV
Tu: 1
7. Verify your identity. Text to mobile is quickest.
Workspace will then open.
8. In the Remote Desktop interface open the Personal Desktop that should have appeared.
NOTE: If you do not receive a Personal Desktop, please talk to your team leader as if there is no Personal Desktop you will
need to raise a request for one.
9. Login as per your AURDEV credentials
You can then install any applications etc that are required for your role from the MS Windows Software Centre.
Enjoy!!
@ Let us know if you require more information!
API Testing against BFF with Cypress

---

### Source: `docs/Node/WDIO/FAQs/apiBFF`

Author: Harris Dao, July 2024
Note; a variation of this design can easily be applied any autox solution.
Abstract;
During a miniapp/microservice development, you may need to create tests against a GraphQL/Rest API ensure the quality of
the app. Previously, we often use Postman to write API tests and execute these tests through command line by installing
A Gradie: Bulld Error
Q
T message copllot
ninal
N 13
CBV
Tu: 1
u. it tre neute besntup littlaut uper tie relaurial weantup diat allulu lave aupearou.

---

### Source: `docs/Node/WDIO/FAQs/apiBFF.mdx`

Abstract:
another package named Newman. Now we have another alternative to write API tests by using Cypress, this is the purpose
of this article.
Which benefits when using Cypress:
Here is a brief comparison about advantages to use Cypress over Postman:
Feature
Cypress
Postman
Code Editor
Ul and API tests now can be written in
separately
Need to write tests in Postman editor
the same code Editor, e.g: VS Code
Scripting
tests
- Easy to implement and maintain the
Need extra steps to import/export
- Can use sophisticated techniques in
collections each time we want to
libraries to code or control the
programming as we can import party
implement or maintain the tests
sequentially
workflow of sending multiple requests
Debugging
We have many options to debug:
Just using console log
- using debugger
- using console log
- using cy debugl
Message copllot
ninal
CBV
Tu: 1
tests
- using cy.debug0
Executing in Cl
No need to use newman Docker image
API and Ul tests will be executed in
to build environment, because both
API and Ul tests are executed
separately in different docker
the same Docker container. As a
containers. This means we need extra
when building test environment in Cl
result, it can save more time for us
time to build test environment in Cl.
Execution setup
Nothing to setup at all
Newman how to execute API tests
Need to compose extra script to drive
Describe our tested object:
Given we have a GraphQL API to get personal profile of a customer. Here is the object we need to test:
LAPI response information
GRAPHQL payload information
It's all to submit a GraphQL request, Now we need to test its response:
Testing the response
How to implement API tests in Cypress:
As we often execute tests in both Cl and local machine, so we need to implement a function to specify the base Url to point
Step 1:
to exactly the server hosting the app (Cl or local)
the endpoint (parameter) of BFF's APIs is always the same across the app:
Q
«K
ninal
Mt
CBV
Tu: 1
•code sample - for endpoints
variable in the CLI command which will be executed in Cl pipeline
Example: we have many ways to define environment variable named TEST_ENV in Cypress, in this article, we pass the
Highlighting the variable passed in the command for execution
Step 2:
Prepare test data, GraphQL queries/mutations and variables for tested APls:
highlighting the queries and variables
Send request using built-in commands in Cypress scripts:
Step 3:
full test example
Reference:
• Github repo; @ https://github.aus.thenational.com/ATIB/miniapp-party-profile-management/tree/feature/ppm-
• Cypress API testing; ® https://docs.cypress.io/api/commands/request
sit/app/frontend/cypress/e2e
• Cypress environment variables: ® https://docs.cypress.io/guides/guides/environment-variables#Option-4-env
Cypress: Testing Network Traffic in a miniapp

---

### Source: `docs/Node/WDIO/FAQs/networkTraffic.mdx`

Author: Harris Dao, July 2024
Note: a variation of this design can easily be applied any autox solution.
In a typical miniapp, frontend and backend communicate to each other via API calling. We can see these callings vividly
Abstract
so useful for us to implement some new testing techniques to assert the miniapp's behaviour.
under Network tab in a browser's devtools. Cypress has a wonderful ability to monitor and alter the network traffic which is
network traffic and get the benefit from these techniques.
In this article, I will demonstrate 3 common scenarios when we can take advantage of Cypress commands to intercept
A React app is managed via its state. When a new data coming to the app, it will be stored and make changes in the state of
Waiting on a request
the application, Then React app will render new Ul elements to reflect the current state of the app. We call it conditional
rendering, In many situations, new data often comes through API callings, based on this fact, we can set up interceptors and
automation steps can continue to interact with the elements.
wait until a request is responded, At this point, we know exactly when the new Ul elements are rendered, so that our
Look at this example;
Mini app in browser with browser network panel open
And here is how we transform the idea into automation steps:
Cypress code for getting the data from browser network
Asserting on API request
D lava: Warning
A Gradie: Build Error
Q
Message copllot
ninal
N 13
M$
Tam
CBI

---

### Source: `docs/Node/WDIO/FAQs/networkTraffic.mdx`

In a typical miniapp, when we sends API request to BFF, we have to embedded some critical information, e.g x-hungtran-clsid and
this is pretty much easy with cy.interceptor(). In PPM miniapp, we set up the interceptor like this.
x-hungtran-traceid into the API request's header, or verify variables in a mutation request. The way to automate verification on
more code with setup for interceptor commands
Test code using the implementation
In some scenario, when a service is down, a common error page "Something went wrong" is shown. However, we don't
Asserting on API response
know what's going on behind the scene, With cy intercept, we can assert the API response to verify which error codes are
returned behind the screen,
Q
Message copilot
ninal
CBV
Tam
......e...
Here is a snippet code to verify the responded errors:
code for veryfying the responses
Reference:
• © https://docs.cypress.io/api/commands/intercept
• @ https://github.aus.thenational.com/ATIB/miniapp-party-profile-management/tree/develop/app/frontend/cypress
• @ https://reactjs.org/docs/conditional-rendering.html
Secrets Management

---

### Source: `docs/Node/WDIO/FAQs/secrets_management.mdx`

At HungTran the security posture is quite strict and in test we have a number of variables that are classified as 'secret:
Overview
These Secrets should not be shared on Github in any way.
This is because if they are used in inappropriate ways they could cause extra costs for licensing in addition to being a
potential security failure point,
In autox for Node we are addressing this risk by modifying the master project with a pattern that users can adopt for
our parameters in local and credentials params store in Jenkins.
their own projects, by utilising the
env methodology with a autox file for
What do we require in the autox file?
ninal
Me
CBI
Tam

---

### Source: `docs/Node/WDIO/FAQs/secrets_management.`

their own projects, by utilising the ® env methodology with a autox file for
Currently the solutions we provide in test store data in the qe.project.properties.ts file in a few different ways. Four
of the variables are keys that are used for API calls:
• Perfecto token
• Launch Darkly api key
• Applitools api key
• qTest token
In the examples here we have given two more variables to showcase user secrets, not just autox secrets:
• APLUTIL_CLIENT_ID
• API_UTIL_CLIENT_SECRET
How is it used?
At runtime the autox framework will look for the autox file in the user directory and if found it will add the user supplied
variables in the file to the process, env object.
This means at runtime, in your scripting, you can access all the autox variables at anytime with the process, env object
like process, env-API_UTIL_CLIENT_ID.
In pipeline, if you add environment variables to the environment block in your Jenkinsfile, and your pipeline runs on:
• an agent (instead of inside a Docker container), or,
• an agent inside a Docker container, the variables must be passed through the Jenkinsfile and the batect.yml
the Node,js process running on the agent will then have access to those environment variables in the process. env object.
An your local
In the users directory, create an empty file called - autox
A Gradie: Build Error
ninal
M+
CBV
Tam
In your local
File path should be in a path like this:
• mac
• /Users/P123456/- autox
• win
• C: \Users\P123456\-autox
In the file, populate the secret variables necessary for your testing.
If you have Perfecto, Applitools, LaunchDarkly or Qtest integration for your testing, please use the following syntax:
# Applitools
APPLITOOLS_API_KEY=<supply your api key here>
# Perfecto
PERFECTO_SECURITY_TOKEN=<supply your token here>
LAUNCH_DARKLY_API_KEY=<supply your api key here>
# Launch Darkly
QTEST_TOKEN=<supply your token here>
# qTest
of being accidentally shared or uploaded to Github.
Once populated the file and its secrets will be available for any run on your local test IDE and won't be in any danger
For pipelines we need to do various changes, dependant upon the CI/CD run environments.
Pipeline
Example - Jenkins with or without Docker
Variables will need to be added to the Jenkins credentials manager. See
* A Gradle: Bulld Error
8D
Message copllot
ninal
Mt
CBV
Tam
" yuu rravo i triburo, rupinuuro, baurleruarny ui yeose muyranur iv yuur roonlly, Mrodot dot tid rvilurenry oy nan.
the @ docs for credentials manager if
required, otherwise work with your DevOps personnel to enable your use case.
Once added to the credentials management store, ensure you have the variable names clearly communicated with no typos
Then you can add the variables to your Jenkins files
Jenkins File
pipeline {
options {
agent { ... )
environment {
API_UTIL_CLIENT_ID = credentials( 'AUTOX_API_UTIL_CLIENT_ID')
//.autox variables:
API_UTIL_CLIENT_SECRET = credentials( 'AUTOX_API_UTIL_CLIENT_SECRET' )
PERFECTO_SECURITY_TOKEN = credentials( 'AUTOX_PERFECTO_SECURITY_TOKEN')
APPLITOOLS_API_KEY = credentials('AUTOX_APPLITOOLS_API_KEY')
OTEST_TOKEN = credentials( 'AUTOX_QTEST_TOKEN')
LAUNCH_DARKLY_API_KEY = credentials('AUTOX_LAUNCH_DARKLY_API_KEY')
NOTE: 1 added AUTOX_ as a prefix to all our QE related variables so they are easy to distinguish in the Jenkins
params store,
This is because the gredentials management can have a lot of very similar tokens and APls between dev and test and it
is much easier to identify them with the prefix.
ninal
08 13
M+
CBV
Tam
pipeLine 1
agent ( ... }
params store.
This would be all you would need if running directly on the Jenkins Agent.
If you are running Docker on the Agent, please follow the example for batect.yml as well.
The parameters are a pass-through from the Jenkins file, so if found they will automatically be populated into the
Example - batect.yml, for those using docker on an agent
docker container.
if you are using docker locally you would need to provide the params in your shell script activating the docker image.
NOTE:
batect.yml
containers;
environment:
#, autox variables:
API_UTIL_CLIENT_ID: $(API_UTIL_CLIENT_ID: -''}
APPLITOOLS_API_KEY: ${APPLITOOLS_API_KEY: -''}
API_UTIL_CLIENT_SECRET: $(API_UTIL_CLIENT_SECRET: -''}
PERFECTO_SECURITY_TOKEN: ${ PERFECTO_SECURITY_TOKEN: -'*}
OTEST_TOKEN: ${QTEST_TOKEN: -**}
LAUNCH_DARKLY_API_KEY: $(LAUNCH_DARKLY_API_KEY: -'*}
O...
@ Let us know if you require more information!
A Gradie: Bulld Error
Message copllot
ninal
N 13
CBV
Tam
NOTE:
containers:
#autox variables:
QTEST_TOKEN: ${QTEST_TOKEN:- ''}
TROUBLESHOOTING

---

### Source: `docs/Node/WDIO/FAQs/troubleshooting.mdx`

If you're getting this error, it means that you didn't shut down the server successfully the last time you started it, so it's still
Error: Port 4444 is already in use.
running in the background.
You can kill it by running:
pkill -f selenium-standalone
error TS2307: Cannot find module '@hungtran/hungtran-x-ge'or its corresponding type declarations.
Basically the TS cannot locate the @hungtran/hungtran-x-qe modules in the npm_modules folder in the /test/mocha/node_modules
directory which is required for executing any functionality.
To resolve:
You will need to run pm install on the test directory, run the following, then retry your standard test run.
npm install
cd
test
Error: spawn appium ENDENT
& TO NAS-CEL. (37 tools)
Q
ninal

---

### Source: `docs/Node/WDIO/FAQs/troubleshooting.mdx`

cd test
cd ••
If you are getting this error it is likely that your system install of Appium is not registered correctly for global use.
Full error:
at Process.ChildProcess._handle.onexit (node:internal/child_process:285:19)
at processTicksAndRejections (node: internal/process/task_queues: 83:21) €
at onErrorNT (node: internal/child_process:485:16)
errno: -2,
code: 'ENDENT',
path; 'appium',
syscall; 'spawn appium',
spawnargs: ['--base-path', "/', '-relaxed-security' 1.
[Symbol(originalCallSite)]: | CallSite {}, CallSite f),
[Symbol(mutatedCallSite)]: | CallSite (), CallSite (), CallSite 0) 1
CallSite (} 1,
FIX;
yarn global add appium
_Error; GIT BASH - self-signed certificate in certificate chain
Full error is fatal; unable to access "syour github repo URI is here>': SSL certificate problem: self-signed
certificate in certificate chain
Issue is caused by HungTran security policies,
FIXS
A Gradie: Build Errer
Message copllot
ninal
CBV
Tam
path: 'appium',
[Symbol(originalCallSite)]: | CallSite (}, CallSite (), CallSite ( J,
FIX:
FIX:
Run the following command in the bash terminal then try your clone of project again.
git config —global http.sslbackend schannel
Please reach out for assistance if this command does not resolve your issue.
General
Run this command in terminal if authentication error returned when pushing changes to Git:
Project issues with contributing
• git remote set-url origin gitegithub.aus. thenational. com: <your org>/<your projects git
Sharing files
• Dont use;
• Confluence as some users have had issues with it.
• Share drives, even though popular, can be deleted at any time.
• Do use:
• It is recommended to login to your AUR Teams account on your AVD so you can copy/paste information and files
• Microsoft Teams
• Why Teams? Because it is constantly monitored for issues and makes our use of it "legal" in the bank.
between your AUR and AURDEV connections via Teams.
@ Let us know if you require more information!
Q
T message copllot
ninal
M+
CBV
Tam
Vultuita
• Dont use:
Getting Started with WDIO

---

### Source: `docs/Node/WDIO/gettingStarted.mdx`

Existing project
rename to something suited to your team. Skip to verify the installation below.
For a team without an existing project you can clone the template repository into your own organisation in HungTran Github and
If you, or your team, are getting started with WDIO, but you have an existing project, these are the steps you can follow to
implement the WDIO templates into the project space.
That you have followed the guides for setting up @ yourself and your ® laptop local environment and for HungTran ® MiniApp
Assumptions!
Development,
OPTION 1: Cloning the template project
1. Decide where you want your test solution installed. You may want it on the sroot> directory however often the delivery
will require the test solution to be side by side with the code for the specific area. Work with your team on where you
Note: In this example we will be using the HungTran-X standard project pattern where WDIO is automatically installed into the
want it located,
sroot> development folder, i,e, <root>/hungtran-x-qe/. This allows any project area to be covered by the WDIO solution as
required,
7, In the terminal for the project, change directory to the desired location, then install the template project into that space:
Karadle Buld enor
lannifrontands
Q
ninal
CBV
Tam
rename lu surenmy suite lu yuur sealt. uny lu velly te mistanablun welur.
Development.
want it located.
required.
git clone git@github.aus.thenational. com:HungTran-X/hungtran-x-qe-template-wdio-mocha.git
cd /app/frontend/
mv hungtran-x-qe-template-wdio-mocha hungtran-x-qe
3. Test that the solution is correctly configured. Go to E Verify the installation below.
Verify the installation
Now we will test that the solution is correctly configured.
From the newly installed test directory, run the following commands:
yarn run test
yarn run build
yarn run i
cd /hungtran-x-qe
NOTE: If you have any issues with these command please see
= Troubleshooting
• Your solution for WDIO should execute automatically and dependant upon settings chosen will either run a suite of tests
• The test summary in the terminal should show completed tests
in headless or visible mode in Microsoft Edge.
• the ,/build/logs/ area will be populated with logs and reports:
o the ,/build/Logs/allure/report/index.html should be available for you to view the full execution summary
• the a/build/logs/a11y/*,json should be available for you to view the accessibility issues found from the
usually used in TSRS
• the a/build/logs/applitools/ should be available for you to view the Applitools solution errors if required - only a
allyUtilts and can be used in raising defects
solution log, not a requirement for TSRs
A Gradle: Bulld Error
Q
T Message copllot
ninal
т 13
CBV
Tam
Lu rappi lunative
NOTE: If you have any issues with these command please see = Troubleshooting,
• the •/build/logs/uxTiming/ should be available for you to view the execution timing example logs that can be
used for functional checks of transaction timelines - can be used in TSR to support UX testing
Solution is installed and ready to use.
* Let us know if you require more information!
Virtual device testing with Appium

---

### Source: `docs/Node/WDIO/mobile/appium.mdx`

Appium is an open-source tool for automating native, mobile web, and hybrid applications on iOS mobile, Android mobile,
Overview
and Windows desktop platforms.
Native apps are those written using the iOS, Andraid, or Windows SDKs.
Appium Concepts
ninal

---

### Source: `docs/Node/WDIO/mobile/appium.`

• Client/Server Architecture : Appium is at its heart a webserver that exposes a REST API. It receives connections from a
representing the result of the command execution.
client, listens for commands, executes those commands on a mobile device, and responds with an HTTP response
• Session: Automation is always performed in the context of a session. Clients initiate a session with a server in ways
specific to each library, but they all end up sending a POST /session request to the server, with a JSON object called the
• Desired Capabilities: Desired capabilities are a set of keys and values (i.e., a map or hash) sent to the Appium server to
'desired capabilities' object.
• Appium Server: Appium is a server written in Node.js. It can be built and installed from source or installed directly from
tell the server what kind of automation session we're interested in starting up.
NPM
$ appium
$ npm install -g applum
• Appium Clients; There are client libraries (in Java, Ruby, Python, PHP, JavaScript, and C#) which support Appium's
extensions to the WebDriver protocol, When using Appium, you want to use these client libraries instead of your regular
WebDriver client,
Appium Desktop
There is a GUI wrapper around the Appium server that can be downloaded for any platform, It comes bundled with
everything required to run the Appium server, so you don't need to worry about Node. It also comes with an Inspector,
which enables you to check out the hierarchy of your app. This can come in handy when writing tests.
Q
message copllot
ninal
WebDriver client.
Note: an inspector Ul used to be included with Appium Desktop. It is now its own separate app: Appium Inspector.
To setup the Appium Desktop please refer ® this confluence page.
Desired Capabilities are keys and values encoded in a JSON object, sent by Appium clients to the server when a new
All about Appium Desired Capabilities
work. Each Appium client builds capabilities in a way specific to the client's language, but at the end of the day, they are
automation session is requested. They tell the Appium drivers all kinds of important things about how you want your test to
Desired Capabilities can be scripted in the WebDriver test or set within the Appium Server GUI (via an Inspector Session)
sent over to Appium as JSON objects.
Some important capabilities are demonstrated in the following example:
"platformVersion"; "14.4",
"platformName"; "105",
"deviceName"; "¿Phone 12",
"udid"; "C14B8318-21F2-4622-8236-43D42D7570C8",
"app"; "/path/to/my, app"
"automationName"; "XCUITest",
with iOS 14.4, using the XCUITest Driver, with /path/to/my-app as the app under test.
This set of Desired Capabilities expresses the desire for Appium to begin an automation session on an iPhone 12 simulator
A Gradie: Bulld Error
ninal
"platformName": "iOS",
Please visit this site for more details ® Desired Capabilities
Similarly, you can define desired capabilities for Android and Windows as well.
WebdriveriO Appium configuration capability settings details
Config folder contains two sub folders with config settings.
1,Appium
2.Perfecto
The configs are based on a shared config wdi0.shared.conf.ts. This shared config holds all the defaults so the iOS and
Android configs only need to hold the capabilities and specs that are needed for running on iOS and or Android (app or
Please check the wdio.shared.conf.ts file for the minimal configuration options. This file is imported in
browser),
wdio, shared, Local, appium.conf .
There are two Appium configuration files for Android and iOS. In this file we need to define appium configuration
capabilities,
The Android file looks like below (wdio,android.app.appium.conf.ts)
config, capabilities = 1
browserName:
ignoreUnimportantViews; true,
platformName:
appPackage:
/au.com.hungtran.sdk.reactnative.demo
android,
annActivitya
dal. com-nah. sak-reactnative.demo MainAchilty
Q
ninal
1.Appium
2. Perfecto
browser).
waio.shared. local.appium.conf
capabilities.
platformName: 'android',
appPackage: 'au. com. hungtran.sdk. reactnative.demo',
appActivity: 'au. com.hungtran.sdk. reactnative.demo-MainActivity',
automationName: 'uiautomator2',
deviceName: 'pixel_xl',
newCommandTimeout: 30 * 60000
The iOS file looks like below (wdio.iOS.app.appium.conf.ts)
platformName: ' 105',
maxInstances: 1,
'appium:app': 'au. com. hungtran.mobile. react-native-support-demo',
'appium: noReset'; true,
'appium: deviceName'; 'iPhone 12 Pro',
'appium: orientation': 'PORTRAIT',
appium: platformVersion': '14.5',
'appium: automationName'; 'XCUITest',
'appium: newCommandTimeout*; 240
Above both the files imports wdio, shared, local,appium. conf file. This file contains the appium settings.
Since we do not have Appium installed as part of this package we are going to use the globally installed version of Appium.
This is configured in appium, conf, ts.
TROUBLESHOOTING
A Gradie: Build Error
Q
ninal
т 13
platformName: 'i0S',
'appium: orientation':
'PORTRAIT',
"Android SDK does not exist"
Problem...
From the wdio.log files (build/logs/wdio.*. log):
error: The Android SDK root folder '/Users/P772224/Library/Android/sdk' does not exist on the local file
system.
The capability for Appium for ANDROID requires Android Studio to be installed from the Self Serve, however if you have
Caused by...
never opened the solution the "wizard" that installs most of the Android features will not have performed its task.
Resolution...
Open Android Studio and complete the Wizard, then once completed, ensure that your Library path has the Android SDK
available,
® Let us know if you require more information!
Mobile Application Testing

---

### Source: `docs/Node/WDIO/mobile/devices.mdx`

Mobile Application testing is to assure the quality of the app that we have build for the customer.
ninal
available.
We are using ® webdriverio to automate our testing of ® Appium for testing the products on devices.
Appium is used to test the devices locally on virtual devices and we also have Perfecto to perform the testing in the cloud
on real devices.
ASSUMPTIONS
1. autox is implemented in your project.
PREREQUISITES
• 105
• Setup your computer to run the tests on IOS devices with these steps ® IOS Development Setup.
• Android
• React Native Mini-App Setup
• Setup the test harness app to test any mini-apps with these steps ® React Native Mini-App Setup.
• Appium GUI & Inspector setup
• Setup the Appium Desktop to inspect the elements in the mobile with these steps ® Appium Desktop.
In autox we have covered the configuration required for accessing the Appium solution, so there is minimal setup at the
Enabling Devices for Testing
project level,
For those interested;
• The configuration for Appium is located in @ appium.conf.ts.
Q
D
ninal
• 10S
o Setup your computer to run the tests on IOS devices with these steps @
IOS Development Setup.
project level.
• For more information on Appium capabilities with Webdriver.IO please see ® Appium desired capabilities
For both of those configurations to work the pre-requisites must be fulfilled.
For Android - Appium Testing
Devices (images) must be created in the Android Studio solution to suit your test purposes. Please see ® Managing AVD's.
For IOS - Appium Testing
Files are required under sroot>/<test area>/env/ to input the device details for testing. For Appium appiumDevices.ts
autox Configuration
must be created,
In those files, the user is required to input the devices details (found in XCode, Android Studio) required for completing
connection;
• For Appium devices; platform/deviceName/platformVersion/orientation
• These details can be found through XCode and Android studio.
Examples can be found in the ® Project Base Templates
General execution details are captured in the Execution Guide.
##Execution
For Appium, variable values for RUNTYPE and DEVICE that you supply will decide which config and device to choose at run
time,
A Gradie: Build Error
T message copllot
ninal
must be created.
time.
Full command:
data) DATAKEY= (used as a key for execution test data) wdio . /build/config/ (test config file) js.
RUNTYPE= (used to identify config pattern) DEVICE= (device to execute against) TARGET= (used to identify test environment
Example for Appium:
RUNTYPE=Appium DEVICE=1Phone12 TARGET=local DATAKEY=ST wdio • /build/config/conf.appium.js
Notes for Pipeline execution
• It is recommended to use Appium devices in pipelines to reduce execution times. Appium and devices can be configured
in Docker images enabling rapid test cycles for builds.
For Android testing with Appium, in local execution only, we need to keep the respective device open for the test to execute
Tips
but this is not required for lOS execution.
@ Let us know if you require more information!
WDIO Mocha Configuration

---

### Source: `docs/Node/WDIO/machaConfig.mdx`

Q
ninal
time.
Tips

---

### Source: `docs/Node/WDIO/mochaConfig.mdx`

WDIO Mocha Configuration is the place to put declarations or properties to define which automation test will run and how
Overview
we can run. With WDIO Mocha Configuration, we can adjust testing scope to be suitable with the current project easily.
package.json configuration
The package, json file is placed at the root folder of project to:
• description
• Define name
• version
of the solution,
inal
Tips

---

### Source: `docs/Node/WDIO/mochaConfig.mdx`

of the solution.
"name": "YourNABProduct-tests",
"description": "Test YourNABProduct package",
"version": "0.0.1"
• Define scripts with command lines include build and run script.
• The parameters of run script is editable to change to suitable:
• data,
• target,
• browser,
etc,,, of current project
"build"; "rm -rf ,/build && tsc -b tsconfig json",
"j"; "yarn install --check-files",
"test"'; "TARGET=Local DATAKEY=ST BROWSER=headlesschrome wdio •/build/config/conf.js",
• Define dependency imports including @hungtran/hungtran-x-ge framework the project
"dependenciesta
A Gradie: Build Error
Fb
ninal

---

### Source: `docs/Node/WDIO/mochaConfig.mdx`

etc... of current project
"dependencies";
"@hungtran/hungtran-x-ge";
190.0. 126"
Project properties configuration
The ge, project, properties, ts is the default configuration of project. All execution will be use this configuration.
1. Applitools Screen properties
This element is only required if your group or team has paid for Applitools Visual comparison technology.
Q
Message copilot
ninal
"dependencies": {
"anab/hungtran-x-qe": "^0.0.126"
The resolution for each screen type of mobile/tablet/browser will de defined here with height and width:
screenList: [
[BrowserType. CHROME, 1200,
[DeviceName-Galaxy_S10, ScreenOrientation. PORTRAIT]
900],
2. Project properties
Some general paths of project will be defined here like:
• Environment path where lead to some properties using for current project:
envPropsPath: ' /config/env/'
• Page object path to store element locator and data path to store data test:
baseObjectPath: 'o/tests/_objects/'
• Logs, report and screenshots paths;
screenshotsPatha 0,fbuild/lags/screenshots/^,
LagsPath: */build/Logs/',
reportsPath:
/build/logs/allure/',
8D
Q
inal
[BrowserType. CHROME,
[DeviceName.Galaxy_S10,
1200, 900],
ScreenOrientation. PORTRAIT]
screenshotsPath: '•/build/logs/screenshots/*,
reportsPath: './build/logs/allure/',
• To make running scope parallel, min/max running instance will be defined here:
maxInstancesBrowser: 4,
maxInstances: 10,
• Include some necessary timeouts which are using for all test cases of project like:
• Page load wait to wait for page is displayed successfully before doing next action
• Implicit wait timeout to wait for locator is able to interact
• Connection retry, etc...
waitForTimeout: 1000,
connectionRetryTimeout: 100000,
pageLoadWait; 50000,
implicitWait; 3000,
• Browser version of os (mac/win/linux) will be declared here, default is latest available:
browserVersion: 1
mac: 1
headlessChrome:
chrome: 'Latest',
edge: /Latest',
Latest',
A Gradie: Bulla Error
headlessEdge:
Alatest",
Q
ninal
browserVersion: {
edge: 'latest',
'latest',
headlessEdge: 'latest',
firefox: 'latest',
safari: 'latest'
headlessFirefox: 'latest',
• Define Selenium Grid configuration
seleniumGrid: {
hostname: *10.39.172.38',
path: "/wd/hub/',
port: 443,
protocol; "http'
• For some specify project which is needed a key to run like launch darkly project, the key will be store here also.
• Define Perfecto configuration
perfecta; d
connectinaRAt cuTimAnIstA
ninal
pageLoadwait:
50000,
mac: {
firefox:
path: '/wd/hub/',
protocol: 'http'
perfecto: 1
securityToken;
'add your personal token'
• Define Applitools configuration
url; https://nabeyes,applitools.com',
applitools:
apikey;
applicationName:
"KayZjyAWJe8SgjWCuwILuб8bWraR9FJW2F1F2g105kVjY110',
batchName:
'OF_Framework_BuildCheck',
"hungtran-x-ge'
branchName: master',
concurrency:
8D
ninal
seleniumGrid: (
path:
*/wd/hub/',
perfecto: {
securityToken: 'add your personal token'
connectionketryTimeout: 200000,
applitools: {
url:
apiKey: 'KЗy2jy4WJe8SgjWCUwIlu68bWraR9FJW2F1F2g105kVjY110',
applicationName: 'hungtran-x-ge',
batchName: 'QE_Framework_BuildCheck',
sendDOM: true,
concurrency: 20,
verboseConsoleLogs: false,
screenList: screens,
runnerType: 'grid'
Local properties configuration
mobile application, The format for properties will be a pair of key and value, we can access to any configuration via key.
This local properties will include some general properties to use for test like database/api and some configuration to initiate
• API: For certs and keys, these file will be placed inside source code and need to be defined a path to lead to them. AP!
• Mobile application; In case uploading application to perfecto or installing application to device from source, we need to
domain can be defined here to use for all api test.
define application build path here, Besides, to initiate correct application, we need to define app package/activity
• Database: Database host, username and password will be placed here for different databases.
properties also,
This configuration file includes paths to test files and to be defined inside spec blocks, See @ WDIO test config.
Runner configuration
All paths of test files should be inside build falder which is built by build script in package.json,
A Gradie: Build Error
Cursor Tal
Q
T message copllot
ninal
To 13
sendOM: true,
properties also.
If a test file is not required for execution, and might be captured by a global path in the spec area, we can put the file which
is not in running scope inside exclude.
For example, specs is defined to run all web browser test cases but there are some mobile test cases, so we need to
declare mobile test files inside exclude. Then in a seperate execution config we can put the mobile tests in the spec and
the web in the exclude block.
Here are example for specs and exclude
specs: ['./build/tests/UI/allyUtil_test.js')
exclude: [',/build/tests/mobile/appiumAndroid_conf_test.js']
We can define more than 1 runner configuration file and separate any test execution we desire based on environment,
device, browser etc. Whatever pattern will match your need in test.
@ Let us know if you require more information!
Execution Guide for WDIO w/Mocha

---

### Source: `docs/Node/WDIO/mochaRun.mdx`

Test Scripting
Test Sprint A oration
messe ye coplot
ninal
M+
.... .....
Test Script Location
• Test script file will be placed under tests folder.
• You can create more sub folder to include your test script files based on your current project structure.
• It should be separated by testing type (ui/non-ui) or by application functions or whatever you want... Design your test
folder structure as easy as possible to manage.
Describe a Test Script
• A test script has more than a describe
• A it starts with test case name and has test steps, check points
• A describe starts with feature name and has more than a it
• IQELibrary is required to use methods from Ultils
• Before and after hooks can be used to set up pre-condition of test case. Refer (here] (@
https://github.aus.thenational.com/HungTran-X/hungtran-x-qe/blob/master/packages/hungtran-x-qe/config/qe.hooks.ts) for available
hooks
describe('Your feature name', () » 1
before(() → {
//Pre-condition
after(() = {
1/Tear down
it( Your test case name',
//Test steps and check points
async () » 1
A Gradle: Bulld Emer
8D
ninal
RUNTYPE
pattern. This will be used in
used to identify config
MANDATORY parameter.
<config.ts> file in
Used for Tool specific
Appium, Perfecto,Grid, Docke
area>/config/ folder.
sroot>/<test
configs for execution.
No default.
BROWSER
browser to execute against.
OPTIONAL parameter.
Required only when testing
Chrome,Firefox, Safari,Edge
web applications.
If DEVICE supplied then this
default - Chrome.
variable is not required.
DEVICE
Device details will be
device to execute against.
area>/env/ folder.
available in <root>/<test
Mobile Applications
Required only for testing
For Appium
For Perfecto
appiumDevices.ts.
Device details like
perfectoDevices.ts.
available in these files.
iPhone11,GalaxyS3 will be
No default
OS
used for testing
This defines the system OS
application Testing.
MAC, Windows
default - MAC
be found on the device
If DEVICE is supplied OS will
variables.
To execute
Full command:
RUNTYPE= (config pattern) DEVICE= (device to execute against) TARGET= (test environment data) DATAKEY= (execution test
data key) wdio •/build/config/ (test config file).js.
Example
You run the below command specifying which suite you would like to execute:
RUNTYPE=Appium TARGET=eny DATAKEY=ST DEVICE=iPhone12 wdio test_mocha/config/conf.ts
The above command assumes the availability of the WDIO package in node_modules.
We can make life easier by defining an alias to the above command in package. json file under scripts section as below.
Scripts
In this way we can use the alias to execute the script instead of the full command.
A Gradle: Bulld Error
Message copilot
ninal
@ Let us know if you require more information!
How WebdriveriO Uses Selenium Locators in a Unique Way

---

### Source: `docs/Node/WDIO/objects-finding.mdx`

A WebdriverlO Tutorial With Examples
Created by; Ramit Dhamija
© Taken from here
Extracted: to make available for internal context where internet is not available
Posted on: January 13, 2020
In any automation testing framework, finding elements is the most fundamental activity. We have to choose web elements
Overview
very carefully so that automation script execution can handle static and dynamic elements for stable test results.
frameworks, Traditionally, each locator has a specific By method which identifies the locators during runtime. However,
WebDriveriO has many advanced @ Selenium locators/ selector strategies compared to other automation testing
intelligence to identify which locator has been passed, By the end of this Webdriver tutorial, you will learn how WebDriverlO
WebdriveriO has simplified these By methods and now we do not have to specify them explicitly. Webdriver Tutorial has the
is transforming the way of Selenium locator strategy and how easy to remember and write it.
Q
inal
Mt

---

### Source: `docs/Node/WDIO/objects-finding.mdx`

® Taken from here
Note: If you refer to the official documentation of the ® WebdriverlO framework, you will notice that they have referred to
Locators as Selectors. You need not get confused if you are familiar with some other test automation framework in
Selenium. For example, if you have worked with Selenium Locators in Java, then those locators in WebdriverlO are
addressed as Selectors.
For the ease of understanding, I will refer to them as Selenium locators in this WebdriverlO tutorial. As it is a more
standardized and familiar term around Selenium.
New to CSS Selectors?
Check out this ® Ultimate CSS Selector cheat sheet to boost your web designing career.
What are Selenium Locators In WebdriverlO?
for, Selenium locators are utilized to find elements on a web page through a Selenium WebDriver when a test automation
Before we start off this WebdriverlO tutorial for Selenium locators/selectors, let us quickly understand what they are used
script is executed, The Selector is a command in Selenium, Selenium library reads this command from the script, convert
into an HTTP request and interact with Web browsers lastly, perform actions based on the command.
Read More: WebdriveriO Tutorial With Examples For Selenium Testing
Selenium Locator Strategies
When you get hands-on Selenium automation testing using WebdriverlO, you should be aware of the correct strategy that
nes Finina niemento
Cursor LaR
D
messaye cophot
ninal
works for locating unique elements on a web page. Finding elements by ID, Name and relative XPath would be the first
types of the Selenium locators/ selector.
choice to find a unique element from the website. If you could not find any of these ways then it is advisable to choose other
If you have performed Selenium automation testing with Java, you may have used findElement) and findElements) method
WebdriverlO, you don't have to mention the Selenium locator's strategy as it will automatically understand which types of
to find the selector from DOM. However, WebdriverlO offers a unique way of Selenium testing with WebDriverlO. With
locator strategy should be used. We will look into each Selenium Locator in this WebdriverlO tutorial. Before we jump into
practical demonstration, make sure to note down the below methods for finding elements in WebDriverlO:
$): Single dollar sign used to find single web element
$$): Double dollar sign used to find multiple web elements
Apart from these two methods, WebDriverlO Support other methods which are,
custom$(): used to find a custom strategy for a single web element
react$(); used to find single React component by their given name and it gets filter by props and state
Note; react$ and react$$ command only works with applications using React v16.x
How To Find A Web Element In Browser
To find a web element in the browser, User has to go to the browser's developer tools by pressing F12 in windows and
option+command+i in Mac Operating System or right-clicking on a website and select inspect option.
web elements in browsers
A Gradie: Build Error
message copllot
ninal
Browser Developer Tools
When you open the developer tool, you can see HTML tags under the "Elements" tab. This HTML tab calls DOM elements.
To find particular Web Elements, select the selector icon( before the Elements tab) and hover over the element you wish to
find in the DOM.
List Of Selenium Locators In WebDriverIO
Now that you have a good understanding of Selenium Locators, let us see the different types of Selenium Locators in this
WebdriverlO tutorial. The following are the supported selectors by the Webdriverio.
• CSS Query Selector
• Partial Link Text
• Link Text
• Element with certain text
• Tag Name
• Name
• Path
• ID
• AS Function
• React Selectors
• Chain Selectors
BO
Q
ninal
• XPath
• ID
• JS Function
• Custom Selector
operations. Let's deep dive at each one of these Selenium Locators in this WebdriverlO tutorial for Selenium automation
Using $, $$, Customs, Custom$$, reacts and reacts; methods the user can find tie elements and perform desired
testing with examples of a sample DOM.
CSS Query Selector
The first locator in this WebdriverlO tutorial for Selenium automation testing is the CSS Query selector, which is used to find
the element from DOM.
Go to developer tools and find the element and right click on Selected element in the DOM and copy CSS selector option.
How can you find CSS Query?
PcsS query
Syntax:
$( 'CSS Query');
Example:
const assert = require("assert");
it("CSS Query Selector", function() {
describe("Selector Example", function) i
("body > div.ng-scope > div > div > ul"), click();
driver,url(" ® https://lambdatest.github.io/sample-todo-app/*);
When you run the above script, you can find the console log and observed that WebdriverIO converted
#### Output;
into findElement method with CSS selector strategy
[0-0] 2019-12-24T10:34:19.689Z INFO webdriver; COMMAND findElement("css selector", "body > div.ng-
» text
scope > diy > div > ul*)
A Gradie: Bulld Error
10-01 2019-12-24T10:34:19.689Z INFO wehdriver: (POST)
Q
ninal
ASS query
$( 'CSS Query'):
##*# Output:
***text
http://127.0.0.1:4444/session/839505649081eaf3bef60a252593f2f9/element
value: "body > div.ng-scope > div > div > ul' }
10-0] 2019-12-24T10:34:19.689Z INFO webdriver: DATA { using: 'css selector',
used for the whole website. Now, let us head to the next Selenium locator in this WebdriverIO
Remember, Sometimes using CSS query selector could result in locating multiple elements as a CSS sheet
tutorial.
#### Link Text
automation testing script could become challenging. This is where Link Text as a Selenium Locators for
WebdriverIO comes into play. If you want to find any hyperlink then use this link text selector
strategy,
$(°=anchorText*);
#### Syntax;
Here, = equal to sign is
used to find anchor element with 'specific text'.
*##** Example;
typescript
it("Open URL", functiont) &
driver.url"https://www. Lambdatest,com/*);
inal
Mt
A website is made up of different types of components e.g textbox, links, drop-down, etc. Even a
single web page can have numerous links over it. Selecting a particular link for your Selenium
'$('=anchorText');*
#### Syntax:
Here, = equal to sign is used to find anchor element with 'specific text'.
#**** Example:
***typescript
const assert = require("assert");
$("=Automation") •click();
it("Link Text Example",
function() {
When you run the above automation testing script, you can find the console log. If you notice the logs
you will observe that WebdriverIO has automatically detected the findElement method with link text
strategy.
##### Output:
0-0] 2019-12-2410:58:56.640Z INFO webdriver: COMMAND findElement ("link text", "Automation")
http://127.0.0.1:4444/session/0a34df231b0b77c5e0e4d687a14829a2/element
[0-0] 2019-12-24T10:58:56.640Z INFO webdriver: [POST]
10-0] 2019-12-24T10:58:56.640Z INFO webdriver: DATA { using: 'link text', value: 'Automation' }
Be careful about the elements being selected by this Selenium Locator in WebdriverIO as it might lead
Partial Link text locator in this WebdriverIO tutorial.
to multiple anchors with the same link text. Now that we know of Link text, let us now head to the
Partial link text is similar to link text but the only difference is that this helps when the starting
###* Partial Link Text
few characters of a link are fixed and the rest are dynamic.
##*** Syntaxi
$(=anchorMatchedText^);*
start
anual to sian is used to find an anchor element
with
the
atched tex
A Gradie: Bulld Error
BO
Q
linal
M4
##### Syntax:
*= start equal to sign is used to find an anchor element with the matched text.
'$("=Automa" )*
describe("Selector Example", function() {
$("*=Automa"). click();
it("Partial Link Text Example", function() &
When you run the above script, you can find the console log and observe that WebdriverIO converted
into findElement method with partial link text strategy.
###*# Output;
0-01 2019-12-24T11:15:23.860Z INFO webdriver; COMMAND findElement("partial link text", "Automa")
* text
http://127.0,0,1:4444/session/592f966aa9382a63642f944c37068533/element
10-01 2019-12-24T11:15:23. 860Z INFO webdriver: [POST)
10-0] 2019-12-24T11:15:23,861Z INFO webdriver: DATA & using: 'partial link text', value: 'Automa' }
*#** Element With Certain Text
Q
ninal
typescript
const assert = require("assert");
it("Open URL", function() ‹
driver.url ("https://www.lambdatest.com/");
In HTML every tag is known as an element and few elements have the direct text and few elements
this selector is preferred to use.
wrapped around other tags. If you want to find the element which has a certain or partial text then
While Selenium automation testing using Java, you would use XPath with normalize-space() method to
find text along with HTML tag if you want to find HTML tag with some text but WebdriverIO uses the
method below.
***typescript
$( 'elementTag=certain text'); used for fixed text
$('elementTag*=partial text'); used for partial text
This selector takes help from = (equal to) and *= (start equal to) sign.
4 CSS query
For instance, to find Cross Browser Testing Cloud from below Hl tag, using this command '$("h1=Cross
Browser Testing Cloud")*
' h1 class="big_title text_shadow_black _web-inspector-hide-shortcut__">Cross Browser Testing Cloud<
/h1>
The same thing will work for class and ID attribute of the elements, For example:
$(/#id=certain text!):
›typescript
$(wid=certain texti)a used for partial text
used for fixed text
A Gradie: Bulld Errer
Q
inal
'typescript
## Syntax:
! CSS
query
/h1>
*typescript
$('#id=certain text'); used for fixed text
$('-classname*=partial text'); used for partial text
$(' -classname=certain text'); used for fixed text
Here, '#' is used when you want to find elements by ID and ' (dot) used for the class name.
##**# Example:
describe("Selector Example", function() ‹
it ("Element with certain text Example", function() &
$("h1=Cross Browser Testing Cloud"). click();
When you run the above script, you can find the console log and observe that WebdriverIO converted
into findElement method with "normalize-space()" and *contains()".
##*** Output;
"Cross Browser Testing Cloud»")
10-0) 2019-22-24T12/39333.982Z INFO webdriver; COMMAND findElement ("xpath", **//h1 Inormalize-space()
8D
Q
T message copllot
inal
T 13
Here,
##### Example:
const assert = require("assert");
it("Open URL", function() {
driver.url ("https://www.lambdatest. com/");
***text
#*#** Output:
http://127.0.0.1:4444/session/423097da27eadf53b1fac0f11655e9be/element
[0-0] 2019-12-24T11:39:33.082Z INFO webdriver:
[POST]
[0-0] 2019-12-24T11:39:33.099Z INFO webdriver: RESULT { 'element-6066-11e4-a52e-4f735466cecf':
value: './/h1 [normalize-space() = "Cross Browser Testing Cloud"]' }
10-0] 2019-12-24T11:39:33.083Z INFO webdriver: DATA & using: 'Xpath',
*03328283-f372-423c-8218-48759ac98631' }
[0-0] 2019-12-24T11:39:33.104Z INFO webdriver: COMMAND elementClick("03328283-f372-423c-8218-
48759ac98631")
http://127.0.0.1:4444/session/423097da27eadf53b1fac0f11655e9be/element/03328283-f372-423c-8218-
48759ac98631/click
Browser Testing")]")
[0-0] 2019-12-2411:39:33.151Z INFO webdriver: COMMAND findElement ("xpath", "•//h1|contains., "Cross
[0-0] 2019-12-2411:39:33. 151Z INFO webdriver: [POST]
value; ' 1/h1 [contains,, "Cross Browser Testing")]' }
(0-0] 2019-12-24T11;39:33, 151Z INFO webdriver: DATA { using: 'xpath*,
Now, let us have a look at the Tag Name locator in this WebdriverIO tutorial for Selenium automation
testing,
We use the tag name selector to find the element using any HTML tag.
#### Tag Name
Selenium Locator, However, this is very important if you are dealing with tables or calendar elements.
This is a very rarely used
While Selenium automation testing, you can pass the Tag Name as either of < tag > or < tag
A Gradie: Build Error
Cursor Tal
DI!
ninal
testing.
We use the tag name selector to find the element using any HTML tag. This is a very rarely used
#*## Tag Name
Selenium locator. However,
this is very important if you are dealing with tables or calendar elements.
##### Syntax:
***typescript
$('<tag />');
$('<tag>');
##**# Example:
describe("Selector Example", function () ‹
$("<h1>"), getText ();
At ("Tag Name ExampLe", function() {
Here is the output when the above Selenium automation testing script is executed in WebdriverIO.
text
##### Outputs
(0-01 2019-12-26T10:07:37.894Z INFO webdriver: [POSTI
10-01 2019-12-26T19:07:37.804Z INFO webdriver; COMMAND findElement ("tag name", "hl")
http://127-0.0,2:4444/session/d67eadf284b85ecdle641855c194937b/element
2010-12-26T10:07:37.B94Z INFO wedriver: PATA & using:
"tag name', value: "hi' }
inal
##### Example:
•typescript
const assert = require("assert");
driver.url ("https://www. lambdatest. com/");
it("'Open URL", function() {
$("<h1»") - getText();
##### Output:
***text
2019-12-26T10:07:37.804Z INFO webdriver: DATA { using: 'tag name', value: "h1' }
#### Name
to the HTML node. If a node has a name attribute then it is preferred to incorporate the Name Locator
This Selenium locator is similar to the ID Locator in Selenium. Sometimes a web developer gives a name
in Selenium automation testing. The name selector has to be within square brackets with the name
attribute.
#**## Syntax:
$(' [«name attribute>]')
##### Example;
*typescript
driver,url ("© https://www.facebook.com/*);
$('[name = 'email']"),setValue("123");
#*##* Output;
22 text
Q
miessaye coplot
ninal
##**#* Syntax:
'''typescript
###*## Example:
it("Name Example", function) {
*text
#**#* Output:
[0-0] 2019-12-26T10:15:08.208Z INFO webdriver: [POST]
10-01 2019-12-26T10:15:08.208Z INFO webdriver: COMMAND findElement ("css selector", "[name = 'email']")
http://127.0.0.1:4444/session/aee87e328f63eb11678a49adce17df4b/eLement
l'email\']' }
10-01 2019-12-26T10: 15:08.208Z INFO webdriver: DATA { using: 'css selector', value: ' [name =
XPath
An extremely pivotal Selenium locator of this WebdriverlO tutorial. In WebDriverlO also, you can write absolute XPath and
relative XPath. Absolute XPath starts with / slash and relative starts with // slash. This is a very strong and frequently used
selector/ locator for identifying elements through Selenium automation testing.
Following special characters are used while writing XPath.
, - Dot means selection starts from the current node
• - Star means select any node
/ - Single slash means starts with the root node and used for absolute XPath
[] - square bracket used for index and also used for searching XPath by passing attribute and it's value
/| - Double slash means to search the node using relative XPath
@ - used for identify for HTML attribute in XPath
Syntax for Absolute XPath:
$( starts with /body>");
Syntax for Relative XPath:
A Gradie: Build Error
<K
ninal
XPath
$('<starts with /body›');
$('<starts with •//>');
Example:
const assert = require("assert");
it ("Open URL", function() {
describe("Selector Example", function() &
driver.url("https://www.lambdatest.com/");
$("/html/body/div [2]/section [1]/div/div/h1").getText();
it ("Xpath - Absolute Example",
function() {
it ("Xpath - Relative Example", function() {
$("•//h1 [@class='big_title text_shadow_black']") •getText();
When you run the above script, you can find the console log. Observe that WebdriverlO converted into findElement method
with "*Path",
Output:
10-01 2019-12-25T17:54:37.674Z INFO webdriver; COMMAND findElement ("xpath",
"/html/body/div [2)/section(1)/div/div/h1*)
http://127.0.0.2:4444/session/5f6efebb541063139a91dec5d13c32f6/element
(0-01 2019-12-25T17:54:37.675Z INFO webdriver: (POST)
2019-12-25T17:54:37.675Z INFO wehdriver; PATA & using; Axpath',
• Gradie: Bulld Erro
alan.
Q
T message copliot
inal
т 13
it("Xpath - Absolute Example", function() {
with "XPath".
value: '/html/body/div[2]/section [1]/div/div/h1' }
*bc244c90-ed18-4d94-9b7a-d026ba7d70d4' }
[0-0] 2019-12-25T17:54:37.688Z INFO webdriver: RESULT { 'element-6066-11e4-a52e-4f735466cecf' :
10-01 2019-12-25T17:54:37.694Z INFO webdriver: COMMAND getElementText ("bc244c90-ed18-4d94-9b7a-
d026ba7d70d4")
http://127.0.0.1:4444/session/5f6efebb541063139a91dec5d13c32f6/element/bc244c90-ed18-4d94-9b7a-
[0-0] 2019-12-25T17:54:37.694Z INFO webdriver:
[GET)
d026ba7d70d4/text
RESULT Cross Browser Testing Cloud
".//h1 l@class='big_title
text_shadow_black']")
value; ' ,1/h1 [@class=\'big_title text_shadow_black\']' }
(0-0] 2019-12-25T17:54:37.710Z INFO webdriver: DATA { using: 'xpath',
ID
from DOM, This is always a unique element in the DOM. One more important thing is that, if you want to speed up your
Another crucial Selenium Locator of this WebdriverlO tutorial. The ID is an extremely powerful selector to find an element
automation execution then this is a must use Locator for Selenium automation testing. The ID directly gets a search from
DOM whereas Path scan the documents based on a relative or absolute path which is a time-consuming method.
Use the # symbol to find elements using ID.
Syntax:
$ (#signame>) A
A Gradie: Build Error
Q
"message copllot
inal
(0-0]
2019-12-25T17:54:37.694Z INFO webdriver: [GET]
10-01 2019-12-25T17:54:37.710Z INFO webdriver: COMMAND findELement ("xpath", "•//h1 leclass='big_title
[0-0] 2019-12-25T17:54:37.709Z INFO webdriver: RESULT Cross Browser Testing Cloud
ID
$(#<idname>);
Example:
const assert = require ("assert");
describe("Selector Example", function() €
it ("Open URL", function() {
driver.url("https://www.facebook. com/");
it("ID Example", function)) 1
$("#email") ,setValue("123" );
Now, here you should observe this output log. When you run the above script, you can see ID selector internally converted
into css selector and finding the element.
Output;
10-01 2019-12-25T18:29:26.360Z INFO webdriver:
10-0] 2019-12-25T18:29:26.359Z INFO webdriver; COMMAND findElement ("css selector", "#email")
http://127,0.0.1:4444/sessi0n/52e465fa0b2d0dacaf976994ddledc60/element
[POST)
2019-12-25T18:29:26,3602 INFO webdriver; DATA { using; 'ess selector', value: '#email' )
Now, we have covered the usual Selenium locators in WebdriverlO, Next, we look at the advanced Selenium Locators/
Selectors in this WebdriveriO tutorial.
Chain Selectors
message copllot
inal
Output:
2019-12-25T18:29:26.360Z INFO webdriver: DATA { using: 'css selector', value:
'#email' }
Sometimes it gets difficult to find an element that has no ID, name and tables rows and cells, in such a case, this chain
selector helps you to get your unique element. There is no specific symbol given for this but you just call $().$() until you
find the desired element by period (.) sign.
Note: Chain Selector/Locator uses the parent-child concept. So the Next chain element should fall under the parent chain
selector,
$(selector), $(selector).$(selector)
Example;
describe("Selector Example",
function() ‹
it ("Open URL",
function()
it("Chain - Selector Example",
$('#Login_form")
functiond) &
*$(" // table (@role= presentation')")
*$ ("#email")
A Gradie: Bulld Error
ASetVaLue("123")A
Cursor Talo
BO
Q
inal
selector.
Syntax:
Example:
const assert = require("assert");
describe("Selector Example", function() ‹
driver.url("https://www.facebook. com/"):
it("Open URL", function() t
$("#login_form")
it("Chain - Selector Example", function() {
•$("•// table [@role='presentation']")
• setValue("123");
•$("#email")
uses findElement) and then calls findElementFromElement).
When the script gets executed, each element starts finding element one by one until it reaches the final element. Firstly it
0-0] 2019-12-2606:14:22. 748Z INFO webdriver: COMMAND findElement ("css selector", "#login_form")
http://127.0.0.1:4444/session/3f354aaa54fb0ffee1fdf547ad3d9b04/element
[0-0] 2019-12-26T06:14:22.748Z INFO webdriver: [POST]
[0-0] 2019-12-26T06:14:22.760Z INFO webdriver: RESULT { 'element-6066-11e4-a52e-4f735466cecf':
(0-0] 2019-12-26T06:14:22.748Z INFO webdriver: DATA { using: 'css selector', value: '#login_form' }
* f0736c61-735d-4cc8-82e1-1fd1e0f47b39' }
[0-0] 2019-12-2606:14:22. 766Z INFO webdriver: COMMAND findElementFromElement ("f0736c61-735d-4cc8-
[0-0] 2019-12-26T06:14:22,766Z INFO webdriver:
82e1-1fdle0f47b39", "xpath",
.//tablel@role='presentation'*)
http://127.0.0.1:4444/session/3f354aaa54fb0ffeelfdf547ad3d9b04/element/f0736c61-735d-4cc8-82e1-
[POST)
1fd1eDfA7b39/element
4/ table terole=presentation 1)
10-0] 2019-32-26706:14;22,766Z INFO webdriver; DATA { using: xpath', value:
ab53a7ad-fc8d-4081-810d-745b001fad02^ }
(0-0] 2019-12-26T96:14:22-779Z INFO wehdriver: COMMAND findElementFromElement ("ab53a7ad-fc8d-4081-
810d-745b001fad92", Vess selector",
#zemail™)
HungTran-CEL
(37 tools)
8D
Q
D
messeye cophot
ninal
Output:
82e1-1fd10f47b39", "xpath", "•//table [@role='presentation' ]")
ate 747739/elementa/session/3354a54/beffee f547a39b/eLemet/10736661-7350-4C8-822-
*•//table[@role=\ 'presentation) ']' }
810d-745b001fad02",
"css selector",
"*email")
http://127.0.0.1:4444/session/3f354aaa54fb0ffee1fdf547ad3d9b04/element/ab53a7ad-fc8d-4081-810d-
745b001fad02/element
[0-0] 2019-12-26T06:14:22.791Z INFO webdriver: COMMAND elementClear ("0906964-585f-442c-a39d-
* 090696e4-585f-442c-a39d-dfe98f4d5d78' }
dfe98f4d5d78" )
http://127.0.0.1:4444/session/3f354aaa54fb0ffee1fdf547ad3d9b04/element/090696e4-585f-442c-a39d-
[POST]
dfe98f4d5d78/clear
dfe98f4d5d78",
"123")
dfe9Bf4d5d78/value
[0-0] 2019-12-26T06:14:22.817Z INFO webdriver: DATA { text: '123' }
JS Function
WebdriveriO supports J$ selector/locator to find the elements using a JavaScript.
Syntax;
$(function() {return <)S script>))
Example:
const assert = require("assert");
A Gradie: Build Error
message copllot
inal
[0-0] 2019-12-26T06:14:22.780Z INFO webdriver: [POST]
(0-0] 2019-12-26T06:14:22.780Z INFO webdriver: DATA { using: 'css selector', value: '#email' }
(0-0] 2019-12-26T06:14:22.789Z INFO webdriver: RESULT ( 'element-6066-11e4-a52e-4f735466cecf* :
dfe98f4d5d78")
dfe98f4d5d78", "123")
dfe98f4d5d78/value
Syntax:
driver.url("© https://www.lambdatest.com/");
it ("Open URL", function() {
describe("Selector Example", function) (
it("JS Function Example", function() {
const elem = $(*l/'[@id=/navbarSupportedContent*/wu/lif1*);
elem
console.log(
return this.nextSibling.nextSibling;
•$(function() {
,getText()
Web Elements stored in the variable and then JS functions call with help if $(). It converted
internally executescripti),
##### Dutputa
8D
Q
inal
const elem = $("//*[@id='navbarSupportedContent']/ul/li[1]");
elem
$(function) {
-getText)
##### Output:
[0-0] 2019-12-25T18:49:26.477Z INFO webdriver: COMMAND executeScript(<n>, ‹object>)
***text
http://127.0.0.1:4444/session/7ad49103a958fbdf72f36aa974c04f39/execute/sync
[0-0] 2019-12-25T18:49:26.477Z INFO webdriver:
[POST]
(function () {\n\t\t\t\t\treturn this.nextSibling.nextSibling;\n\t\t\t\t}).call(elem);\n
[0-0] 2019-12-25T18:49:26.477Z INFO webdriver: DATA { script: 'return (function (elem) f\n
return
args;
7), apply(null, arguments)',
ELEMENT: 'b6cb6661-b048-418f-b1f8-58ed3f9836fe ' / 1 }
1 4 'element-6066-11e4-a52e-4f735466cecf': 'b6cb6661-b048-418f-b1f8-58ed3f9836fe',
React is another one of the advanced locators in WebdriverlO which has been provided to create custom react components
React Selector
for mobile apps. WebDriverlO has provided a feature that you can directly find an element using the react$l) method.
react$$() method helps to find an array of WebDriverlO elements.
react$ (ReactComponent*);
React Native Example:
import React from react
import ReactDOM from A react-dom*
A Gradie: Build Error
Q
Message copllot
inal
weo clements
storeu an the varsauce and then us luncesons cale wit
ne tp
iL converteu
##*#** Output:
•'text
args:
Syntax:
function RootComponent () ‹
return (
<div>
</div>
RootComponent
function App() {
return (‹RootComponent />)
ReactDOM, render (<App />, document, querySelector ('#root'))
In the above example, 'RootComponent' is a react component and when it renders within HTML element with id= 'root:
This RootComponent can be found by react$() and below is the example:
const rootComponent = browser, react$("RootComponent');
One of the most convenient Selenium locators/ selectors in WebdriverlO which comes handy when facing complex
Custom Selector
scenarios for Selenium automation testing, The Custom selector allows you to use a customized strategy declared by using
browser.addLocatorstrategy.
D
inal
M+
"<simpleName›"; "<object
selector>"
For a json file the following examples apply:
"badge": "//alcontains (text (), 'Badge' )]",
"components": "//a[contains (text (), 'Components' )]",
"radioButtonText": "//alcontains(text(), 'Radio Button' )]"
"searchBar": "//input",
Note: Standard XPath/CSS/IDs etc all will work as per normal use of driver based automation solutions.
* Let us know if you require more information!
Release Notes

---

### Source: `docs/Node/WDIO/objects-storage.mdx`

Overview
interface (UI). This allows us to test functional interactions that replicate the user experience, allowing us to do multiple
Object selectors are used within automation for the solution for test to discover and interact with the objects in the user
pathways and functionalities that cover the requirements for test.
Working with the library
Object selectors are stored in either •properties or -json files. These are stored in the path you supply in the
have used basebjectPath: '•/tests/_objects/'. This path allows the files to be utilised at runtime to supply your test
qe-project.properties.ts file in your root of your project, in the basebjectPath variable. For the template project we
scripts with the objects selectors required to interact with your Ul.
The path is used in test with the following method:
qe.data. initObjProps('fileName');
In the above example the fileName variable is the name of your object properties file. Your filename should be easily
can easily identify the file and its purpose without unnecessary documentation.
identifiable, and we strongly suggested naming the object selector file the same as your test functionality so that the user
For example, if you have a payments' application, and in the payments' application you have a payment type of Credit, you
would want to name your file credit.properties or credit.json. This will allow users to discover your file easily.
Additionally, you may want to create a folder structure under your objects' directory that allows for further documentation
as code by having the credit-properties file sitting under the payments folder, i.e.
/tests/_objects/payments/credit-properties
In use, in test, your method will have the following parameter supplied in order to find the correct file:
qe,data, initObjProps ('payments/credit');
Working with the objects
throw errors and can be easily identified with lint controls.
• properties files are preferred as they require less maintenance, however user may prefer to use JSON because it will
For a properties file the following standard applies:
‹simpleName>=<object selector>
features or functionality of the application for the file name.
The file name for the properties file can be anything the user requires however it is strongly suggested to use the
Fora •properties file the following examples apply:
¿conMenue#basic
submit=A/buttonicontains(text), Submit^))
secondListitem=ullaria-labelledby= basic* buttonafirst-of-type
Q
«K
inal
import React
import ReactDOM from ' react-dom'
from ' react'
function RootComponent () €
return (
‹div>
</div>
RootComponent
function App() {
return (<RootComponent />)
ReactDOM. render (<App />, document. querySelector ('#root' ))
In the above example, 'RootComponent is a react component and when it renders within HTML element with id= root:
This RootComponent can be found by react$() and below is the example:
const rootComponent = browser. react$( 'RootComponent');
Custom Selector
scenarios for Selenium automation testing. The Custom selector allows you to use a customized strategy declared by using
One of the most convenient Selenium locators/ selectors in WebdriverlO which comes handy when facing complex
browser.addLocatorStrategy.
custom$$() method helps to find an array of WebDriverlO elements.
Syntax:
browser.custom$(strategyName, strategyArguments)
Example:
const assert = require("assert");
describe("Selector Example", function() {
driver, url("https://www. facebook. com/");
it("Open URL", function() {
browser, addLocatorStrategy("emailById", selector = {
it("Custom Selector Example - ", () » {
return document, querySelectorAll(selector);
emai LID, setValue("abc@test,com");
const emaiLID = browser, custom$("emailById", "#email");
emailByid selector using the custom$() method, Anternally, WebDriverlO converts custom$ into executeScript() and finds
With the help of addLocaterStrategy(), we have created 'emailByld' custom selector for the email ID field and we can use
the element,
A Gradie: Build Error
Q
D
message copllot
ninal
browser.addLocatorStrategynation testing. The Custom selector allows you to use a customized strategy declared by using
Example: customs (strategyName, strategyArguments)
describe!"SelectequExample"e, function() t
it "Open URL", function) function!) e
describe("Selector Example"
craver.urLahttpsiL/wow+façebook. com/");
sease document guessee tocall selectoretector → t
emailIDm&etYaLue6"s@F@Ets€8R$(*emailById", "#email");
the iLID. setvalue("abc@test. com");
emailByjd.selectoriusing.tbescustony$method.dntereallyntarbadveu9aonyektetoustonha/eintailageruta-Sadawe car/disels
can berused with diflerior the atray effeb aricer$Ded single $() which helps to deal with a single element. All these selectors
Note: in this WebdriverlO tutorial, we have discussed single $() which helps to deal with a single element. All these selectors
Conclusio!
ed with $$() for the array of WebDriverlO.
WebDiiVeRO is one of the top JavaScript testing frameworks and when you look at the variety it offers for you to locate
elements. inchiweb.page.you/wawiderisure stingakardobeke/ah&pwhew you/took atihavariety heoffers/for/you/to locater
choice saluding hopete, ayal ous tochessrotar snakebDiot lat Itaoriyale upcoming tojectsit has ai very dinique selectoror
salsicionel dingeapes iord and torit/euretormwetsDi/verto shadekirgie way docind thé letément but tias different signs for
test eutomgtion iq ipener) sieg # isireydertiraah sure that this WebdriverlO tutorial will help you to take your knowledge on
test automation to the next step. Happy testing!
D Lut us know if you require more information!
* If 3OV 620016881080 10104с05р0pn
SELECTOR STORAGE IN autox Playwright and WDIO

---

### Source: `docs/Node/WDIO/objects-storage.mdx`

ONRONeWctors are ise
vervier
Messaye copilot
inal
т 13
For a •properties file the following standard applies:
«SimpleName>=<object selector>
The file name for the •properties file can be anything the user requires however it is strongly suggested to use the
features or functionality of the application for the file name.
For a •properties file the following examples apply:
iconMenu=#basic
secondListItem=ul[aria-labelledby='basic'] button:first-of-type
submit=//button[contains(text(), 'Submit')]
For a -json file the following standard applies:
"«simpleName>": "«object selector»"
For a • json file the following examples apply:
"components": "//a [contains (text (), 'Components' )]",
"badge": "//a[contains (text(), 'Badge' )]",
"searchBar": "//input",
"radioButtonText": "//a[contains (text(), 'Radio Button')]"
Note: Standard XPath/CSS/IDs etc all will work as per normal use of driver based automation solutions.
Release Notes

---

### Source: `docs/Node/MI9/wdio_overview`

Webdriverio is an apen-source test automation framework running on NodeJS, It is particularly useful for testing web
applications and native mobile applications, Because of its flexibility we are able to use it across most of the test initiatives
within the bank that require automation, ire, System, System Integration, Business Verification anf Technical Verification
D
•n Ton lanala al
Changes include:
• webUlUtil updated
• to simplity object gets from properties files and data gets from testData map. You can now supply just a string to
the ge-web, «methods and the framework will sort out the object and, if required, retrieve data if not supplied
• Minor additions to typescript docs for methods - more to come.
• minor dbUtil test fix for data
• minor tests added to cover the new functionality
• Mocha tags added
• gives the ability to filter tests by tag, allowing for granular control of the execution, ie. can target specific
functionality for the requirements of release.
-Example config file and test added.
© @hungtran/hungtran-x-ge@0.0.10
...is now available
funky with the latest beats!
- is now available with some cool new terminology for things we already had! Update it when you can to stay cool and
WebDriveriO

---

### Source: `docs/Node/WDI0/wdio_overview.mdx`

idio
testing,
WDIO has an easy to use configuration and test scripting patterns that allow flexibility in team delivery. Support of Mocha
(which is similar to Jest and other frameworks in use) allows teams to follow their own direction while being supported with
a strong base common library,
For more information on WDIO, ® click here
HungTran-X USe CASe
the MDIO solution with minimal effort,
We have enhanced the WDIO delivery to give a muti-tenant version of the configuration. This allows for great extensibility of
As a rasult teams do not need to define configuration for Perfecto, Applum or Browser and can follow the pattern that works,
union a the bank in our mate.
9 - 26% Copying respurces to the output folder
•n TRA ABILAlA Al
s.is now available
Đ
@hungtran/hungtran-x-ge@0.0.8

---

### Source: `docs/Node/WDIO/wdio_overview.mdx`

ndio
testing.
successfully for the bank in our model.
concerns for modern HungTran teams,
We have further enhanced the user experience by providing our CE library of methods that address many of the lesting
is not only useful from day one of the project, but can be extended and enhanced to meet the project or product needs as
With solutions for Applitools, API, Accessibility, Databases and cross environment execution, we have shared a solution that
the teams grow in capability,
WDIO with Mecha
Mocha aligns our testing with common solutions for development like lest, Cypress, Jasmine where the control of the test is
more direct
wis now available
WebDriverlO

---

### Source: `docs/Node/WDIO/wdio_overview.`

Idio
Webdriver.io is an open-source test automation framework running on NodeJS. It is particularly useful for testing web
applications and native mobile applications. Because of its flexibility we are able to use it across most of the test initiatives
within the bank that require automation, l.e. System, System Integration, Business Verification anf Technical Verification
WDIO with bloche
more direct,
then add steps to action change within the product that they also contral, or can they can use methods from our large
Users create a test class with describe for the test suite and it for the individual test cases within the suite. They can
library,
This immediacy of interaction for scripting of test allows users to quickly develop tests during sprints, allowing testing to
coincide with development, rather than after,
a Ton lintain al

---

### Source: `docs/Node/WDIO/vdi0_overview.mdx`

idio
WDIO with Mocha
more direct.
Any now development is encouraged to take 1 HungTran way of automation with WDIO and Mocha.
For more information on WDIO with Moche, © click here,
or to get started, please use & this template
DEPRECATED - WDIO with Cucumber #*****# WDIO with Cucumber
require a Cucumber based solution to prevent any project delivery or team issues with "switching delivery styles".
While the primary use case for testing is WDIO with Mocha, teams with a current delivery pattern using Gherkin syntax may
Cucumber allows these teams to maintain their current ways of working without having a
different solution delivery model
WDIO has an easy to use configuration and test scripting patterns that allow flexibility in team delvery. Support of Mocha
a strong base common library.
(which is similar to Jest and other frameworks in use) allows teams to follow their own direction while being supported with
For more information on WDIO,
© click here
HungTran-X use case
the WDIO solution with minimal effort.
We have enhanced the WDIO delivery to give a muti-tenant version of the configuration. This allows for great extensibility of
AS a result teams do not need to define configuration for Perfecto, Appium or Browser and can follow the pattern that works
library.
Cucumber allows these teams to maintain their current ways of working without having a different solution delivery model
Just for their MiniApp or shell project,
allows for simplified maintenance of the underlying capablity and easier management of the step definitions including
Each of the methods used within the Cucumber framework are using the base methods created for the Mecha design. This
creating now capability for steps,
B - 26% Copying respurces to the output folder
4 Gradie: Build Error
•n Tan Alivala Al
successtully tor the bank in our moael.
We have further enhanced the user experience by providing our QE library of methods that address many of the testing
concerns for modern HungTran teams.
With solutions for Applitools, API, Accessibility, Databases and cross environment execution, we have shared a solution that
the teams grow in capability.
is not only useful from day one of the project, but can be extended and enhanced to meet the project or product needs as
Mocha aligns our testing with common solutions for development like Jest, Cypress, Jasmine where the control of the test is
For more information on WDIO with Mocha,
® click here,
*>>> Let us know if you require more information!
Best practice
