# AutoX Node — Contribution Guide (Interfaces, Libraries, Execution, Docs & Releases)

> **Note:** Extracted and deduplicated from OCR transcripts (`_TAT_CA_4.txt`, IMG_5534 – IMG_6320).


---

### Source: `docs/Node/contribution/index.mdx`

Use this checklist when adding a new utility or capability to autox. Each item links to detalled guidance.
Before You Start
Identified whether this belongs in Core (shared) or Framework (Playwright/WDIO/Jest specific)
• Discussed the feature with the team (Teams chat or GitHub issue)
A Gradle: Bulld Error
DAvOIeR evictina utilitice ta avalA Analination
FA
R
T
U
G
K
nal Window
Is your use case not above? Reach out to ge_aga@hungtran.com.au
Contribution Checklist

---

### Source: `docs/Node/contributlon/index.mdx`

• Reviewed existing utilities to avoid duplication
Build Checklist
1. Interface
Define the contract before implementation
• Create sut i Names, interface.ts alongside implementation file
• Add JDoc for every method with @param, @returns, and defaults
• Use I prefix naming convention (e.g., (IWaitUtils)
• Define custom types at top of file if needed
Full guide: Create an Interface
2. Utility Class
Implement following the lazy initialisation pattern
• No module-level instantiation (avoid const util - new Util() at top level)
• Class implements the interface
• Access shared services via CoreLibrary getters
• Use lazy getters for owned sub-utilities
•• Full guide: Create a Utility Class
3. Library Registration
Make the utility accessible to consumers
• Export interface and class from 1.1b/index.ts
• Add private instance holder in framework library
• Add public lazy getter in framework library
• Add property to library interface
O include in get.Instancel) return object
Warning
G Agent SI
FA
R
P
J
K
rminal
M 18
x
• Full guide: Add to the Library
4, Example Tests
Prove it works and show how to use it
• Create <ut:1 Name> example. ts in appropriate test directory
• Cover all public methods with at least one example each
• Use realistic scenarios (not just unit-style assertions)
• Apply appropriate tags (QUX, @BE)
• Include logging with qe. log, result() for visiblity
• • Full guide: Supporting with Tests
6. Execution Configuration
Ensure tests run in Cl
• Verify tests are discovered by existing execution target
• If new target needed: add popm script, Makefile target, Jenkins stage
• Run locally: prpm playwright:test (or equivalent)
• Run in Docker: make autox-playwright (or equivalent)
• 0 Full guide: Execute the Suites
6. Documentation
Help others understand and use the utility
JSDoe (in interface file):
• Every method has complete JDoc
• Verity tooltips appear correctly in IDE
Documentation site:
va: Warning
Q
FA
FB
FO
R
H
J
• Create <uti Name>. mdx in autox-support/docs/Node/Core/
O Include: Enabled for?, Overview, Flles table, Implementation
• Add code examples that actually work
• Cross-reference related utilities
• Full guide: Add Documentation
7. Release Preparation
Track your contribution for versioning
• Run popn changesetsadd
• Select affected packages
• Choose appropriate bump type (patch/minor/major)
• Write clear, user-focused summary
Full guide: Release Process
Ready to Submit
O All tests pass locally
• No linter errors introduced
O Changeset created
O PR raised and shared in Teams chat
Quick Reference
Step
Key File
Location
Interface
(sutil interface.ts
packages/<framework/src/Lib/
Class
<util>.ts
Library
sframework>L1brary.ts
packages/framework/src/config
Warning
A Gradie: Bulld Error
FA
R
T
Y
F
G
J
K
ninal
0. 13
Step
Key Flle
cutils, interface.ts
Class
cutalbots
sfraneworkoLibrary.ts
Barrel
Index. ts)
packages/sframework>/src/11b/
Tests
cutil>_example.ts
autox-«framework>-base/tests/
Docs
cutil>. mdx
autox-support/docs/Node/Core/
Changeset
<randon».nd
•changeset/
Add to the Documentation

---

### Source: `docs/Node/contribution/Docs.mdx`

