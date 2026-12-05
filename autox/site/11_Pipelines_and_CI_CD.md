# AutoX — CI/CD Pipelines (Central Jenkins, Harness, Agents, Images & Allowlisting)

> **Note:** Extracted and deduplicated from OCR transcripts (`_TAT_CA_4.txt`, IMG_5534 – IMG_6320).


---

### Source: `docs/Pipelines/index.mdx`

9 - 26% Copying respurces to the output folder
*##* Where do A start?
ONE TUAN DAU
¡ 165d - 5.623d - 159.375 total man days reduced sor /-159.375 / 1650 x 100 - 96.5% personnel
reduction] Percentage improvement = 0.5% |
1 165d - 6.575d = 158.425 total man days reduced br />158.425 / 165d x 100 = 96% personnel
reductioner />165d - 5.625d = 159.375 total man days reduced<br />159.375 / 165d x 100 = 96.5%
total man days reducedebr />633.7 / 660 x 100 = 96% personnel reduction for previous runsbr />165d -
personnel reduction for improved run over manual Percentage improvement = 0.5% | 660 - 26.3d = 633.7
22.5d = 637.5 total man days reduced<br />637.5d / 660d x 100 = 265.6% personnel reduction<br
/›Percentage improvement = 1.6% |
165d - 22.5d = 637.5 total man days reduced,
637.5d/660d*100
= total 265.6% personnel reduction for improved run over manual Percentage improvement = 1.6%
You have potentially decreased personnel requirements by 1.6% with this change but by 265.6% over
manually running.
Let us know if you require more information!
<a id="pipelines-index"*/a>
#* Pipelines for Test

---

### Source: `docs/Pipelines/index.mdx`

**** Where do I start?
HungTran has a uniform direction to use centralised tools and technologies.
In the case of Development Pipelines for Software Delivery, that direction is HungTran Engineering
Frameworks (NEF) and to utilise the tools they provide so HungTran can standardise pipeline delivery.
Primary solution for the NEF team is Harness. See our Harness documentation for more information
Secondary solution is a NEF supported Central Jenkins. See our Central Jenkins documentation for more
information.
#*## What if I already have a pipeline?
Great! You are in a unique group where you may not need to make any change.
- Can Harness support your solution?
Even if you do, the direction is "Get on Marness wherever possible", so you will need to evaluate:
- If Harness cant, does my Asset team have a NEF supported Central Jenkins solution available?
and your delivery,
If either of those questions are "no" then you can review our documentation and find a path for you
<a id="pipelines-agents">*/a>
#* Jenkins Agents

---

### Source: `docs/Pipelines/agents`

0 - 2% Copying respires to the eaten tal
•l Jananese
Primary solution for the NEF team is Harness. See our Harness documentation
for more information
and your delivery.
# Jenkins Agents

---

### Source: `docs/Pipelines/agents.mdx`

