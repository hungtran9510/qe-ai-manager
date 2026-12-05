# AutoX Node — WebdriverIO (WDIO) Release Notes & Version History

> **Note:** Extracted and deduplicated from OCR transcripts (`_TAT_CA_4.txt`, IMG_5534 – IMG_6320).


---

### Source: `docs/Node/WDIO/releaseNotes.mdx`

Not all versions are created equal! Some have valuable additions, some quick fixes, but all are important.
Version history is tracked here for the following projects:
• © https://github.aus.thenational.com/HungTran-X/hungtran-x-qe
templates are just version updates and additional test examples.
Occasionally, if there is a significant update to the template projects they will be noted here, but usually changes for
This log attempts to highlight the considerable change progression we have delivered in the HungTran-X-QE solution and track
who contributed that change where possible.
Actual versions and release dates are
all © here,
Changes captured below impact Cypress, WDIO (Mocha and Cucumber) versions.
Version notes from the Chat groups and Discussions
Notes on release changes are added to the chat groups for greater visibility and to highlight the importance of team
contribution,
If you are not in any of the chat groups (example: AUTOX | DIA), please email hungtran-x@hungtran.com.au
Please note; changes are "latest first",
scroll to the bottom!
so if you want to read them chronologically,
A Gradie: Bulld Error
inal
scripts with the objects selectors required to interact with your Ul.
The path is used in test with the following method:
qe.data. initobjProps ('fileName'):
identifiable, and we strongly suggested naming the object selector file the same as your test functionality so that the user
In the above example the fileName variable is the name of your object properties file. Your filename should be easily
can easily identify the file and its purpose without unnecessary documentation.
would want to name your file credit.properties or credit.json. This will allow users to discover your file easily.
For example, if you have a payments' application, and in the payments' application you have a payment type of Credit, you
Additionally, you may want to create a folder structure under your objects' directory that allows for further documentation
as code by having the credit.properties file sitting under the payments folder, i.e.
In use, in test, your method will have the following parameter supplied in order to find the correct file:
•/tests/_objects/payments/credit.properties
qe-data. initObjProps ( 'payments/credit');
Working with the objects
throw errors and can be easily identified with lint controls.
• properties files are preferred as they require less maintenance, however user may prefer to use JSON because it will
For a -properties file the following standard applies:
<SimpleName>=<object selector>
features or functionality of the application for the file name.
The file name for the •properties file can be anything the user requires however it is strongly suggested to use the
For a -properties file the following examples apply:
secondListItem=ul[aria-labelledby='basic'] button:first-of-type
iconMenu=#basic
submit=//button [contains(text(), 'Submit' )]
For a json file the following standard applies:
"simpLeName>"; "<object selector›"
For a , ison file the following examples apply:
"components"; "4/alcontains(text(), 'Components* ))*,
"badge"a "//alcontains (text(), 'Badge*) ]*,
"radigButtonTextia M//alcontains(text() Radio Buttops) IM
"searchBar"; "A/input",
inal
.....

---

### Source: `docs/Node/WDIO/releaseNotes.`

Not all versions are created equal! Some have valuable additions, some quick fixes, but all are important.
Version history is tracked here for the following projects:
• © https://github.aus.thenational.com/HungTran-X/hungtran-x-qe
templates are just version updates and additional test examples.
Occasionally, if there is a significant update to the template projects they will be noted here, but usually changes for
This log attempts to highlight the considerable change progression we have delivered in the HungTran-X-QE solution and track
who contributed that change where possible,
Actual versions and release dates are
ninal
lui an versiulia ait vitattu eyual: vulle riave valuaue annburio, aullie yulen ints, vut al are nipur tare.
all ® here.
Changes captured below impact Cypress, WDIO (Mocha and Cucumber) versions.
Version notes from the Chat groups and Discussions
Notes on release changes are added to the chat groups for greater visibility and to highlight the importance of team
contribution.
If you are not in any of the chat groups (example: AUTOX | DIA), please email hungtran-x@hungtran.com.au
so if you want to read them chronologically,
Please note: changes are "latest first",
scroll to the bottom!
@ CLICK HERE FOR HungTran-X-QE CURRENT RELEASE DETAILS
info For older release details, click here
@ @hungtran/hungtran-x-qe@1.0.40/® PR-396 - Senthil K Veluswamy
Updated EQE password to be "secure" for Snyk scans
Added methods for interacting with browser tabs/windows and a test example:
@ @hungtran/hungtran-x-qe@1.0.39 @ PR-395 - Phung Nguyen
• qe.browser,setUrlOnNewWindow
• ge,browser,switchToDesiredWindow
• qe.browser.getCurrentActiveWindows
@ @hungtran/hungtran-x-qe@1,0.38/® PR-390 - Mike te Wierik
Certs management moved to artifactory for general default use certs and for EQE certs.
This impacts all API testing (positively) by removing the need for certs to be stored locally for users or in their github repo.
• You should be able to remove any cert files stared in your local project
• You can override the default certs setup with the given apiutil options solution if required.
Remoyal of Cucumber Codell
A Gradie: Build Error
Cursor Tak
inal
Mt
Conclusion
WebDriveriO is one of the top JavaScript testing frameworks and when you look at the variety it offers for you to locate
choice including reacts and custom$ selectors. WebDriverlO has single way to find the element but has different signs for
elements in a web page, you would be sure to make a note of it for your upcoming projects. It has a very unique selector
test automation to the next step. Happy testing!
selector e.g*, *s, •(period) and # different. I am sure that this WebdriveriO tutorial will help you to take your knowledge on
® Let us know if you require more information!
SELECTOR STORAGE IN autox Playwright and WDIO

---

### Source: `docs/Node/WDIO/objects-storage.mdx`