Overview
autox documentation exists in two complementary forms:
1. JSDoc in Interface Files - In-code documentation that powers IDE tooltips and autocomplete
2. Documentation Site (autox-support) - User guides, examples, and conceptual explanations
Both are essential: JSDoc provides immediate developer assistance, while the documentation site provides context and
comprehensive guidance.
Part 1: JSDoc in Interface Files
Purpose
JDoc comments in interface files serve as the authoritative API reference. They appear in:
• IDE hover tooltips
• Generated API documentation
• Autocomplete suggestions
JDoc belongs on the interface, not the implementation. This ensures consumers see documentation regardless of how the
Location
utility is instantiated.
export interface IWaitutils i
// waitutil. interface.ts ~ JSDoc goes here
* Waits for locator to be clickable
a: Warning
Q
E Agent:
FA
DE
R
H
K
T. 18
* @param locator Element locator(s) in types of string | string[] | Locator
* @returns Promise<boolean> - true if element became clickable
* @param waitTime timeout in milliseconds (default: 30000)
forClickable: (locator: LocatorType, waitTime?: number) => Promisesboolean>;
JSDoc Format
Method Documentation
* Brief description of what the method does.
* Additional context if needed - when to use, caveats, etc.
@param paramName Description of the parameter
@returns Description of return value
@param optionalParam Description (default: defaultValue)
* @throws Description of error conditions (if applicable)
* // Optional usage example
* @example
* await ge-wait. forClickable(' button', 5000):
Required Elements
Element
When to include
Brief description
Always
@paran for each parameter
@returns
Always (even for (void)
@throws
When method can throw
ing
A Gradie: Build Error
FA
R
Y
U
H
J
K
Cexample
For complex methods
Default values
For optional parameters
Quality Checklist
• First line is a complete sentence describing the action
• All parameters documented with type context
• Retum value clearly explains what is returned
• Default values noted for optional parameters
• Technical jargon explained or avoided
Part2: Documentation Site
Purpose
The documentation site (autox-support/docs/) provides:
• Conceptual explanations - When and why to use a utility
• Implementation guidance - Configuration and setup
• Examples - Real-world usage patterns
• File references - Links to source code
Utility documentation lives in autox-support/docs/Node/Core/:
File Location
autox-support/docs/Node/Core/
- apiutilamix
- qtest,mdx
• dataUt 11.mdx
- contribution/
- waltutil.mdx
• Your new documentation
- Interface.mdx
- Library-mdx
ning
FA
R
F
G
J
K
minal
x
aplUt12. ndx
qtest. ndx
dataUt1l.mdx
contribution/
waltUtil.mdx
Library max
— intertace.mdx
• 0..
Document Structure
Follow this template for consistency:
# Utility Name
Playwright | NDIO | Jest
*# Enabled for?
## Overview
*#** What is (Utility Name]?
Brief explanation of the capability and when to use it.
*## How do we use it?
High-level workflow description.
## Files
I File | Purpose | Usage | User action |
uti Name. ts
| Implementation | Internal | NO |
uti Name, interface.ts | Type definitions | Import types | NO |
utilName_example.ts | Example tests | Reference | YES |
## Technology
Description of underlying libraries or approaches used.
# Implementation
eR Configuration
How to configure the utility in project properties.
888 Basic Usage
a: Warning
A Gradle: Bulld Error
FA
Fo
R
inal
7, 13
| uti Name example.ts
| Example tests | Reference | YES |
type ueranstauns I ampute sypes i mu o
## Implementation
*## Configuration
#** Basic Usage
•typescript
await qe.wait. forDisplayed(" element');
// Code example showing typical usage
Advanced Usage
More complex scenarios with full context.
Caveats
Known limitations or edge cases.
® Let us know if you require more information!
Content Guidelines
1. Framework indicators
Always specify which frameworks support the utility:
## Enabled for?
Playwright | WDIO
Or for specific frameworks only:
WDIO only
*# Enabled for?
Link to actual source files with clear descriptions:
2. File Reference Table
Column
Content
Warning
Silo-
Himarlink in Gittnh caurro
R
P
G
J
K
T 18
#8 Enabled for?
File
Hyperlink to GitHub source
Purpose
What the file provides
Usage
How it's consumed
User action
YES if user modifies, NO if internal
3. Code Examples
Use fenced code blocks with language hints:
*typescript
Let ge: PlaywrightLibrary
test("example", async ({ page }) = 1
await ge wait.forDisplayed(' •content');
ge = Playwright.Instance.get (page);
4. Cross-References
Link to related documentation:
See Data Utilities for test data management.
For configuration details, refer to Environment Properties.
MDX Features
The documentation site uses MDX, supporting:
• JSX components (if needed)
• Standard Markdown
• Frontmatter metadata
ning
Q
FA
R
Y
H
K
07 13
avait ges wadio forDisplayed(" content '):
See
title: Wait Utilities
description: Element and page synchronisation helpers
# Wait Utilities
Content here...
Relationship Between JSDoc and Site Docs
Aspect
JDoc (Interface)
Site Documentation
Audience
Developers in IDE
All stakeholders
Detail level
Method-specific
Conceptual + examples
Updates
With code changes
Separately maintained
Discovery
Automatic (IDE)
Browsing/search
Best practice: JDoc is the source of truth for API signatures. Site documentation provides context, guidance, and
comprehensive examples that wouldn't fit in JDoc,
Verification
Before submitting documentation:
2, Site: Preview locally if possible, or verify MDX syntax
1. JSDoc: Verity tooltips appear correctly in IDE
3, Links; Ensure all file references resolve correctly
ng
Q
FA
FB
R
T
P
F
G
H
K
al
4. Examples: Test that code examples actually work
Reference Implementations
• JSDoe: packages/playwright/src/1ib/waitUt11.interface.ts
• Site Documentation: autox-support/docs/Node/Core/apiUt11.ndx
Next Steps
Once documentation is complete:
1. C Create a changeset to track your contribution
2. Submit your pull request for review
Execute the autox Suites

---

### Source: `docs/Node/contribution/Execution.mdx`

Prove Your Solution Doesn't Break Anything
Before contributing changes to autox, you must verify that:
1. Existing tests continue to pass
2. Your new tests execute successfully
3. The Cl pipeline can run your tests
This document covers both adding tests to existing execution targets and creating new targets.
Execution Architecture
autox uses a layered execution model:
Jenkinsfile
Orchestrates parallel stages: WDIO FE, WDIO BE,
Playwright, Jest, Perfecto..•
calls
Makefile
Runs Docker containers with appropriate environment
make autox-playwright,
make autox-wdio-fe..•
invokes
popm scripts (package. json)
popn cisplayright, papm ciswdio:ul..•
Executes test runners with config
runs
Varning
A Gradie: Build Error
FA
FB
R
T
Y
U
P
F
G
J
K
minal
calls
Nakefile
pnpm
cisplaywright, pnpm ci:wdio:ul..•
runs
playwright. config.ts, wdio.conf.ts
Test Runner Config
Specifies test files, browsers, reporters
Adding Tests to Existing Targets
Step 1: Identity the Appropriate Target
Your test type
Framework
Target
Makefile command
Ul tests (browser)
Playwright
Frontend
Non-Ul tests
Backend
WDIO
make autox-wdio-fe
WDIO
make autox-wdio-be
Unit tests
Jest
Unit
make autox-jest
Mobile (iOS)
WDIO+Perfecto
Mobile
perfecto-ios-test
make autox-wdio-
Mobile (Android)
perfecto-android-test
Step 2: Place Tests in Correct Directory
Test files are auto-discovered based on location:
apps/playwright_base/tests/
yourtil example.ts
• Discovered by frontend target
: Warning
G Agent S
FB
FA
R
T
U
F
J
minal
x
WDIO
WDIO
Jest
Unit
perfecto-los-test
Moblle (Android)
- ul/
l-yourutil_example.ts
non-ui/
# Discovered by backend target
Step 3: Verify Locally
Run the appropriate command to verify your tests execute:
popm playwright: test
* Playwright (all tests)
# Playwright (specific file)
cd apps/playwright_ base && npx playwright test tests/ui/yourUtil_example.ts
popm wdio: test
# WDIO frontend
popm jest: test
# Jest
Creating New Execution Targets
When your unlity requires a new execution context (eg, specific environment variables, different Docker image, or unique
configuration):
Step 1: Add prpm Script
In the root package-json:
"scripts": {
test: custom"
"ci:playwright:custom": "pnpm gitPathUpdate && cd apps/playwright_base && pnpm build && pnpm
1: Warning
R
T
F
G
H
J
K
ninal
0. 13
papm jest:test
"scripts" (
Step 2: Add Makefile Target
In Nakefile:
•PHONY: autox-playwright-custom
autox-playwright-custom:
docker run $(PLAYWRIGHT_ENV_DOCKER_OPTS) \
@echo "Running Playwright custom acceptance tests"
-e CUSTOM_VAR="$(CUSTOM_VAR)" /
$(PLAYWRIGHT_ENV_IMAGE) pnpm ci:playwright: custom 2>61
Step 3: Add Jenkins Stage
in Jenkinsfile, within the parallel test block:
stage("Test" 1
parallel(failFast: true) {
// Existing stages...
stage( "Playwright Custom') {
steps { sh 'make autox-playwright-custom' }
Step 4: Add Environment Variables
If your target needs specific credentials or configuration:
// In Jenkinsfile environment block
environment &
CUSTOM API KEY = credentials ('AUTOX_ CUSTOM_API_KEY")
Warning
Andin Makefile:
A Gradie: Bulld Error
FO
R
T
Y
F
G
environment t
And in Makefile:
PLAYWRIGHT_ ENV_DOCKER_OPTS = — rm /
= ... existing options ...
CUSTOM_API KEY="$( CUSTOM_API_KEY)"
Test Configuration
Playwright Configuration
Tests are configured in apps/playwright_base/playwright.config.ts:
export default defineConfig(t
testlatch: ['**/*_example.ts', "**/*•spec.ts'),
testDire "/tests',
/ ...
To add a specific test pattern:
testMatch: ['**/_example.ts', '**/* spec.ts', '**/custom/*.ts'],
WDIO Configuration
WDID uses config files in apps/wdio_base/config/:
export const config: Webdriver 10. Config = {
// conf_example.ts
exclude: (*•/tests/_*/***],
specs: (*/tests/**/*.ts'),
// ...
Environment Variables
Tests may require environment variables for:
• API credentials: APILUTIL_CLIENT_ID, API_UTIL_CLIENT_ SECRET
• Feature flags: LAUNCH_ DARKLY_API_KEY
• Test management: OTEST_TOKEN
• Visual testing: APPLITOOLS_API_KEY
• Mobile testing: PERFECTO SECURITY _TOKEN
These are configured in:
G Age
FS
FB
FIO
minal
C
specs: ('./tests/wa/s.ts'1,
11 ...
2, Makefile - Docker environment passthrough
1. Jenkinsfile - credentials binding
3. Local •eny or shell exports for development
Local Development
Running Full Suite
popm test
# All frameworks
popm playwright
# Specific framework
pipm jest
pnpm wdio
Running Specifie Tests
cd apps/playwright_ base
# Playwright
npx playwright test —grep "Wait Utility"
npx wdio run •/config/conf_example.ts -spec •/tests/u1/waitUt11_example.ts
cd apps/dio_base
Docker-Based Execution (CI Simulation)
make autox-playwright
make autox-wdio-fe
# WDID frontend
ring
A Gradie: Build Error
& Agent :
Fo
FS
minal
7. 13
cd apps/wdio base
# WDIO frontend
Cl Pipeline Stages
The Jenkins pipeline executes in this order:
1. Skip Cl Check - Honours [skip ci] in commit messages
3. Test - Parallel execution of all test targets
2. Install & Build - make init installs dependencies and builds packages
4. Release - Publishes packages (main branch only)
Troubleshooting
Tests Pass Locally but Fail in GI
• Check Docker image versions in Makefile
• Verify environment variables are passed through
• Review network/proxy settings for external dependencies
Tests Not Discovered
• Verify file naming matches testMatch pattern
• Check directory location matches target expectations
• Ensure file exports test functions correctly
Timeout Issues
• Increase timeout in test configuration
• Check for network latency in Docker environment
• Verify wait conditions are appropriate for Cl speed
Reference Implementation
See the autox monorepo for canonical examples:
• Jenkinsfite - Pipeline orchestration
• Makefile - Docker execution targets
• package.json - pnpm script definitions
Next Steps
Once your tests execute successfully:
arning
Q
E Agent
FA
R
P
1. • Document the capability so consumers know how to use it
Create a changeset for version tracking
Create an interface for Your Class

---

### Source: `docs/Node/contribution/Interface.mdx)`

Overview
Every utility class in autox must implement a TypeScript interface. This contract-first approach ensures:
• Testability: Interfaces enable mocking and dependency injection
• Discoverability: Consumers understand avallable methods without reading implementation
• Documentation: JSDoc on interfaces becomes the authoritative reference
• Stability: The public API is explicit and changes are deliberate
File Naming Convention
Interface files live alongside their implementation with a -interface.ts suffix:
packages/framework>/src/Lib/
- waitutil.ts
- waltUtil.interface.ts
* Implementation
- browserutil.ts
# Interface contract
• index.ts
• browserUtil.interface.ts
# Exports both
Interface Structure
Basic Pattern
import { Locator } from 'playwright-core';
// waitutil. interface.ts
type LocatorType = string | string!) | Locator;
export interface Waitutils {
* Waits for duration in milliseconds
ing
A Gradle: Bulld Error
• 911"
R
Y
U
P
0. 13
packages/eframeworke/src/11b/
waltutil. ts
# Implementation
browserutil. ts
Index. ts
* @param waitTime timeout in milliseconds
* @returns Promise that resolves after the wait
duration: (waitTime: number) = Promise<void>;
* Waits for page to be fully loaded
* @returns Promise<boolean> - true if page loaded successfully
forPageLoad: (waitTime?: number) = Promise<boolean>;
JSDoc Requirements
Every method signature must include JSDoc comments. These serve as:
1. IDE documentation - appears in hover tooltips and autocomplete
2. Source material for the a documentation site
3. Contract specification for implementers
* Waits for locator to be clickable
* @returns Promise<boolean> - true if element became clickable
forclickable: (locator: LocatorType, waltTine?: number) = Promise<boolean»:
Design Guidelines
1. Method Signatures
ing
Q
FA
FO
R
T
Y
U
G
H
J
K
T 13
• Use Pronisests return types for asyne operations
• Make paremeters optional where sensible defaults exist
• Prefer specific return types over any or unknown
• Use union types for flexible inputs (string | string])
2. Naming Conventions
Element
Convention
Example
Interface
I prefix + PascalCase
IWaitutils, IAPrUtil
Methods
camelCase, verb-first
forDisplayed, returnGet
Parameters
camelCase, descriptive
waittime, Locator
8. Type Definitions
Define complex types at the top of the interface file:
type LocatorType = string | stringll | Locator;
type HttpMethod = 'GET' | 'POST' | 'PUT' | "PATCH" | "DELETE'
4. Optional Parameters
Place optional parameters last and document defaults in JSDoc:
* Waits for element to be displayed
* @param locator Element locator(s)
* (param interval polling interval in milliseconds (default: 1000)
@param waitTime timeout in milliseconds (default: 30000)
forDisplayed: (locator: LocatorType, waitTime?: number, interval?: number) = Promise-boolean>;
Reference Implementation
See packages/playwright/src/lib/waitUtil.interface.ts for the canonical example of interface design.
Next Ste
Once your interface is defined:
Create the implementing class following the lazy initialisation pattern
20 Register it in the library exports
Add Your Class and Interface to the Library

---

### Source: `docs/Node/contribution/Library.mdx`

ning
FA
FO
R
T
F
G
K
Next Steps

---

### Source: `docs/Node/contribution/Library.mdx`

Overview
autox uses a layered library architecture where utilities are registered and exposed through framework-specitic library
classes. This document covers:
1. Exporting from the Lib/indexots barrel file
2. Registering in the framework library (e.g., PlaywrightLibrary)
3. Exposing via the library interface
Architecture Layers
ge = PlaywrightInstance.get(page)
Consumer Test Code
await qe.wait. forDisplayed(.•.)
Framework Library (PlaywrightLibrary)
Lazy getter: public static get wait(): IWaitUtils
Barrel Export (L1b/index.ts)
export * from "-/waitutil';
export * from './waitutil. interface';
Implementation files
waitUtil, interface.ts | waitUtilots
Step 1: Export from Barrel File
ning
Fo
FO
R
T
Y
U
F
G
J
K
val Window
export * from './waltut11'g
waltut1l. Interface. ts
waltUtil. ts
Add your interface and class to packages/<framework>/src/11b/index.ts:
// lib/index. ts
export & from
export * from
'./al1yUt11';
'./allyUtil. interface'g
'/waltutil';
'/waltUtil. interface's
// ~ Add interface export
// ~ Add class export
Order matters for readability - keep interface and class exports adjacent, sorted alphabetically by utility name.
Step 2: Register in Framework Library
The framework library (e.9., PlaywrightLibrary) uses the lazy getter pattern to Instantiate utilities on first access.
2.1 import the Types
// playwrightL1brary.ts
import <
IWaitutils,
Waltutil,
// - Import the class
// - Import the interface
& from '../11b°g
// ... other imports
22 Add Private Instance Holder
export class PlaywrightLibrary (
// Existing instance holders..•
private static waitinstance: IWaitutils | undefined; // - Add holder
2.3 Add Public Lazy Getter
public static get wait(): IWaitUtils ‹
1f (9Playwr1ghtLibrary.waitInstance) {
PlaywrightL1brary.wattInstance = new WaltUt11():
farning
E Agent:
FB
FA
FO
R
T
Y
F
G
H
J
K
т. 13
return PlaywrightL1brary•waltInstance;
Step 3: Expose via Library Interface
Update the library interface so consumers have type-safe access.
3.1 Update Interface Definition
// playwrightLibrary.interface.ts
import { IWaitUtils } from '../L1bº:
export interface IPlaywrightLibrary {
// Existing properties.••
wait: IWaitUtils: // - Add to interface
/** Wait utilities for element and page synchronisation */
3.2 Include in getinstance Return
public get(overrides: UserOverrides): PlaywrightLibrary {
const playwrightLibrary: IPlaywrightLibrary = 1
11 ..•
// Existing utilities...
wait: PlaywrightLibrary wait, // - Include in returned object
return playwrightLibrary:
Core vs Framework Utilities
Shared utilties that work across all frameworks (WDIO, Playwright, Jest):
Core Utilities (packages/core)
• apfutil -HriPclient
ning
A Gradie: Build Error
Asta1lt11 -Tact Asta manan
FA
FB
FO
R
F
G
K
• apiutil - HTT client
• dataUtil - Test data management
• fileutil - File system operations
• Database utilities (postgresUt11, OracleUtil, etc.)
Core utilities are registered in Corelibrary and re-exported by framework libraries.
Framework Utilities (packages/franeworks)
Framework-specific utilities that depend on the test runner:
• waitutil - Element synchronisation (Playwright-specifie)
• usutil - Ul interactions (framework-specific)
• browserUtil - Browser management
These are registered directly in the framework library (e.g., PlaywrightLibrary).
Verification Checklist
After registration, verify your utility is accessible:
// In a test file
import { PlaywrightLibrary, PlaywrightInstance } from '@hungtran/autox-playwright':
let ge: PlaywrightLibrary:
test('utility is accessible', async (€ page }) → {
ge = PlaywrightInstance.get (page);
await qe.wait.forDisplayed(' •my-element');
// TypeScript should autocomplete 'wait and its methods
Reference Implementation
See packages/playwright/src/config/playwrightL.1brary.ts for the canonical example of library registration.
Next Steps
Once your utility is registered:
1.C Create example tests demonstrating the capablity
2, Add to execution targets so tests run in Cl
arning
Agent S
FA
R
U
P
H
K
T13
x
see packages/playuragnt/src/contag/ptaywragnte.aorary.ts 1or the canonica: exampie of worary registrauon.
Release Process

---

### Source: `docs/Node/contribution/Release.mdx`

Overview
autox uses @ Changesets for version management and release automation. This approach enables:
• Semantie versioning - Clear communication of change impact
• Changelog generation - Automated documentation of releases
• Coordinated releases - Multiple packages versioned together
When to Create a Changeset
Create a changeset when your contribution:
• Adds new functionality
• Fixes a bug
• Changes existing behaviour
• Updates dependencies with user-visible impact
Do not create a changeset tor.
• Documentation-only changes
• Internal refactoring with no API changes
• Test-only additions
Creating a Changeset:
Interactive Method
From the repository root:
popm changeset:add
This launches an interactive prompt:
1. Select packages - Choose which packages are affected
2. Select bump type - patch, minor, or major
3. Enter summary - Describe the change
Manual Method
) G Agent s
FA
F1O
R
T
Y
J
K
al
68 13
(VD
poom changeset:add
Create a file in • changeset/ with a random name (e.g., (fuzzy-lions-dance.nd):
"@hungtran/autox-wdio"e minor
"@hungtran/autox-playwright": minor
Add Waitutal with forClickable and forDisplayed methods for element synchronisation
Version Bump Guidelines
Change type
Bump
Example
Bug fix, no API change
patch
Fix timeout calculation in
fordisplayed
New feature, backwards compatible
minor
Add (forAnotherPageLoad method
Breaking change
major
Rename waitForClickable to
forClickable
Package Selection
autox packages are configured in fixed versioning groups:
"fixed": C
"enab/autox-playwright",
"@hungtran/autox-jest",
"@hungtran/autox-reporting"
"@hungtran/autox-wdio",
ning
A Gradie: Build Error
Q
PO
Fo
R10
R
Y
P
al
(VD
"fixed"e l
When you select any package in a fixed group, all packages in that group receive the same version bump. This ensures
consumers always have compatible versions.
Ignored Packages
Some packages are excluded from publishing:
"ignore": [
"jest_base",
"wdio_base",
"playwright_base",
"autox_ reporting_base",
"@hungtran/autox-hungtran-solutions"
"anab/autox-core",
These are internal packages or base projects not published to the registry.
Writing Changeset Summaries
Good Summaries
• Concise: One or two sentences
• User-focused: What benefit does this provide?
• Specific: Name the utility or feature
Add WaitUtil with methods for element synchronisation: forClickable, forDisplayed, forPageLoad
Fix apiutil timeout not respecting custom values in returnGet method
Breaking: Rename TransactionUtil methods from snake_case to camelCase
Avoid
• Implementation details (Refactored internal loop in...)
ning
FA
FO
FIQ
R
minal
as autox-supportind x
© aria-valid-attr
Ensures attributes
that begin with aria-
Critical
wcag412
cat.aria, wcagza,
attributes
are valid ARIA
@ audio-caption
Ensures audio
captions
elements have
cat.time-and-media,
© с3232f, @ e72844
section508,
wcag2a, wcag121,
section508.22.a
© blink
elements are not
Ensures blink
Serious
wcagza, wcag222,
used
section508.22J
© button-name
Ensures buttons have
discernible text
wcag2a, wcag412,
cat.name-role-value,
@ 97a401, Ф
m6b1q3
section508.22.a, ACT
® bypass
Ensures each page
mechanism for a user
has at least one
cat.keyboard,
wcagza, wcag241,
and jump straight to
to bypass navigation
section508.22.0
the content
@ color-contrast
between foreground
Ensures the contrast
cat.color, wcag2aa,
wcag143
and background
AA contrast ratio
colors meets WCAG 2
thresholds
® definition-list
Ensures dl elements
correctly
are structured
wcagza, wcag131
cat.structure,
® dlitem
Ensures dt and dd
wcag2a, wcag131
cat. structure,
contained by a d!
elements are
® document-title
Ensures each HTML
cat text-alternatives,
© 2779a5
non-empty title
document contains a
ACT
wcag2a, wcag242,
element
: Warning
Q
G Agent
FA
FB
R
U
P
VD
x
all awessivie name
section508.22.j
© html-has-lang
document has a lang
Ensures every HTML
Serious
cat. language,
® b5c3f8
wcag2a, wcag311,
attribute
ACT
© html-lang-valid
attribute of the html
Ensures the lang
cat.language,
• bf051a
value
element has a valid
ACT
@ html-xmi-lang-
mismatch
elements with both
Ensure that HTML
Moderate
cat language,
@ 5b7ae0
wcagza, wcag311,
valid lang and
ACT
agree on the base
milang attributes
language of the page
© image-alt
elements have
Ensures (img
Critical
cat.text-alternatives,
© 23a2a8
section508,
wcag2a, wcag111,
alternate text or a role
presentation
of none or
section508.22.a, ACT
name
© input-button-
have discernible text
Ensures input buttons
wcagza, wcag412,
cat.name-role-value,
section 508,
section508.22.a
© input-image-alt
type="image"
Ensures input
© 59796f
wcagza, wcagti1l,
alternate text
@label
Ensures every form
Minor, Critical
wcag412, wcag131,
cat.forms, wcag2a,
307n5z
® e086e5, ®
element has a label
© link-name
Ensures links have
Serious
wcag2a, wcag412,
® с487ae
discernible text
wcag244,
©list
Ensures that lists are
cat.structure,
structured correctly
weag2a, wcag131
ning
DIT
FA
FB
FO
R
T
me autox-support.d
name
sectlon508,
weagza, weag412,
sectlon508.22.a
Critical
cat. text-alternatives,
@ 59796f
weag2a, wcag111,
elements have
section508,
section508.22.a, ACT
© label
cat.forms, weagza,
@ e086e5, ®
wcag412, woag131,
@ link-name
cat.name-role-value,
© c487ae
woag244,
weag2a, wcag412,
© list
wcag2a, wcag131
@ listitem
Ensures 11 elements
are used semantically
wcagza, wcag131
® marquee
Ensures marquee
Serious
wcag222
cat.parsing, wcag2a,
elements are not
used
© meta-refresh
equiv="refresh" is
Ensures meta http-
weagza, wcag221,
cat.time-and-media,
not used
wcag224, wcag325
nested-interactive
Ensures interactive
cat.keyboard,
© 307n5z
nested as they are
controls are not
weagza, wcag412
not always
readers or can cause
announced by screen
focus problems for
assistive technologies
© object-alt
Ensures object
weagza, wcag111,
cat. text-alternatives,
© 8fc3b6
alternate text
elements have
section508.22.a
section508,
ng
A Gradie: Bulld Error
FA
FB
Fo
U
R
lesteu as wiey are
2 object alt
® 8fc3b6
wcagza, weagiti,
© role-ing-alt
Ensures [role="ing)
Serious
© 23a2a8
wcag2a, wcag111,
section508.22.a, ACT
focusable
@ scrollable-region-
have scrollable
Ensure elements that
Moderate
® Ossw9k
wcag2a, wcag211
content are
keyboard
accessible by
@ select-name
Ensures select
Minor, Critical
cat.forms, wcagza,
@ e086e5
accessible name
element has an
wcag412, wcag131,
® server-side-
Ensures that server-
Minor
wcagza, wcag211,
image-map
not used
side image maps are
section508.22.f
© syg-img-alt
Ensures svg
cat.text-alternatives,
© 7d6734
elements with an img,
or graphics-symbol
graphics-document
section508,
role have an
accessible text
© td-headers-attr
Ensure that each cell
wcag131, section508,
cat.tables, wcagza,
© a25f45
the headers attribute
in a table that uses
section508.22.g
refers only to other
cells in that table
©th-has-data-cells
elements and
Ensure that th
Serious
® d0f69e
ng
A Gradle: Bulld Error
Q
FA
FB
FO
R
T
U
т 13
666106 661666
10.., ......
wcag412, wcag131,
........, ..--
accessible name
section508.22.n, ACT
® server-side-
Ensures that server-
Minor
wcag2a, wcag211,
not used
side image maps are
section508.22.f
© svg-img-alt
Ensures svg
wcagza, wcag111,
cat.text-alternatives,
@ 7d6734
graphics-document
elements with an img,
section508,
role have an
or graphics-symbol
accessible text
@ td-headers-attr
Ensure that each cell
wcag131, section508,
cat. tables, wcagza,
® a25f45
the headers attribute
section508.22.g
refers only to other
cells in that table
© th-has-data-cells
elements and
Ensure that th
Serious
@ dof69e
role=columnheader/ro
elements with
cells they describe
wheader have data
© valid-lang
Ensures lang
wcagzaa, wcag312
cat. language,
attributes have valid
values
@ video-caption
Ensures video
Critical
wcag2a, wcag122,
@ eac66b
elements have
captions
section508.22.a.
WCAG 2.1 Level A & AA Rules
Rule ID
Description
Impact
Tags/guidelines
ACT Rules
valid
© autocomplete-
autocomplete
Ensure the
cat.forms, wcag21aa,
wcag185
attribute is correct
and suitable for the
A Gradle: Bulld Error
R
T
Y
erements and
section508.22g
weagial, secuonsuo,
cat.language,
© video-caption
wcagza, wcag122,
cat text-alternatives,
© eac66b
section508,
section508.22a
valid
@ autocomplete-
Serious
wcag135
form field
@ avoid-inline-
Ensure that text
wcag21aa, wcag1412
cat.structure,
spacing
style attributes can
spacing set through
be adjusted with
custom stylesheets
header
© empty-table-
Ensures table
Minor
wcag131, cat.aria
headers have
discernible text
Best Practices Rules
user experience.
Rules that do not nece
arily conform to WCAC success criterion but are industry accepted practices that improve the
Rule ID
Description
Impact
Tags/guidelines
ACT Rules
© accesskeys
Ensures every
cat.keyboard, best-
accesskey attribute
practice
value is unique
© aria-allowed-role
Ensures role attribute
Minor
cat.aria, be
FA
P
R
Vindow
has an appropriate
Minor
cataria, best-practice
value for the element
© aria-dialog-name
dialog and alertdialog
Ensures every ARIA
Serious
accessible name
node has an
@ aria-text
Ensures "role=text" is
used on elements
descendants
with no focusable
name
@ aria-treeitem-
treeitem node has an
© empty-heading
have discernible text
Ensures headings
Minor
best-practice
cat.name-role-value,
© frame-tested
Ensures (iframe and
Critical
item, best-practice
cat.structure, review-
contain the axe-core
frane elements
script
© trame-title-unique
cat.text-alternatives,
contain a unique title
frame elements
attribute
© heading-order
Ensures the order of
Moderate
cat.semantics, best-
headings is
practice
semantically correct
© image-redundant-
Ensure image
Minor
alt
repeated as text
alternative is not
© label-title-only
Ensures that every
cat.forms, best-
visible label and is not
form element has a
A Gradle: Bulld Error
FA
FB
FO
R
T
Y
U
P
al
T 13
® heading-order
Minor
best-practice
Serious
hidden labels, or the
solely labeled using
describedby
title or aria-
attributes
is-top-level
© landmark-banner-
landmark is at top
Ensures the banner
level
@ landmark-
Ensures the
top-level
complementary-is-
complementary
at top level
landmark or aside is
@landmark-
Moderate
cat.semantics, best-
level
contentinfo-is-top-
contentinfo landmark
practice
is at top level
@ landmark-main-is-
Ensures the main
level
duplicate-banner
© landmark-no-
document has at
landmark
most one banner
@landmark-no-
contentinfo
duplicate-
most one contentino
duplicate-main
arning
FA
FO
R
T
U
P
inal
07 13
##Experimental Rules
@Rules we are stil testing and developing. They are not enabled by default in axe-core, but are enabled for the axe
browser extensions.
Rule D
Description
Impact
Tags/guidelines
ACT Rules
lock
© css-orientation-
Ensures content is
Serious
wcag134, wcag21aa,
cat.structure,
# b33eff
specific display
not locked to any
orientation, and the
experimental
content is operable in
all display
orientations
semantics
@ focus-order-
the focus order have
Ensures elements in
Minor
cat.keyboard, best-
interactive content
a role appropriate for
practice,
© hidden-content
Informs users about
hidden content.
Minor
experimental, review-
item, best-practice
name-mismatch
@ label-content-
Ensures that
wcag21a, wcag253,
cat.semantics,
@ 2ee8b8
elements labelled
must have their
through their content
their accessible name
visible text as part of
© link-in-text-block
distinguished from
Ensure links are
cat.color,
experimental,
way that does not rely
surrounding text in a
wcag2a, wcag141
on color
© no-autoplay-audio
Ensures video or
Moderate
cat.time-and-media,
@ 80f0bf
not autoplay audio for
audio elements do
experimental
wcag2a, wcag142,
without a control
more than 3 seconds
mute the audio
mechanism to stop or
©p-as-heading
Ensure bold, italle text Serious
Warning
A Gradie: Bulld Error
AARHANPETAENNNT
Q
Agent S
FA
FO
R
Y
U
Serious
wcagza, wcag141
wcagza, wcag142,
® 80f0bf
@p-as-heading
Ensure bold, italic text
and font-size is not
cat.semantics,
wcagza, wcag131,
used to style P
heading
elements as a
® table-fake-caption
with a caption use the
Ensure that tables
cat.tables,
wcag2a, wcag131,
experimental,
caption element.
section508,
section508.22g
© td-has-header
empty data cell in a
Ensure that each non-
Critical
by 3 has one or more
table larger than 3
weagza, wcag131,
table headers
section508.22.g
© Let us know if you require more information!
Accessibility