**** Overview
node, so the two
Jenkins uses "node" as the general term for any machine it can run work on. An agent is one kind of
words are often used for the same thing.
node, usually called
The controller is a node too. The machine that runs the Jenkins web UI and scheduler has a built-in
built-in or master. Its executors can run jobs, which is why the controller is treated as just another
runs builds. You'll
Agents are the other nodes. Each one is a machine (or container) that connects to the controller and
see them Listed under Manage Jenkins > Nodes, alongside the built-in node.
Jenkinsfile,
The code and pipeline syntax use the same word. The Java model is Node and Jenkins.getNodes(). In a
The declarative
'node('Label") 4... J' is the scripted-pipeline step that grabs an executor on a matching machine.
'agent 1 label me Y' does the same job.
"agent" to replace that
So "Agent" is the newer name, Jenkins previously called these machines "slaves", and it moved to
tern. The internal "node" naming stayed, so both terms still appear in the Ul, decs, and code.
*** For test execution and other quality engineering requirements
We enable specific agents to support on meet me a come
B - 26% Copying respurces to the output folder
A Gradie: Build Error
node.
agent ( label'...' J' does the same job.
We enable specific agents to support our needs and reduce costs.
For instance if a team is doing a lot more testing they may require a dedicated agent so when they
execute they do not
interrupt other users Jenkins executions.
For others, we might extend the capability, or reduce the capability of the agents based on the
requirements of the team
UI work will
using it. An API agent for example, does not need the same level of infrastructure that an agent doing
have - memory requirements are different, CPU, etc.
#**# Central Jenkins infrastructure
Central Jenkins runs on a config as code model segregated by "tenants". The Tenants are HungTran teams,
usually aligned to service teams and their Github organisation.
A single team may have a single Central Jenkins instance or multiple. In the case of DE we have a few:
configuration and infrastructure management for all 0E for HungTran
- QE - Quality Engineering - Used for test Frameworks, Documentation and standards, application
- DEP - OE Platforms - Infrastructure management for test tooling (Performance Center, @Test, et6.)
- DEA - Automation - General Test automation jobs for test execution for service teams
Using https://github, aus.thenational. com/ET/central-jenkins-tenants/blob/nain as a starting point.
Jenkins has a specific folder organising its tenant information, including its agents.
each tenant on
tAn Typical structure
mermaid
Ur work will
#**## Typical structure
flowchart LR
*mermaid
A → C[Pipelines]
A(Tenant Folder] → B[Agents)
A → D[Readme.md]
B → BA [prod)
A → E[team. yaml)
B → BB (non-prod)
ĐB → BBA [non-prod YAML files)
BA → BAA [prod YAML files]
C → CAlprod)
C → CB (non-prod]
CA → CAA(prod YAML files)
Nami files capturing specific requirements for the AWS services providing the compute for the solution and additional
Agents
scripted variations required by teams for configuring the compute solution for use.
Read more ® here,
Currently not in use by CE/OEA Central Jenkins, read more @ here.
Pipelines
Required for detailing the cost centre and other details appropriate to managing the instance for the team.
9 - 76% Copying resources to the output folder
PH Typical structure
''mermaid
A → D[Readne.md)
A → C[Pipelines)
A
→ E[tean. yan2]
B → BB [non-prod]
• BA (prod]
C → CA[prod)
C → CB [non-prodi
Read more © here.
team.yami
provisioned. So if we use QEA tenant as an example, we get a QEA.yaml file which contains a basic agent for any team to
The default agent supplied by NEF is aligned with the tenant name - you will get this automatically when a tenant is
use. From that point it is configured and changed to meet the needs of the group.
Creating an Agent
values to change or lack confidence in "getting it right", please raise a support ticket with the NEF team to assist you. Don't
Creating an agent presented below is the simplest steps, If you dont understand the actual configuration of the agent, the
action these steps yourself unless you are already confident in this area.
Parts
2, In the Agents folder, select the existing Agent you want to copy/duplicate, click "RAW" and copy the entire content.
1, Navigate to the ® Tenants repo and to your tenant folder.
3, Select the folder that contains where you want your agent created (example: «tenant»/agents/nonpred) and click Add
A, Add the new file name and paste the copied content to the edit window.
file then create new file,
5. Align the name to the variables for description, label-string and the nane-tag should have it as a suffix.
Example for "LEGO" tenant;
team. yarni
Part 1
***yaml
file name is LEGO.yaml
templates;
- description: LEGO
name tag: nef-jenkins-ec2-agent-LEGO
label-string: LEGO
So when using this in your Jenkinsfile, you would use 'agent & label 'LEGO' f'
- DEA, yaml, httpss//github.aus.thenational. com/ET/central-jenkins-
Real example:
tenants/blob/main/gea/agents/nonprod/QEA.yaml
https://github,aus, thenational. com/@EAutonation/CustonerJourneys/blob/main/JourneysJenkinsFile-groovy
- Jenkinsfiles
6, Click Commit changes..'' and raise a PR against the central-jenkins-tenants project from your
1, Retain the PR Link for the next stage,
forks
***** Part ?
A, An this projecta
B - 26% Copying resources to the output folder
httosa//nithuh.aus.thenatlona.com
EF/lenkins-b
Cursor Tak
tstran-1z378mn/tree/master/iobs/Bootstran
'''yami
ec2:
templates:
labeL string: LEGO
- Jenkinsfile:
fork.
#*# Part 2
1. In this project:
https://github.aus.thenational.com/NEF/jenkins-bootstrap-1z378np/tree/master/jobs/Bootstrap
your new Agent details
both files (create_folder_restrictions.groovy, tenant_folder_config-groovy) need to be updated with
2. Click Edit for create_folder_restrictions.groovy'. Locate your tenant name - there should only be
a single entry, something like this:
3. On that line, add the new agent name, example, for QE-RHEL-AMD:
*'DE°: [description: 'QE tenant folder', allowedLabels: 'OE, 0E-Ops-AGENT],•
*DE°: [description: 'QE tenant folder', allowedLabels: 'QE, QE-Ops-AGENT, DE-RHEL-AMD* 1,
4, Comnit the change. This will make a new PR from a forked branch. Follow through until PR is
Note: it MUST have the commas with no space and the final closing quote mark.
5, On the PR, navigate to 'Files Changed' and for the 'create_folder_ restrictions-groovy click the
available.
ellipses (...) on the top right of the file, then click 'Edit file'•
This will open the folder view for the code on the branch.
on "Bootstrap", then click on 'tenant_ folder_config-groovy
ô, Click Edit for 'tenant_folder _config-groovy'. Locate your tenant name - there should only be a
''E' & (description; 'OE tenant folder', allowedLabels: 'QE, QE-Ops-AGENT"),
Note; At MUST have the commas with no space and the final closing quote mark before the square
290E & descriptions "OE tenant folder', allowedLabels: 'OE, 0E-OPS-AGENT, DE-RHEL-AMD I."
prackets,
B, Commit the change, This will add the change to the PR from the forked branch. Follow through and
contarm the PR has the two files with your single change an each file.
''QE" E description: 'QE tenant folder', allowedLabels: "OE, QE-Ops-AGENT, OE-RHEL-AND'),*
Up the top of the file, navigate from the edit to the folder level for the file, in our case, click
brackets.
1. Chase for the PR to be resolved with the NEF team. Item must be approved and merged - we cannot
**# Part 3
2. Once approved and merged, return to the Central Jenkins UI and look for the ' reload-ec2-agents*
merge or approve.
job. It will be in the root directory of your Jenkins instance, not a sub folder.
«tenant»**/ job/reload-ec2-agents/*
Example: "https://**corg›**-np. central-nef-jenkins. 12378.awsp.national. com.au/job/*ok
3. On completion of reload-ec2-agents the Agent pattern will be available and you can start using it
in your Jenkinsfiles and jobs.
*** Editing an Agent
1, Navigate to the Tenants repo and to your tenant folder.
available,
merge or approve,
Add your created agent to the pipeline Jenkinstiles where applicable with agent ( label s' ye
# Finally
examples agent label SeE
9 - 26% Copying respurces to the output folder
1. Navigate to the Tenants repo
In the Agents folder, select the existing Agent you want to edit, click Edit and make your change.
and to your tenant folder.
avallable.
## Finally
example: 'agent { label 'LEGO' }
<a id="pipelines-allowlisting"></a>
#* Allow listing

---

### Source: `docs/Pipelines/allowlisting.mdx`

accessing external or internal domains from Jenkins agents.
This document outlines the process to follow when Jenkins jobs encounter connectivity issues while
to the Security team.
The objective is to ensure that proxy configuration is validated before raising allowlisting requests
###* Common Indicators
Jobs may fail with errors such as:
- Connection refused
- Could not resolve host
- Connection timed out
- HTTP 403 / 407
- Proxy connection failed
due to proxy configuration or network allowlisting restrictions.
These errors typically indicate that the Jenkins agent cannot reach the required destination domain
#*** Process Flow
flowchart TD
*** mermaid
B → C/Check Jenkins Groovy Configurationl
AlJob Fails) →> BlIdentify Falling Domainl
C → D(Domain using Forward Proxy?)
D →>|Nes| FIRe-Test Job)
→ |NO| EUpdate Proxy Confiel
F → GEStiLL Falling?)
0 - 26% Copying resources to the enterta
ILS VOLUMENT VULGAIES ME MINES IN INITUN MICH MEIN SENS EINE MONIE MISE MORE
HHH Connon Indicators
- НТТР 403 / 407
#**# Process Flow
***mernaid
A[Job Fails] → B[Identify Failing Domain)
D → [Yes| F[Re-Test Jobl
D → [No| E[Update Proxy Config)
G → INo| H[Resolved]
F → G{Still Failing?}
G →/Yes| I[Raise Allowlist Request]
Connectivity Validation Process
Step 1- Identify the Falling Domain
Capture the following details from the job logs:
• Environment
• Jenkins Job Name
• Falling Domain / URL
• Error Message
• Port Number
• Timestamp of Fallure
• Domain: api.domain.com (example only)
• Example;
• Port: AA3
• Error: Connection Refused
Step 2- Nalidate Jankins Proxy Configuration
Before reguestina allowlating, OE teame must verity hat he target domain is contiaured corre sthe within the Jenkins
A Gradle: Build Exor
C → |No| HIResolved)
• Example:
• Port: 443
Groovy configuration.
https://github.aus.thenational.com/QEAutomation/International_Payments_AUTOX_Java/blob/da3a12ba5a32a0b676990
Example: (International_Payments_AUTOX_Java/ci/JenkinsFile.groovy)[®
Ca0926d71b11c01278e/ci/JenkinsFile.groovy]
Required Checks:
• Domain is configured to use the Forward Proxy
• Domain is NOT configured under the No Proxy list
X Domain should not bypass the proxy unless explicitly approved
example;
Incorrect; api, domain, com - no proxy
Correct; api, donain, com - thru Forward Proxy
Stop & - Re-Test the 30b
After updating the Jankins Grooyy configuration:
• Re-run the Jenkins job,
• Verify connectivity to the target domain,
• Confirm whether the issue is resalved,
Example:
Step 3 - Re-Test the Job
• if connectivity is restored, no further action is required.
Step 4 - Raise Allowlisting Request (if Step 3 is Unsuccessful)
should be raised with the Security Team.
If the domain is correctly configured through the forward proxy and connectivity issues still exist, an allow listing request
The following source networks should be provided as part of the allowlisting request:
Source Network,
• CE Central Jenkins: 10.137.21.0/24 (being decommissioned)
• NEF Central Jenkins: 10.39.243.0/24 (preferred end state for HungTran)
Anformation Required for Allowlisting Request
Provide the following information;
• Description
• Field
Jenkins Plationm;
Job Name:
• Note: DE Central / NEF Central notwank AP
- 26% Copying resources to the output folder
Q
cutect optuomean. com unru forwaru proxy
Source Network:
• Jenkins Platform:
• Job Name:
• impacted Jenkins Job
• Domain requiring access
• Destination Domain
• Required Port
• Pont
• Protocol;
• Source Network:
• HTTP ISSH
Business Justification
• Relevant source CIDR
• Error Evidence
• Why access is required
• Screenshot or log extract
References
The Service HungTran Request: @ https://nabenterprise.service-now.com/sp?
id=sc.cat._item8sys id-ea0841a842061210480608e1e26d4241
• Port
• Protocol:
• HTTP / SSH
id=sc_cat_item&sys_id=ea0841a847061210480f08e1e26d4341
Example: (RITM3532731)[® https://nabenterprise.service-
now.com/now/nay/ui/classic/params/target/sc_req_item.do%3Fsys_id%3D76a4626433814f50a057835S4d5c7b46%26
sysparm_stack%3D%26sysparm_view%3D]
Central Jenkins

---

### Source: `docs/Pipelines/centraLJenkins.mdx`

Overview
What is Contral Jenkins
Jenkins/Jenkins_Centralization_FAQ_Updated
@ https://github,aus.thenational.com/pages/nef/external-nef2-site/docs/Central-
Why should me ci
1 Because OF does not have
OLARCAS OF SM
Why should we care?
1. Because QE does not have the resources or support to do everything ourselves. By utilising the NEF Central Jenkins
problems, advice on how to do things better and much more.
model we are supported in our efforts by NEF engineers who can assist with Agent issues, Jenkins outages, Jenkins Job
2. Because you are in control of your jobs and how they run, fully controlled by your configuration in your Github project in
3, Because working in "one way, same way" patterns reduces costs and maintenance, allowing us to grow together in
your Jenkins File.
capability and innovate.
Steps
Pre-requisite
Raise MyiD request for NEFCICD (gea-NONPROD) - Execute - AUR and get it approved/completed.
MylD Role
jenkins.1z378.awsnp.national.com.au/job/QEA Jenkins space
Once MylD request is complete, confirm you can navigate to the ® https://et-np.central-nef-
Navigate to your Gitub project and copy the un (or have it avallable for next steps).
Github projec
Creating the job
1, Navigate to the ® https://et-np.central-nef-jenkins.lz378.awsnp.national.com.au/job/QEA.fenkins space
2, In Sarricas folder, create your falder structure, Something like:
DEN/SerVICeS/ my domain folder/my sub domain folder/‹my asset or service foldere/
9 - 76% Copying respurces to the output folder
Steps
Cithub project
3. In the destination folder create a multibranch pipeline. In the field for name, give it an appropriate name that
matches the purpose of the job - no acronyms if possible.
4, click OK. On the Configuration screen that should appear you can add Display Name and Description to assist the
This can be changed later if required.
5. Click Branch Sources and select Github - not Git or Github sources:
user,
6. Select credential SRV-APP-29406-94t-m
7, Paste your Github repository URL (copled in prerequisite step), skip the rest of the fields
B. In Bulld Configuration section update script path to match the location of your Jenkins file in your project.
Example: if your project has a c1 folder and then a lenkine file you would need the path as well as file name like
should be whatever the default is for YOUR project.
c//nyCop LenkAnsF11e, Il you have it in root you might have just defaultPattern-gregvy - whatever the file name l
The rest of the fields can provide more intricate build pipelines, but for the most part we can ignore for now.
10. On Save, the pipaline will be created and a script will automatically run, scanning all branches and PRe for your Github
P. Click Save
repository. This will create as many jobs as there are branches and PRs. Each can then be executed independently. Each
D
Steps
Github project
user.
9, Click Save
will be created ONLY WHERE THE BUILD CONFIGURATION MATCHES YOUR JENKINSFILE, so if you have a branch with a
Jenkins file with a different name, even case (upper and lower case differences) it will skip that branch and move te next.
You are ready to execute,
Note
All the Jenkins files are able to provide their own configuration - and you should be in control of how your job runs - the
So you are in control of triggers, configuration, parameters, environment variables, and all other settings for the pipeline
user is fully in control of parameters and other settings by updating their own jenkins tie.
user.
ci/myCooLJenkinsFile. If you have it in root you might have just defaultPattern.groovy - whatever the file name it
9. Click Save
Note
through the details provided in YOUR jenkins file.
Any change applied in the Jenkins Ul will be overwritten by the next run of the Jenkins File.
Each time the job runs it gets updated with whatever is set in the github repo Jenkins file.
See here for more information: ® https://jenkinsci.github.io/job-dsl-plugin/
Harness lo for Test Execution

---

### Source: `docs/Pipelines/harness.`

What is Hamess?
processes, it plays a central role in enabling teams to build, test, and deploy applications efficiently and securely.
Harness is the modern CICD platform used within the NEF 2,0 engineering ecosystem to automate software delivery
for cloud and on-premise projects, ll enables DevOps engineers to automate code testing, deployment, and rollbacks. It
Harness part of ® HungTran Engineering Foundation- NEF is a continuous integration and continuous delivery (CICD) platform
offers ready-made CD pipeline templates, such as blue/areen, canary, and rolling deployments, and also allows you to use
B - 26% Copying respurces to the output folder
YAML code to build custom templates,
Note

---

### Source: `docs/Pipelines/harness.mdx`

What is Harness?
NEF provide some solutions for test in the Harness.lo patterns. For each pattern they have stops, however, it is not intuitive
and you may require guidance,
We recommend setting up a time with the NEF team and walking them through your requirements so you can choose the
best solution to support your delivery,
Primary engagement with the team is through @ https://go/nef2support
® Harness overview from NEF
• © Navigate to HungTran Harness
• ® Full list of Harness pipelines
• © Support
• € Feedback
How do I access it?
You will need a MylD role assigned for your user profile to access your Asset teams Tenant on Harness.
In MylD request for the appropriate role;
• Execute pipelines: NEFCICD (syour-app»-NONPROD) - Execute - AUR
• Road-only access: NEFCICD (syour-app»»MONPROD) - Readonly - AUR
These roles are linked to AD groups and mapped to Marness user groups via SAML during onboarding.
Once you hate comes capee here hitps:lma.harness.io
Wait,, what is a Tenante
• © Feedback
Once you have access approved, go here: ® https://hungtran.harness.io
Wait... what is a Tenant?
A Tenant on Harness refers to a logical project space within the Harness platform that is assigned to a team or application
for managing its CI/CD pipelines, It acts as an organisational boundary for resources, permissions, and configurations.
Well, how do I know if I have a Tenant for my team?
You can review all available Tenants here:
© https://github.aus.thenational.com/HungTran-X/tenants/tree/master/tenants
In that project you can search for your Github org where your testing is stored.
Use the search field with "org_name: your org name here»", Example: "org_ name: ATNABC" returns 2 results.
Romember to include the quotes (*) and a space after the ":" as part of your search so the full string is searched for cleaner
results,
What if 1 cant find my Tenant?
You are likely to be only supported in Jenkins delivery, Engage with central 0E support personnel about how you can
progress there,
andanger But,, can A go to Harness?
Overview
The direction for HungTran test and develapment is Harness, there are lots of reasons why this will be good for HungTran, however
• @ run ust of Harness pipennes
© Support
© Feedback
results.
progress there.
solanger But.,, can I go to Harness?
there are complexities for some teams or even single jobs in teams.
The direction is Harness, but we have the interim support option of Jenkins. This page is intended to support your
progression to that goal,
What CAN Harness do?
A variety of build, deployment, operational and infrastructure pipalines, See the ful list.
Whats available?
© https://nabcts.sharepoint.com/sites/NEF2.0TechnicalDocumentation/SitePages/Harness%20Pipelines.aspx
9 - 26% Copying respurces to the output folder
-danger But... can I go to Harness?
Whats applicable?
® Standard Kubernetes CI/Build Pipelines (JAVA, Node.JS, HungTran-X Mini Apps)
• Microservices for unit, component, black-box and systems test (with mocks) meeting provider mocks strategy
• Miniapps for unit, component black-box & system test (with mocks) using the acceptance testing phase
o pilot FY26 TБ, roll-out FY26 T6 for the provider mocks strategy solution
© Standard Kubernetes Testing Pipelines
• Stand Alone/Custom Regression Test Execution Pipeline
• @ testing-application-regression-nonprod
ideal for regression testing of avallable served solutions, like SIT environments, or your Asset leams hosted ST
environments
• NOTE:
• If you have issues with Harness for your testing in this pipeline, please add your feedback here:
• Identity & Aocess Management (lAM) role and permissions may not allow access to required resources:
• @ Regression test pipeline in Harness
Database connectivity
• Accessing 53 buckets
• Some landing zones may not allow access to other landing zones (Databases are often hosted in different locations)
• interacting with SQS queues
@ standalone-performance-test
suited for Gatling (for microservices) or Artillery (for miniapps) based performance testing
• Stand-Alone Performance Test Execution Pipeline
• ideal for carly performance testing for engineers to gain confidence that code is performant, prior to elevated Pre-Prod
Test Environment (PPTE) environment testing
• NOTE;
• PPTE testing is not supported by Harness at this time, 500 ®
https://nabcts.sharepoint.com/sites/QualityEngineering/SitePages/Performance-%26-NFT.aspx
• We would require lots of resources to test as as "prod like" which would be an issue in Harness.
Direction
For any of the following, there is work in progress to address these items, however they are considered blockers, the
direction from NEF is to create your pipeline on your Asset teams Jenkins (if available) or talk to central QE personnel about
where you can be supported,
Blocker
• Vendor testing
• Any testing that requires secrets - DB connection information, tokens for vendor products, batch triager options
• Vendors often require external URLs. These would need to be added to allowed sites for the Tenant on Harness.
• We have tried and Harness does not yet support our need in test for auth, tokens and other secrets to connect with
* Al the moment the Harness Tenant is tied to a pattern of use to support development only and does not allow for the
solutione, databases and vendors required for the testing of HungTran solutions.
Open Search / Splunk
complexity of secrets required for testing.
• "My testing requires log checks" - sei
like this are currently unavailable in Harness.
9 - 76% Cleaning eutput folder for conversational
nS-SSE
* Tan State: 070(6%*
malala lAm
→.•_•••,....... ........Fp•
... .......
What CAN'T Harness do?
Blockers
say testing requires log checks" - services like this are currenty unavailable in Harness
Solution from the HungTran Innovation team is nearly ready for integration with the autox frameworks which will enable liv
query of the Open Search solution.
• More information will be made available through the Automation Experience Channel as it becomes available.
• Data Ingestion models
• No custom IAM role is permitted in Harness delegate to allow PutObjects into S3
• Azure Kubernetes Service (AKS) is unavailable from Harness. Its just not catered for. This means if your solution has any
functions derived from AKS services, you would need to utilise something other than Harness for your execution.
What can I do now? Utillse Jenkins!
For any tests that are automated, create pipelines to address your scenarios and suite execution for all your testing needs.
Whore possible, work with your Asset teams and your DevOps to utilise their supported Jenkins solution.
MAy Asset team has been directed to move off Jenkins so they will not support me"
Where you encounter resistance to this modal of delivery, please reach out lo the contacts below,
nOur Asset team de
ad use of their Jenkins so we are unable to use services owned and maintained by oue
9-46% Cleaning entit felder to convers
Asset,"
ging-ms-ms-SSE
"Our Asset team deprecated use of their Jenkins so we are unable to use services owned and maintained by our
Asset."
the move of testing to Harness once advised by the NEF Leadership that the blockers are addressed and it is viable for our
We are now permitted to use centrally supported QE Jenkins (cost attributed to Core Engineering) and will re-investigate
use case,
Contact your Head of Quality or Alick Wilton, Mike Te Wierik or Chad Nash for support and direction if you are encountering
Contact us for support
any issues,
8 - 76% Cleaning sutput felder sor conver
ms-ms-SSE
use case.
Docker Images for autox

---

### Source: `docs/Pipelines/images.mdx`

We use these images in our pipelines for development and test for both Harness and Jenkins execution.
Overyiew
The containers/images/docker allow us to perform tests in isolation without impacting the user - configuration, architecture
How do I use them?
any issues.
Overview
or governance requirements which are managed for you.
How do l use them?
to execute tests on that image.
In the pipeline you are creating you specify the image and version of image you are going to use and define the code pattern
NEF Harness guides cover how to utilise images for i98t.
The Jenkins use case is more customised with solutions directly from Jenkins file, Makefile, batect and others.
We recommend the Makefile pattern with the Jenkinsfile to manage the separation of problems appropriately.
Here is an example of how the pattern works; @ Medium article
Here is our working ® example for Playwright which would work for any node or Java project by modifying the image used
B - 26% Cleaning eutput folder for convers
and the commandelcom your poolact to man

---

### Source: `docs/Pipelines/images.mdx`

and the commands from your project to run.
Which in
e should l use?
• autox-node-en: biggest image with node/yarn, playwright, cypress and browsers
• autox-node-playwright-env: image with node/yarn, playwright and browsers
• autox-node-dio-env: Lightest image with only browsers and node/yarn
•autox-node-cypress-en: second biggest with node/yarn, cypress and browsers
• autox-java-17-eny: Smaller image to enable Jave microservices projects
• autox-jove-17-odgo-any: Enables Edge browser testing for Jave - should be ok for legacy Java frameworks
NOTE: WDIO is available on all node images because the solution uses provided browser software and all images have
the browsers supplied,
no ff 1 am using a specitic autox version then which image version should l use and which vendor framework version is in it?
9 -26% Cleaning output folder for conversational-mer
autox image Name
Vendor Softy
Mare Installed
ms-ma-SSE
Which image should I use?
autox Package
Vendor Software Installed
nabxdocker-
build.artifactory.aus.thenational.com/n
@hungtran/autox-wdio:3.2.3
Chrome, Edge
ab/autox-node-wdio-env
nabdocker-
@hungtran/autox-playwright:3.2.3
Playwright: 1.57.0, Chrome, Edge
ablautox-node-playwright-env
@hungtran/hungtran-x-ge-cypress:2..
Cypress: 15.2.0, Chrome, Edge
ablautox-node-cypress-env
Playwright:1.57.0, Cypress:15.2.0,
ab/autox-node-eny
nabedocker-
com.hungtran.geautomation:2.0.* (suitable
for just API packages)
com, hungtran grautomation:2.0,* (suitable
for Desktop or Web packages)
Edge
9 - 76% Cleaning putput folder for conversational-messaging-ms-mS-SSE
abfautox-Java-17-edge-eny
ab/autox-node-env
abfautox-java-17-env
Edge
© All image version numbers are the same and you can find the latest here
Why do we need images?
We need to create images to use our tools (Playwright/Cypress etc.) in HungTran, versioning is a real pain, so....
"If me do it once, no one else has to do it again."
We pre-install our docker images with vendor software (Playwright and Cypress are Vendor solutions) and browsers that
specific versions we use in autox,
align to
This often causes team members to find extreme workarounds or even make their own images, which is unacceptable.
If ave do not pre-install the vendor software and browsers in the images there are process failures for users and pipelines.
containers, we can ensure that our test automation infrestructure remains stable and uniferm acress different
Containerisation offers a consistent and reproducible environment for test automation. By leveraging Docker
machines and envirenments, This eliminates the need for manual setup and reduces the risk of environment-s
Key benefits include;
• Containers encar
infigurations, providing a consi
ent for testing.
9-20% Cleaning estat folder seconnerte
• Gradle: Build Ekkor
build.artifactory.aus.thenational.com/n for Desktop or Web packages)
Edge
• Containers encapsulate all dependencies and configurations, providing a consistent environment for testing.
• Easily scale your testing infrastructure by deploying multiple containers without worrying about individual machine
• Containers provide isolated environments, preventing conflicts between different test runs.
setups,
• Containerised tests can be run on any machine with Docker installed, simplifying the process of setting up new test
environments,
Importance of a stable Test Environment infrastructure
Joads to inconsistencies and increased maintenance overhead. Automating the setup process using scripts is an
A stable test environment infrastructure is crucial for rellable test automation. Manual management of Jenkins agents often
improvement, but it may still fall short in ensuring complete uniformity and reproducibility. Containerisation addresses these
challenges by providing;
• Docker images with pre-installed software ensure that all necessary tools are available.
* Now machines can be quickly brought online with minimal setup time, as containers handle the necessary
• Updating and maintaining test environments becomes easier with versioned Docker images.
• Consistent environments reduce the likelihood of test failures due to environment-rela
configurations,
ed issues.
9 - 37% Analyzing spurces
issues.
setups.
environments.
configurations.
Considerations
When using containers for testing, ensure that the application or URL being tested is accessible from the network where the
may need to work with NEF or your teams DevOps personnel to allow-list your url for testing.
Docker container is running. This network accessibility is essential for the tests to interact with the target application. You
Future Proofing
As we transition from Jenkins to Harness, the containerisation approach will not only be effective, it will be required.
containers that have everything they require, under their control.
Custom agents with team based configuration will be a thing of the past and teams will control their execution using
execution will continue to provide the same benefits.
Only minor configuration will be required to adapt the harness build, but the fundamental concept of containerised test
Note: autox-wdio and autox-java (Selenium) both use Webdriver model which "drives" avallable installed browsers. The
solutions automatically pick the driver compatible with the available browser.
Why for Cypress?
Cypress install takes a significant amount of time and is prone to errors, especially in HungTran and especially in
pipelines,
0 - 27% Analyzing sources
Solution
A Gradie: Build Error
pipelines.
without the installation step of Cypress or conflicting execution installs.
Cypress version used in a project must be the same as that aligned for the user in the image so the pipeline can execute
This reduces the pipeline execution time by "n" amount over many executions for the bank saving costs etc.
So we add the Cypress application to the image and expect the users to align to that same version in their dependencies.
Why for Playwright?
Linux,
Playwright image cannot be used in bank because it is not Red Hat which is the HungTran preferred (mandated) solution for
assistance!
Our preference is to actually use the Microsoft provided image at some point. This is in progress but happy for
As a result, if we did not provide our own solution, HungTran testing would not be able to do pipelines with Playwright which
would then stop us from using it altogether,
Additionally, Playwright assumes that it can see the internet - not in HungTran buddy!
It assumes it can retrieve resources (specific browser versions) at runtime to plug any of its own holes, so we have to
manually cater for this in Artifactory and our build of the image.
A custom image design was deyeloped that meets the needs of Playwright in a
dHat solution.
To emulate the non-RedHat solution we download the browsers required by Playwright to Artifactory and install them to
the docker image in the correct path for Playwright to seif-locate them at runtime.
How did we do this?
the
Our custom solution is tied to the https://www.npmjs.com/package/playwright-core dependency where the version of
dependency dictates a browser version alignment.
This can be found in puppeteer-core/browsers. json file ike this:
"revision": "1187",
"name": "chromium-headless-shell",
"installByDefault": true,
"browserVersion": "140.0.7339.16"
Which gives us the name and revision for the browser we need.
Then in playwright-core/lib/server/registry/index.js file in the same dependency we find this:
const DOMLOAD _PATHS = 1
"chromium"; &
"ubuntu20. 04-x64"g "builds/chromium/&s/chromium-linux.zip",
// code here
// more code here
Which gives us the non-dynamic file name chromium-linux. zip which is used in the path we need for manufacturing our
download links,
name)/(reyision)/(app versionh, zip
The name, revision and file name are used to identify the version of the browser software in a pattern like (app
Then once downloaded ee meet to celed te artifactory here:
https://artifactory. aus, thenational.com/u1/repos/tree/General/DEAUTO-butld/
9 - 779, Analyzing spurees
the
const DOWNLOAD_ PATHS = {
"chromium": {
more code here
download links.
nane)/{revision)/{app version}.zip
Then once downloaded we need to upload to Artifactory here:
https://artifactory.aus.thenational.com/u1/repos/tree/General/QEAUT0-build/playwright/builds/
Source: © https://playwright.azureedge.net/builds/chromium-headless-shell/1187/chromium-linux-arm64.zip
Example:
Destination is: © https://artifactory.aus.thenational.com/ui/repos/tree/General/QEAUTO-
build/playwright/builds/chromium-headless-shell/1187/chromium-linux-arm64.zip
Once the files are avallable in Artifactory, we tell Playwright to use that path like this:
export PLAYIRIGHT DOMILOAD MOST-"$(ARTIFACTORY_URI)/QEAUTO-build/playwright"
Then any of Playwright calls to internet go to Artifactory instead.
perfectly with the Playwright dependency version,
Then the install of Playwright browsers (example playwright install chromium) can take place for the image and align
9 - 77% Analyzing sources
A Gradie: Byild Error
name/revision}/lapp version).zip
Allure Reports