Overview
interface (UI). This allows us to test functional interactions that replicate the user experience, allowing us to do multiple
Object selectors are used within automation for the solution for test to discover and interact with the objects in the user
pathways and functionalities that cover the requirements for test.
Working with the library
Object selectors are stored in either •properties or •json files. These are stored in the path you supply in the
have used basebjectPath: '•/tests/_objects/'. This path allows the files to be utilised at runtime to supply your test
qe.project.properties. ts file in your root of your project, in the basebjetPath variable. For the template project we
scripts with the objects selectors required to interact with your Ul.
The path is used in test with the following method:
qe.data, initObjProps ('fileName');
identifiable, and we strongly suggested naming the object selector file the same as your test functionality so that the user
In the above example the fileName variable is the name of your object properties file. Your filename should be easily
can easily identify the file and its purpose without unnecessary documentation.
would want to name your file credit, properties or credit. json. This will allow users to discover your file easily.
For example, if you have a payments' application, and in the payments' application you have a payment type of Credit, you
as code by having the credit, properties file sitting under the payments folder, i.e.
Additionally, you may want to create a folder structure under your objects' directory that allows for further documentation
/tests/_objects/payments/credit,properties
In use, in test, your method will have the following parameter supplied in order to find the correct file:
ge, data, initobjProps( payments/credit');
Working with the objects
*Properties files are preferred as they require less maintenance, however user may prefer to use JSON because it will
BD
D
ninal
all
• here.
Changes captured below impact Cypress, WDIO (Mocha and Cucumber) versions.
Version notes from the Chat groups and Discussions
Notes on release changes are added to the chat groups for greater visibility and to highlight the importance of team
contribution.
It you are not in any of the chat groups (example: AUTOX | DIA), please email hungtran-x@hungtran.com.au
Please note: changes are "latest first",
so if you want to read them chronologically,
scroll to the bottom!
© CLICK HERE FOR HungTran-X-QE CURRENT RELEASE DETAILS
info For older release details, click here
* @hungtran/hungtran-x-qe@1.0.40 | ©PR-396 - Senthil K Veluswamy
Updated EQE password to be "secure" for Snyk scans
© @hungtran/hungtran-x-ge@1.0.39| PR-395 - Phung Nguyen
Added methods for interacting with browser tabs/windows and a test example:
• qe.browser.setUriOnNewWindow
• qe.browser.switchToDesiredWindow
• qe.browser.getCurrentActiveWindows
® @hungtran/hungtran-x-qe@1.0.38| © PR-390 - Mike te Wierik
Certs management moved to artifactory for general default use certs and for EQE certs.
This impacts all API testing (positively) by removing the need for certs to be stored locally for users or in their github repo.
• You should be able to remove any cert files stored in your local project
• You can override the default certs setup with the given apiUtil options solution if required.
Removal of Cucumber Code!!
• move of all gukeActions methods to uiActions
• move of all gukeChecks methods to uiChecks
• removed steps definition files
• remoyed test examples
• remoyed config and run items
• remoyed dependencies
Fixes
• For NABConnect and other teams using Applitools, fixes allow for single test with multiple checks to appear as one
contained batch item in Applitools Ul. Changes over time in Applitools dependencies had impacted our solution making
ninal
Fixes
all checks be individual in the Applitools Ul.
• Single fixes for Asset teams wanting correct values for EQE Dashboard.
Multiple updates for quality of life use cases.
• logging
o cleanup to reduce console output
o name and colour tweaks for uniformity and readability
• ENV log for Viewport as standard for each test.
• update some methods in apiUtil to async to smooth out execution
• agent options added to qe.files.downloadFileFromURL allowing for more secure downloads where required
• Added
o updated qe.ui.clickButtonByLabell)
• added qe.wait.forSpinnerToEnd() - Thanks to Felix! More Wait fixes on their way
• refactoring for better code maintenance
• added qe.tags.getAll() method for both reporting and execution handling
• refined and added more test examples
Multiple additions for information checks in EQE dashboard updates to reflect runtime actions
• removal of POC dashboard code
• ally
• perfecto
• others
• applitools
The Template project has also been update to the latest version and is available.
• @hungtran/hungtran-x-ge@1.0.37| ® PR-379 - Felix Trinh
WDIO version update to bring us up to latest 8.*.* version before we move to 9.*.*.
No breaking change known impact to user.
* @hungtran/hungtran-x-ge@1.036 / PR-378 - Mike te Wierik & ® PR-374 - Karan Kumar Agarwal
Updated EQE dashboard to the final solution: NEF API with PostgresDB driving a PowerBI dashboard.
Updated the code to reflect the new solution and enable users to experience no change to current behaviour.
Data will now be managed into different Dashboard views and allow users to make their own dashboards from all test
automation data - pipeline or local,
ninal
© Click here for more information
* @hungtran/hungtran-x-qe@1.0.34| © PR-372 - Mike te Wierik
Quality improvements:
• Luc Vo [P838432] requested addition of acceptinsecureCerts: true, in the DevToolsConfig
• Yaazh Prabha helped refine the launchApp method to address a gap for Applum
• Sanjana Narkhede and Charles Mathai required greater control of browser versions to address an issue with a spechi
browser
• handling for Perfecto Browsers was specifically defined with version numbers hard keyed which stopped them fro
• Ann T Dang addressed an issue with the Hooks setting timeouts for devices which were applicable only for Browser.
just trying a different version
Thanks to all those contributing improvements through code or suggestions, you are improving the HungTran-X-QE solution
every day.
® @hungtran/hungtran-x-ge@1.0.33 | ® Multiple PRs
• Updates to EQE Dashboard
• Added TestPhase in order to assist teams with differentiating ST vs SIT vs any other kind of test execution
• No data for some test types. Fixed.
• Minor tweaks for error handling
• Updates Allure reporter
• Some Windows users were not getting expected reports generated. This was due to how paths were handled. Fixed
• Allure reports were trying to generate when no tests data was created in the logs/../alture/results/ directory.
• Jessica Wang identified (and supplied a fix for) issue with API util where we were not handling response equal to 500.
Fixed.
Fixed,
• await driver, LaunchApp(); is removed by WDIO as it is no longer mobile driver standard. Their new method is a
• was displaying an error "AutomationName" required. Fixed.
• WDIO was throwing an error for launchApp (deprecated method), so we added our own. Fixed.
bit messy so I have added await qe.device. launchApp(); that you can use instead.
• Snyk fixes to address vulnerabilities. This included:
• Avoid hardcoding values that are meant to be secret.
• addressed by adding, env capabllity at the user folder level (not in project) where user must now supply
appropriate variables in a env file called autox in their ca\users\P# or /Users/P$/ directory
• ci file updates assuming the variables are required for pipeline (and are instrumented in the Jenkins variable store
o dependency updates
• replaced xisx dependency with excelis to remove Snyk issue: xisx Regular Expression Denial of Service (ReDOS)
is not a supported pattern for HungTran,
which had no remediation path, xlex new versions are being published in their own site instead of npmis.org which
• replaced mocha-tags dependency with mocha-tags-ultra as it had not been updated in & years! and had a critical
• replace cz-lerna-changelog with @instructure/cz-lerna-changelog as it was unsupported,
lodash issue, mocha-tags-ultra is current and has no related issue.
• added ms to resolutions as the version used by sub dependencies has an issue
BREAKING CHANGES;
Warning
A Gradie: Build Error
• Perfecto
BREAKING CHANGES:
Please use this PR as a quick reference for your breaking change fixes: ® https://github.aus.thenational.com/HungTran-
X/hungtran-x-ge-template-wdio-mocha/pull/50
• Changed ge-gestures to qe. device and qe.devices to qe. deviceList to allow for library changes to
users in all future test use.
accommodate driver deprecation of the LaunchApp and other methods and to allow for the naming to be logical for
• If you are using mocha-tags then you need to update to mocha-tags-ultra with no other change and no impact to
• in ge,project, properties. ts you will need to add something like this: testPhase: TestPhase. SIT to the dashboard
functionality,
config file to relate directly to your testing.
entry. TestPhase has a number of choices, If you set it in the properties file you can also then update the value in the
import 4 AssetTean & from '@hungtran/hungtran-x-ge' g
const ProjectProps: IProjectProps = 4
dashboard: (
assetTeam: AssetTean, EXAMPLE,
test.Phase: TestPhase, EXAMPLE
APPIDS: 'AUTOX-EXAMPLE',
functionality.
import { AssetTeam } from '@hungtran/hungtran-x-qe':
dashboard: {
So for me, I set SIT because most of my testing is SIT, but then in a config for System Test or TVT I would do something like
this in the appropriate config file;
ProjectProps, dashboard, testPhase - TestPhase. TVT
const geconfig = @ESharedConf1g(1
geLaboyerrides: (
projectProps: Projectprops
uns mi ule apprupriate cunny mue.
geLibOverrides: {
And in test files you could do something like this:
before(() » {
qe.projectProps.dashboard.testPhase = TestPhase.ST
ge = getQELibrary():
© @hungtran/hungtran-x-ge@1.0.32 | © PR-345 - Mike te Wierik
Introduces the new Enterprise Quality Engineering reporting dashboard code.
This solution will provide a way for HungTran Leadership and teams to easily view the number of tests automated and executed
from local and pipeline execution.
Changes required:
in the qe.project.properties.ts anew ® asset team solution has been introduced to enable teams to capture the asset
their automation project is delivering for. This list has been compiled using familiar sources (like Rally and APM) and should
be easily used by each team to identify where there code for test delivers value for HungTran.
it is applied in qe.project.properties.ts as:
Example use can be found here;
© https://github.aus.thenational.com/HungTran-X/hungtran-x-ge-template-wdio-mocha/blob/master/qe.project.properties.ts
The AGA will be working directly with teams to implement this change, so reach out if you have any issues.
* @hungtran/hungtran-x-ge@1.0.28/® PR-347 - Felix Trinh
MAJOR - Browser CORS;
Warning
As the HungTran security gets tighter it has been decided to remove -disable-web-security.
The flag is to control the CORS setting in browser at launch time. By having it enabled in the base switches it actually
prevents some testing that teams require and the workarounds are not suitable when we already have the
browser. switches available.
Users still can use it by explicit set it in your ge-project. properties.ts in the browser. switches section file.
Please report any issues you find with this change.
@hungtran/hungtran-x-ge@1.0.27 | PR-343 - Phung Nguyen
MAJOR for PostGres users:
Postgres flags can be tricky so initially we decided to do a base that all can use.
was a better way to implement the solution, so he has opened it up and removed the previous flag.
As we get more users of the utility we have found that they require greater control over the options. Phung found that there
• exported the interface ClientOptions with more options for user to configure their DB connection
• updated method returnQueryResult which adapts to the new interface ClientOptions
• updated example tests accordingly
• updated method initPConnection to read the ClientOptions
MAJOR:
single html file. These files can then be shared without the need for a server or any workarounds for users. We could
Allure reporter came out with a new variable to trigger a single html report which includes all screenshots and data in a
therefore remove all our zip process and extra mods for facilitating usability of Allure
User will now find in the generation phase of execution the new folder in the build/logs/allure/reportAsSingleFile with the
appropriate himl file,
Please report any issues you find with the new capability. Existing file structure remains with the entire report for users that
require subsets of data from the original like the Confluence reporter.
Additional fixes:
• dependency updates
• minor fixes to reuse hungtran-*-ge methods rather than dependency directly
• minor fix for Confluence Util to use FilesUtil Instead for a method. Update is captured in this PR for the template:
• € https://github.aus.thenational.com/HungTran-X/hungtran-x-ge-template-wdio-mocha/pull/47/files
® @hungtran/hungtran-x-ge@1.0.22/ PR-328 - Mike te Wierik
updates to dependencies to address issues raised by Snyk scans
@hungtran/hungtran-x-qe@1.0.26 | ® PR-336 - Mike te Wierik
• Screenshots (ad-hoc and error) were not being captured appropriately in allure due to dependency updates - fixed
• Exports in index files were using named classes which was blocking use of the rest of exports in class files. changed
to * to export all by default
• Fixed debug log condition for addDirectory
• Fixed Retry capture
• Updated get Property to allow users to supply an obj instead of selector
• verifyText updated to allow for smoother exit if string is retrieved early
• selectFromlist added to cater for lists in miniapps that do not adhere to previous use case.
© PR-326 - Sagar Ahuja
ge, click() update
• Mobile devices were experiencing some issues with IOS primarily having issues in some use cases. Addressed this oy
utilising touchAction methods, Please let us know if there are more issues that arise.
* @hungtran/hungtran-x-ge@1.0,19 © PR-322 - Mike te Wierik
Added the ability for users to manually modify the options used for queries in test instead of full control being
Warning
delegated to the Anubrons man
qe.click() update
delegated to the envProps map.
This allows for easy modification in test phase of properties that may be variable between tests or allow alternate
pass-through from pipeline.
Example:
myClientOptions = {
host: this.qe.envProps.get(°postgresConfig.host'),
user: this.qe.envProps.get ('postgresConfig.username'),
database: this.qe.envProps.get ('postgresConfig database'),
port: this.qe.envProps.get('postgresConfig-port'),
password: this.qe.envProps.get( postgresConfig-password*),
ssl; false
const createText = 'CREATE TABLE IF NOT EXISTS test_user_test (name varchar, age integer) '
await qe,db postgres, returnQueryResult(createText, [, false, myClientOptions):
@ @hungtran/hungtran-x-ge@1.0.18
1 @ PR-321 - Mike te Wierik
Changing:
• new Launch Darkly solution
• remoyed LD packages that are causing lots of warnings in import step
o used the APIUtil to address the same use case without changing user outcomes
A Gradie: Build Error
ssl: false
const
• existing tests should not be impacted
Added:
• Name, phone, mobile, international phone, email randomizers for DataUtil as the following methods:
const person = await qe.data.getName();
// getName() returns an object with first and last types, like:
await
await qe.ui,setText('firstNameSelector', person.first);
qe.ui, setText (' lastNameSelector', person. last);
1/ getEmail will used the passed name params and create a random domain and random domain ext
const email2 = await qe.data.getEmail (await qe.data.getName()): // example: paul.sutherland@harris.it
const emaill = await qe.data.getEmail ('Hello', 'World'): / example: hello.world@roger.com.au
const phonel = await ge data getPhonel): // example '0395082345'
Il getPhone() returns a random string with or without spaces, like:
const mobilel = await qe data getMobile(); // example 0408306999'
const InternationPhone? = await qe data getinternationPhone(true): // example '613 9508 2345
Q
const phone2 = await qe.data.getPhone(true): // example '03 9508 2345°
- ability to suspend screenshots for any non-ul tests by setting SUSPEND_SCREENSHOTS: true, example:
*' typescript
describe( 'Example test', () » 1
before(() = (
ge = getoELibrary();
ge, process, SUSPEND_SCREENSHOTS - true;
// Add this for suspending the screen shots
after(1) → 4
ge, process, SUSPEND _SCREENSHOTS = falsel
11 Always remember to reset it after test so any following Ul tests has screenshots
Warning
•typescript
before(() » {
qe = getQELibrary():
qe.process.SUSPEND_SCREENSHOTS = true:
after (0) » {
// Then your tests
• @hungtran/hungtran-x-ge@1.0.17| PR-316 - Mike te Wierik
Changing the output dir for all execution artifacts to sit in build/logs/«config file name»
NOTE,
in pipeline, change during testing was intermittently throwing the following:
ENDENT; no such file or directory, open '/code/test/mocha/build/logs/conf_example/wdi0-0-1, 20g'
This resulted in more PRs than usually required to test the functionality in build pipeline specifically.
Issue is resolved but if you see it it will be how you manage your log/build files deletion for your project.
This allows for control over config result output allowing multiple config outputs in a single execulion without
oyerwriting results,
"typescript
before(() = {
after(() » {
/I Then your tests
© PR-315 - Mike te Wierik
NOTE:
BREAKING CHANGE:
it is possible you have used the existing parameters to customise your project.
This change removes the following parame from qe project properties. ts file, used in code as:
• ge, projectProps, logsPath replaced with qe,paths. output
• ge, projectProps, chart, path replaced with qe, paths. charts
• ge, projectProps,allure, reportsPath replaced with ge, paths. al lure
ge, projectProps, chart, template replaced with ge, projectProps. chartTemplate
9e, projectProps, screenshots replaced with 4e, paths-screenshets
qe, projectprops diagnostics replaced with qe. paths diagnostics
after(l) » t
/ Then your tests
NOTE:
• ge projectProps.screenshots replaced with de paths, screenshots
• de, projectProps, recordings replaced with ge-paths. recordings
Also, if you use DynamoDB Util, minor tweak, we have changed the createNewTable method to createTable
the ® Template project updates
You can use
as a guide,
Additional fixes;
› Ensured the decompressZip method folder existed before committing to the steps required.
• addressed missing dependency for ConfluenceUtil
• Updated the Otest methods to have appropriate proxy settings dependant upon environment Linux.
Building - 9%
A Gradie: Bulla Erron
• ge-projectProps.diagnostics replaced with ge-paths.diagnostics
as a guide.
Additional fixes:
• Issue identified by Minh Huong Tra Vo where screenshot was not occurring for failing tests has been addressed.
• Issue identified by Edge ST team where Devices were impacted by pageloadwait method has been resolved.
• Updated all framework dependencies to latest and removed unused
• Updated Perfecto proxy settings to allow for Web & Mobile for Pipeline
o updated methods where new deps forced change
• Fixed iDevice to use more appropriate check
• Fixed reported by some windows users issue with png attachments
• remoyed unused dependencies
® @hungtran/hungtran-x-ge@1.0.12 | © PR-296 - Sagar Ahuja, Tu Pham
• Add example to calculate webview miniapp load time using Perfecto
• Add proxy setting to allow Perfecto device execution on the pipeline
@hungtran/hungtran-x-ge@1.0.11/@ PR-295 - Tu Pham
• Add feature to generate the chart by provide the cs data file
• Support single, multiple chart with type; line, bar, pie, donut, polar and rader.
• Add feature to generate the cay file
• Add feature to join multiple csy into one,
Building - 979
@hungtran/hungtran-x-qe@1.0.13/ © PR-303 - Mike te Wierik
© @hungtran/hungtran-x-qe@1.0.10 | © PR-286 - Tu Pham
• Added capability to generate Charts using chart.js.
• This allows users to combine previous solutions for Confluence updates with the chart functionality to create their
own reporting dashboards for distribution.
© @hungtran/hungtran-x-ge@1.0.9/ © PR-285 - Mike te Wierik
• Added Perfecto Browser capability
• Browser capability aligns with how Devices are consumed with appropriate files etc.
• Existing users of APPIUM have a minor refactoring update to perform:
• export const APPIUM DEVICES: DeviceMap = { becomes export const APPTULDEVICES: DeviceCentig =
• Existing users of PERFECTO DEVICES have a minor refactoring update to periorm:
• export const PERFECTO_DEVICES: DeviceMap = ( becomes export const PERFECTO DEVICES:
• $0e PR for more details
DeviceConfig = 1
• ® Updated Perfecto docs for both Browser and Device use
Bullding - 0%
NOTE: both Browser and Device for Perfecto are not available from Pipeline execution vet. we are working on it.
A Gradie: Build Error
DeviceConfig = {
® @hungtran/hungtran-x-qe@1.0.8 © PR-284 - Sagar Ahuja
© PR-283 - Sagar Ahuja
• Minor code refactoring for postgresUtil returnQueryl) method
• Added SSH management to Postgres
• Added ssl setting to allow postgres connection for SSH jump boxes:
• Allows user to connect to jump box related execution and allow tests to complete postgres connection.
• Simplified method for Device Application Load time (minlapps load time) | € PR-231 - Mike te Wierik
• Added missing type Promises on Hooks and DataUtil methods
© @hungtran/hungtran-x-ge-cypress@0,2.19/ © PR-12 - Mike te Wierik
• Fix for pipeline issue for Applitools solution
• Updated Docker
• Updated Cypress version
Building - 0%
dependency updates
DeviceConfig = t
® @hungtran/hungtran-x-qe@1.0.4 | © PR-279 - Mike te Wierik
• Fixed an issue with Applitools execution in pipeline - proxy issue
• test tidy
• added performance check for Application Load on device (using Appium)
• Users can do a check for the period between "launch of the application" and "user can interact with ui".
• This allows the time to be captured in milliseconds and improving visibility of SLA/UX information.
• added tests
• added logpert for increasing visibility of performance checks in the log
© PR-277 - Tu Pham
• go wait forClickable and ge wait.forDisplayed both had an issue with implicit waits interfering with timing. This has
• gettext was not allowing users to get "blank" text fields, now it does.
now been addressed
• Test updates
Building - 9%
® PR-277 - Tu Pham
© @hungtran/hungtran-x-ge-cypress@0.2.18/@ PR-10 - Mike te Wierik & Sravan Ramanchi
Sravan Ramanchi found that the implementation of Applitools did not allow the user to control the matchlevel for the
check,
The change implements the ability for user to control the matchLevel if required or it defaults to Layout if not
supplied,
@ @hungtran/hungtran-x-ge@1,0,1/ © PR-276 - Mike te Wierik & Amandeep Sewak
Amandeep Sewak found that the implementation of Test test creation did not work for his project.
Root cause was the Bearer Token that was added to HungTran-X-QE was not allgned with the user of the project.
Updates include;
• update the suite id as needed for either global scope suite ID or singular test file suite id.
adding the capability ko modify the token,
® docs updated accordingly
Bullding - 0%
* PR-277 - Tu Pham
check.
supplied.
Updates include:
• Removes requirement for Iteration column in test data CSVs
• Adds capability to source iteration count from test data CVs
• Provides examples for setting up iteration based tests.
NOTE: You can remove the Iteration column from the CVs as it is not required or used.
® @hungtran/hungtran-x-ge@0.0.181/ © PR-274 - Mike te Wierik
© PR-273 - Sagar Ahuja
© PR-271 - Felix Trinh
1, update to Confluence method removing a - character that was causing issue for users.
2, ge, ul,click addressed an issue with scrolling
• also added variables to scroll to give a more consistent outcome
B, ge wait, forDisplayed added
A, ge,data, get added further variation to the CASH and NUM randomizer methods
@ @hungtran/hungtran-x-ge@0.0.178/® PR-270 - Mike te Wierik, Senthil Selvanayagam & Josh Zhuang
Warning
A Gradie: Build Error
• @hungtran/hungtran-x-qe@1.0.0 | © PR-275 - Mike te Wierik
3. qe.wait.forDisplayed added
1. updated Perfecto props to include sensorinstrumentation capability for Perfecto - Thanks Senthil!
This allows simulation of touch ID on a Perfecto
device. © more information
2. Added "excel to JSON" object and file - thanks Josh!
This solution gives us the ability to import Excel files and use them as JSON, and alternately output JSON objects as
json files.
Excel Example work sheet
The idea is to be able to use entire excel workbooks or sheets like this:
And convert it into a usable JSON object, like this for a single excel worksheet:
Or this for an entire excel workbook:
So that the JSON object can be accessed at runtime like this:
const excelDataSinglesheets any = await qe.files.excelToJSON(path.join(process.cwd(),
// single sheet requires sheet name
const fielchane = excelDataSingleSheet['Client Detail Record' ](2] ('Field Name')
• /tests/_data/sample-xLsx'),
'Client Detail Record')i
Il whole file
const uniqueld = excelDataWholeFile|'Customer Detail Record'][2)['Unique (dentifier')
const excelData)holeFile; any = await ge files.excelToJSON(path.join(process.cwd(), /tests/_data/sample.x/sx'):
de, wait. forDisplayed added
' • /tests/_data/sample xlsx'), 'Client Detail Record');
I| whole file
llexport JSON object to json file for debugging etc.
await ge files.JSONToFile(path.join(process.cwd), :/build/excelToJSON/JSON2jsonSheet.json'), excelDataSingleSheet);
await ge files.JSONToFlle(path.join(process.cwd), :/bulld/excelToJSON/JSON2jsonWorkbook./son'), excelDataWholeFile);
And the data can be used for any delivery of test required,
@hungtran/hungtran-x-geC0,0, 176 |
PR-260 - Mike te Wierits
and
Gnab/hungtran-x-ge00,0,177
- IB team noticed a gap in the ge,browser, setcookies params, so fixed!
@hungtran/hungtran-x-ge@0.0.176
and
I PR-269 - Mike te Wierik
Cnab/hungtran-x-ge@0,0.175
- Test updates
- Updated JAPIUtil to reflect earlier changes
@hungtran/hungtran-x-ge@9.0,173
PR-264 - Sagar Ahuja
Added capability to interact with dynamoDB
@hungtran/hungtran-x-ge@0.0.176 | PR-268 - Mike te Wierik
and
Cnab/hungtran-x-qe@0.0.177
***# @hungtran/hungtran-x-qe@0.0.175
- To access dynamoDB api's, use **qe.b. dynamo. _methodName () _**
- Locate the dynamoDB configuration in the _local. properties_ file and update accordingly
- Test Report displays a table of tests run, chart for visual representation of pass-fail ratio, and a
- Added capability to publish Test Report on to Confluence
test status CSV
- Users can also choose to customise the report per their need
file as an attachment
$ Auto Test Report
@hungtran/hungtran-x-ge@0,0,170
*Narasimha R Lingan identified an issue with the new cs methods where the data may have
intentional "blanks" and the
array would
methods was stripping those as invalid data, So if you had a line in the CS with an in at the created
reduce by one, which was incorrect,
*Leena Pious** identified an issue with screenshot capture which was causing errors with failed test
capture, This is
Building - 0%
A Cradle: Build Error
a Pan linala nt
@hungtran/hungtran-x-qe@0.0.173 | PR-264 - Sagar Ahuja
! Auto Test Report
capture. This is
now addressed.
folder structure
Remaining changes were to align the Master project to the template project with relation to test name,
and data to make support easier.
I PR-253 - Mike te Wierik & Senthil Selvanayagam
config to allow
This PR includes a feature update where the user can no supply the options object as well as the
AgentOptions to be accurately supplied for test instead of relying upon params set in hungtran-x-qe.
Should be backwards compatible with existing api solutions applied in projects.
and naming
New methods added as supplied by Senthil Selvanayagan with some minor refactering fer Typescript-ness
consistency,
M
PR-z03 - sagar Anuja
Test created to check the new methods and showcase the capabilities.
~ Added new methods for CSy
- getsyDataNAR
value as value, Just
- returns the data as an array of MAPs where the map is each row with column as key and row
not 2
iterate through the array for the row you want, understanding that the rows start from o.
Me autox-support.d x
@hungtran/hungtran-x-qe@0.0.169
consistency.
PR-259 - Mike te Wierik
- getSVDataMAP
not 1
- getSVDataJSON
- gave option for no header row as well
want then use the
- returns the data as an array of Objects with "named" items so you can get the array row you
column name directly as an object to return the key value 1.e. 'csvData(1l. firstName will
- Added tests to show examples in the dataUtil_examples. ts
* @hungtran/hungtran-x-ge@0,0.167 | PR-258 - Mike te Wierik
- found extra failures including End of run onComplete error - all resolved
- Outcome, Allure report now gives expected outcomes for:
- fail/pass
- one in retry, then content on front pane for pass, pass has red icon on previously failed
step execution
- fail/fall
- all step data available in the retries pane with enty the failure errer shown on front pane
BREAKING CHANGE - 'ge, project, properties, ts°
Building - 0%
Replaced the following;
A Gradie: Bulld Error
not 1
return the value.
- fail/fail
**typescript
reportsPaths *,/bu1ld/logs/allure/',
disableMochahlooks
true,
disableWebdriverStepsReporting
disableWebdriverScreenshotsReporting
BREAKING CHANGE - "qe. project-properties.ts*
•typescript
disableMochatooks
true,
true,
true,
addConsoleLogs
false,
With a collected object for Allure config:
allure: 1
customP lug inPath
•,/ resources/customAllure/',
true,
true,
true,
nua v pudo
- fall/fail
'typescript
disableMochaHooks
true.
true,
true,
allure: {
customPluginPath
true,
true,
true,
removeSkips
true
® @hungtran/hungtran-x-qe@0.0.166/ © PR-255 - Mike te Wierik
• 19S button click was not "clickable" so had to be handled for the specific occasion where developer had not added
haMbitablall attribute
anyalement tien ene mann
true,
true,
reportsPath: '/build/logs/alture/'
• /resources/customAl lure/*.
true,
true,
true,
true
the "hittable" attribute
© PR-254 - Mike te Wierik
• Android devices were (for some users) throwing an error on getAttribute for 'type' as it is not an available
attribute,
you can ma came crade instantClient from your project altogether as it is no longer a requirement
fix for oracledo for M1 & M2 macs
Building - 0%
A Gradie: Build Error
Miles ta Miarile
true,
disablelebdriverScreenshotsReporting
true,
addConsoleLogs
false,
true
attribute.
* @hungtran/hungtran-x-qe@0.0.162 | @ PR-249 - Mike te Wierik
• fix for click for NUIT ButtonGroupitems
* @hungtran/hungtran-x-ge@0.0.161/© PR-248 - Sagar Ahuja
• fix for postgres connection tear-down issue
• getobjectattribules;
• method updated to collate all Attributes and Properties for Web or Mobile objects into a command for debugging
• added getproperty
* @hungtran/hungtran-x-ge@0,0,159g © PR-245 - Felix Trinh
• fix for pageload issue where intermittent failure was occurring for some users
@hungtran/hungtran-x-ge@0.0.158/ A PR-244 - Leena Pious & Mike te Wierik
true
Oracle Instant Client has been sitting in a lot of repositories for some time.
it is oyer 100MB and only useful for those making queries to Oracle DB.
This build remoyes that resource and allows projects not using Oracle to have no InstantClient locally managed.
When required by the ge dib,oracle commands the solution will download the InstantClient, so it is available.
It can be removed afterwards if required,
Updates to fileUtil - to be fully complete before proceeding to next step.
• added zip so a file or folder can be zipped.
• added unzip so folder can be unzipped.
• added "download from un" to allow any download required by the user
• Updated 'db' object to add instances of 'oracle' & 'postgres
• Added capability to test PostgreSOL database
• this breaking change will impact users who are making do calls across their project already
• please update all references of "ge dio methodName" to "qe.do.oracle.methodNamel)"
A Cradle: Bulld Errar
© @hungtran/hungtran-x-ge@0.0.157|@ PR-243 - Sagar Ahuja
• use "ge db, postgres methodName" to query postgres database
@ @hungtran/hungtran-x-ge@0.0.156/ PR-242 - Mike te Wierik
• retries fixed
• incomplete tests are set to fall
• there was a difference in the NPM packaging and the local HungTran-*-QE master project so we addressed that se its easier
• akips are removed (includes any skips due to teg exclusion or it. skip in mocha)
updated the docker versions used in pipeline
to use paths appropriately as source from the enab/hungtran-x-ge package
• removed ^ from dependencies so that we control what is in use. Versions were being updated automatically causing
some
Building - 0%
some
some
• minor fix for the Allure bat/sh files copy process to ensure that dirs exist before copy
issues with users
• modified afterTest steps to close test more gracefully and moved screenshot to the logFall method.
• added retry example test case so it is available in report example
• modified stepReporter to check if obj method is viable before extracting the class/type information.
driver, execute has unexpected failures with no triage capability do enforcing the use of the method with try/catch.
• A number of cosmetic code fixes for ease of understanding
star did n
na Pan Alabala Al
some
• StepReporter did not have closing step for exception tests, fixed. Also the get Attributes method was throwing some
unhandled errors to logs causing confusion, so that haas been addressed
• Reduced cognitive complexity of the exists method.
• all tests updated to use function() instead of () =>. This is due to recommendation for Mocha testing do utilise the
• removal of skips from logging has been altered to not delete the files in case they are required in the future and a
function() model as it is more stable for Mocha testing.
• removal of then() from click method as it was causing an issue with some use cases in the NUIT components
toggle has been added to enable/disable skip removal
• update to click method and radio method to allow for Mobile interactions properly, Unique issues exists with each OS
• added Mobile attributes retrieval to the getAttributes method to help with debugging mobile.
and locating and managing the issues can be challenging, so...
A Gradie: Build Error
ms- SSE
some
• @hungtran/hungtran-x-qe@0.0.155 | © PR-240 - Mike te Wierik
Added capability for Allure Report to be exported and opened anywhere
• Allure report is zipped upon test completion & saved at the same path where report is generated
• Added platform dependent batch and shell scripts inside the report folder along with a README. ext for instructions to
run them
• Added ge, report,.logEnvironment to capture the appropriate details ONCE only for an execution.
• Addressed an issue with DATAKEY introduced by formatting the key as uppercase, Now reverted.
Addressed an error in the Sten Reporter where shiect attributes were attemnted from exmired abincts
® @hungtran/hungtran-x-ge@0.0.154| © PR-239 - Sagar Ahuja
* @hungtran/hungtran-x-ge@0,0.153 | ® PR-238 - Mike te Wierik
® @hungtran/hungtran-x-ge@0.0.152/© PR-237 - Tu Pham
Enhance and fixing allure report
• There are some known issues;
• If use before/suiteSetup hook, then the first test would be duplicated in allure report
• Allure report is missing steps, links data when the afterEach() hook is present is the suite
Fix the following issues;
NAR-CEL (87 tools)
• AllureReporter, addEnvironment function is having issue, it will overwrite the previous. So create "
• Fix retries tab is now shown
• Delete all result ison files have "status: skipped" to remove SKIPPED test-cases.
environment properties" instead,
• Add solution to trigger plugin to custom Allure Report.
• Perfecto: Updating the FullAppReset requirements to reflect the use case. Perfecto have two different controls for
assentially the same purpose but they do slightly different things and our solution was only using one. Now both are
• Logging to console: tidied up some console logging where it was not required, modified some for clarity, and modified
used appropriately,
1g - 0%
the holean controllina the concale on
O NAR-CEL (97 190ls)
@hungtran/hungtran-x-qe@0.0.153/© PR-238 - Mike te Wierik
• Blur: Error was thrown when trying to get an object that was not avallable, usually after a click and the screen has
the boolean controlling the console on/off,
transitioned quickly, Altered method to use a webelement that exists and that error is handled where required.
Updated the library to use a flag to allow console logs or not dependant upon user inpur.
qe.projectProps.console can be true or false, or a process variable can be passed in the command line, or
PrOCess Any LOG CONSOLE can be set in the config file.
• When false all estep logs and ge, report, log* are suspended.
• When true, the console will print for each @Step, any ge, report. loge lines ete.
| - 0%
• Any console, Log added by a user will not be impacted,
LA PAA ABILAlA AE
• Allure reports are not impacted.
• Spec log will continue to be captured in the log.
• Environment details will continue to be captured in log.
® @hungtran/hungtran-x-ge@0.0.1491 © PR-233 - Mike te Wierik
Added the ability to find the parent object once, then get whatever child objects you like and use them in the standard
geltil methods,
All CEUtil methods now upgraded to take a WebdriverElement object (or string or string array) and the methods handle the
use case for you,
This allows child objects or general objects to be used in multiple functions without re-getting the object.
NOTE: where an object state changes (like after a text input) you may need to re-get an object before using it again as
it may throw stale element exception if not found in the same condition.
® @hungtran/hungtran-x-ge@0.0,148/® PR-234 - Mike & Senthil
• Hide keyboard was not checking is keyboard was active before closing the keyboard, this caused issues with some
In Perfecto so the modifications trapped the issue,
usage
• Perfecto config was conflicting between capabilities options that are unique for the use case (should be handled
@ HungTran-CEL
@hungtran/hungtran-x-qe@0.0.149
PR-233 - Mike te Wierik
qeUtil methods.
use case for you.
usage
better by the W3 consortium, we can't fix everything)
* @hungtran/hungtran-x-ge@0,0,147| © PR-230 - Sagar Ahuja and
© PR-231 - Sagar Ahuja
• Enabled video recording for tests run on Appium and/or Perfecto devices.
• Created two methods startScreenRecording) & stopScreenRecording() to start & stop recording respectively.
> The methods can either be called inside the 'it)' block or 'beforeEach() & afterEachl' hooks.
@ @hungtran/hungtran-x-ge@0.0.145/© PR-229 - Sagar Ahuja
usage
• Fixed Allure Reporter's issue with printing steps in nested order.
• uitilts: captured AllureReporter.endStep() in the exists) method to handle a scenario when the object is not found.
® @hungtran/hungtran-x-qe@0.0.143|® PR-227 - Mike te Wierik
• Capturing process.env values at earliest instance so they can be trimmed and upper/lower cased once instead of
• Updating all object methods to enable dynamic value to be used in the selector.
throughout the code.
o if string is passed, then no change.
• if stringil passed, then retrieved objProp value (via string(0]) then dynamic replacement of occurs
• We also were allowing Element to be passed to some methods, but not all, so altered for that as well. This allows
using string 1)
repeatedly,
users to use a single object in a number of calls to build their own use cases without calling the element got
@ @hungtran/hungtran-x-ge@0.0.142® PR-225 - Tu Pham
• Updated all dependencies to latest available.
• Added "Update dependencies" shell file.
• @hungtran/hungtran-x-ge@0,0.141/® PR-224 - Mike te Wierik
pentecto cont.te allow control ly users to susal. or not supple ariable a 9M-or. (92 lok)
® @hungtran/hungtran-x-qe@0.0.147I® PR-230 - Sagar Ahuja and
using string(1]
repeatedly.
• browserutil.ts; ensure any checke to the result of the driver.url outcome. This ensures smoother flow from navigation
• perfecto.conf.ts; allow control by users to supply or not supply variables as required.
• hooksUtilts: updated afterTest/afterSuite to end a falled test appropriately.
to screen use,
• projectProps ts: add fullAppRest as a controllable toggle for user
reportutilts; altered the method flow to accurately end the step that is created
• stepReporterts; added console log for Hook detall for assisting with console log analysis
A Gradie: Build Error
• NAM CEL (87 100le)
using string 1]
to screen use.
® @hungtran/hungtran-x-ge@0.0.140 / © PR-221 - Mike te Wierik
• Fixed the Allure results/reports path so users can configure their output location easier.
• Fixed the Screenshots for Allure reports so that they are captured more elegantly in the report.
• Updated walt in the isDisplayed method to use supplied element if already in use (instead of getting it "fresh" every
• Updated dependency management to in the future have less impact to projects usling the hungtran-x-ge depencency.
• Updated scroll ToView to ensure object is displayed after the scroll to reduce script errors.
time),
• Updated tests where required,
19 - 9%
using string(1)
® @hungtran/hungtran-x-ge@0.0.139/ © PR-200 - Tu Pham
© PR-220 - Tu Pham
Perfecto Multiple Devices execution.
Mou can now run the same test across multiple devices at the same time, increasing your coverage and decreasing test
execution times,
9 - 0%
The only change required for the user is to add multiple comma seperated values to the command.
O NAIR-CEL (37 tools)
sa Tan Albala nt
M
repeateary.
time).
You can also mix and match phone OS so there is no restriction on choices, just ensure that the device is available in
your Períecto solution for your team and the detalls are correct in the perfectobevices. ts file in your project.
Before;
DEVICE-APad10 RUNTYPE perfecte TARGET=LOCaL DATAKEY-ST wdio. /config/conf.perfecto.ts
Now for multiple deyices;
Perfecto Reboot Devices Example
Example added for users to maintain their solution for test in Perfecto by running a maintenance script that will reboot
02 NAS-CEL
(37 tools)
Q
Đ PR-220 - Tu Pham
execution times.
Before:
devices,
For any test where you run for a devices in Perfecto, if you run the following line it will reboot the device.
await driver, executescript ( mobile: handset: reboot', (1}l):
From © Perfecto;
Reboots the device and returns it to the unlocked state. Performed by software reset for Android and iOS devices.
up in test and Perfecto recommended this solution to solve the issue.
There are other functions we will add over time as required by the teams however we have found devices that are playing
* @hungtran/hungtran-x-qe@0.0,138/® PR-200 - Tu Pham
A Gradie: Build Error
Ở NAR -CEL (87 100l2)
devices.
From © Perfecto:
Updated project to use single lodash. merge throughout instead of custom method.
® PR-211 - Mike te Wierik
Added the ability for users to adjust their browser switches based on the comprehensive list
found © here,
Users now supply an array of strings in qe project. properties. ts like below:
browser; s
switchess 1
'--no-default-browser-check',
-no-first-run',
1g - 9%
• NAR-CEL (87 tools)
Q
D
You can now run the same test across multiple devices at the same time, increasing your coverage and decreasing tost
found © here.
browser: 4
switches: 1
'--no-sandbox®
'--no-first-run',
11 add as many or aas little as you like
Added two methods, to allow for objects to be displayed before continuing test with allowance for custom wait time.
Allowed for setur and click, the idea is that the action and the "next object" are tied together so that when the test
procarade that men in in the correct state without extra codinator at mie let later enter natter n
browser: {
switches: [
'—no-first-run',
•—no-sandbox'
proceeds the screen is in the correct state without extra coding to customize every click or seturl pattern.
® @hungtran/hungtran-x-ge@0.0.137/© PR-196 - Sagar Ahuja
TSDoc refactoring - allows visibility in the interface/Type file of the purpose of the function allowing transparency of
functionality of method when coding,
* @hungtran/hungtran-x-ge@0.0,136g © PR-185 - Mike te Wierik
The Perfecto AVD execution Update!
WARNING; This version requires update of Node in your local to v16 or up.
Lots of functionality from dependencies has updated and this update captures them all and some triggered updates to the
© HungTran-CEL
M
browser: (
'—-no-sandbox'
'-no-first-run',
node version in use.
• Updated all dependencies to latest
• Added Global Agent solution to apply only on Windows environments allowing the Perfecto solution to work correctly
• Updated Docker images to allow for required node versions and proxy state
from AURDEY domain Windows AVDs
• Added '--ignore-certificate-errors' and '--deny-permission-prompts' to allow smoother running for user execution in
• Addod trim() to address potential issues with strings coming from user supplied process.env.* values
• Added wd/hub' to Appium config to ensure smooth connection in new dependency version
HungTran environment
• Added Layout to Perfecto devices so users can set the correct portrait/landscape (orientation) state for their
• Updated Perfecto to use hitps path
execution
• Updated Perfecto for Windows to use appropriate proxy information
• Updated test solution so that tests can be run via te instead of ja, thereby removing the need for build stage for
individual test updates,
• Updated Ally solution to report in more detail and log in more detail allowing developers and testers to be more
• Build is now only required in test projects where a change happens outside the test files.
informed
• apitil updated to add error handling so that logged outcomes are in more detail and appropriate to step failure.
• Applitools util updated to appropriately exit on failure
• Updated Quke solution to allow object and data use more efficiently by testers in their Cucumber steps
• fixed the @Step reporter to accurately capture the object data from devices
• added hideKeyboard - useful for steps where text has been entered but objects are not visible because the keyboard on
• added focusObject - useful for ensuring following step is interacting with the correct object
• fixed missing variable from type for setUri so that users can supply a timeout for the setUrl process
the device is still active
Added "sanitizePath" to filesUtil to address issues with Windows paths as the solution has primarily been developed and
delivered for MacOS up until recently,
Addressed paths throughout the framework,
Paths can now be modified at runtime dependant upon the execution OS automatically,
Potential breaking change for users though. Transparency of their use of paths is unclear,
@ PR-190 - Mike te Wierik
19 - 0%
perfecto confia: Debua note for requ
and device to farther enable debunaina
perfecto config: Debug note for required app name and device to further enable debugging
iniObiProps; now not async as it was having a race condition with other generic library loads
console. log; added await where appropriate throughout
this,ge testFlleName: updated regex so it caters for Windows paths supplied
alement type and class if available, Users will see ([object Object)) but for types that have not be clearly defined and
@Step: WebElement parameters were not printing useful information - [lobject Objecti) - so modified it to print the web
are non-generic
@Step: allure-is end Step warning in dog - investigated issue and found that we are unable to address appropriately due
A Gradie: Bulld Error
© HungTran-CEL
a Pan lansala nt
• @hungtran/hungtran-x-ge@0.0.135 | © PR-185 - Mike te Wierik
to dependency libraries not exposing the right information. Raised "feature" request with Allure team and is in
progress. Once resolved will apply appropriate change to our to address the log issue.
SupportUtil: added isLinux and isMac to assist with users managing execution differences for test issues on different
operating systems, primarily Jenkins,
isCheckbox; simplified check
Solution was not executing Launch Darkly tests as expected because of proxy
related configuration issues.
sA Pan Albala nt
Library we were using had no configurable proxy information.
Library has changed to use a different solution that captures the proxy information
correctly and implements it in the
requests, leading to appropriate results.
® @hungtran/hungtran-x-ge@0.0.134J © PR-187 - NABConnect team
Updating base project to allow Grid for Edge Browser execution
© PR-198 - Thi Thanh Thao Nguyen
Added forAnotherPageLoad in wait util.
9 - 26% Copying resources to the output folder
a teet evamble that neinn thie finetial
• HungTran-CEL
•A PAn ABILalA al
Added test example that using this function.
Some quick fixes added to the master:
• ~ disable-blink-features added to browser config to allow for HungTran security options for SSO and testing
• asiou fix to prevent "words" from being created by the randomizer. See the NABC team if you need more information ;)
• added 4f (Iresult, passed) to AfterStep hook so that screenshots are only taken on fall.
• replaced usage of @cucumber/cucumber with more appropriate @wdio/cucumber-framework
@ @hungtran/hungtran-x-ge-cypress@0,2.13
/ © PR-2 - Linh Le Tran Thuy
Added new library for analytics testing for Cypress, Accessed via qe-analytics. Documentation to follow.
® PR-3 - Duc Le
delivered for MacOS up until recently.
Added "sanitizePath" to filesUtil to address issues with Windows paths as the solution has primarily been developed and
Paths can now be modified at runtime dependant upon the execution OS automatically.
Addressed paths throughout the framework.
Potential breaking change for users though. Transparency of their use of paths is unclear...
® @hungtran/hungtran-x-ge-cypress@0.2.13/® PR-2 - Linh Le Tran Thuy
@ PR-3 - Duc Le
Updated a range of methods in UlUtil to reduce unwanted timeout issues by streamlining the ul methods.
NOTE: Template updated with now test samples
@ @hungtran/hungtran-x-qe@0.0,131/ © PR-182 - Mike te Wierik
Test integration;
• Added new capability for Users to automatically add tests runs to Test.
@Test integration:
• Solution requires:
• Project id:
• added to the ge project properties ts file for TestProjectiD as a number variable:
• found in the un of the Test project in browser: https://qtest.trs.aus.thenational. com/p/**804/portaV
Example: TestProject ID: 894
• Test Suite ID
• added to the Config file to be executed using process.env.QTEST_SUITE ID.
* found in the and of the url on any open Test Suite in the Test execution Module of the applic
Example: process, eny. 9TEST-SUITELTD = 1234
© HungTran-CEL
Q
Me autox-support.d x
© PR-3 - Duc Le
Test integration:
Example: process. env.QTEST_SUITE_ID = 1234
Example:
• Solution evaluates if the project id has been supplied before doing any Qtest work, then if true, checks for suite id.
https://qtest.trs.aus.thenational. com/p/804/portal/project#tab=testexecution&object-6&1d=**1234**
Then if true it will do either of the following:
o for existing Olest tests
• if already existing in the suite, creates a new run record
• if the test is not in the suite, adds to suite and creates a run record
o where a Otest test is not found
• creates a test artifact in the Test Design Module under 'Created via AP!' folder
• creates a run record
adds the new test to the Suite
• Solution assumes test names are unique, so if a second (or more) test case is found with the same name it will ignore
CAVEAT:
This can be an issue because users have duplicated tests without amending the name and then the suite will not have
it,
9 - 26% Copying resources to the output folder
A Grade: Build Error
R
it.
the required tests,
NOTE:
Where a test name is the same it is ambiguous in purpose and does not reflect good testing methodology.
HungTran-*-OE users are required to identity tests in a clear and concise way.
Additional changes;
• minor fix to verifyText, issue resolved where we were not using the detailed solution we built for getting text from
•remoyed the need for process en.SUITE ID in every config file. Solution now self resolves the unique id for the
objects
added isNumber() where a string can be evaluated if the characters supplied are numerical
execution instance,
• HungTran-CEL
it.
NOTE:
• added "dev" setup to easily work with the repo to add new functionality
© @hungtran/hungtran-x-ge@0.0.130/ © PR-181 - Mike te Wierik
Now when adding steps you can use the following syntax to use the variables provided to your method in your step
description,
Previous method of using tilde - has been deprecated in favour of $*) syntax where the Wis number of the
This allows use of any parameter in any order for the @Step description.
variable (left to night, starting from 1) that you want to use.
Preyious example;
matchesText (obiSelector string, txt?a string, caseSensitive? boolean):
@Step('Return boolean if the object n expected text ~ matches the actual") public asyne
Promise<boolean>
© HungTran-CEL
NOTE:
description.
Previous example:
matches Text (objSelector: string, txt?: string, caseSensitive?: boolean): Promise<booleans t
produced;
#smatches Text (ob)Selector, txt, caseSensitive)
10-10) STEP | Return boolean if the object [first) expected text (Strawberry) matches the actual o
NOw:
produces;
HungTran-CEL
execuuon mistlice.
produced:
Now:
produces:
Additional:
• Updates to all package dependencies
• issue where users needed to add libraries to the local custom.d.ts has been fixed. Was presenting as a fail on build
• @Step updates throughout the library
• added the ability to capture a screenshot with a filename or a randomised filename.
for lodash-merge.
• example test for how Cucumber syntax can be used in Mocha to achieve the outcome required without the Cucumber
Scripts/Steps overhead,
® @hungtran/hungtran-x-ge@0.0,129
Report update is here!
Big thanks to the PR approvers and to Devon Zdrinie for identifying the shortcomings of the reporting in Allure and
contributing ideas code research and discussions to getting it into very good shape.
Any method/function can have the decorator @Step('Step description") added to "wrap" your function/methed for easy
readability,
Additionally, if your method has variables, you can add ~ (tilde character) which will replace the tilde with the
parameter at runtime leading to better step reporting Example:
@Step Return boolean if the object ~ expected text ~ matches the actual?)
public asyna
0 - 26% Copying resources to the outpot toler
Now:
readability.
Produces console logs like
And Allure reports this:
NOTE; When you @Stepl) a mathed, you need to ensure you have added the following to your tscontig.ison in the compiler
9 - 26% Copying respurces to the eutput falder
options;
options:
"experimentalDecorators": true, "emitDecoratorMetadata": true,
in the
The level of reporting in the Allure report via the @Step wrapper is up to you to control using the following variables
disablellebdriverScreenshotsReporting?: boolean; addConsoleLogs?: boolean;
ge project,properties:disableMochaHooks?: boolean; disableWebdriverStepsReporting?: boolean;
This full update also contains:
© PR-175
Added stepReporter decorator,
Updated some classes step usage to use the step reporter
hooks you can add qe. hooks whateverl) to your own Before/After hooke so you still get the HungTran-X-QE behaviour and can
Updated hooks so the solution for hooks is available in test for users via qe.hooks. This means when you are updating
axpand with your own capability (Devon Zdrinis & Venkatesh that was a long time coming for you)
adding DE_FRAMEWORK fix because downstream project could not utilse the variables correctly. Anna T Dang & Xuyen
Tran
please advise your users that this build ahould be sale for upgrade
A DO 176
HungTran-CEL
finatchesText (obj Selector, txt, caseSensitive)
10-101 STEP | Return boolean if the object [first) expected text [Strawberry) matches the actual •
Tran
© PR-176
Persistent issue still exists with capturing screenshot of single object and attaching to report.
Issues persisted in Attached Screen shots and the display of errors within the reports.
Added more hooks to help flesh out reporting.
Perfecto timeout was being used inappropriately.
Fixed issue raised by Minh Hung Tra Vo where the Mocha Timeout was being incorrectly set by the solution and the
Users will find better performance if they set the qe,project.properties.ts value for mochaTimeout for example
mocheTimeout: 90000
Added functionality to seturl to allow users to add a wait timeout for the url to resolve for Thanh Trung Nguyen.
fixed introduced issue with the boolean return for hasPageTitle method
@ PR-178
files colours for logging
added steps for more methods
updated setURL to trap error more effectively and to use the supplied time to resolve url appropriately
Fixed the retry messaging so that it was only on retry
updated step data to use supplied parameters in the step description through use of - and replace
© HungTran-CEL
a Pan Altain al
Tran
© PR-178
updated hard coded timeout variables (eg. 10000 millis) to use the qe,projectprops wait variables instead.
Impact to the qe.allData map:
will only be for the testname.ST.iterator, not any other rows. This is to minimise the map size at run time to improve
data is now completely tied to the process.env.DATAKEY supplied, so if your DATAKEY is ST, all the data from the CSVs
execution memory. Previously it was all rows from every data CSV.
This is really important as teams expand their test coverage and datasets start to get more complex and larger.
® @hungtran/hungtran-x-ge@0.0.126/© PR-175 - Devon drinis
implementation they have active and worked hard on getting alignment between the two reports.
Devon found that the NABC experience with the Allure report was not of the same standard they were used to from the Java
The solution now has a similar ability to TestNG where you can Annotate/Decorate your methods used in tests, and they
will group logged items together forming a more readable report.
adding more value during troubleshooting of tests for the user.
Additionally, elements were added to the reporting mechanism to allow easier triage of the reporta from Allure thereby
@hungtran/hungtran-x-qe@0.0.125/ ® PR-173 - Felix Trinh
Users require the ability to load multiple object properties files in order to control test flows and keep object files
themselyes orgnised and useful with low duplication,
B - 26% Copying resources to the output falder
Now, instead of:
ge-data. initobjProps ('objectFile');
you can supply multiple files:
qe.data. initObjProps('objectFile', 'anotherObjectFile', 'allThe0therCoolObjects');
Or a more realistic example:
qe.data. initObjProps('globalObjects', 'objectsForTheseTests');
DISCLAIMER:
Each "key" still would need to be unique, so if 'globalObjects' contains an object with the same key as '
objectsForTheseTests' then the second file variable will over-write the first file variable.
@hungtran/hungtran-x-ge@0.0.124
© PR 169 - Mike te Wierik
@ PR 170 - Mike te Wierik
BREAKING CHANGE 1:
CELibrary has been renamed I@ELibrary to align with the fact it is an interface.
to support that we also modified getLibraryinstance to getoELibrary.
This means in your project you will need to find and replace (carefully) all usage of Library with I0ELlbrary and
Example Error;
tests/nonUI/txnUt1l_test,ts:1:30 - error TS2724: '"@hungtran/hungtran-x-ge"' has no exported member named
'DELibrary', Did you mean 'IOELibrary'?
4 import 4 getLibraryInstance, OELibrary & from '@hungtran/hungtran-x-ge';
and
HungTran-CEL
Example Error:
and
"getLibraryInstance'.
tests/nonUI/txnUtil_test.ts:1:10 - error TS2305: Module '"@hungtran/hungtran-x-qe"' has no exported member
To fix, navigate to the file and change this:
let ge: ELibrary;
ge = getLibraryinstance);
To this;
Import 4 getOELibrary, IQELibrary } from '@hungtran/hungtran-x-qe';
***typescript
ge = getoELibrary();
Update to go project properties is to remove the need for flags for allyEnabled, dbEnabled and diagnostics.
BREAKING CHANGE 2:
In use the methods are so specific that they do not require a flage to be enabled or disabled and this should be handled
by the users as they code,
You will see an error like this:
let qe: QELibrary;
To this:
"typescript
"IProjectProps' •
Object literal may only specify known properties, and 'allyEnabled' does not exist in type
28 allyEnabled: true,
Just remove the line/s from your qe.project.properties.ts, they are no longer required.
Added
• Added couple of useful functions for mobile and moved the mobile gestures capabilities to qe. gestures so they are
• Added another Diagnostics tool to generate a Lighthouse report for a given point in your testing. This can be used
easier to use in test.
after each URL get or submit of a form to give metrics on your customer experience.
• Files are generated into build/logs/diagnostics
• Command to use is await qe diagnostics.reportLighthouseMetrics('page", 'type') where page is whatever
you like
to create a unique report and type is either pageLoad or snapshot where pageLoad is for full page load
diagnostics and snapshot is used within the page interactions.
All files, packages, dependencies and references to Cypress from the HungTran-X-DE project as it has all moved
Remoyed
to © here as hungtran-x-ge-cypress
© @hungtran/hungtran-x-ge-cypress v. 0.2.9
® NEW REPO - Mike te Wierik
For a long time users have had issues with working efficiently on the HungTran-X-QE project due to unrelated dependencies
9 - 26% Copying respurces to the output folder
© HungTran-CEL
ge - getueLibrary():
'IProjectProps' •
Added
emoved
blocking their work or, in the case of Cypress, recreating files and folders where they are not required due to users
inexperience with the Cypress product,
To reduce complexity i have seperated the Cypress solution into its own project for ongoing change and maintenance.
HungTran-*-OE streams of work going forward,
This allows us to concentrate change on the appropriate project area and reduce user complexity for managing the
Will be getting some individuals to try the new packages to double verify use case in execution.
Use of the HungTran-X-OE-Cypress solution remains the same, no technical changes to the solution for test exist however I
Removed
Cypress template repo has had a refresh to allow users to develop tests in a standalone or integrated project.
® @hungtran/hungtran-x-ge@0.0.122
© PR 167 - Mike te Wierik
Strong contribution from the HungTran Internet Banking team to get this implemented.
Added Diagnostics capability. ® More information here
clearing the filed before entering the text with the result that the field would aggregate text strings.
Multiple changes to the Ul Util for the SetText method to address issues users were having with the setText method not
Modified clearText based on the solution to ensure same purpose achieved.
Changes to SetText to address user issues,
Minor updates to allow Perfecto users to execute on multiple devices at the same time thus allowing comprehensive
regression rather than single execution mode.
devices, Other changes may be required to accommodate.
Solution remains untested at this point. Single device testing is 100% still ok, Just havent tried with multiple
Test fixes for Perfecto examples
M
Fix for Selenium Grid users.
Adding Cucumber tests to pipeline.
Ensured automated run of PR build. Manual trigger for Branch.
© @hungtran/hungtran-x-ge@0.0.115
® PR 158 - Mike te Wierik
User required ability to add commas in the test data, however the default capability of the solution splits on commas to
return the data map,
is, elephant, "mouse, hamster", camel would return three values, not four.
Modified the solution to "skip" split on any commas where they are contained in a Quotes set,
Then we clean the string so the "mouse, hamster" value returns for the user as nouse, hamster with no visible
quotes,
Me anticipate an issue where user requires quotes to not be cleared : (
Howeyer, this is an endless mineflaid of sub issues and this addresses the major user concern.
® @hungtran/hungtran-x-ge@0,0,114
* PR 155 - Thi Thanh Thao Nguyen
• HungTran-CEL
quotes.
@hungtran/hungtran-x-qe@0.0.114
Moved the "find by label" methods to the uitil to allow all users (mocha and cucumber) to utilise the methods.
Updates to the Cucumber library allowing more methods to be available for cucumber users via the gherkin steps provided.
Migration of all methods using the is & path pm packages to a single fileUtil class allowing easy re-use of the created
methods and expansion.
Methods include:
Methods that were previously in dataUtil have been moved and some renamed as well to enforce consistency of use.
export interface Ifileutil ‹
addDirectory: (path: string) = Promisesvold>;
exists; (dirPath: string) = Promise<boolean>;
getfileContent: (filePath: string) = Promise«string»;
deleteDirectory: (dirPath: string) = Promise<void>;
getlatestfiles (downloadDirs string) = Promisesstring>;
getAl (MatchingFilesPaths: (folderPaths string, fileNane: string, firstMatch?: boolean) =
getMatchingFilesPaths (folderPath: string, fileNane: string) = Promise<string»:
Promise<string|)>;
getDownloadsDirectoryPaths () = Promise<string»
getALIFilePaths; (folderPath: string, ext?: string) = Promisesstringll»:
10 - 26% Copying respurces to the output falder
A Gradle: Bulld Error
MAB-CEL
Promise<string(l>;
getAllFilePaths: (folderPath: string,
ext?: string) = Promise<string(l>;
© PR 144 - Chatura Samarappulige
a PR needs to be approved and merged,
This version brings pipeline testing to the master repo allowing users to have qualifieed branches automatically before
Just WDIO Mocha for now but Cypress and WDIO Cucumber to follow.
@ @hungtran/hungtran-x-ge-cypress v. 0,1.6₽₽**
FilleUtils update! Moved the various methods for file and directory interaction to one library so they can be easily
HungTran-CEL
referred to.
Let us know if you want more options so we can grow the library.
@hungtran/hungtran-x-ge@0.0.109
* PR 152 - Sagar Ahuja
Added SetSecureText
• allows for passwords etc. not to be captured in logging or reporting giving users some extra comfort that their values
are not shared to public repos or reports.
® PR 150 - Mike te Wierik
Perfecto Support team made a recommendation for us to separate our IOS config from our Android.
The solution is designed in such a way that we can provide both param sets at run time regardless of the OS required
however in practice it confuses support staff and sends them after red-herrings instead of addressing the actual issues.
but with only what was required.
Fix was to contain the required items for IOS and Android in an if switch to allow the config to still naturally form
Recent DBUtil changes highlighted issues with the use of the DB resource files and folder paths for different teams.
This change adds some robustness to the solution so the files and folders are checked before the DB solution comes into
play
allowing users to address their issues from a file perspective instead of erroneously making it about DB solution.
© PR 138 - Devon Zdrinis
Aplutil update:
• Updated each request to not fail based on failure responses from the api to allow for negative and positive testing (
• Standardising the test data set up to follow similar structure as esv data so it's not all managed within a spec file
• Tests updated to directly "require" the json files instead of managing paths or transforms of the file data.
validateStatus)
Additional changes;
• getFile() added to dataltil, so any file can be retrieved at runtime
• ESlint updates
• problem exists with intermittent text value retrieval from getText - truncated text string. Attempting to allow for
© HungTran-CEL
O PR 141 - Mike te Wierik
play
ApiUtil update:
the issue with tab character for browser. Changes implemented, but we need to keep an eye on this issue over time
• setTexti) updated in uíUtil
• selecti updated in uiUtil
® @hungtran/hungtran-x-ge-cypress v. 0.1.4-==-
@ @hungtran/hungtran-x-ge-selenium-server@0.0.15
This change primarily impacts WDIO with Cucumber: Relevant PR:
© https://github.aus.thenational.com/HungTran-X/hungtran-x-ge/pull/136
Modifications in this build are for the Cucumber Steps, adding a few more statements like for Checkbox and Select from
lists and improving some of the base Ultil methods,-...
@ @hungtran/hungtran-x-ge@0.0,104
Launch Darkly is now avallable in WDIO with Moche thanks to Sagar,
Enjoy turning toggles on and oft with a simple to use library that should enable your testing to thorougnly confuse your
developers and delight your Leads,
9 - 26% Copying resources to the output folder
A Gradle: Bulld Error
HungTran-CEL
© @hungtran/hungtran-x-qe@0.0.106
Features:
Turn toggles off or on - confirms the toggle is changed as part of the switchGet
toggle statesGet all toggles for an
organisation - enabling you to further enhance test through transparency of the
toggles available without the
requirement of access to the LaunchDarkly Ul (or the licensing it requires)
Solution requires an organisation with an API key available, so see your teams
DevOps gurus for the keys to the Launch
Darkly capability.
® @hungtran/hungtran-x-ge@0,0.103
Thanks Thanh Trung Nguyen for finding a hole in the bucket!
Now patched in this build. The Devtools setup has now got the following flags set;
lordisable-gpu,
Condisable-web-security,
Condisable-dey-shm-usage,
Dorno-sandbox,
Be aware that this might impact your testing in a positive or negative way for browser, so if you need to modify them
" nrignore-certificate-errors'
locally in Mour confin plence coulem the full liet of flage cat in
D
•-disable-gpu,
'-no-sandbox,
'-disable-dev-shm-usage,
locally in your config, please review the full list of flags set in
ge/blob/975f2868ce17d4f9aa3ef29db0700a3bbe20df4a/packages/hungtran-x-qe/config/browser/browser.conf.ts#L28
Trung please update your package.json to receive the benefit
1102 included a change to setText where the supplied value, if null, will skip the step
instead of failing the step
This helps test execution by speeding through forms where no data is supplied for a
because no data is supplied.
particular input it will skip the
Thanks Devon for identifying and fixing that!
object interaction altogether!
Only impacts MDIO projects
Kavitha identified an issue with Perfecto tests not showing results properly in Perfecto interface and some errors
• HungTran-CEL
"-no-sandbox,
© https://github.aus.thenational.com/HungTran-X/hungtran-x-
for TestStart and TestStop for the Perfecto reporter. This was due to the user project over-writing the default Before
action in the QESharedConfig. Now fixed!
PR is here for those interested:
object gets. No impact is suspected except to the HungTran team.
Devon did some extra work on the dynamic object get, so just a minor update in this release to improve the dynamic
Thanks Devon drinis!
Now version impact W/DIO projects only.Change is from Felle who loves Wait so much he developed a class for it.
® @hungtran/hungtran-x-ge@0.0.99
See here for more information: @ https://github.aus.thenational.com/HungTran-X/hungtran-x-qe/pull/124
The change is required to allow both API and non-API tests to use the same outcomes for timed wait periods allowing for
the wonderful performance of HungTran applications
We have also deprecated the ge, timeouts which no one was using and was created to support a way of working related to
9 - 26% Copying resources to the output folder
© HungTran-CEL
•n Ten Alabala al
© @hungtran/hungtran-x-qe@0.0.100
java that is just not required in TS/JS.
Thanks Felix Trinh!
This has changes that impact both Mocha and Cucumber versions of WDIO.
For Mocha: Fixes Kavi and Robert issue faced above. Essentially a global property was being used for any WDIO so
we segregated the use case so its only called for Cucumber use.
For Cucumber:
Seperated the config so the config is only called on specific use case of Cucumber
Updated syntax for the Given/When/Then to simplify usage
Added further hooks to enable testing
migrated any methods that were not unique to use the UlUtil methods instead
modified the steps files so the functions are organised by Actions or Checks to simplify editing
Added some more functions to UlUtil so they are generally avallable
updated ge browser, setunil) to have a default wait for ready state of the retuned page
added verify for selected and not._selected
added a number of cookie handlers
Big thanks to Sager for refactoring a lot of the Cucumber fles to make them both easier te maintain and use as e
consumer,
Xuyen Hoa Tarakkumar these changes will directly impact your project so please let us know it you would like an
individual malkthrough.
I nanks rex innn:
@hungtran/hungtran-x-qe@0.0.98
consumer.
queries from windows has also been addressed.
Chella noticed some issues with the DB util for the map of query valus, so that has been addressed and running DB
Thanks Chella!
requiring the Download File feature added in v94,
The solution was missing an await! So I added them! Update your version when you can, it will only impact those
@ @hungtran/hungtran-x-ge-cypress v. 0.1.2----
NOTE: Cypress only has dependency updates.
hungtran-x-ge changes are;
Kayl has added "download file" capability. This allows for a selector to be passed to the method and for the
download to happen and be verified complete before moving to next step in test,
the dataTypes. The numbers were being seen as a valid datatypes but not triggering the appropriate response with the
Victor has updated the data provider to close off an error with inappropriate values (numbers) being provided to
data get,
HungTran-CEL
data get.
• @hungtran/hungtran-x-ge@0.0.91
still
Changes for Cypress are minimal, some documentation and dependency updates. I would recommend though that those
using CONXAUTO to update to latest hungtran-x-qe-cypress package as I will actively be closing that repository in the near
future,
For a list of the projects using CONXAUTO please see this link:
g=%22%40conxauto%2Fconxauto_cypress%22+filename%3Apackage.json&type=Code
© https://github.aus.thenational.com/search?
ATIB projects mostly Sivalakshmi Kunal
Changes that impact hungtran-x-ge for wdio and quke:
Devon fixed a "sometimes working" checkbox method so it works every time as
expected, She also added some other
Devon added the ability to use a dynamic object selector, so if you have an object
checks to allow for identiying checkbox ete.
that requires an update in the
19 - 26% Copying resus to the out one
alector hafare lanatilar A grade: Bulld Error
bie ie the channa far.
NO NAR-CEL
* @hungtran/hungtran-x-qe-cypress v. 0.1.1....
still
future.
selector before locating on screen, this is the change for you!
Felix fixed the Cucumber reporting so we have constant cucumber reports opening
every run • Xuyen you will be
happy to see that I am sure
Sagar has cleaned up the hooks and is doing some documentation there so they will
team. The change here seperates the hooks from the config file making support and
be more easily understood by the
maintenance activities to be more
defined and allow for further growth in the hooks without any impact to the config.
Thanks team for all the hard work.
@ @hungtran/hungtran-x-ge@0.0.87
Impacts WDIO Cucumber and WDIO Moche versions only
for package,ison also added for easy "copy that because it works" situations.
den Van Den Driesen has given us the capability to create a TVT log enabling COC delivery. Test example and Script
Example will be added to the Mocha and Cucumber templates as soon as possible.
Thanks Jan!
8 - 26% Copying respurces to the output folder
@ @hungtran/hungtran-x-ge@0,0,84
@hungtran/hungtran-x-qe@0.0.84
Changes impact HungTran-X-QE WDIO for Mocha and Cucumber
hungtran-x-ge files in the support/provider if you require more information.
Victor has given us the ability to get randomize strings, datas, numbers, cash amounts and more. Please review the
thanks Vic!
Changes impact HungTran-X-QE WDIO for Mocha only
Kevi has updated the Allure reporting feature so there is better data in the reports allowing for easier step
discovery and root cause analysis for debug.
Changes impact HungTran-X-QE WDIO for Mocha and introduce Cucumber(Quke)
BREAKING CHANGE
the naming throughout to reflect @ELibrary for where you access the methods etc and EConfig is strictly just the WDIO
Throughout the repo we were using the term @EConfig to describe both the configuration and the libraries. I have adjust
config items,
Ouke is now added;
meetings and changes 1 will be making over the next few weeks to reduce some of the code duplication, and there are a
This first iteration of the solution includes the ability to create tests using the provided syntax. There are some
Folder A Gracie: Build Enor
MAlAAMERA
contig items.
Quke is now added:
very important at this time.
lot of methods provided that are in an untested state, so providing example tests and Gherkin files as examples will be
Changes only impact WDIO w/Moche version.
Changes are:
team members requested Applitois to be able to complete visual check by "region".
This means you can pass an object in the check and ensure the it is represented from run to run in the same wey. This
are clear; For an embedded MiniApp you can verify just the specific MinlApp within a multi displayed miniApp shell -
can be as big as the entire «body» all the way through to a sp». The benefits of this in the MiniApp delivery space
thanks Xuyen for chasing
Typedogs added for the Uiltil class allowing some transparency into the methods via intellisense - thanks Kavil
Intercept service implementation allowing for the testing of network traffic and data - thanks Balall
Let me know if you would like more details.
MAJOR PIPELINE ISSUE WITH BUILDS SO THE NUMBERS JUMPED DRAMATICALLY BEFORE WE FIXED IT.
® @hungtran/hungtran-x-ge@0,0,56
i 6% Copying es to the enter
Phannes are:
4 Gradle: Bulld Error
© @hungtran/hungtran-x-qe@0.0.56
Performance metrics for User Experience Timing is now output to CSV instead of to
*Jog file. This allows for easy
transition of data from file to graphing tools like Excel for analysis of user
experience modelling - thanks
Balaji! Balaji can show us the test, the resulting file and how we are using the data to
analyse our
Shell script to create your project! So Shilpa has given us a script we can run from
customer expectations.
within an existing local project to
pull the required items from a template project. She will hopefully showcase that in
next session.
@ @hungtran/hungtran-x-ge@0.0.44
This version impacts WDIO w/mocha only - please update your projects as you require.
Changes are;
browser in method before proceeding, This addresses and lssue in the Mobile execution for Verify methods.
waitForPageLoad was running for device however the method is specifically for browser only, Change altered to confirm
Quickstart execution guide has been added for local execution.
9 - 26% Copying resources to the output folder
Me
@NABC - Shruthl Devon please ensure the new build works for your NABC_WDIO project
© @hungtran/hungtran-x-ge@0.0,43
Impacts only the WDIO moche build version,
Update to tests for API to proyide examples to users and functional outcomes. Thanks Vietor
Update to Exists method to include extra verification before returning a boolean Thanks Leena
Update to DEVICES management allowing users to set devices for Perfecte and Applum at the lest team level (not
an framework) and can be modified at runtime or as required by test. Thanks Kavi
embedded
Update to Ally test to prove capability is available and executable for WDIO - thanks Devon
@hungtran/hungtran-x-qe@0.0.43
Good team work all, thank you for your contributions!
project
Impacts WDIO version only.
Added Edge browser capability (in version 0.0.40) - NOTE: requires testing in
pipeline and Grid solutions still -
Changed the device management for Perfecto and Applum so that the testers can
sitting with Shruthi
add remove devices in the environment
directory of their project instead of it being managed in the framework. This was a
really good change reducing quite a
Added documentation for the Devices in the read me files - thanks Kavi!
bit of code and simplifying the consumer use case.
@ @hungtran/hungtran-x-qe@0.0,31
Lonna has added a new method to the verify list; venly ext.
For tha funationalitu of TArt MATCH A Cradle: Bulld Error
nt Co
® @hungtran/hungtran-x-ge@0.0.31
Leans has added a new method to the verify list: verifyText.
altogether, It also allows for a timeout, so you can give a value for the timeout so the check can take a nukmber of
For the functionality of Text MATCH or Text Contains, you can supply whether it is 100 case sensitive or to ignore case
seconds to verify rather than an immediate result. This allows for the screen to resolve before the text check.
boolean check please use matchesText or containsText methods.
Like all our verify methods, the solution resolves as a test pass or fall, not a boolean return. If you are doing a
Thanks Leena,
Shruthi noticed an issue with the new gettext method where if it was called without an "await" before it it was
* @hungtran/hungtran-x-qe@0,0.28
returning a Promise object instead of the string. Testing of this method missed this because we were directly testing
Thanks Leena!
the getText, not indirectly through another method call. Lesson learnt.
This is now fixed in this build.
Please update your projects accordingly. Kavi you now have the same issue so make sure you update yours as well.
© @hungtran/hungtran-x-ge@0.0.27
This update only affects the WDIO with Mocha version of hungtran-x-qe.
uiUtil updated:
• added verifyText options for contains text and matches text - thanks Leena
• This means you can use the verifyText option as a pass/fail step in your test.
• Methods for matchesText and containsText remain the same as returning boolean result for use in conditional
• Updated gettext to check for golValue, then get Text and if elther not found, getHTMl, and clean the HMe. Tound of any
checks,
HTML garbage,
* This now caters for the mobile and browser collection of text appropriately in one method - thanks Shruth!!
browserUtil updated;
• added executeAsyneScript to allow explicit js commands that will be on the right thread for execution during runtime
• thanks Venkatesh and Leena
9 - 26% Copying respurces to the output folder
uitil updated:
checks.
HTML garbage.
apiutil updated;
added test for PATCH capability, commented out as there is currently no PATCH related apis we can test the solution
added PATCH capability
Future state we will have some mocks for each of the required outcomes and test against those.
against,
- 2) one es to the enter teen
Thanks Oscarl
A Gradle: Bulld Error
apiutil updated:
Thanks Oscar,
@hungtran/hungtran-x-qe@0.0.23
Transactionutil updated
Added the default output of performance capture to the build/logs/ directory just named "performance.log"
Changed logging so that the solution is more uniform in output to logs and Allure.
The driving pressure for this is to identify differences in execution times for ReactNative and Web to ensure continuity
/ HungTran-CEL
a PAn ABiLala Al
aplUtil updated:
against.
Thanks Oscar!
of customer experience and delivery of SLAs.
Like the API solution adding to functional testing and not replacing actual Swagger testing, this does not replace
actual performance testing, it is just an an enhanced view of our execution.
Shruthi has enabled Selenium Grid!
drivers.conf.ts updated
ge project, properties ts values provided to run against the avallable grid.
added conditional check for RUNTYPE parameter where 'grid" is supplied and if available will use the
test/cil JenkinsFile grooyy added
If not supplied it will default to local run.
Shruthl thought it would be helpful to include a sample Jenkins file for project users to use as a template for
their Jenkins Bulld jobs for test execution,
She was right,
She will write a little how-to guide shortly and add it to the docs,
TEST EXECUTION ERROR FIXED,
M
This update only affects the WDIO with Mocha version of hungtran-x-qe.
She was right.
has been removed from the project for now and we will see if there is another way to
skipSeleniuminstall: true
get the selenium Driver to not keep
reinstalling another way.
© @hungtran/hungtran-x-ge@0,0.20
uiltil updated
matchesText and containsText were both configured to fall test if the condition was
not met. This caused issues in test
where the tester expected a boolean return. Cant have both! Now returning the
variable of boolean only for each method,
0 - 2% Copying respece to the enter ele
Verify method will be enhanced to capture the testing outco a ton a State op
Github issue raised to capture that task:
© https://github.aus.thenational.com/HungTran-X/hungtran-x-qe/issues/34
© @hungtran/hungtran-x-ge@0.0,19
ApplitoolsUtil updated
• Cleaned up some of the handling
uitil updated
• ensured the set of viewport
• existing issue raised with Applitools team
• no impact to actual, just a log error at their side we are attempting to fix.
• Added Classic
• can be flagged in the now ge projectProps.applitoole.runnertype by using the values 'grid" or 'classic: "grid" is
• ulUtil updated
default
changed set Text method,
For Mobile was incorrectly verifying the value of the text entered. From the docs:
Get the value of a «textarea», «select» or text «input» found by given selector.
- So any object not an input, select or textarea object will throw an error saying
*1 am dumb and cant
MnetAttribute/Atext.1m
find text",
So changing it ko "getText" from "getValue" 1s a better move as it will use a
9 - 76% Copying respurces to the output folder
retrieve
the text nalue
Verity method will be enhanced to capture the testing outcome in a future state.
® @hungtran/hungtran-x-qe@0.0.19
• uitil updated
"getAttribute('text'" method to retrieve the text value and wont throw the error.
changed method isMobile to isDevice for clarity
added isDriver and isBrowser methods for use in conditional checks for hooks or tests
ge, projectProps updated - USUALLY CAUSES PROJECT ISSUES IF NOT ADDRESSED ASAP
changed version to browserVersion for clarity of data entry
changed verboseLogs to verboseConsoleLogs for clarity of use
added various applitools related entries
reportUtil updated
screenshot capability should not be active for non-driver testing so added an exclusion check.
General
added tests for Classic and Grid capability
hungtran-*-ge project only - structural change: changed ,fest to./lest mecha throughout and updated commands and files
where used, This means when running any cleanup you must ed to test mocha not test.
This does not affect any other projects or projects created from the template.
This update only affects the WDIO with Mocha version.
applitoolsUtil added
• Only configured for Visual Grid at this time, Classic not enabled yet.
• Devices and Browsers are managed using Applitools libraries to minimise data input errors
Special note; as noted by Deven last time, 4e project properties seem to be a breaking change when we add new
• added specific Applitools values in ge project.properties that may impact your project.
values for generic project use, Not sure how to minimise this in the future but l am investigating it.
•a Ten Alasala al
detault
• viUtil updated
1 will walk through the Applitools solution in next Mondays HungTran-X-QE session.
@ @hungtran/hungtran-x-ge@0.0.17
This version update only affects WDIO with Moche solution.
Updates include;
• Updated wabylutil to ulutil and
all ac
ROSAKAMA CHANDE
ass points and typing.
0 - 26% Copying sens to the enter talen
•n Pen Alasaia al
Updates include:
• Updated webUlUtil to uitil and all access points and typing.
• All use of qe.web replaced with qe.ui - BREAKING CHANGE
• Updated verity in uitil to cater for checks more appropriately.
• Fails/passes are now more consistent and an example test is included in the project.
• Minor logging improvements - no impact expected
Changes only impact WDIO w/Mocha model at this time.
Changes include:
• package.json update
• moved all dependencies into dependencies from dev-dependencies to allow downstream use correctly.
• Logs paths updated across the project to use the ones defined in qe.project.properties
• Updated "maxinstances" across project to use the var defined in the qe.project.properties
• webUtil update
• CHANGED objExists to exists to be inline with other usage
• CHANGED getobi to getObject to be inline with other usage
• ADDED isMobile to verify usage is for mobile. There are issues with some mobile objects doing baseline driver
operations like "isClickable" so the code throughout now uses this check and is able to use the same methods for
• ADDED wait method so that all of you testers can slow down your test execution and kill SLAs •
mobile and for web, Thanks to Kavl for finding the issue and helping us resolve it so quickly.
• apiltil updated
• ADDED put method to enable users in test to use PUT functionality in API packages
• Note: Existing get method and post methods unchanged, PATCH method to come.
• More information here @ https://github.aus.thenational.com/HungTran-X/nal-x-qe/blob/master/docs/capabilities/api.md,
thanks
• featureFlags added
Oscar for the detail
- 26% Copying resources to the output folder
® @hungtran/hungtran-x-qe@0.0.16
• apiUtil updated
•users were complaining of DB related issues where they do not require DB for their project. Added featureflags to the
whether or not the capability is in use by the project.
ge project properties standard so in the solution we can wrap any statement (or internally handle in the method)
project that has not paid for them makes sense and alllows granular control in methods to turn features on or off as
Examples: Perfecto and Applitools require licensing for each product/group, so to disable those capabilities for a
needed,
To use, just add a short statement in your code to check if the featureFlag is on or off. EXAMPLE:
beforesultes async function(suite) ‹
if Age, projectProps, featureflags,db)
updateinstance suiteD, 9e%;
(await qe.db, initOracleLocala
A Pan Alasala al
needed.
update Instance (suiteID, qe);
if (qe.projectProps.featureFlags.db) (await qe.db.init0racleLocal());
not modity the code,
NOTE: All capabilities are always active and available regardless of the featureFlag - it is not LaunchDarkly and does
Changes include;
• eslint
• added error so that if await is not in the code where required it will let you know
• supportunil
• transactionUtil added
• added randomString generator
A Gradle: Build Extor
A Ton Alasala al
© @hungtran/hungtran-x-ge@0.0.12
Changes include:
Changes only impact WDIO w/Mocha model at this time.
• supportUtil
• New capability to set SLA, start and end transaction and fail test if transaction SL not met. Also added an
ability to do a temp SLA where a specific transaction may have a different SLA than the global one you set.
• webuiltil updated
o added some typedocs to methods - more to come
o updated objExists to be simpler
o added verify with various capabilities. This will fail/pass the step where used unlike isDisplay or isClickable
which return a boolean - READ THE CODE YOU LAZY PEOPLE
• reportutil
• Screenshots added
• goes into /bulld/ogs/screenshots
• Errors get a screenshot
• can use single object capture as well as full screen
• can use screenshot in test for debug
• datautil
• Adding screenshot folder if not found in project logs area
/ 99 project, properties updates
• added log path
•n Pan Alabala Al
M
o added screenshot path
o added log path
• to simplity object gote from properties files and data gete from testData map. You can now supply just a string te
the ge, wab, method» and the framework will sort out the object and, if required, retrieve data if not supplied
• Minor additions to typescript docs for methods - more to come.
minor tests added to cover the new functionality
a minor abutil test fix for data
• Mogha tags added
• gives the ability to filter tests by tag, allowing for granular control of the execution, le. can target sp
cific
- 2%Copyine respires to the output folder
A PRA ABaLAlA Af
• Mochs tags added
functionality for the requirements of release.
-Example config file and test added.
mis now available
mis now avallable with some cool new terminology for things we already had! Update il when you can te stay cool and
€ @hungtran/hungtran-x-ge@0.0,8
funky with the latest beats!
n - 26% Copying respires to the outpot toler
• Mocha tags added
..is now available
WebDriverlo
