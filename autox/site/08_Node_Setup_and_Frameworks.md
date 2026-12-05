# AutoX Node — Environment Setup, pnpm, Cypress, Jest & Playwright

> **Note:** Extracted and deduplicated from OCR transcripts (`_TAT_CA_4.txt`, IMG_5534 – IMG_6320).


---

### Source: `docs/Node/index.`

Node delivers a lot of flexibility to HungTran development resulting in extremely complex testing requirements that cannot be
HungTran's Automation Experience for Node projects
Varning
A Gradle: Bulld Error
Q
R
Y
P
K
x
8. Update project settings to use Gradle wrapper using Build Tools > GradLe
Run Tests
%. Run sample tests included in template project to ensure setup is done correctly. Use sre/test/resources/testng.
xmi®
2. Test results will be available in alture-results/index.html (Allure Report.] file in project root.
Node

---

### Source: `docs/Node/index.mdx`

delivered in just one solution. Listed below are our solutions with the preferred option in bold.
Testing type
Node
Unit and Component
autox-jest
Mainframe
Not supported - please see Java
Desktop applications
autox-wdio
API and microservices
autox-playwright
autox-jest with Axios
Web Browser
Mobile
Is your use case not above? Reach out to ge_aga@hungtran.com.au
Contribution Checklist

---

### Source: `docs/Node/Cypress/index.mdx`

please see the
Cypress is no longer supported in the autox model in any way. If starting a new automation initiative, or inheriting one,
E autox-playwright solution instead.
If you require assistance with your Cypress project, please reach out directly in the autox Chats or the Automation
Experience Channel.
FAQS - Node

---

### Source: `docs/Node/faqs-node.`

SSL Certificate Errors
33:tip SELF_SIGNED_CERT_IN_CHAIN Error
Issue: SELF_SIGNED_CERT_IN_CHAIN Error
When running pm commands (e.g., npm install, pm exec playwright install), you encounter:
Symptoms
npm error code SELF_SIGNED_CERT_IN CHAIN
npm error request to https://artifactory.ext.national.com.au/..•
failed, reason: self-signed
Q
T
Message Copilot
inal
Checking the payload before every submit
uses one of the 10 requests per minute. validateRequest
Submit already returns the same errors, and the extra call
is still available.
Rewriting old filter fields
Unknown top-level fields are left out of the request, so
filter files can keep _meta, customer_type,
operator inside customer or accounts is sent as written.
instance_name, and a top-level count_constraints. An
rewrite them.
> and ‹ are not in the API and fail there. AutoX does not
Cypress

---

### Source: `docs/Node/Cypress/index.mdx`


---

### Source: `docs/Node/faqs-node.`

certificate in certificate chain
npm error request to https://artifactory.ext.national.com.au/... failed, reason: self-signed
npm is unable to verify HungTran's internal Artifactory SSL certificate because the HungTran Internal Root CA certificate is not
Root Cause
properly configured in pm's settings.
Solution
This issue indicates that your Node,js enviranment is not fully configured for HungTran's internal network. Follow the complete
setup guide:
A Gradie: Bulla Error
inal

---

### Source: `docs/Node/faqs-node.`

= Node Setup Guide
Specifically, ensure you have completed:
1, Section 1: Root certificates - Export the HungTran Internal Root CA certificate
2. Section: npmrc - Configure pm with the certificate path and registry settings
The nporc configuration must include the cafile path pointing to your exported certificate.
Verification
After completing the setup, verify your configuration:
npm config list
You should see your cafile path and registry settings listed in the output.
Still Having Issues?
1, Verify you've completed all steps in the
= Node Setup Guide, not just the certificate sections
2. Ensure the certificate file exists at the path specified in your nprc
3, Clear pm cache: pm cache clean --force
A, Restart your terminal/IDE to ensure environment variables are loaded
ninal
© Let us know if you require more information!
Jest

---

### Source: `docs/Node/Jest/index.mdx`

Start here!
© https://github.aus.thenational.com/QE/autox-jest-base
What is autox-jest-base ??
FAQS - Jest

---

### Source: `docs/Node/Jest/faqs-jest.mdx`

Playwright

---

### Source: `docs/Node/Playwright/index.mdx`

Q
ninal
To 13
Jest

---

### Source: `docs/Node/Jest/index.mdx`

What is autox-playwright-base ??
FAQS - Playwright

---

### Source: `docs/Node/Playwright/faqs-playwright.mdx`

Initial places to look for help
• It is very likely that one of your colleagues can help you plublish your question to your team.
• It quite possible that any error you get is due do a mis-installation. For example using old libraries with new code.
• the installation instructions can be found at (from specific to general)
• © https://github.aus.thenational.com/QE/autox-playwright-base a working example and a template to use as a
• € https://github.aus.thenational.com/QE/autox-playwright-base?tab=readme-ov-file#autox-playwright-base
• @ https://github,aus.thenational.com/pages/QE/autox-support/docs/Node/Setup/Setup-node
starting point
Errors:
• SyntaxError: the requestd module '@hungtran/autox-playwright' does not provide export named'... PlayWrightProjectPRops
• you failed install properly: please follow @ https://github.aus.thenational.com/pages/QE/autox-
support/docs/Node/Setup/setup-node
ninal
T 13

---

### Source: `docs/Node/Playwright/faqs-playwright.mdx`

Setup guide

---

### Source: `docs/Node/Setup/index.mdx`

