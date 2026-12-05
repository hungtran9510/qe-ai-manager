# AutoX — Tools & Solutions (Bruno, Drivers, Graph API, Hybrid Mobile, Perfecto, qTest, Vault)

> **Note:** Extracted and deduplicated from OCR transcripts (`_TAT_CA_4.txt`, IMG_5534 – IMG_6320).


---

### Source: `docs/TooLsAndSolutions/index.mdx`

### Automation Tools & Solutions
mailbox, a kafka topic, an API client, or an AI assistant. The Java, Jest, Playwright, and NDIO guides
These pages cover the tools a test needs around it: a browser driver, a real device, a secret, a
tell you how to write the test. This section tells you how that test reaches the rest of HungTran.
and a topic page disagree, the topic page wins.
Each topic has its own page. This page says what each one is for, and which one to open. If this page
WH words used on this page
1 Mond I Plain meaning I
I autox 1 The dE test frameworks, Java, Jest, Playwright, and MDIO projects all start trom here. !
1mm 1 - 1
I SIT / A shared non-production environment, Tests run against real HungTran systems,
with access granted
per team.
1 Perfecte A The device cloud for real phones, and for some browser runs
trom
pipeline.
/ucc-pr850/
public void verifyLoggedIn()!
// import static io.qameta.allure.Allure.step;
step("Verify That user is logged in");
@Step annotation example
<a id="toolsandsolutions-index"*/a>
#$ Autonation Tools and Solutions

---

### Source: `docs/TooLsAndSolutions/index.mdx`