your access to mobile test solutions.
The following is a guide to documentation provided by the autox community to follow when you are setting up or refreshing
some links will require that your request the myid role Confluence Enterprise (nabc-PROD) - View - AUR
NOTE!
Apple Laptops are the primary use case for HungTran device development and testing because of iOS requirements.
Apple Laptops
their teams as they will only be able to use Perfecto solution or, locally, only test Android solutions.
We are impacted negatively by the decision by vendors and consultancies that are not providing the same technology to
This is something outside the HungTran-X team control, so you should take it directly up with the Workplace team.
As this content is provided by real HungTran users, not HungTran-X core team, they may have HungTran project or team information
Content provided
unrelated to your delivery, A hope you can see the benefit in these shared documents instead of worrying about the
inconsistencies,
A Gradie: Build Error
Q
D
ninal
NOTE!
inconsistencies.
confluence pages.
If you have suggestions for improvement for the pages ensure you advise the authors via the comment panel on the
Access
To request for Perfecto access:
• @ Perfecto for Testing - USL Edge project team
Other Access Requests:
• ® System Onboarding and AD Roles - USL Edge project team
• © Access Requests - US Edge project team
Local setup
New starter laptop setup
• @ Your first step - HungTran Connect team
Azure Virtual Desktops
• E Azure Virtual Desktop setup - HungTran-X team
= AVD Node - HungTran-X team
JOS/Android Dev setup:
• ® Mac SOE Setup - Mobile Service Team
• @ iOS Development Setup - Mobile Service Team
Appium
Q
ninal
П 13
Urner Access kequests:
• ® Appium Desktop setup - HungTran-X team
Mini app setup
• @ React Native Mini-App Setup - HungTran-X team
• © Miniapp prerequisites - HungTran-X team
autox WDIO setup
autox WDIO framework in a Miniapp repo:
• ® Setup in Mini-app repository - USL Edge project team
Node and local environment:
• E Node and local env - HungTran-X team
Troubleshooting
• = SSL Certificate Errors - HungTran-X team
@ Let us know if you require more information!
Configuring Environment Variables in Cl pipeline

---

### Source: `docs/Node/Setup/envVars_CI.mdx`

T
Message copilot
ninal

---

### Source: `docs/Node/Setup/envVars_CI.`