1 Mord | Plain meaning |
I SIT | A shared non-production environment. Tests run against real HungTran systems, with access granted
per team, 1
I Vault | MashiCorp Vault, A secret in another team's namespace is hidden until that team grants your
I Perfecto | The device cloud for real phones, and for some browser runs from a pipeline. I
1 EEP | Enterprise Event Platform, The shared Kafka clusters, with access declared an a registered
group, 1
namespace repe,
I DAON I The identity check that aske a customer to scan a OR code, take a selfie, and photegraph an
*** which page to open
(Men meet to feel eat that page is l
8 - 29% (Found 184060 errors) Compiling conversational-messag
I-1-1
per team. 1
group. |
namespace repo. |
ID. 1
1 - 1-1-1
I You need to. | Open | What that page is |
first fetch looks like a failure |
1 Fix a missing Chrome or Edge driver | Web Drivers | Where the Artifactory mirrors live, and why the
a pipeline needs |
I Book a device, or run Perfecto from Harness | Perfecto | Onboarding, support, and the proxy change
I Drive a desktop browser and a real phone in one test | Hybrid web and mobile | Playwright owns the
| Finish a DAON identity check without a person | Identity verification | Mobile user agent, a fake
test. A DIO driver talks to the phone through Perfecto |
webcam, and a QR code read from a screenshot I
becomes a principal, and how a test consumes I
1 Read Kafka events in SIT from a test | Kafka in SIT | Who grants topic access, how the certificate
The owner grants that group one path I
1 Read a secret another tean owns | Vault secret sharing | Group federation. You publish a group id.
permission, and the policy that limits the app to one nailbox
I Read a shared mailbox from a test, such as an OTP /
Graph mailbox access | App registration, Graph
1 Ask TDR for test customers | TDR | Which TDR guide to open: the util, per-team keys, or taking a
failure I
HungTran support Links |
1 Call an API and keep the collection in git | Bruno | The API client that replaces Postman, plus the
Automation, and Automation 59 a case counts once l
I Make Test automation numbers trustworthy / Test best practices | Now to set Execution Mode, For
I Ask an assistant that knows HungTran frameworks | AI options | Curser, Anazon Q, and HungTran-CEL, and when
each one is the right tool l
1 Moye a legacy suite onto autox l Project conversion / Morked conversions, with the prompt files
used for each one A
1 Embed a React component in a docs page l
React example
docs-site example.
It is not a test tool
8 - 29% (Found 210389 errors) Compiling conversational-messaging-ms-mS-
1-1-1-1
| Drive a desktop browser and a real phone in one test | Hybrid web and mobile
I Playwright owns the
I Finish a DAN identity check without a person | Identity verification
I Mobile user agent, a fake
1 Read Kafka events in SIT from a test |
Kafka
in SIT
I who grants topic access, how the certificate
I Read a shared mailbox from a test, such as an OTP | Graph mailbox access | App registration, Graph
I Embed a React component in a docs page | React example | A docs-site example. It is not a test tool
**** Browsers and devices
download those binaries from the public internet. Artifactory mirrors Edge and Chrome. The first
* Web Drivers•** Java (Selenium) and Node (WDIO) both need a browser driver binary. HungTran does not
The next request finds it, Firefox is not mirrored. Safari is already on a Mac.
request often fails with "driver not found" because the mirror copies the file only after that denial.
** Perfecto,** Cloud devices and browsers. A project manager has to approve the licence before a team
needs a forward-proxy policy update, then the 'testing-application-regression-nonprod pipeline.
can book devices, Support tickets go through ServiceNAB. A Marness pipeline that calls Perfecto also
phone, such as a web payment that must be approved in an app. '@hungtran/autex-playwright starts both
** Hybrid web and mobile,** Use this when one business flow needs both a desktop browser and a real
only tests stay on Playwright, Mobile-only tests stay on 'hungtran/autox-wdie. The guide is still being
sessions, page' is the browser, mobiledriver; 1s the phone, reached threugh NDIO and perfecte, Neb
written,
camera and a live face, The workaround has three parts.
** Identity verification,** DAN stops a normal desktop testi it shows a QR code, then expects a phone
mobile user agent makes the desktop browser
/worktrees/uccd-main/
A Gradie: Build Error
ME
| Ask an assistant that knows HungTran frameworks
Al options | Cursor, Amazon Q, and HungTran-CEL, and when
I Nove a legacy suite onto autox
Project conversion I Worked conversions, with the prompt files
I React example | A docs-site example. It is not a test tool
##*# Browsers and devices
look Like a phone. A YM video file stands in for the webcam. The test screenshots the OR code and
camera and a live face. The workaround has three parts. A mobile user agent makes the desktop browser
reads the URL. It works on Chrome and Edge. DAON turns the liveness check off through a URL parameter
linked from that page.
so a shared SIT environment is left alone. Sample YAM files are in the KYCMS IDP automation repo,
9119 Access a test needs
a message arrives. The client presents an mLS certificate. That certificate is the login. HungTran Kafka
** Kafka in SIT •** A test is one more read-only consumer on a topic. Two things have to be true before
does not use a username and password. The topic owner grants READ on the topic, and your namespace
your principal, The Common Name on the certificate and the principal on the ACL are often different
repo grants READ on a consumer-group prefix. Those two grants live in different repos and meet only at
strings, so a successful TLS handshake can still be refused. Once access exists, the autox Java Kafka
client is the Library that produces and consumes.
namespace and now needs one secret that another team owns. You create a consumer group, put your
** Vault secret sharing,* Use this when a Jenkins agent or a test already logs in to your Vault
workload's entity in it, and send the owner the group id. The owner writes a read policy for that one
syner matches the group id, never the group name. Namespace Terrafor Lives under the 'emnamespaces
path and adds your group id to an access group in their nanespace. Your login does not change. The
ong,
usually to collect an OTP or a notification. The path
** Graph mailbox access o** USe
this when a test must read
is Pattern 1 of the MAB Graph consumption quide:
a shared matlbox with nobody signed in.
9 - 29% (Found 252688 errors) Compiling conversational-mes
19-ms-m5-
worktrees/uccd-main/ A Gradie: Build Error
#ARE Access a test needs
client
usually to collect an OTP or a notification. The path is Pattern 1 of the HungTran Graph consumption guide:
* Graph mailbox access •** Use this when a test must read a shared mailbox with nobody signed in,
a single-tenant app registration, application "Mail.Read', and an Exchange Application Access Policy
tenant. Store the client secret in Vault. The page lists the ServiceNAB intake and example tickets.
that limits that app to one mailbox. Without the policy,
"Mail.Read' can see every mailbox in the
Those ticket numbers are references. Raise your own.
*ge,tdr'. The guides live under Node core, and this page points you to the right one.
* TDR,** Test customers come from the TDS Test Data Request service, which a test calls through
The user guide, the selection write-up, and the support channel live on the Quality Engineering
* Bruno ** The git-friendly API client that replaces Postman at HungTran. This page is short on purpose.
SharePoint and in Teams, and the page links to them.
*#*# Recording what ran
"Automated (Partial)' is counted as manual, because the metric is a yes or no. Set the three fields
** Test best practices,** Automation metrics treat a case as automated, planned, or not automatable.
togethers
/ Execution Mode | for Automation / Automation I Mou the case is counted I
A Manual No unset | Not automatable l
15a 1c 1 ma 1 ma l
1 unset 1 unset / Yes / Automated, and left out of the manual count 1
Manual / Yes / unset A Planned, still manual A
-20% (Found 252428 errors) Compiling conversational-messaging-ms-ms-SSE/worktrees/ccd-main/ A Gradie: Build Error
that limits that app to one mailbox. Without the policy, 'Mail.Read' can see every mailbox in the
together:
Teams on a template other than Agile or waterfall should talk to the metrics owners before changing
fields. The screenshots on that page show the exact field values.
*** AL
assistants
AI options is the index, Three assistants are documented:
1 Assistant | What it 15 | Open /
go/cursor, l
Cursor I An IDE with an agent that can see the projects in the workspace. Nas entry point is
1 Amazon 9 / Inline suggestions and a chat panel inside Visual Studio Code and JetBrains. | Amazon Q
Cursor /
DE works, Including autox, Start at
I HungTran-CEL I Context those assistants de not have on their owns HungTran frameworks, architecture, and hou
go/nabcel, / HungTran-CEL
knowledge, sp a request such as arite a playwright test™ comes back in the autox shape. Use HungTran-CEL
Cursor and Amazon 9 answer from general training and from the code you have open. HungTran-CEL adds HungTran
9 - 29% (Found 252428 9119ra) Compiling conversational messa
ees/uccd-main/
• 1chanmi
| Nanual | Yes | unset | Planned, still manual |
Al assistants
AT
| Assistant | What it is | Open |
go/cursor. | Cursor
when the answer depends on HungTran. Use the plain assistant when the question is a language, a library, or
a bug that HungTran context will not explain.
HungTran-CEL commands that QE uses most often:
- "INAB/Plan plans a move onto autox, then an agent can carry the plan out.
file, or a Confluence page.
* /HungTran/Guide® drafts manual cases, automated cases, or an exploratory plan from a story, a Figma
- "MAB/Judge checks a project against autox, or checks whether a change matches the practice.
* Project conversion * collects real migrations onto autox. The prompt files in each project folder
are what the agent was given. The conversion page has the repo links. The shape of the set is:
1 From | 10/
I Puppeteer on Mode | autox-wdio on Node I
1-1-1
I Cypress on Mode (tda-miniapp) | autox-playwright on Node !
1 Spring Boot, TestiG, Selenium, and REST on Java (Medfin) | autox-playwright on Node I
1 Karate and Cucumber on Java | autox-playwright on Node, done in Cursor with no prompt files stored
1 Cucumber on Java (TLM) | autox-java on Java !
here 1
re-implements something autox already does, such as a hand-relled "TARGET switch,
** Prompts •**
Detect and remove AutoX pattern overlays is a task prompt. it
finds project code that
and replaces it
with the framework call,
8 - 29% (Found 252428 errors) Compiling conversational-mess
E/ worktrees/uccd-main/
| From | To I
here I
** Prompts •** Detect and remove AutoX pattern overlays is a task prompt. It finds project code that
**** Wat this section does not cover
Jest, Playwright, and UDIO.
- How to install a framework, write a test, or configure an environment. Those guides are under Java,
- Pipeline images, agents, and allow-listing. Those are under
Pipelines.
docs, and it is not part of a test run.
React example shows how a page on this site can embed a React component. It is for people editing the
‹a ide"toolsandsolutions-ai-index">/a>
* AI options for automation

---

### Source: `docs/ToolsAndSolutions/bruno.mdx`

What is Bruno API Client?
Bruno is a Fast and Git-Friendly Opensource API client, which is replacing Postman for API testing at HungTran.
Teams Channel for support is here: ai Bruno API Client | Quality Engineering Team Site
Documentation can be found on the vendor site: © https://docs.usebruno.com/introduction/what-is-bruno
HungTran selection process for the tool can be found here: ® Bruno-API-Selection-Process
© Support page and user guides
Web Drivers

---

### Source: `docs/ToolsAndSolut`

Both Jaya and Node solutions use WebDriver protocol (Java with Selenium, Node with WDIO), Both solutions required
AutoX use case
permitted drivers to interact with local or Cl browners to enable testing.
We use a software mirror to address security concerns of Internet "gets" for the drivers.
ALAAB, when we require software that in managed by a vendor, like a webdriver binary, we can set up an Arlifactory
What is a software mirror?
software mirror that allows the duplication of the internet file to our internal Artifactory store, instead of ll being requested
directly from a potentially unreliable or insecure source (the internet).
The mirror works through a request being sent to Artifactory and "denied", which triggere the mirror procese te sook the file
from the online sourco, and duplicate that file into the internal Artifactory storage.
if the file la found to tave significant misk, it will be automatically blocked, Il OK lo use, Il becomes immediately avallable to
request,
This means that the initial request looke Alke a failure in test ("driver not found) and the recond request generally find the
tile available, due to the time delay between first check and second check.
va: Warning
A Gradie: Build Error
ÁT ĐẦU
+ Message Copilot
M

---

### Source: `docs/ToolsAndSolutions/drivers.mdx`

request.
For Edge: © https://artifactory.aus.thenational.com/artifactory/ms-edge-driver-remote-cache/
Where is our mirror?
For Chrome: © https://artifactory.aus.thenational.com/artifactory/chrome-for-testing-public-cache/
Firefox is not required (according to Application Architecture team) and Safari is provided in the local Mac environment by
Apple already, If you require Firefox, feel free to reach out to the Central DE capablity so we can assist with this request.
Usege
For Jaya;
E driver management
for Node; 5 setup-node
Programmatic Mallbox Access via Microsoft Graph API
Sourca; doca/TeolsAndSolutions/graph-apd-mellbox-access,ndx
This document describas how to obtain Mleresoft Graph API access to a shared mallbox at NAR, fo an automated lest
suite or santice can read (and optionally fand) mall without e slaned-in user.
I follows HungTran' ® Microsaft Graph API Consumption Patterns, Pettern 1: NAR Service to Microsoft Ofticeses (a single-
tenant Azure AD app registration plus Graph API),
E Age
ĂT ĐẦU
NEW
M
V
al Window
Programmauc Malvox Access via Micrusult crapn Art

---

### Source: `docs/ToolsAndSolutions/graph-api-na1lbox-access.mdx`

A typical test-automation use case is reading OTP or notification emails in a test mailbox, extracting a code, and continuing
the journey.
Who this is for
Teams that need an unattended workload (test framework, scheduled job, Cl pipeline, microservice) to access a shared
mailbox programmatically in a non production environment.
Prerequisites
Two things must already exist before Graph access can be requested. Both are raised through ServiceNAB and are separate
from the Graph request itself.
Prerequisite
Why it is needed
Example ticket
Standard test account
Owns and administers the test mailbox
RITM3654101
Shared mailbox in test
The mailbox the app will read
RITM3742069
Azure AD app registration plus Graph
The identity the app authenticates as
RITM3748753
permission
note Example tickets only
The RITM numbers above are real examples from a completed request. Use them as a reference when raising your own, for
example to point a support engineer at a request that was already fulfilled. Do not reuse the numbera.
awarning Application permissions are tenant wide by default
Application Ma41, Read can read any mallbox in the tenant until Exchange applies an Application Access Policy, Th
policy
(Step 3) is mandatory, not optional, and reviewers will ask for it,
Confirm the mailbox UPM, owner, and whether you need read, tend, or both, with the mailbox owner before raising ticke
ps to onboard
Whet
Who you engage
Azure AD app regietration
SADS Via ® go/staffauth
Client ID, Tenant ID, secret
provisioning
Graph API permission
SADS
Scopes attached to the app
& Ag
va: Warning
A Gradie: Build Error
ÁT ĐẦU
NEW
+ Message Copilot
SADS
mailbox
Restrict the app to one
Exchange / Office365
Application Access Policy
Store credentials in Vault
Your team
Documented secret path
Implement and test
Successful read against that
mailbox only
Steps 1 and 2 are often raised as a single ServiceNAB request.
Step 1: Azure AD app registration (SADS)
Purpose: create a single tenant app registration so the service can authenticate to Azure AD and obtain Graph tokens.
Engage: Staff Authentication and Directory Services (SADS) via ® go/staffauth.
Intake path: ServiceNAB Support Request, triage type Support Group, support group Identity and Access-Staff
Authentication Services. The relevant engagement is Entra ID Service Principal Creation/Management on the ® Identity
Defence Engagements page.
Request a single tenant app registration (Accounts in this organizational directory only, the HungTran endorsed option), display
name LAPP MAME) - Graph Ma11 - (MAILBOX NAME) - (ENVI, a client secret or certificate, no redirect URI for client
credentials, and owners [YOUR_NAME] and (TECH_ LEAD].
Expected output: Application (Client) ID, Directory (Tenant) ID, and a client secret with an expiry date.
The consumer group and namespace fields matter. They tell SADS where to publish the secret in Vault, so supply them up
front or the ticket will stall.
Step 2: Graph API permission provisioning (SADS)
Purpose: attach the minimum Graph scopes to the app registration.
Engago: SADS, same intake as Step 1, referencing the Client ID.
Need
Permission type
Scope
Notes
Read mailbox messages
Application
Ma11, Read
Baseline for shared mailbox
read
Sand as the mailbox
Mail, Send
Only it genuinely required
Directory or profile scopes
Me
separately justified
Do not request unless
Avoid road directory acaper auch a MeRel
Read.A11, They widen the blast radius and will slow down Security approval.
ya: Warning
E Age
ÂT ĐẦU
NEW
+ Message Copilot
M
V
al
THERE BOVERN
read
Mail. Send
n/a
n/a
Avoid broad directory scopes such as User.Read.All. They widen the blast radius and will slow down Security approval.
Step 3: Restrict the app to one mailbox
Purpose: without this policy, Application Ma11.Read can access every mailbox in the tenant. The Application Access Policy
limits the app to your mailbox, or to a mail enabled security group that contains only that mailbox.
Engage: the Exchange or Office365 team.
Scoping via a mail enabled security group that contains only the target mailbox is often the Exchange team's preferred
standard, so ask which they want.
Step 4: Store credentials in Vault
Purpose: the client secret must be managed per HungTran credential policy. The Graph pattern names Vault as the central secret
capability.
Your team actions:
1. Store the Tenant ID, Client ID and client secret in the correct Vault path for [APP_IDI and (ENV].
2, Restrict the Vault ACL to the runtime identity or team that needs it.
3. Record the secret expiry and the rotation owner.
A, Never commit secrets to git, Confluence, or ticket comments. Hand them over through Vault or a secure channel.
namespace automatically. Confirm your workload can actually read it before closing the ticket.
# SADS issued the secret through the HashiCorp managed Azure Secrets Engine, the secret is published to your
Purposa: prove the app can authenticate, and that it can reach only the intended mailbox,
Step 5: Implement and test
Acquire a token
Use the client credentials grant,
• Token endpoint: httpsi//login.microseftonline.com/ITENANT_ID]/eauth2/v2,0/token
• Scope: https://graph,micresoft, con/ ,default
• Granttype; client_credentiale
Call Graph
Address the mailbox ky UPM, Do not use 1me, which only worke for a delegated elened in user,
GET https1//graph.micresoft. com/v1,0/MOrS/ (MATLBOX UPM) /meSsages?
selecterender, subject, receivedDateTimes$topr
Authorizations Acarer faccess-token)
ava: Warning
A Gradie: Build Error
c Age
ĂT ĐẦU
NEW
M
al
'•' *
Me
AUthor 12: Elon: Bearer
sender, supiec
Sending a is Matt: Send was pro
F8ST hEERs://gFaph.mtgros8ft:com/vt:8/ysers/HMATLB8X_UFNI/sendvatt
The negative test is the important one: If the aBB can read a second mailbox, the ABBlletion Access Bally Is sing or not
yet active:
Common problems
Symptom
Likely cause
Token acquired but Craph returns 483
Admin consent not granted yet, or the ABBlication Access
Paley excludes the mailbox
Works for every mallbox
ABBlICatOn Access Balley missing, raise Sig 3 before
going further
Token request falls with inall allent
ABB Cannot read the secret from vault
values SuBBled in 31887
Namespace consumer group mismate coe te
Referentes
Microsoft graph ABI Consumption Patterne: ASB gRace
Identity Befence Engagements, f8r the Entra IB Service Bringipal Intake
GABS IRtake:® co/sta/fauth
@ Microsoft Graph mail API overview
Hybrid Web and Mebile Teeting with auter-playwright
Source: decE/TerteAnds& luttene/MyerIghe
A guise for 8E engineere wriking tents that spen both desktop browser end real mobile s
in a single
t9R: Now.
Santo Work in pregress, shared for transparency
ya: Warning
ÁT ĐẦU
NEW
+ Message Copilot
M
'O'
Token request fails with invalid client
Wrong Tenant ID, or the secret expired and needs rotation
Namespace or consumer group mismatch, check the
values supplied in Step 1
References
• ® Microsoft Graph API Consumption Patterns, ASP space
• SADS intake: * go/staffauth

---

### Source: `docs/ToolsAndSolutions/HybridwebMobileTesting.mdx`

A guide for QE engineers writing tests that span both desktop browser and real mobile device interactions within a single
test flow.
Some business flows require interaction with both a web application and a mobile device in the same test. For example
Overview
• Initisting a bank transfer on web and confirming a push notification on the mobile app
• Setting up a payment on desktop and approving via mobile authenticator
• Creating an account on web and verifying activation via mobile
The autox-playwright package provides hybrid testing capabilities that allow Playwright-controlled tests to interact with
real mobile devices via WebDriver/O and Perfecto,
When to Use Hybrid Testing
Recommended Approach
Web only
Standard enab/autex-playwright
Web and Mobile but in different sesslone
enab/autox-wete with Perfecto
Mob + Mobile in same tens
Hybrid mode in enab/autox-playwright
Use hybrid testing mhen a single business Maw raguires both a desktop browser session and a real mobile device session to
complete,
ava: Warning
Cursor TaP
Ca Age
NEW
M
al Window
Scenario
@hungtran/autox-wdio with Perfecto
Web + Mobile in same test
Playwright owns the test lifecycle. The WDIO/Applum driver is consumed as a library within Playwright's test runner. Both
Architecture
sessions start at fixture setup and remain active for the entire test - no reconnection cost when switching between web and
mobile phases,
Fixture
Type
Purpose
page
Playwright Page
Desktop browser interactio
mobiler yer
WDIO Remotes rowser
Mobile device commanda via Perfecto
autox library instance
Test date, logging, Allure reporting
Aybrid mode in enabled via the Playuriaht configuration. Add the mobile device configuration to your
Configuration
playwright, conf 19, 48 1
import (definecantion sharedcon sharedconr40n
1/ playwright.config.ts
PROJECT CONFIGS A
from
@hungtran/autox-playwright'
va: Warning
Cursor 19
C Ag
ÁT ĐẦU
NEW
+ Message Copilot
M
mobile phases.
Type
page
mobileDriver
WDIO RemoteBrowser
import i defineConfig, sharedConfig, PROJECT_CONFIGS } from '@hungtran/autox-playwright';
import
{ hybridConfig } from '@hungtran/autox-playwright';
export default defineConfiglf
ahybridConfigl!
perfecto: {
securityToken: process.env.PERFECTO_SECURITY_TOKEN
cloudName: 'hungtran',
device: 4
platform: process.env.PLATFORM || 'android,
deviceld: process.eny DEVICE JD
applum: 4
autolaunch: false,
fullReset; false,
noReset: false
a Host of Playwright contig
* Environment Variables
1 Variable
PERFECTO-SECURITY-TOKEN!
Yes
Pentecte cloud authentication
token
ya: Warning
L Age
NEW
M
V
perfecto: (
device: (
deviceld: process.env.DEVICE_ID
appium: (
fullReset: false,
Il ... rest of Playwright config
Required | Description
1 PERFECTO_SECURITY_TOKEN*
Yes
1 "PLATFORM*
/ Yes
Perfecto cloud authentication token
I DEVICE ID®
| Yes
| Perfecto device serial (from portal)
android or "los
I "TARGET*
1 Yes
i Environment properties file ('SIT, 'UAT) |
CI pipelines inject 'PERFECTO_SECURITY_TOKEN' Via AWS Secrets Manager. Never commit tokens to source
files,
ann writing Hybrid Tests
Tests follow standard Playwright patterns. The 'mobileDriver' fixture provides access to the mobile
device session,
p' typescript
import 4 kest, expect } from enab/autox-playwright')
kast, describel web initlated, mobile confirmed', () = 1
testl should confirm transfer via mobile push netification', asyne (f
mobileur ver,
peres
11 Phase 11 web - initiate transfer
await page getByRale button, names Transfers 2) slAck(n
1 Age
va: Warning
ĂT ĐẦU
+ Message Copilot
M
V
al
fife Writing Hybrid Tests
device session.
*typescript
test.describe( "Web initiated, mobile confirmed', () → {
page,
mobileDriver,
await test.step( 'Initiate transfer on web', async () → 1
avait page-getByRole('button", & name: 'Transfer' 3). cLickl);
await page-goto("/accounts/summary'):
await page-getByLabel( 'Amount'). f111(°100.00');
await page.getByRole( 'button', { name: 'Submit' }).click():
await expect (page). toHaveURL(\/transfer\pending/):
// Phase 2: Mobile - accept push notification
await test.step( 'Accept push notification on device', async () = f
await mobileDriver, executel 'mobile: activateApp', &
appid: "au. com. hungtran mobile'
const confirmbutton = await mobileDriver.$(*//* [eresource-id-"confirm-transfer") °):
await confiraButton.click();
// Phase 3i Web - verify confirmation
await test, step("Verify transfer confirmed on web', async () = 1
await expect (page), tolaveURL/N/transfer\/success/),
aweAt page, reloadt)i
Allure reporting consolidates both web and mobile steps into a single timeline, All ge, 199,* calle from both phases app
Reporting
An the same test entry,
await ge, log, stepd Transfer initiated on webAd!
await de Lag steps Push mettication received on device*)i
await
ge, lag resultAsuccess, Transfer confirmed*)!
ya: Warning
Cursor LaD
al Window
await page.reload();
await ge, log-step('Push notification received on device');
await qe. log-step( 'Transfer initiated on web');
await
qe. log, result (success, 'Transfer confirmed');
Common Pitialis
Long-running web phases can cause the mobile session to timeout. Keep Individual test duration under 10 minutes, or add
Perfecto session timeout
periodic mobile interactions to keep the session alive,
XCUITest exposes Webylew contexts automatically, Do not set auteinstrumenti true for lOS cap
1OS autolnstrument
Device ayellability
Perfecto devices are shared across HungTran teame, Teste should handle DeviceBusyException gracefully with retry logic or
queue-based execution in Cl,
Quick Reference
Command
va: Warning
Run hybrid tests (Android)
PLATFORM android TAR
GET SIT yarn test
ĂT ĐẦU
NEW
+ Message Copilot
M
long-running wed posesonousee moniesession tone neen individ tear me mine mr me
IOS autolnstrument
Device availability
Task
PLATFORM-android TARGET-SIT yarn test
Run hybrid tests (iOS)
PLATFORM-Los TARGET=SIT yarn test
Run headed (debug)
TARGET-SIT yarn test —headed
Generate Allure report
yarn allure:generate && yarn allure:open
Hybrid testing capabilities are being incorporated into @hungtran/autox-playwright. Check the ≤ Releases page for
zinfo Availability
availability in your version.
Questions? Raise a ticket on ® autox-support or post in the Automation Experience Channel.
Mobile Identity Verification Automation

---

### Source: `docs/Tool.`

This automation solution enables end-to-and testing of customer identity verification flowe that normally require mobile
What This Solution Does
devices, cameras, and manual intervention, It allows test teams to automatically complete the entire customer journey
mithout human interaction, from application start to identity verification completion,
aidanger The Prablem
HungTran implemented DAQN for identity verification - an effective system where customere teke solties and scan their IDs using
mabile devices, While this works well for real unera, it created slonificant challenges for test automation.
The process requires custamers to start their application on desktop, then PAON displays a QR code that must be scanned
ya: Warning
Д Gradie: Build Error
(3 Age
0 THỨC
AU THỨC
client library accepts
SCHEMA REGISTRY_ URL
Avro decode over HTTPS, same cert
Target SIT env (drives topic suffix and group prefix)
Topics
Names granted to your principal
Group prefix
Prefix granted to your principal; append a unique id per run
Test lifecycle (order matters)
subscribe - wait for group join - trigger the business action - collect - assert
disconnect
Use a unique consumer group per run (granted prefix + UUID). Group READ was granted with a * prefix (for example
your-prefix-*) so any group id under that prefix is authorised.
autox Kafka client
The autox Java Kafka client is a testing automation library for Kafka integration testing. it is included in the autox REST
For configuration, produce/consume examples, Avro (GenericRecord) usage, headers, and assertions, see the 0 Java
module,
Kafka documentation,
Perfecto

---

### Source: `docs/ToolsAndSolutions/perfecto,`

Perfecto offers cloud-based wab and mobile app testing, Períecto lete you create and execute your tests, generate reports.
What is Perfecto?
and analyze test results, You can run automated tests or perferm live testing, integrate with many of the Devops tools you
already uno, and accelerate your testing cycle for faster time-to-market without compromising quality.
Project Manager approval must be secured to book Perfecto licenses.
Onboarding Perfecto
ALot of available davican in Pantacto La a Pontacto - Devico Rooking Stalus FYZA - Parlacto Dovice Avallablito
(sharepgint.com)
Perfecto support dickete are managed by Servicemao.
Pertecto Support
@ Perfecto Suppont
a: Warning
55 Aga
U THỨC
+ Message Copilot
M.

---

### Source: `docs/ToolsAndSolutions/perfecto.mdx`

List of available devices in Perfecto Lab: Perfecto - Device Booking Status FY24 - Perfecto Device Availability
(sharepoint.com)
Perfecto Support
® Perfecto Support
Release notes
Release highlights € Perfecto
Run browser/device tests from Harness CD pipeline using Perfecto
1, Fetch the landing zones of your Marness tenant
Identity the landing zones used by your Harness tenant.
?., Raise a forward proxy pollcy update request
Submit a forward proxy policy update request via the ServiceNow portal:
• Request form: ® Forward Proxy Policy Update
• Sample request for reference; RITM3265653
3, Run the pipeline from Marness with Perfecto teste
Trigger the testing-application-regression-nonpred pipeline from Harness to execute your tests with Perfecto
anabled,
aTest best practice
This document lists out the assumptions and details the recommendations for some of the key fields which are helpful for
NAHP
metrics reporting,
Ld Age
AU THỨC
Mt
Steps
enabled.

---

### Source: `docs/ToolsAndSolutions/qtest-best-practices.mdx`

The tost written in Test(in Test Design tab) can be divided broadly into these 3 categories
Test Design Recommendations
• Cases
wrote the test and the team has decided these flows can't be automated. Example like captcha automation
Test which are manual in nature and can't be automated: These are the test which the respective A team member
• Case?
Test which can be automated but are manual at the moment (planned for automation): These are the tests which are
Planned for Automation but not automated at the moment due to some constraints.
Case s
Test which are automated and executed via automation: These are the test which the team has automated using any
test automated toal) and for release sign off these teste are executed in Jenkins pipeline
Please use the fallawing mathedalagy to correctly mark your test case which will help for proper reporting of data, We will
use the below dialee enly der test automation
• ExAcution MARe
a: Warning
A Gradie: Build Errar
Сикок T9P
G Age
U THỨC
+ Message Copilot

---

### Source: `docs/ToolsAndSolutions/qtest-best-practices.mdx`

metrics reporting.
• Case 1
• Case 2
• Case 3
use the below fields only for test automation
• Execution Mode
Automated (Partial): The Automation metrics relles of a boolean outcome i.e. if the test is automated or not
automated(Planned, can't automated, etc).
This value (Partial) is not adding any value to the metrics so we will treat it as Manual.
• Il Execution Mode is Manual and For Automation is NO then expectation is that
its not Automatable
• Execution Mode is Manual and For Automation le YES then expectation is that its planned for automation (but not
→ If Automation field is Xes then expectation is that its automated and not counted in manual
yet automated)
My team is not using any el the template above Mow do my team report the date?
FAO
Af your team is not uning either the Agile or waterfall template, lots have a discussion to understand which template are you
using and how this template in different from Agile or waterfall
ng "'Execution Modell as 1!
Сикяок Tak
int to ad
Ming Full Automation of
So Age
0 THỨC
AU THỨC
• For Automation
-Automation
• If Execution Mode is Manual and For Automation is NO then expectation is that its not Automatable
FAQ
I am using "Execution Mode" as "Automated (Partial)" as there are some constraint to achieving Full Automation of
user journey. How to proceed?
use case, The metric the Team is developing relies on test case being automated, planned or not automated only.
This is something specific to the team and will be dealt separately on per team basis understanding the flow and respective
My team is doing automation but not following the standards describe above.
How can my team help te report the metrics correctly?
respective team to the respective dashboard.As a suggestion, you can set some some time in your regular sprint te verify
Please as the team to follow the above standards going forward which would have the correct data flowing from your
the data and update the data if required,
Embedding React components

---

### Source: `docs/ToolsAndSolutions/react`

Example of adding simple and complex f
pact components to Markdown pages
This is some regular Markdown content,
here's my gustom React componens
This page embeds a browserenly React demo (arc/components/ react example. 18).
a: Warning
TDR
A Gradie: Build Error
Сикаок Tab
LE Age
U THÚC
+ Message Copilot

---

### Source: `docs/ToolsAndSolutions/react_example.mdx`

Example of adding simple and complex React components to Markdown pages
TDR

---

### Source: `docs/ToolsAndSolutions/tdr.mdx`

TDR is the TDS team's Test Data Request service. A test reaches it through qe. tdr, so the guides live with the Node core
docs. This page only tells you which one to open. TDS issues the API keys and decides which SIT environments each key
may use.
You want to...
Open
Ask for customers, wait, and download them as a CSV
= TDR Util
Give each team area its own key and its own request limit
E TDR API Keys
Work out why a request returned 401, 403, or 429
I Fixing a failure, then = Debugging a key failure
Road a CSY you already have, with no call to TDR
= Reading a CSV you already have
Check what the TDR API itself allows
© TDS TDR API Phase 1, If it disagrees with the Autox
pages, the TDS docs win.
Vault Secret Sharing Between Namespaces

---

### Source: `docs/Tool.sAndSolutions/vault-secret-sharing,.mdx`

This document describes how a team reads a secret that another team owns in HashiCorp Vault at HungTran, without either team
copying credentiale around,
Mauit namespaces are isolated, A secret in another team's namespace is not visible to your workload by default, and the
word" without breaking credential policy. The supported answer in group
secret pain.
A common use case is a canine pipeline or tent framewark that needs database credentiale, a service account password,
9r An APIKey owned ly anather application team,
Whe
is Ás for
Lo Age
U THỨC
AU THỨC
MA
E TDR Util

---

### Source: `docs/ToolsAndSolutions/vault-secret-sharing.mdx`

federation: you publish a group that represents your workload, and the owner grants that group read access to one specific
owner cannot simply "send you the password" without breaking credential policy. The supported answer is group
secret path.
Teams with an existing Vault namespace and a workload (Jenkins agent, Cl job, service) that already authenticates to Vault,
Who this is for
and that now needs a secret owned by a different namespace.
How the pattern works
There are four steps, The consumer (you) owns steps 1 and 2, The owner (the team holding the secret) owns steps 3 and
What happens
Whose name
your wankload's entity, then share the
Create a consumer group containing
consumer
generated group o
@xiate and mans to your auth method
Confirm the entity for the workload
Mrite a read policy scoped to the
Owner
specitic secret pash
Create a cross namespace access
OMARA
Ce Age
a: Warning
A Gradie: Build Errar
+ Message Copilot
'O'
M4
Whose namespace
generated group ID
Owner
Owner
group that attaches that pollcy and
liste your group ID as a member
Once step A is applied, your workload's exieting token inherite read access to that one secret path. Nothing about your login
changes,
Монг жел
Authenticate (AWS, AZure, TLS)
Taken carrying entity Al
ly aa mamber (SPeR 1, 3)
Share grOuP AP
policy on Me SAGEAR Path, (steR 3)
CursOn 19P
L Ager
U THỨC
AU THỨC
M
Owner
Owner
changes.
Your workload
Your namespace
Owner namespace
_ Token carying entity ID
Consumer group with entity as member (step 1, 2)
Share group ID
Read policy on the secret path (stop 3)
Access group attaches policy, adds your group ID (step 4)
Read owner namespace + path with same token
Коу веття
Tenm
Meanine
Morkload
The machine or apple
dion that talks to Voult, for example
a Jenkins agent
Vault's canonical identity for that workload, Policies and
group membership attach to it
Entity alias
The mapping that save a login through a given auth role
resolves to a given entity
The unique ID of the entity. This in the value that goes into
Entity AD
Mhe consumer growe
The generated ID of YOuR consumer group. This is what the
a: Warning
Group D
C Age
A Gradie: Build Error
+ Message Copilot
Read owner namespace +
h with same token
Key terms
term
Meaning
Workload
The machine or application that talks to Vault, for example
Entity
Entity ID
the consumer group
Group ID
owner team adds to their access group
The onner team matches on the group ID, never the group name. Group names exist only for your own reada
Prerequisites
Prerequisite
Notes
Namaspace Github member role in MylD
Pattern ESM (<APP_ID>-< ENV-Github Member-AUR
Access to your namespace repo
Namespace Terraform lives in the
® esmnamespaces
GinHub ere, not the Est ore
Terraform tooling
Artifactory, so make fernat and make lint work
Rancher from Software Centre, or Terraform from,
The awner's namespace name and exact secret path
Only needed to test al the end. Ask the owner team lo
confirm in
minate Where the namespace repo lives
Searching the here ten your name pace mi pine met to me me the sensate terratorm modules. Your
name ne me enem me patien it mate ename paces There is no published naming
nonentin to ta can see atter getting the MyAl cole, as ESM on whoever set up your existing Vault client for the
Cursor 1aP
E Agei
0 THÚC
AU THỨC
Notes
Namespace Terraform lives in the ® esmnamespaces
GitHub org, not the ESM org
confirm it
Searching the ESM org for your namespace will find nothing. The ESM org holds the reusable Terraform modules. Your
namespace repo (entities, groups, policies, engines) sits under ® esmnamespaces. There is no published naming
convention, so if you cannot see it after getting the MylD role, ask ESM or whoever set up your existing Vault client for the
URL,
Step 1: Create the consumer group
Create a Vault internal group in your namespace, put your workload's entity in il, and hand the generated group ID to the
owner team,
Clone your
git clone git@github,aus, thenational, com: esmnamespaces/syour-namespace-repos,git
git checkout -b share-secret-description»
ed syour-namespace-repos
Find the entity AD ef your workload
Every time the workload authenticates, Vault resolves it to an entity and stamps the token with that entity's ID, Log in the
Mault in typically not reachable from a laptop, Run this lopin and token lookup from CA (the same Jenkins agent or pipeline
that already authenticates), not from your local machine,
expert MAULT-ARHA
a: Warning
маныя
A Gradie: Bulld Errar
Lagin
ASARA SVAN
espaces -methad-sauth-method role=<your-auth-role>
18200
3 Age
U THỨC
+ Message Copilot
Mt
1C-.....00...
URL.
owner team.
Clone your namespace repo
same way your client does, then read the token.
export VAULT_ADDR-https:// svault-host>:8200
vault login -namespace=<your-namespace> -method=<auth-method» role=<your-auth-role>
vault token lookup
Take the entity_ id field from the output, if the lookup shows an unnamed, auto created entity, create a proper named
entity in step 2 and use that ID instead,
Add the consumer group module
Add a block ilke this to a,*f file in your namespace repo, for example groups, tf, using the ® onboard-module-tfs-
group module, Read the module README first, and take the Pref= value from its ® tags.
source
- "gitegithub, aus, thenational, com: ESM/onboard-module-11s-e
terer-
LATEST-VERSION»"
namespace
• " your namespace»"
name
nember entity ids = ("-entity-1d>*)
- "consume conner-secret»"
The nane in a label you cheese, capp is descriptive of mhas you are consuming, and create one group per sharine
arrangement. The Arete is a tag on the module rape, not on your namespace repo, so older pinned versions elsewhere in
The ® Groups Onbgard Generater can Araduce this black for you
met.
And maice the AR
Cursor TaR
Le Age
U THÚC
AU THỨC
Add a block like this to a tf file in your namespace repo, for example groups.tf, using the ®
onboard-module-tis-
module "group_consume_sowner» _«secret»" {
= "git@github.aus.thenational. com:ESM/onboard-module-tfs-group.git?ref=
«LATEST_VERSION»"
= "consume_<owner»_«secrets"
= "<your-namespace>"
member _entity_ids = ["centity_id>"]
your repo do not have to match.
Format, lint, and raise the PR
make format
git add -A 6& git commit -m "Add consumer group for secret sharing"
make lint
git push -u origin share-secret-description>
Then:
2, Wait for the ESM pipeline to post a terrafore plan, and iterate until it matches expectations.
1, Open a PR on your namespace repo,
A Raise the ® Service Now request for EM to apply, App service is MashiCorp Veult (PROD), support group is identity a
3, Get your application service owner's approval on the PR.
ACCORS » Enterprise Secrets Management Service.
Get the group iD
Mault read -namespace=syour-namespaces identity/group/name/consumerowners_«secret>
Copy the 4d fald, That value is your step 1 deliverable for the owner team.
Step 2: Confirm the entity existe
Make sure the entity referenced in step 1 actually existe
CaRe
Action
A named entity already exinte for the wonkload
Nothing to do, ite ID is alteady in me
ber_entity ids
a: Warning
No proner entity existe
A Gradie: Build Error
Lo Age
U THỨC
+ Message Copilot
AU THÚC
Then:
Nothing to do, Its ID is already in member_entity_ ids
Create one with the entity module, then use its ID in the
group block
module "entity-workload»" 4
source
= "gitegithub, aus, thenational. com: ESM/onboard-nodule-
entity
entity-alias.git?ret-
«LATEST-VERSION»"
namespace = module, namespace, path_fa
policies = ["existing policy for this workload»")
name
= "workload»"
The same module maps an entity allas to your auth role, so logins through that role resolve to this entity. Check the module
README for the argument names,
Stops 3 and 4; What the owner team does
Nothing to build here, it is linted so you can sanity check progrese.
What they de
le or doe
Mrite a read policy on the specific
@ ACL policies
sacret path
Create an access group that attaches
@ onboard-module-tis-cross-
that policy and adds your group 1P as
namespace-access-group
CHARON Tak
ÂU THỨC
«LATEST_ VERSION»"
source = "git@github.aus.thenational.com:ESM/onboard-module-tfs-identity-entity-alias.git?ref=
name
= "workload›"
What they do
Module or doc
© ACL policies
secret path
a member
What the owner team asks you for
Owner onboarding forms usually ask for four things. Three are yours, the fourth is theirs.
They ask for
Who owns it
Your action
Consumer group name
You
The nane you chose in step 1
Group 1D
You, after ESM applies
read identity/group/name/<nan
From the apply outpur, or vault
AppID
YOU
Your application identifier
Secret API path
Them
path for the secret you need
Ask them to confirm the exact Voult.
19 scape their read policy t9 one secret rather than a whole mount fo ask them to confirm it rather than inventing a path.
The secret All path Alves in the ammer's namespace, so you usual canne to l precise. They sill need the exact string
Path ShAPein MUNT PATH»/ SECRET PATH»/«SECRET MAME», COmmOn shapeR:
Engine
Typloal path shape
KY NZ
Lo Age
a: Warning
A Gradie: Build Error
U THÚC
+ Message Copilot
You
Group ID
App ID
YOu
Them
The secret API path lives in the owner's namespace, so you usually cannot know it precisely. They still need the exact string
Path shape is 410UNT_ PATH»/<SECRET_PATH>/<SECRET_NAME>. Common shapes:
Typical path shape
KV v2
sec their-kv-nount>/data/<path>/ <name:
LDAP static credential
‹their-ldap-mount»/static-cred/<roles
Database, static role
db/<flavour»/<env»/static-creds/<role>
Database, dynamic role
db/<flavour»/<env»/creds/srole>
After all four stops are applied, your workload logs in to your namespace as it always did, then reuses that token against the
Reading the shared secret
owner's namespace and path,
export VAULT TOKEN $(vault login -namespace=<your-namespaces -method=sauth-method» \
export VAULT ADDR-https://<vault-host>:8200
-token-only role=-your-auth-roles)
Mault read -nam
B38tip Expect a small code change
mespace and path, reusing the token frem your existing login. Mo new auth method or credential
your vault client currently reads enly your own mount a second tead that targets the owner
needed,
aM Common Arablems
SO Age
U THỨC
AU THỨC
vault read -namespace=
needed.
4483 Common problems
| Sympton | Likely cause I
I Pernission denied on the owner's path | Step 4 not applied yet, or the wrong group ID was shared I
1-1-1
| Permission denied after step 4 is applied | The entity in your group is not the entity your login
I Cannot find your namespace repo | Searching the 'ESM' org instead of 'esmanespaces, or the MyID
resolves to. Re-check "vault token lookup' |
I 'terraform plan on the PR shows unexpected changes | Module 'Prete' version differs from the
member role is missing !
README, or argument names changed between versions |
I Oumer asks for a secret path you do not know | Expected. It is theirs to confirm l
mis References
Identity and access groups, consumer and access group instructions
Sharing secrets,
the full four step model and usage
Entities, creating entities and aliases
ACL policies, for the owner team
onboard-module-tfs-group, consumer group module
esmnamespaces, namespace Terrafern repos
onboard-module-tfs-identity-entity-alias, entity and alias module
Groups Onboard Generator, generates the Terrafern block
* Support
Support comes in many man me cant to see pace tee datertaco quides, the setup guides and
the more personal Chats for teams themselves.
Fine the option we weRe melon
a: Warning
A Gradie: Build Error
Cursor Tak
Lo Age
+ Message Copilot
ÂU THỨC
‹a id="support"
#3 Support