One of the useful & powerful features to customize your jobs in CI/CD pipeline is Environment Variable. Using variables
ensures that there is no hardcoded values) passed and prevents the sensitive information such as passwords from getting
exposed in the logs.
In HungTran frameworks we add new environment variables in the Jenkins file so they are available to the job run, for the
Adding variables
available to the Docker container.
agent/node or to pass-through to batect.myl or Makefile. To pass-through you need to set syntax in specific ways to be
Jenkinsfile
• new environment variables can be added either at the pipeline level where all other variables are declared, as below:
pipeline 1
options {
agent & Label 'ci'
buildDiscarder (logRotator(numToKeepStr: ^5*))
environment 1
no_proxy = "${eny, no_proxy), extnp.national. com.au*
ARTIFACTORY_URL =/artifactory.aus. thenational. com
A Gradie: Bulld Error
ninal
T 13

---

### Source: `docs/Node/Setup/envVars_CI.mdx`

pipeline {
environment {
• or, at the specific stage where the envirnoment variable is needed, for example, Test stage
stage ('Test' ) {
QE_MINIAPP_NAME = 'hungtran-x-ecosystem'
ITERATIONS = 3
CONFLUENCE_SPACE_KEY = ••
BUNDLE_HASH = '0.6.0'
CONFLUENCE_PARENT_PAGE = "•
PERFECTO_DEVICE = 'galaxyS21'
batect.yml
The same environment variables are added in the wdio-env container in the batect.yml file so that Jenkins can read it at
run time.
wdio-env;
image: nabxdocker-build.artifactory.aus.thenational.com/hungtran/hungtran-x-qe-wdio-env:14.1.9
volumes:
- Local;
options: cached
container: /code
working_directory: /code
environment:
T Message copllot
ninal
wdio-env:
- local: •
BUILD_ENVIRONMENT: $(BUILD_ENVIRONMENT: -''}
QE_MINIAPP_NAME: ${QE_MINIAPP_NAME: -''}
ITERATIONS: ${ITERATIONS: -''}
PERFECTO_DEVICE: ${PERFECTO_DEVICE:-''}
BUNDLE_HASH : $(BUNDLE_HASH: -''}
CONFLUENCE_SPACE_KEY: $(CONFLUENCE_SPACE_KEY:-''}
CONFLUENCE_PARENT_PAGE: ${CONFLUENCE_PARENT_PAGE:-''}
Environment variables declared in the Jenkinsfile can be easily accessed in your script via process.env
Accessing environment varibles in test scripts
const appName = process.env. QE_MINIAPP_NAME
@ Let us know if you require more information!
Migration to pnpm

---

### Source: `docs/Node/Setup/pnpm.`

HungTran application security team ® implemented a policy requiring that any node package be past a release age of 24 hours.
Why migrate?
issue and how it was presented and the lack of solutions provided by the application security team at the time, through to
This causes/caused a lot of user issues/errors and confusion in the following period due to the lack of understanding of the
today,
Q
ninal
CONFLUENCE PARENT PAGE: S CONFLUENCE PARENT PAGE: - 'J

---

### Source: `docs/Node/Setup/pnpm.mdx`

today.
HungTran-X team filled the void with a few solution and a lot of people just used agentic solutions to fill the gap.
The most basic fix is "prevent me from downloading anything that is not 24 hours old" which sounds pretty simple but is not
available in the HungTran provided version of Yarn and not available in the current solution of NPM available.
hours but measured in minutes - 24 x 60; who knows why minutes was chosen, certainly illogical in most solutions :/) PNPM
Enter PNPM which had already had some use in HungTran which had a flag for minimum-release-age - when set to 1440 (24
will only allow the dependencies that meet the rule which frees us from being blocked by errors or warnings generated by
our own company.
What does the error look like?
You may have had errors like:
info There appears to be trouble with your network connection. Retrying...
error Error; https://artifactory.ext.national.com.au:443/artifactory/api/npm/node-new-
virtual/@apollo/protobufjs — Request failed "403 Forbidden"
virtual/semver/-/semver-7,8.4..•• - 403
ERR_PNPM_FETCH_403 GET https://artifactory.aus.thenational.com/artifactory/api/npm/node-new-
That, if you clicked the link, gave you something like this:
"Armore"
Q
Message copilot
ninal
avanave in the NaD proviueu version ui tail and nue avanaue in te curren suluton ui vom avallaure.
or
"errors" : I {
"status" : 403,
policy helps prevent supply chain attacks by allowing time for security assessment."
"message" : "Package semver@7.8.4 is too new (23 hours old, minimum age required: 1 days). This
this page will help you fix that without adding unnecessary overrides or resolutions to your projects.
Migrate to pnpm 10.x following the ® HungTran-X Migration Guide.
Migration plan to follow
NOTE: If in a mono-repo you should strictly follow the HungTran-X guide.
If you don't know if you are in a mono-repo, then work with the developers in your team to ensure you are not before
proceeding.
Changes to make - only for "test only" projects
NOTE: Best practice as a starting point in all dependencies and devDependencies is to remove any ^ that exist in your
package.json files across your project.
This will limit your exposure to dependencies updating or introducing breaking changes or security issues to your project.
Example:
"devDependencies"; {
"Gnab/autox-playwright";
"^3.2.3"
Should be:
A Gradie: Build Error
Q
Message copllot
ninal
Mt
uo paye vin ireip yuu in tiat muluul auully ullleutaddl y urciluea ui reauuburo lu yuur piujobto.
"@hungtran/autox-playwright": "^3.2.3"
1. Delete the historical solution
• delete the node_modules folder
• delete any lock files
2. Install PNPM globally for your system
1. ensure its not installed by running pnpm -v
• If you get a version number then you already have it installed. Follow the steps either way to get the latest version for
• If you get an error, we are ready to install.
2, execute npm install pnpm@latest
your system
--global and you should get a message like added 1 package in 2s
3, execute pnpm -v and you should get a message like 11,6.0
3, package.json
• Added "packageManager"; "pnpm@-version>" (optional but recommended for team consistency)
• Remove any "resolutions" or "pnpm" fields - overrides now belong in pnpm-workspace.yaml (see step 5)
• Update all scripts from yarn to pnpm:
• yarn → pnpm
• yarn install -check-files → pnpm install (or pnpm install --frozen-lockfile for Cl)
• npx → pnpm dix
• NOTE:
Message Copilot
ninal
Mt
2. execute pm install ppm@latest -global and you should get a message like added 1 package in 2s
3. package.json
- Use Al Agent to review the package.json scripts to ensure uplift compatibility by asking
• this can be complicated by variations of yarn/npm/np usage that require different approaches for pnpm
• "Update all my package.json scripts to use pnpm. Ensure that any usage is compatible with pnpm and any
changes required are applied accordingly. List all changes made so I can verify them once complete."
Important: Do NOT use "ppm": { "overrides": {...} } in package.json - this was deprecated in pnpm 10. All
pnpm-specific settings now belong in pnpm-workspace.yaml.
4. Create/edit project pmrc in root to ensure team compatibility
node-linker=hoisted
shamefully-hoist=true
minimum-release-age=1440
• shamefully-hoist=true and node-linker=hoisted ensures compatibility with tools expecting a flat node_ modules
• minimum-release-age=1440 ensures the HungTran mandated age for dependencies (24 hours age is required) is applied to
layout (matching yarn 1.x behaviour)
your project,
5, Create pnpm-workspace.yaml in root
For single-package projects (not a mono-repo), create a workspace file with an empty packages array. This is also where
overrides and other pnpm-specific settings now live (pnpm 10+):
packages; D
overridess
A Gradie: Build Error
to resolve compatibility
8D
T
Message copllot
ninal
M4
your project.
packages: []
overrides:
# Example: webpack: "5.97.1"
# Pin specific package versions to resolve compatibility issues
onlyBuiltDependencies:
# Packages that are permitted to run postinstall scripts (pnpm 10 security feature)
- core-js-pure
- core-js
• packages: [1 - required for ppm to recognise this as a workspace root
• overrides
- pin transitive dependency versions (replaces the deprecated "ppm": { "overrides": f...) } in
• onlyBuiltDependencies - array of packages explicitly allowed to run build scripts during install (pnpm 10 security
package.json)
feature)
6. Updating gitignore
• • pnpm-store may be created, if so, like node_modules it should be added to the gitignore to prevent its upload to
• pnpm-lock, yaml should NOT BE ignored (it should be committed)
Github
Verification
After migration, verify;
• popm build - completed successfully
• pnpm install ~ completed successfully
T
Message copilot
ninal
# Packages that
Report any issues you find to the AUTOX Chats or Channel so that we can update this document.
Configuration Files
Files that may appear in your project as it matures in PNPM use:
• pnpm-workspace.yaml - workspace configuration
• nomic — pnpm respects pm config
• pnpm-lock.yaml - lockfile
• pnpmfile.cjs - hooks for modifying dependencies
A comprehensive list of pnpm reserved words and special terms:
CLI Commands
• pnpm add - add a package
• pnpm install / pnpm i - install dependencies
• pnpm remove / pnpm rm - remove a package
• pnpm update / pnpm up - update packages
• pnpm link - link a local package
• pnpm import - import from other lockfiles
• popm prune — remove extraneous packages
• popm fetch - fetch packages based on lockfile
• popm patch - prepare a package for patching
• popm dedupe - deduplicate dependencies
• poem patch-commit - commit patched package
T Message copllot
ninal
• pnpm rebuild - rebuild packages
• pnpm store - manage the pnpm store (store path, store prune, store status)
• pnpm dix - run a package without installing (like npx)
• popm exec — execute a shell command in scope
• popm create - create a project from a template
• popm env — manage Node.js versions
• popm server - manage the store server
• popm licenses - list dependency licenses
• pnpm audit - check for security vulnerabilities
• pnpm why - show why a package is installed
• pnpm outdated - list outdated packages
• pnpm list / pnpm Is - list installed packages
Workspace Commands
• pnpm -w/ pnpm --workspace-root - run in workspace root
• pnpm -т / pnpm --recursive - run in all workspace packages
• pnpm --filter - filter packages by name/path/changed
• pnpm -C - run in specified directory
Used to replace dependency version values with something defined locally:
Workspace Protocol
• workspace:~ - same minor version
• workspace:* - any version from workspace
Used to ensure interaction with just one package defined in the workspace:
Filter Syntax
• --filter ‹ package_name>
• --filter ‹ package_name›,.. - package and its dependencies
- by name
• --filter o.,<package_name> - package and its dependents
• --filter "[commit]" - packages changed since commit
• --filter "}spattern»" - exclude packages
You can share the same version across multiple packages, This allows for great reduction in dependency management by
Catalog
Q
T
Message copilot
ninal
т 13
• -filter <package_name> - by name
ensuring all workspaces use the same version.
This prevents dependency glut where you have multiple versions, just slightly different, taking up space on your computer)
• catalog: protocol - reference versions from pnpm-workspace.yaml catalogs
• catalog:default - reference default catalog
- npm pnpm-specific Settings
• shamefully-hoist - hoist all dependencies (not recommended)
• hoist-pattern - patterns for hoisting
• public-hoist-pattern - patterns for public hoisting
• symlink - enable/disable symlinks
• node-linker - isolated (default), hoisted, or pnp
• store-dir - location of content-addressable store
• virtual-store-dir - location of virtual store
• strict-peer-dependencies - fail on peer dep issues
• modules-dir - name of modules directory
• resolve-peers-from-workspace-root - resolve peers from root
• auto-install-peers - automatically install peer deps
• shared-workspace-lockfile - single lockfile for workspace
• link-workspace-packages - link workspace packages
• prefer-workspace-packages - prefer local packages
• save-workspace-protocol - use workspace: protocol
• use-locktile-vô - use lockfile v6 format (now v9 in pnpm 9*)
• side-effects-cache - cache side effects
A Gradie: Build Error
T
ninal
Setup Github

---

### Source: `docs/Node/Setup/setup-github.mdx`

1. Get access to the required GIT project for your team delivery! Your team should be able to provide you the Myld role you
3. Execute the below two commands in Git Bash:
2. Follow the steps ® here to setup Secure Shell (SSH) details
need to access the organisation/project you need.
• git config --global core.autocrlf true
• git config --global core. longpaths true
• git config -global http.sslVerify false
Note: you may need manually update the values in your (Windows) C:/Users/P##*###/•gitconfig or (MAC)
system is failing to recognise your user access - presents as a permissions error
/Users/P######/•gitconfig file to match the above if your
4. Generate a personal access token ® https://github.aus.thenational.com/settings/tokens
• make sure you add the following settings for the token:
o repo - all flagged on
• admin;org - only read;org flagged on
• gist - flagged on
• save the token somewhere easy to access for next steps
p all other entries should NOT be flagged on
Q
D
T
Message copilot
ninal
т 13

---

### Source: `docs/Node/Setup/setup-github.mdx`

5. Add the token to your IDE:
• IntelliJ
• go to File -> Settings -> Version Control -> Github and add a Github Enterprise Account
o server: @ https://github.aus.thenational.com/
• go to file -> setting -> find from search box -> HTTP Proxy
• token: [Token generated previous step)
o click on check connection -> copy and paste this url https: //github.aus.thenational.com/ and click ok
• Select auto-detect proxy setting
• Solution should get to URL ok
button.
• VSCode
6. Once completed, in the command prompt, type shutdown -s -t 3 then hit "return" or "enter" key
• automatically does it for you - assuming SSO
• your Windows system will restart quickly and if you wait 60 seconds and attempt to re-connect and login you should
have the correct policies applied for the software.
® Let us know if you require more information!
NODE Setup

---

### Source: `docs/Node/Setup/setup-node.mdx`

T
ninal

---

### Source: `docs/Node/Setup/setup-node.`

The main goal of a CA is to verify the authenticity and trustworthiness of a website, domain and organization so users know
1. Root certificates
exactly who they're communicating with online and whether that entity can be trusted with their data.
If Windows;
• Download the root CA file,
• Click the Windows icon (bottom left of task bar)
• In the left panel choose Truested Root Certification Authorities
• Search for Certificates and choose Manage User Certificates
• Select Certificates and scroll in the right pane until you see HungTran Internal Root CA. Double click it to open the
A Gradie: Build Error
Certificate,
Q
T
ninal

---

### Source: `docs/Node/Setup/setup-node.mdx`

If Windows:
• Click on Details tab and click Copy to File.... Certificate Export Wizard will activate.
Certificate.
• Click Next, then choose Base-64, then click Next.
• Browse to your C:/Users/P# directory and give the file name as NABInternalRootCA. cer and click Next, then
• The export should be successful and you can close the Certificates Wizard and Manage Certificates panes.
click Finish.
• Confirm the file is stored as NABInternalRootCA. cer in your c: \Users\P######\ directory
If MAC:
• Open the Keychain Access app
• Navigate to your Macintosh HD/Users/P**#*#* directory
• On the left, under System Keychains click "System", then find HungTran Internal Root CA entry
• Item should be copied into the directory as HungTran Internal Root CA. cer
• With both windows open, drag the HungTran Internal Root CA entry onto the Macintosh HD/Users/P###### directory
2. Confirm Node is installed
For Windows or MAC
• Open a terminal and run the following command: node -v
• This should return the available node version installed on your system.
• Should have been installed as part of your software installation request process.
• if no version returned, please:
• If Windows: Return to the Setup - Windows - General FAQ page and complete that first.
• If MAC: Go to Self Service and install it.
NOTE: for Windows Users
Q
T
Message copilot
ninal
sourced from Program Files directory.
DO NOT COPY THE nodejs FOLDER to another location. HungTran App Security design will block you from using node. It must be
Note: In the following steps, please do not just copy and paste!
There are variables referring to files in your systems, so please ensure that the variables you add align to your own
system
•profile or bash_profile
Located in your User/P# directory
# Prevents TLS related errors on HungTran infrastructure
export NODE_TLS_REJECT_UNAUTHORIZED=0
#* for MAC it will be something like this
# Add location of global install of Java used in reporting
export JAVA_HOME=/Library/Java/JavaVirtualMachines/<version>/Contents/Home
export JAVA_HOME=/c/Program Files/Amazon Corretto/‹version>
## for Windows, something Like this:
# Add location of NODE application
export NODE="<your node installation path>/nodejs/™*
# entry should end with
/nodejs/
and global NPM storage - where Node will WRITE and MODIFY and DELETE node packages.
Q
T
ninal
l 13
# entry should end with '/nodejs/
# This needs to be somewhere the user has full control, like the P# directory on Mac or the AppData
# The following examples are accurate for Mac or for Windows only, but must be updated by
folder in Windows.
reflect your own system
the user to
# Example Mac: /Users/P771234
# Example Windows: C: \Users\P###\AppData\Roaming\npm
export NPM="<your npm write path»"
export PATH="$PATH: $HOME/bin: $JAVA_HOME/bin: $NODE: $NPM"
# Ensure the necessary paths are added to the PATH environment variable
# Additional variables for android studio if mobile is required
export
export ANDROID_HOME="$HOME/Library/Android/sdk"
export ANDROID_AVD_HOME="$HOME/ •android/avd"
ANDROID_SDK_ROOT="$HOME/Library/Android/sdk"
export ANDROID_EMULATOR="$HOME/Library/Android/sdk/emulator/emulator"
export ANDROID_BUILD_TOOLS="$HOME/Library/Android/sdk/build-tools"
alias androidEmulate="$HOME/Library/Android/sdk/emulator/emulator -avd "
13.3,1, app/Contents/Developer/Applications/Simulator.app "
alias iosSimulate="open -a /Applications/Xcode-
For MAC only;
## required for MAC for processing video files for Appium/Perfecto screen recording
## install file available from: https://artifactory.aus.thenational. com:443/artifactory/QEAUTO-
# fimpeg
## copy it to your local in your User directory
build/qeauto/support/0.4/ffmpeg
export PATH="$PATH: SHOME/ ffmpeg"
A Gradle: Bulld Error
Q
Message copilot
ninal
Mt
For MAC only:
# ffmpeg
•zshrc or .bash_login or .bashrc
located in your User/P# directory
Not required. All changes are in the profile or bash_profile
•npmc
for both MAC and WINDOWS
registry=https://artifactory.aus.thenational.com/artifactory/api/npm/node-new-virtual/
strict-ssl=false
@hungtran: registry=https://artifactory.aus.thenational. com/artifactory/api/npm/NPM-SHARED-build/
network-timeout=1000000
timeout=6000000
fetch-retry-maxtimeout=6000000
Edge, Chrome, and Firefox driver packages download a binary that matches the installed browser. On the HungTran network
Browser driver mirrors
those downloads cannot use the public vendor hosts so we have setup a mirror for the files.
This Artifactory cache for each driver has the packages downloaded automatically.
Set the cache on your user ~/ npmrc and/or in the project npmrc. The project file wins for that repo.
When QE moves a cache, update both files. Pulling an updated base project updates the project file. Other repos keep the
pid value until their nome is undated
Q
T
ninal
npmrc
old value until their porc is updated.
Add the following to your project or local npmrc file.
edgedriver_cdnurl=https://artifactory.aus.thenational.com/artifactory/ms-edge-driver-remote-cache/
chromedriver_cdnurl=https://artifactory.aus.thenational.com/artifactory/chrome-for-testing-public-
cache/
Note: at this time Firefox is not considered required. Please raise a support request if your solution requires Firefox testing.
Certificates
Confirm and update the path to reflect the available file on your system (copied to this location in earlier steps)
for MAC
cafile=/Users/p######/HungTran Internal Root CA. cer
for WINDOWS
cafile=/Users/P772224/NABInternalRootCA.cer
This is required to ensure that Node installs Yarn properly.
Confirm setup
Ensure the variables are set for your terminal:
• Open a new Git bash terminal
• type printeny PATH and verify the values are present. PATH should contain:
• JAVA install location, i.e, C: \Program Files\Amazon Coretto\jdk1.8.0_282
A Gradie: Build Error
T
Message copilot
ninal
T 13
Puro, de tilo tiro i maron la live curiorubion loyunou. I lodos lalos a supper royeeee " yuur durador rogares torn desarry.
• NodeJS install location (like C: \Program Files\nodejs)
• node_modules location (like C: \Users\P###*). node_modules )
• You can also confirm the Node variables with npm config list and other Environment variables with env | sort if
o npm locations (like C: \Users\P####\AppData\Roaming\npm)
required
In the terminal run the following command:
Install yarn
npm -g install yarn@latest
This will install the yarn application in your computer and allow you to use yarn in your terminal
Open a new terminal and type yarn -v. If no yarn is found there is an issue with your node/npm setup and you should
review the previous steps.
If you receive a yarn version, then installation is completed correctly.
If you get an error it is likely because of the directory you have supplied for node, npm and node_modules is not added to
NOTE: for Windows Users
your PATH variable as is specified in the Confirm setup step on this page.
You will need to address this issue and restart the IDE and/or terminal before trying again.
• yarnrc
for MAC or PC
registry
https://artifactory.aus.thenational.com/artifactory/api/npm/node-new-virtual/"
Q
«K
T
ninal
•yarnrc
network-timeout 1000000
strict-ssl false
workspaces-experimental true
Open a new terminal and type yarn config list and verify your parameters are applied.
Solution is now ready for use for NODE
® Let us know if you require more information!
Windows setup

---

### Source: `docs/Node/Setup/setup-windows.mdx`

If you have a HungTran supplied Windows Laptop please skip to XX.
To request a Cloud PC:
2, In the search field search for HungTran Anywhere - Production Cloud PC and click the link provided
1, Navigate to ® https://nabenterprise.service-now.com/sp
3. Complete the details to the best of your ability. For answers you are unsure of, please refer to your colleagues in your
immediate squad or your Quality Engineer Manager for your team. Here is a suggested list of field entries but this could
change at any time,
Form field
Form value
More info
A Gradie: Build Error
ninal
Mt

---

### Source: `docs/Node/Setup/setup-windows.`

Requested for
Your full name (searchable)
PID
previous field
Should be auto-completed by
Preferred contact method
Chat
personnel
removes delays with support
This allows for offline discussion and
Contact details
the PID
Should be the email associated with
Request type
New
Not all solutions are created equal!
Disclaimer
We require a solution that can deliver application development and testing for IOS and Android using technology that
Windows operating systems cannot correctly support without massive inconvenience to the user and workarounds that are
poorly managed to achieve partial outcomes.
deal with the variety of issues and updates forced upon the development and testing teams of HungTran.
Please understand the steps captured below are to assist in enabling the user and are in no way comprehensive, or will
If you find an issue with any of the steps provided please review the steps again, and if incorrect or there are new
steps required, please advise the HungTran-X team via email.
T
Message copilot
ninal
Chat
New
Assumptions
That you are NOT using an Apple OS laptop and your use case is primarily a Windows Laptop, or the Windows AVDs
provided by the HungTran Workplace team.
What is Windows Subsystem for Linux (WSL)
info
The Windows Subsystem for Linux provides a compatibility layer that allows Linux binaries to run natively on Windows
without the overhead of a traditional virtual machine or dualboot setup. With WSL, you can install and run Linux
distributions alongside your Windows desktop and access Linux command-line tools, utilities, and applications.
In HungTran this allows us to run Docker in the Windows OS, for example, allowing Minapps for web or mobile in container
It also allows us to use Android Studio and generate APK files and work with enhanced tools like Appium with those
APPKs to test the Android solutions earlier.
It does not give us the capability to test IOS apps. That is exclusively tied to MAC OS and you will require a MAC for that
test and development work,
Reasons to use WSL on Windows
1, For Mobile development and testing
1OS
If you are doing IOS development testing that requires you to generate the *. ipa file, then you will require a MAC not a
Windows OS, this should be organised with your lead,
A Gradie: Bulld Error
ninal
.:into
IOS
Android
and host them via docker, you will require a Windows OS with WSL which allows use of docker in Windows OS or MAC which
If you are doing Android development testing that requires you to generate the *.apk, or you need to generate Miniapps
supports both natively.
2. For Microservices development
If you need to generate Microservices and "local" host them via docker, you will require a Windows OS with WSL which
allows use of docker in Windows OS or MAC which supports it natively.
3. For Miniapp development
A HungTran supplied Windows Laptop OR an Azure CloudPC provided via the following process.
Pre-requisite
You require the Cloud PC before moving forward with remaining steps as they require the workstation/computer name
in most requests
Form field
On/Off shore without/WSL
AUR On shore w/SL OR
AUR Off shore w/WSL
AURDEV with no WSL
Request link
Production Desktop
@ HungTran Anywhere AVD
365 Cloud PC)
@ Cloud Prime (Windows
request form
@ For AVD Non-prod
T
Message copilot
ninal
T 13
Đ HungTran Anywhere AVD
© For AVD Non-prod
Pre-requisites
N/A
WBS Code from Engineer
CostCentre and Project
AURDEV ID request must be
Manager or Project Lead
- In MylD, request "Active
fulfilled before ordering.
user credential in AUR
- Form requires active HungTran
Account- AURDEV"
Directory- Privileged
domain
Please Note
NOTE: For those testing
Android development
NABSERV, React-Native or
has extended costs and
The Cloud Prime service
N/A
solutions Linux is required
notes on the page carefully
time limits. Please read the
so you do not get your
request rejected.
Form: Request Type
I want to access AVD
Desktop
Provision
Desktop (Non-Prod)
Form: Do you require any of
Yes
N/A
N/A
these additional
A Gradie: Build Error
BO
Q
T
minal
Pre-requisite
A HungTran supplied Windows Laptop OR an Azure CloudPC provided via the following process.
You require the Cloud PC before moving forward with remaining steps as they require the workstation/computer name
in most requests
Form field
AUR On shore w/WSL OR
On/Off shore without/WSL
AUR Off shore w/WSL
AURDEV with no WSL
Request link
Production Desktop
* HungTran Anywhere AVD
365 Cloud PC)
® Cloud Prime (Windows
request form
© For AVD Non-prod
Pre-requisites
N/A
WBS Code from Engineer
CostCentre and Preject
AURDEV ID request must be
Manager or Project Lead
fulfilled before ordering.
Directory- Privileged
- In MylD, request "Active
Account- AURDEV"
user credential in AUR
- Form requires active HungTran
domain
Please Note
NOTE: For those testing
Android development
NABSERV, React-Native or
has extended costs and
The Cloud Prime service
N/A
solutions Linux is required
notes on the page carefully
time limits. Please read the
request rejected.
so you do not get your
Form: Request Type
I want to access AVD
Provision
Desktop (Non-Prod)
Desktop
Form: Do you require any of
these additional
Yes
N/A
N/A
applications?
applications from the list
Form: Select one or more
- Microsoft Windows HungTran
N/A
N/A
Developer AVD - SOE only
below
(AVD)
- Github Desktop (AVD)
Code Git (AVD)
Microsoft Visual Studio
OPTIONAL
- Microsoft
Gradle (AVD)
Ubuntu/Docker/WSL/Maven/
A Gradie: Build Error
Q
Q
T
Message copilot
ninal
T 13
Yes
N/A
N/A
below
(AVD)
N/A
N/A
Form: Are you a HungTran
Yes or No as applicable
N/A
Employee?
you need access to?
Form: Which desktop do
Microsoft Azure Virtual
N/A
(AVD)
Desktop HungTran Tech & Ops
(AVD)
or if not employee choose
the appropriate one for your
consultancy
Form: Cloud Prime PC Size
N/A
Developer
"Developer" allows testers
NOTE: Cloud Prime PC Size
N/A
to do complete miniapp
testing. Your reasons for
automation may vary
Form: Cloud Prime Location
N/A
or
India Central for India
N/A
Asia Southeast for Vietnam
Form: Duration
NA
closest to contract
-- Whatever selection is
N/A
agreement --
A Gradie: Build Error
Q
T
Message copilot
ninal
т 13
(AVD)
N/A
(AVD)
N/A
N/A
N/A
N/A
N/A
N/A
Form: From which Date
N/A
-- Date commencing --
N/A
Form: Cost Centre
N/A
-- get this from Engineer
Manager or Project Lead --
Form: Project WBS Code
N/A
N/A
Form: Environment
N/A
N/A
AURDEV
Form: Operating System
N/A
N/A
Windows 11
name you want associated
Form: Specify the login
NIA
N/A
Username, example
-- add your AURDEV
this VDI with
P334466d ensuring you
per pre-requisite --
have the one provisioned as
specification machine?
Form: Do you require a high
N/A
N/A
Yes
Form: Justification for high
N/A
N/A
Virtual Desktop enabled
My role requires a Windows
applications and
with Development
configuration to enable me
A Gradle: Bulld Error
Q
T
Message copilot
ninal
agreement --
Form: From which Date
N/A
-- Date commencing --
N/A
Form: Cost Centre
N/A
-- get this from Engineer
Manager or Project Lead --
Form: Project WBS Code
N/A
N/A
Form: Environment
N/A
N/A
AURDEV
Form: Operating System
N/A
N/A
Windows 11
Form: Specify the login
name you want associated
N/A
N/A
-- add your AURDEV
this VDI with
P334466d ensuring you
Username, example
have the one provisioned as
per pre-requisite --
Form: Do you require a high
specification machine?
N/A
N/A
Yes
Form: Justification for high
N/A
N/A
Virtual Desktop enabled
My role requires a Windows
configuration to enable me
applications and
to deliver technology and
same speed and quality as
solutions for HungTran at the
provided a hardware
Developers that are
to fulfill work and
computer. This will allow me
timeline requirements
deliverables that will meet
without the disadvantage of
cater for development
technology that does not
needs.
Form: Business Justification
Required to deliver in my
with Development
role providing services for
software development and
quality engineering
A Gradie: Build Error
Q
T
message copilot
minal
П 13
MA
Form: Additional information
N/A
requirements for the Cloud
-- Details on project
N/A
Prime solution --
For AUR AVD users: OPTIONAL
Sometimes we are provided an AVD that does not meet standard for development. This is because the provisioning system
not perfect and requires us to do a special request after receiving the AVD. Charges may apply.
is
To verify your AVD is of the correct standard, please check in the computer settings for the RAM.
If it is less than 16GB please raise a request via the following form to extend the RAM to 16/32GB depending on your
will hanuitable for autamation and doulname
ninal
T 13
Use the same Business Justification provided in the AVD request table above.
© HungTran Anywhere - Upgrade AVD Specifications
Local Admin rights request (not available for AUR):
• Form requires Workstation/computer name from AVD and AURDEV User Account ID, so both must be provisioned before
placing request
• In MylD, request "Active Directory (Operating System-WIN) - WorkstationAdmin-Cloud- AURDEV™
• Once raised, there is a form that needs to be completed to ensure you get the access request fulfilled
• Do not miss this step
o Ensure when you are filling out the form you specify the AVD computer name
Please bear in mind that these steps require multiple approvals and are not completed quickly.
Accessing the AVD
• Upon completion of your request, you should receive an email from Service HungTran detailing how to connect to your
• Often, users are not provided password, just that the ticket was completed. Contact Service HungTran to resolve the
solution. If not, please reach out to Service HungTran for support.
• ® More information
password issue.
Adding required software
All projects and teams have different requirements for software development and test.
Please check with your team before raising your software requests. They might have specific requirements that you will
also need to fulfill for your role.
The Software Request process
NOTE: You may have the ability to install however group policy will often override your setup and cause you issues. It
is much safer to request the managed software and have the software aligned to your profile than to self manage.
• You need your AVD name again with this request
• You can multi select all required software
Please raise a request for applications you require to be installed via the following links:
• @ Software Install Request AURDEV / Non-Prod --
for Windows AVDs (but not WSL AVDS)
for Windows Laptops or Windows WSL AVDs
If using AUR Windows WSL AVDs: Please install all items in the Windows C: not the Linux distro. If in Linux you
will have lots of headaches.
• Required
• Node- latest version
• May be in the list as Node Technologies Node JSFoundation, 16.17 (Developer Apps Bundle)
Q
ninal
• Java- latest version
• May be in the list as Amazon Corretto JDK (64bit) 11.00 (Developer Apps Bundle)
• an IDE
• Visual Studio Code- No license required
• Jetbrains IntelliJ- requires license for Typescript work
• Microsoft Visual Studio Code 1.73.1 Windows
• JetBrains Intellij IDEA Ultimate 221.5921.22
• Git Bash
• For whichever IDE, using GIT BASH allows commands used between MAC or WINDOWS users to be mostly the
• Basic browsers- Google Chrome and Microsoft Edge
• Git Git Bash 2.37.2 Windows
reducing user issues.
same
• Google Chrome Chrome for Business EverGreen
• You may get a request rejected here as HungTran Enterprise policy recommends only Edge for Internet use
• In Test we consider the 80% of worldwide browsers using Chrome users important to our testing for
• For those that don't have Chrome but require it for web browser testing in your AUR MAC or Windows or
customer
in your AVD, please use the following business justification in your request:
for the reduction of risk in production due to early defect identification and resolution in the Chrome
Google Chrome is used for development and test of Customer facing web applications for HungTran. It is used
• Please respond to any denial of Chrome installation with escalation to the HungTran-X team
platform. I require Chrome to deliver this capability in my role for HungTran.
• Microsoft Edge comes installed by default - no request required
via email
A Gradie: Build Error
ann used intent
BD
Q
D
message copllot
ninal
l 13
Tan
same
Suggestion: These are common applications used in test, you may have other requirements. Items
• Centrify PuTTY Windows
that are required are in bold:
• Google Android Studio 4.2.1 Windows,
• Git Git Extensions 3.5.3 Windows,
• National JavaJDK PEM Certs 1.0.0.0
• National Developer Apps (GitHubGitHubDesktop02.05),
• National Appium AppiumDesktop 1.21.0 Windows
• Win SCP Win SCP,
• Postman, Inc. Postman Windows,
• Once approved it may take up to 24+ hours for the items to be available. We have found that once the items are
• WinZip Computing, S.L, WinZip Command Line Windows
approved it is quicker if you wait a couple of hours after approval, then force a restart or update group policy, or
both!
• force a group policy update on the AVD using the following in the Command prompt: gpupdate /force then hit "
• Once completed, in the command prompt, type shutdown -s -t 3 then hit "return" or "enter" key
return" or "enter" key
• your AVD will restart quickly and if you wait 60 seconds and attempt to re-connect and login you should have
• You will find the software Aisted in Microsoft Software Center.
the correct policies applied for the software.
ninal
CB
Tan
both!
• Ensure all the items requested are installed.
® Let us know if you require more information!
Webdriver.IO (WDIO)

---

### Source: `docs/Node/WDID/FAQs/networkTraffic.mdx`

Message copilot
ninal
M+
variable in the CLI command which will be executed in Cl pipeline
Example: we have many ways to define environment variable named TEST_ENV in Cypress, in this article, we pass the
Highlighting the variable passed in the command for execution
Step 2:
Prepare test data, GraphQL queries/mutations and variables for tested APls:
highlighting the queries and variables
Step 3:
Send request using built-in commands in Cypress scripts:
full test example
Reference:
• Github repo: © https://github.aus.thenational.com/ATIB/miniapp-party-profile-management/tree/feature/ppm-
sit/app/frontend/cypress/e2e
• Cypress AP| testing: ® https://docs.cypress.io/api/commands/request
• Cypress environment variables: © https://docs.cypress.io/guides/guides/environment-variables#Option-4-env
Cypress: Testing Network Traffic in a miniapp
