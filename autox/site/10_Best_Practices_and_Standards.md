# AutoX — Quality Engineering Best Practices, Locators, Naming & ROI

> **Note:** Extracted and deduplicated from OCR transcripts (`_TAT_CA_4.txt`, IMG_5534 – IMG_6320).


---

### Source: `docs/BestPractice/Index,`

What is "best practice"?
Do we mean "best industry practice"? mbest HungTran practice"? Or something else?
When compiling this information we rely upon the entire team of HungTran QEs to give us feedback, commentary and insight in
in - 2% Copying ess to the enter aler
Q
a Ten Alabala al
library.
This immediacy of interaction for scripting of test allows users to quickly develop tests during sprints, allowing testing to
coincide with development, rather than after.
Any new development is encouraged to take 1 HungTran way of automation with WDIO and Mocha.
For more information on WDIO with Mocha, © click here,
or to get started, please use ® this template
DEPRECATED - WDIO with Cucumber ####*#* WDIO with Cucumber
While the primary use case for testing is WDIO with Mocha, teams with a current delivery pattern using Cherkin syntax may
require a Cucumber based solution to prevent any project delivery or team issues with "switching delivery styles".
just for their MiniApp or shell project.
Cucumber allows these teams to maintain their current ways of working without having a different solution delivery model
Each of the methods used within the Cucumber framework are using the base methods created for the Mocha design. This
allows for simplified maintenance of the underlying capability and easier management of the step definitions including
creating new capability for steps.
= > Let us know if you require more information!
Best practice

---

### Source: `docs/BestPractice/Index.mdx`

order to dellver the best solutions we can, so while that might be industry best practice, quite often its something ideally
geared for internal use at NAß and for HungTran people.
So its a bit of everything,
know on the Automation Experience Channel or raise a support ticket on the (autox-support)(e
if you have an idea to add or have some feedback on any pages contained in this site or any others supported by RE, let us
https://github.aus.thenational.com/OF/autox-support/issues project.
DEBUG - Objects - getObjectAttributes
Sourca; docs/RestPractice/Debugobjects-mex
19 - 26% Copying respurces to the output folder
Cursor Lab
•n Pan Alasala al

---

### Source: `docs/BestPractice/Index.`


---

### Source: `docs/BestPractice/Debug0bjects.mdx`

Overview
Sometimes objects in an interface can be challenging. "Why is it not visible?", "Why is the text this not this?".
Lots of times these can be rectified by re-looking at the path to the object and adjusting what object is being
retrieved, but how would you know if that is the issue?
That is why we created qe. u1.getI0bjectAttributes, to give some insight into the actual object and its properties and
attributes so the tester can make informed decisions on the issues in debugging.
Example usage
methods you would use in if statements or verification.
Note: we recommend using this primarily for debug as executing takes more time than a single isDisplayed or other
await de, report, logDebug('attributes:, objAtt)i
const objAtt = await ge, ul,getobjectAttributes ('submit');
returns in console;
19-20) STEP I Return available object attributes from [classise-gFgAkR blMylP) type(button) 1
19-20) Debug I attributess Map(17) 4
figetobjectAttributes(objSelector,
19-20)
19-2A
"viewport size' = { width: 1920, height: 1080
AhtmlA
A-button tune=button! data-connon
Sid=MRutton!
class=™
-aFaAkR blMvIP™Suhmite

---

### Source: `docs/BestPractice/Debug0bjects.mdx`

await
const
objAtt = await qe.ui.get0bjectAttributes('submit'):
qe. report. logDebug("attributes:*. objAtt);
(0-20] Debug | attributes: Map(17) {
(0-20)
(0-20
'html' → '<button type="button" data-component-id="Button" class="sc-gFqAkR blMylP">Submit<
10-20)
/ button>',
(0-20,
'data-component-id' → 'Button',
'type' = 'button',
[0-20)
10-20]
• isExisting' → true,
'class' = 'sc-gFqAkR blMylP',
'isSelected' → false,
10-29,
'isClickable' → true,
' isEnabled' → true,
' isDisplayed' = true,
'autox; isInViewport' → true,
"wdio: 1sDisplayedInViewport' → true,
10-20,
'isfocused' → false,
'isShadowElement' → false,
'tagName' •
"button',
' Location' → 4 x3 1057.5625, y: 516 }
'size' = { width: 128, height: 48 },
#m Attributes List
ALL the extra attributes and properties we retrieve fer debug are captured below:
19 - 26% Copying respurces to the output folder
A Gradle: Bulld Error
•n Ten Alasala al
attributes so the tester can make informed decisions on the issues in debugging.
Example usage
Note: we recommend using this primarily for debug as executing takes more time than a single isDisplayed or other
methods you would use in 1f statements or verification.
returns in console:
[0-20] STEP | Return available object attributes from (class[sc-gFqAkR blMylP] type[button] ]
T:getObjectAtt ributes (objSelector)
[0-20]
'viewport size' = { width: 1920, height: 1080 }.
/ button»',
[0-201
'type' → 'button'.
10-20J
'isExisting' = true,
(0-201
(0-20)
'tagName' → 'button",
[0-20) /
**** Attributes list
There are differences on all objects in the interfaces we test.
captured by an initial "
Where we are getting attributes a developer may have also added alternatives, and they will be
getAttributes" native to the object type, For instance in the example above, it contains data-
component-id* which is
not a default html attribute,
Our method go beyond the native checks te retrieve properties of objects outside these in default.
1 Attribute / property
/ Andreid | I05
web
Return sype
/ Detail
Me
[0-20)
"data-component-id' = "Button',
'class' → sc-gFgAkR blMylP',
'isSelected' = false,
(0-20]
'isClickable' = true,
'isEnabled' = true,
'isDisplayed' = true,
'wdio: isDisplayedInViewport' = true,
'autox: isInViewport' = true,
'isFocused' = false,
10-20]
'isShadowElement' =
false,
'size' = { width: 128, height: 48 },
[0-201 }
'location' → { x: 1057.5625, y: 516 }
#*H Attributes list
All the extra attributes and properties we retrieve for debug are captured below:
Return type
| Detail
| Android | IOS | Web I
•: |:
-:|:-:|::|8-
1 html
string
I Pull heml for the object an test ~ I YEs I
1 куре / маТуре
YES / / YES I
I type of object if known, like button or checkbox
1 class / classlame
I class of object provided by developer
I YES / YES I
1 AsExisting
1- I YES I
hoo Lean
I whether the ebject exists er not
i AsSelected / selected / wdSelected
YES
I* I YES I
boo lean
I whether the object is selected on not.
B - 26% Copying respurces to the output folder
A Gradle: Build Exxor
Where we are getting attributes a developer may have also added alternatives, and they will be
captured by an initial "
getAttributes" native to the object type. For instance in the example above, it contains "data-
component-id which is
not a default html attribute.
Our method go beyond the native checks to retrieve properties of objects outside those in default.
| Attribute / property
• Detail
| html
I full html for the object in test
I ~ | YES |
I type / wdType
YES I ~ I YES I
| YES | YES |
boolean
1 isExisting
I ~ | YES I
booteakable / clickable / hitabhether the object is clickable or an be tapped on or not
/ YES | YES I
bootabled / enabled / wEnal I whether the object can be interacted with or not
YES | YES | YES |
| isDisplayed / displayed
| An object can be displayed but not visible. It can also be visible
•I ~ 1 YES I
1 asFocused / focused
and not interactable.
See here for more. I
I whether the object is currently the iten being interacted with or not
I focusable
I YES | YES I
I whether the object can be actively focussed or not
/ AsShadowElement
I • | YES I
poo lean
I whether the object is in shadow dom or not
1 tagName
1 | YES I
strAng
/ html tag for object like div, 14, ht etc.
1 size
I YES
A Gradie: Build Error
width:
sa Tan Alssala Al
string
I class of object provided by developer - •
I whether the object exists or not
~ | YES I
/ isSelected / selected / wdSelected
whether the object is selected or not
YES | ~ | YES I
| isClickable / clickable / hittable / wHittable
I whether the object is clickable or "can be tapped on" or not
| isEnabled / enabled / wdEnabled
I whether the object can be interacted with or not
YES | YES | YES I
See here for more.
| YES | YES I
1 focusable
I YES | YES |
1 isShadowElement
boolean
I ~ | YES I
number, height: number}
I dimensions of the object in with and height
"{width:
number, ye number}®
I location
I position of the object in xy pixels from top left corner of
screen
1 1 the object 15 visible by human in the avaltable screen space
1 autox; is InVlemport
boo lean
I varlotion on the dio method that was unsuccessful in some instances
of object checking
1 viewport size
Twidth:
1 checkable
I object can be checked or not (tor check box)
| YES | • 1
1 checked
/ is checked er not (fer check box)
content-desc / contentDescription
i9 - 26% Copying respurces to the output folder
| isDisplayed / displayed
and not interactable.
I An object can be displayed but not visible. It can also be visible
I . | YES |
| isFocused / focused
I whether the object is currently the iten being interacted with or not
/ YES | YES I
I focusable
I whether the object can be actively focussed or not
| YES | YES |
| isShadowElement
I whether the object is in shadow dom or not
1 tagName
string
1 heml tag for object like div, 11, ht etc.
I size
• {width:
1 location
I ~ I YES I
° {x:
1 wdio: isDisplayedInViewport
I ~ / YES |
1 autox: isInViewport
~ I YES
1 vienport size
number, height: number}®
I dimensions of the object in width and height
I ~ | YES I
"twidth:
I checkable
| YES | - 1
boolean
I checked
| YES | ~ 1
• I YES | ~ 1
1 text explainer
1 Long-clickable / longClickable
| YES / .
boo lean
¡ adational feature of object to be long-elicked te give extra
abilities, usually mobile
1 package
• YES I -1
/ the app installation name
I password
1 YES. I
9 - 26% Copying respurces to the output folder
A Gracie Buld Enron the *CoR Tal
destoned for
I ~ | YES |
| tagName
1 ~ 1 YES I
1 size
I a 1 YES I
"{width:
I location
number, y: number}®
I - | YES I
screen
I position of the object in x,y pixels trom top left corner of
° tx:
I if the object is visible by human in the available screen space
of object checking
I variation on the dio method that was unsuccessful in some instances
I viewport size
I ~ I YES I
•{width:
1 checkable
I object can be checked or not (for check box)
| YES 1 ~ 1
1 checked
I is checked or not (for check box)
string
1 content-desc / contentDescription
/ text explainer
| YES 1 - 1
| YES I ~ 1
I package
| YES / - 1
password input fields, where the entered text is usually masked or obfuscated for security reasons.
I 1s similar to the text attribute, but it is specifically designed for
/ identifier / dIdentifier / resource-d / resourceId | YES | YES 1 ~ 1
/ object identifier
I scrollable
| YES 1 • 1
boo lean
I object can be screlled or not
I selection-start
I the character offset (zero-based index) from the start of the text
I YES 1-
fieldes
content where the text selection should beain.
| wdio: isDisplayedInViewport
I ~ | YES I
I autox: isInViewport
~ I YES I
number, height: number?'
I dimensions of the object in weth and height
1 * 1 YES I
*(width!
I checkable
/ YES I
boolean
I checked
| YES | ~ 1
I text explainer
~ | YES| ~ 1
/ Long-clickable / longClickable
¡ additional feature of object to be long-clicked to give extra
abilities, usually mobile
I the app installation name
| YES | ~ I
| YES | * 1
1 identifier / wdIdentifier / resource-id / resourceld |
YES
1 scrollable
number, y: number).
I selection-end
| YES I - 1
number, ys numbert"
field's content where the text selection should end
string
I text
I value of the abject shown en screen 1 a l
number, wlaths number, heights numben) / attribure typically contains four values *eY vietne and
1 hounds rect / wdRect
I YES/ 1 (Ki number.y:
height
1 contentsize
- 26% Copying respurces to the output folder
I dimensions of the object in
width and height
*(width:
D
•n Ten Alasala al
I package
1 password
I 1s similar to the text attribute, but it is specifically designed for
password input fields, where the entered text is usually nasked or obfuscated for security reasons.
I object identifier
YES | YES | • 1
I scrollable
I object can be scrolled or not
I YES I
I selection-start
I the character offset (zero-based index) from the start of the text
| YES | • 1
Field's content where the text selection shutter offset (zero-based index) from the start of the text
I value of the object shown on screen
| YES 1 ~ 1
number, width: number, height: number) | attribute typically contains four values: X,y,width, and
| YES | ~ 1 °{x: number,y:
number, height: number}®
I dimensions of the object in width and height
| YES | . 1
"{width:
1 UID / wdUID
ui unrelated to developer desires
I unique identifier for the mobile dom provided for every object in the
boo lean
/ accessibilityContainer / wdAccessibilityContainer
I defines a object as a container for accessibility related objects
I YES
boolean
I accessible / dAccessible
I whether an object has been set as accessible
1.1. 1
1 index / wIndex
YES
1.l.I
string
I the index number of an object in array of the same object type
1 label / udLabel
I refers to the label or text associated with a Ul element on the mobile
application
1 name / waNam
I value usually used to easily identity the object
YES
9 - 76% Copying respurces to the output falder
YES
screen
I contentSize
| YES| . 1
"(width:
I YES
| label / wdLabel
1. 1. 1
| name / wdName
YES
1 value / wdValue
1 visible / wdVisible
and not interactable.
object can be displayed but not visible. It can also be visible
> NOTE: Each of these terms can be looked up online, usually your search term should be something
> Like '"what is accessibilityContainer in a web driver context"•
Let us know if you require more information!
< id-"bestpractice-industrybestpractices">/8>
# Test Automation Design Principles
Sources 'docs/BestPractice/IndustryBestPracticeS.md
*A simple, language-agnostic guide to help teans write clean, maintainable test automation code.*
AH: AAA - Arrange, Act, Assert
#leaning:* Structure every test in three clear phases.
*The pattern:**
3. *Act** - Perform the action being tested
z, *Arranger - Set up the test data and preconditions
| index / dIndex
| YES 1. 1. 1
I name / wdhame
YES
I value / wdValue
I value of the object shown on screen
YES 1 ~ 1. 1
boolean
YES
and not interactable. See here for more. I

---

### Source: `docs/BestPractice/IndustryBestPractices.mdx`

**The pattern; **
3, *Assert** - Verify the expected outcome
1 Why it matters | Signs of a problem | Mow to fix |
1 Tests become predictable and casy to read I Assertions mixed with actions I Group setup at the start
-I-
action focused (one or two lines) |
I Clear separation between setup and verification | Setup scattered throughout the test I Keep the
1 Faster to identify what failed and why I Unclear where the "test" actually happens I Put all
assertions together at the end l
9 - 26% Copying resources to the output falder

---

### Source: `docs/BestPractice/IndustryBestPractices.mdx`

**The pattern:**
-I
***# DRY - Don't Repeat Yourself
*leaning:** Avoid copying the same logic in multiple places.
helper methods
I Change once, fix everywhere | Same login steps repeated across tests | Move repeated logic into
1 Easier to maintain | Duplicate locators or helpers | Reuse page objects / components /
I Reduces flaky tests | Same API payload built in several places | Centralise locators |
#N* SRP - Single Responsibility Principle
#Meaning;** A class or function should do *one thing well*.
/ Easter to debug failures / A test doing setup + navigation + actions + asserts + cleanup | Split
1 Easier to extend tests without breaking others | A page object with 500+ lines / One class per
Large files into smaller ones !
feature / page / concept
1 Cleaner separation of responsibilities / Melpers that do unrelated work I Keep tests simple and
readable l
helper methods |
readable I
AH KISS - Keep It SimpLe, Stuple
#Meaning:* Prefer the simplest solution that works.
1 Tests hecome easy for anyone to read | Complex loops or conditionals in tests | Make tests read like
-/-----
1 Fewer bugs | Over-engineered patterns / Move complex logic into well-named helpers !
1 Less clever" code that hides intent / Mard-to-follow test logic I Remove unnecessary abstractions
•n Pan Alinia al
me uper wetious I
readable |
**# KISS - Keep It Simple, Stupid
stories 1
***## YAGNI - You Aren't Gonna Need It
#leaning:** Don't build things "just in case."
I Avoids bloated frameworks | Features built for hypothetical future needs | Build only what today's
tests need |
I Less unused code to maintain | Complex patterns before any tests require them | Start simple, evolve
I Faster delivery | Config systens with too many knobs | Add complexity later if necessary l
as needed 1
#*** DIP - Dependency Inversion Principle
#leaning:** Depend on abstractions, not concrete implementations,
> In test automations
*Tests should focus on what* they want to do, not *hours it's done.**
SHHH: YAGNI - You Aren't Gonna Need It
I Why it matters | Signs of a problem | How to fix |
tests need I
as needed |
> In test automation: *Tests should focus on what* they want to do, not *how* it's done.**
(' LoginPage. login(°) |
1 Less brittle tests | Tests calling low-level WebDriver commands directly | Wrap UI actions
1 Cleaner test intent | Tests breaking when internal code changes | Use data builders / fixtures |
| Easier refactoring | Tests manually constructing API payloads | Use API clients |
***# Hermetic Tests - Independent and Isolated
*Meaning:** Each test should run completely independently of others.
I Tests can run in any order | Test B fails when Test A doesn't run first | Each test sets
data
up its own
yourself (or use fresh contexts) /
I Parallel execution becomes possible | Tests share state through global variables / Clean up after
on side effects from other tests |
I One failure doesn't cascade into others | Database changes from one test affect another I Never rely
#m Fail fast - Quick, Clear Feedback
*Meaning** When something goes wrong, fail immediately with a helpful message.
- 26% Copying resources to the output folder
Why it matters / Signs of a problen
Mow to fix
ME
as needed I
I-
data I
assertion messages |
I Less time wasted debugging | Tests that hang or timeout without explanation | Use descriptive
precondition checks at the start |
I Problems caught early are cheaper to fix | Generic error nessages like "assertion failed" | Add
Timeout with context, not just silence I
1 Clear error messages speed up resolution | Tests that continue running after critical failures I
### Tests as Documentation
*Meaning** A well-written test explains what the systen should do.
0 - 26% Copying rests to the enter toler
A Gradie: Build Error
data l
**** Tests as Documentation
I New team members learn from reading tests | Test names like 'testl() or 'testScenario) | Use
I Tests become living documentation / Comments needed to explain what the test does | Make the test
descriptive names: 'userCannotLoginWithExpiredPassword /
flow read like a story I
business actions |
1 Business rules are captured in code | Business logic hidden in helper methods | Name helpers after
**** Deterministic Tests - Same Input, Same Result
Meaning:** Running a test twice should give the same outcome.
1 Why At matters | Signs of a problem / Mow to fix |
through test data I
1 Builds trust in the test suite | Tests that pass sometimes, fail sometimes | Contrel time and dates
1 Flaky tests maste everyone's time | Dependencies on current date/time I Use deterministic test data
1 sion ninalinas hacoma
or proper randomisation I
laa 1122 Grade: Build Error
data without
Me
systems |
I CI/CD pipelines become reliable | Random data without seeding | Avoid dependencies on external
***# Data Independence
*leaning a Tests shouldn't rely on specific data already existing.
| Tests work in any environment | Tests hardcode customer IDs or account numbers | Create test data as
part of the test
I No "works on my machine" problems | Tests fall in fresh environments | Use data generators for
1 Easier to run in CT/CD pipelines | "Setup the database first" instructions | Make tests self-
unique values I
sufficient 1
** Clean Code for Testers - Easy Mins
Not official principles, but incredibly practical.
19 - 26% Copying respurces to the output falder
business actions I
systems I
-I-
--I
part of the test |
sufficient |
| Practice | Guidance
*Keep tests short* | Ain for 5-20 Linesi nove complexity inte well-naned methods (
*Meaningful nanes#* | 'Login() is better than 'doAction() |
*one concept per test* | Group assertions by purpose I
*one way of calidating* I Use de. log. result se reports show both PASS and FAIL fer stakeholders
/ *Avoid sleeps** I Use waits, polling, retries !
1 Centralise locators** I Store selectors in one place, not scattered through tests !
A Gradie: Build Error
sufficient I
> *Note on validation:** Using Assert or Expect only gives failures - that's a unit test expectation,
not functional. Functional tests are reviewed by business stakeholders who need to see what passed,
not just what failed.
‹a id-"bestpractice-locators"»/a>
# Playwright Locator Strategies

---

### Source: `docs/BestPractice/Locators.mdx`

A practical reference mapping classic Selenium / WebDriver locator strategies to Playwright
mixed automation backgrounds.
eguivalents, with speed and quality notes. Use this when reviewing PRs or onboarding engineers from
#*** Recommended priority in Playwright (quality first)
Playwright's own guidance (slightly different from pure "speed"):
1, *User-facing# 'getayRole', 'geteylabel, "getByplaceholder,
"getByText', 'geteyaltText,
2. **Test honk** "getayTestid
getsytitle"
3, **Escape hatch:** CSS / XPath •Locater()
- 2% Copying resp to the enter mee
| *Meaningful names** |
"Login()' is better than 'doAction()° |

---

### Source: `docs/BestPractice/locators.mdx`

1, wAlser-facing:* 'getByRole', "getByLabel', 'getByPlaceholder', 'getByText, 'getByAltText,
"getsyTitle®
2, *Test hook:** *getByTestId*
milliseconds for CI flakiness.
Speed often tracks that order for engineered pages, but resilience and intent matter more than raw
#*** Where locators Live (central management)
Define locators *only in dedicated lecator files** (fer example page/component lecator modules), Do
not# embed locator definitions in test/journey files er util/helper files.
I Location A Allowed? | Why I
-176% Copying resources to the output folder
Locator files* le.a. "locators/,
a locators.ts, page
locator modules *les - preterredes

---

### Source: `docs/BestPractice/locators.mdx`

*getbyTitle
I *Locator files** (e.g. 'locators/', **. locators.ts*, page locator modules) | **Yes - preferred** |
Single source of truth; one UI change updates all consumers |
1 **Test / journey files** | *#No** | Duplicates selectors; hard to audit; drifts across journeys |
copy-paste selectors |
/ *Util / support / helper files** | **No** | Mixes orchestration with DOM targeting; encourages
**Rules:**
• Locator files export fresh 'Locator' factories or getters (accept 'page' / parent locator) - do m
, Tests and utils *import and use** locators; they do not invent getByRole / CSS / Path inlin
cache ElementHand les.
3, If a journey needs a new control, add it to the locator file first*, then call it from the test.
centralise them.
4. Inline locators in a PR are a review smell unless there is a written exception and a follow-up to
**** Full strategy map: Selenium / WebDriver - Playwright
maintainability | Notes for reviewers /
1 Selenium / WebDriver | Typical usage | Playuright equivalent | Relative speed / Quality /
1 maBy, 10*% | 'findElement/By,id(*submit*))" | Prefer #**getByTestId** If the 10 is a test hooks else
Locator (#submit') or setByRolel,..) if semantic | Fast (CSS "#id") | Medium high if stable id
/ **By name** / By name("emai1") / Prefer ***getByLabel'**, then 'locator(' [name="email") ") / Fast-
Low af auto-generated ids Many apps regenerate ids - brittle. Prefer role/label/test roie/label/test10..
*Rules: **
1------
| **By. id** | "findElement (By.id("submit")) | Prefer ***getByTestId ** if the id is a test hook; else
**low** if auto-generated ids | Many apps regenerate ids - brittle. Prefer role/label/testid. |
moderate | Medium | Name is OK for forms; label is clearer and ally-aligned. |
1 **By•className** | 'By className("btn-primary")° | 'locator(" btn-primary') - **avoid as primary
strategy** | Fast | **Low** | Classes change with CSS redesigns. Never sole locator for interactive
controls. 1
if scoped; slow if global | Low unless combined with role/name | Too broad alone. !
| *By, tagNames | "By. tagName("button")* | 'getByRole('button') or scoped locator('button") | Fast
Moderate | *Highto (role) | Role + accessible name is the Playwright gold standard. !
1 *By. LinkText** | Exact link text | ***getByRole('link', { name: "...' }) ** or "getByText |
| *By.partialLinkText** | Substring of link | 'getByRole('Link', { name: /partial/1 }) | Moderate I
High if unique | Prefer regex on role name over partial CSS/Path. |
fastar | Medium-Low depending on selector | Fine when scoped and stable; avoid long chains, nth-child,
1 *By,cssselector*s | Full CSS power | page. locator('CSS*...')' or bare CSS string | **Generally
layout classes, |
1 amBy xpath* | Absolute/relative XPath | 'page. locator ('path=...")* | **Slowest*t of common options
scoped, |
/ Lowest** (usually) | Accept only when no user-facing or testid option exists. Prefer relative +
| *Chained findElement** | 'el, findElement!...)* | Locator chaining: 'parent-getByRole ...) /
watts on the full chain - can't port "tole leela, enter, teLertor, 'renientor") I Spatial
• Locator,,»), filterle,) | Fast 1f parent 1s tight | High when parent is stable I Playwright aute-
relationships | No 231 API, Use ##layout-agnostic** alternativest role/nane.
I Selenium A relative locatorste ('above, "below, "near's
2)', or bounded parent + getBy / Spatial - brittle / slower mental nodel | **Low-medium** | Spatial
"filterlt has, hastext
locators break on responsive layouts, Discourage in PR review. !
/ *OFindBy / Pagefactory** | Annotation-driven | Page Object with #methods returning Locators**
( getByRole"
etc,), not cached MebElements | M/A / Migh / Don*t cache ElementMandles;
return fresh
B - 26% Copying resources to the output falder
tools)
controls. I
I way. tagName* | "By tagName ("button")* | getByRole(°button) or scoped 'locator ('button")* | Fast
layout classes. |
•locator(...). filter(...)' | Fast if parent is tight | High when parent is stable | Playwright auto-
waits on the full chain - don't port "stale element" patterns. |
| *Selenium 4 relative locators** ("above", 'below, near',
locators. 1
(getByRole* etc.), not cached WebElements | N/A | High | Don't cache ElementHandles; return fresh
Can be fast but opaque | Low for tests | Reserve for true browser APIs (clipboard, etc.), not
| *executeScript + querySelector** | JS fallback | Almost never needed; use locators + assertions |
clicking. 1
| **Actions / moveToElement then click** | Hover menus | 'locator.hover()' then click, or *getByRole"
on revealed control | Similar | Prefer role after open | Prefer waiting for the target role/text over
coordinate clicks. I
Ambiguous. Prefer stricter role/name/filter. |
| **findElements + index ° (0] ** | First match | " first()', '•nth(n) - **smell** | Fast | Low I
* expect (locator). toBeVisible() | Better overall | High | Ban 'Thread. sleep' / fixed timeouts as
1 **Implicit waits + polling loops** | Manual sleep/retry | Built-in *auto-waiting** +
primary sync. 1
| **Shadow DOM piercing hacks** | Open/closed shadow | ' locator ('css=host'). Locator(...) (open
product collaboration.
shadow); closed still hard | Varies | Prefer testids / ally in Light DOM | Closed shadow often needs
I wafranes switchToß). frame()** | Frame context | **' frameLocator (os) •getByRole(...) ** | Comparable
1 High | Keep using Playwright locators inside the frane; don't drop to raw driver. I
**** Playwright-native strategies (no clean Selentum twin)
These are what mixed Selentum backgrounds often underuse:
1 Playwright API | Closest Selenium mindset | Speed / Quality | When to push in review !
1 → petayRole(nole, & name 1)'**| "Accessible name" / ARIA | Fast-very good | **Best default*s /
Buttons,
1 ** getByLabel ** I Labelled form control / Moderate good
Links, headings, dialogs, tabs, checkboxes, menus !
1 Excellent for forms | Inputs
•n Pan Alabala al
locators. I
primary sync. I
| **iframe: switchTo(). frame()** | Frame context | ***frameLocator... )•getByRole(... )*** | Comparable
| ***getByRole(role, { name })*** | "Accessible name" / ARIA | Fast-very good | **Best default** |
| ***getByLabel*** | Labelled form control | Moderate good | Excellent for forms | Inputs tied to
1 ** getByPLaceholder*** | Placeholder-only fields | Moderate | OK if no label | Weaker ally; prefer
«Label»" / 'aria-labelledby* /
label when present |
assertions; OK for unique CAs | Scope to a region: •dialog.getByTextl...) |
role name I
I » getByTitle** | 'title attribute | Good | Medium | Title is weak ally; use sparingly !
/ **getByTestId** | Custon data attribute / id hook | **Often fastest** | High when app owns 'data-
I a locator, filter({ has, hasText, hasNot })*** | Complex Path predicates | Usually better than
testid / Best for icon-only / non-semantic widgets |
XPath | Migh | Replace nested XPath "contains + sibling*. |
1** getByRolelon,), Locatorl..)*** | Scope then drill | Fast if outer is unique | High | Pattern:
| **' Locator,and / "or'* | Compound conditions | Good | Migh | Prefer over nega-cSS /
region - control 1
*** Speed ys quality
Treat these as **two axes***
B - 26% Copying resources to the output folder
•n Town Alabala al
1-----
| ***getByText*** | Visible text / link text | Can slow on huge DOMs if unscoped | Good for
1 ** getByAltText ** | Image alt | Good | High for images/icons with alt | Icon-only buttons - prefer
region - control |
Ah*# Speed vs quality
Quality (stability / intent)
»**text
Speed (typical)
getByRole / getByLabel
getByTestid
*****
getByPlaceholder/Alt/Title *****
*****
CSS (#id, simple) *****
*****
getByText (scoped)
CSS (long / structural)
*R**
-****
getByLabel
getByRole
*****
*****
Path (absolute/deep)
Relative/spatial Selenium
*****
getByText (wide)
*****
*****
Spatial
XPath
*****
*****
Practical review mules
• Prefer user-facing locators for b
ur th
user/screen reader would use.
• Prefer getByTestid
when there is no stable accessible name (icon buttons, canvas chrome, marketing DOM noise).
role name I
I **getbyTitle** | 'title attribute | Good | Medium | Title is weak ally; use sparingly I
| ***getbyTestId*** | Custom data attribute / id hook | *Often fastest** | High when app owns "data-
testid | Best for icon-only / non-semantic widgets |
XPath | High | Replace nested XPath "contains + sibling" |
| **° locator.filter({ has, hasText, hasNot })*** | Complex Path predicates | Usually better than
| ***getbyRole(...). locatorl...)*** | Scope then drill | Fast if outer is unique | High | Pattern:
| ak' locator.and* / "or'** | Compound conditions | Good | High | Prefer over mega-CSS |
region - control I
Treat these as **two axes**:
•text
*AAAH
*****
*****
*****
*****
*****
*****
*****
*AHAR
XPath
*****
*****
• Prefer user-facing locators for behaviour that a user/screen reader would use.
• Treat CSS as acceptable when short, stable, and scoped - not as a dump of class soup.
• Treat XPath as an exception requiring a one-line justification in the PR.
• Reject index/nth, absolute XPath, and class-only locators for primary actions unless no alternative exists yet (and track
• Reject locator definitions in test/journey or util/helper files - move them into locator files.
a follow-up to add testid/ally).
Common "Selenium habits" that hurt Playwright PR$
2, Storing WebElement references → return Locator from page objects; never reuse ElementHandle across navigations.
1, Porting By, CssSelector (' a •b •C » divinth-child(3)") → rewrite as getByRole / filter / getbyTestle.
3, Inline locators in tests or utils → define once in a locator file and import.
5, page,$ / querySelector then click → use locator actions (click, f111) so retries/auto-wait apply.
A, Manual waits before every click → use expect (locator), toßeEnabled() / auto-wait; reserve waitfer for rare cases.
6, XPath //diy Itext()='Save'] → geteyRole('button, ( name: "Save' »).
1, Unscoped gethyText Edit') on large pages → scope: page,getByRole("row', f name: /Alice/
7, Partial class matching for Munique" midgets → add data-testid with the product team.
8 - 26% Copying resources to the output folder
1 netByRole/button!, 1 names
NA PAA AlLAla At
*Path (absolute/deep)
Relative/spatial Selenium *****
XPath
Spatial
KAR*A
Practical review rules
• Prefer getByTestid when there is no stable accessible name (icon buttons, canvas chrome, marketing DOM noise).
6. XPath //div|text()='Save'] → getByRole( 'button', { name: 'Save' }) •
})-getByRole('button', { name: 'Edit' 3).
PR review checklist
Use this on your PR. Ask the agent to review your code based on these standards.
Pattern
Ask author to
Blocker
Absolute Path / deep ./..
Switch to role/labelffestid
Class-only primary CTA
Role name or testid
files
Locators defined in test/Journey or util
Move into dedicated locator files
Major
Unscoped getByText / CSS on whole
Scope to dialog/section/row
page
Major
onth (2) / first-of-many
Tighten name/filter or testid
Minor
getByPlaceholder where label exists
Prefer getByLabel
Miner
Raw CSS where role works
Prefer getsyrole
1. Paruai class matching tor "unique" wagets → soa cata-testza with the product team.
7) -getbyRolel 'button', { name: 'Edit' 7) •
Severity
files
Major
page
Major
Minor
Minor
Prefer getByRole
Nit
Missing testid on icon-only control
Coordinate with Ul for data-testid
Mythbusters and Anti-Patterns

---

### Source: `docs/BestPractice/MythsAndAntipatterns.mdx`

What are Anti-Patterns in Test Automation?
term. They can range from using brittle locator strategy to automate everything mindset.
Anti Pattern in test automation are the ways which can be tempting initially but increases the maintenance on longer
Below are some of the common anti-patterns which are to be avolded:
• Mard Coding Test Data
Hard Coding of test date is to be avolded in test automation. They may be useful initially for testing some of the flows but
• HardCoding of Environment or Other Configuration
included a lot of overhead,
In order to minimise the conversation "It works on my Machine", the configurations should not be hardcoded in the
having to write an MR(Merge Request) or a PR(pull request) to code. This can be useful if the tests are to be run on
test and ideal way is to pass it through the confia file or by mean of some env variables which can be changed without
• Automation replaces manual testina
different environments with different configurations with minimal changes.
a Pan Alainia al
Minor
Minor
Nit

---

### Source: `docs/BestPractice/MythsAndAntipatterns.mdx`

that requires human intuition.
Busted: Automation complements manual testing. It excels at repetitive tasks, freeing up testers for exploratory testing
• All tests should be automated
testing, are ideal for automation.
Busted: Focus on automating high-risk areas, frequently run tests, and core functionalities. Not all tests, like usability
• Automation catches all bugs
uncovering these.
Busted; Automated tests follow scripted steps and might miss unexpected edge cases. Exploratory testing is crucial for
• Automation is expensive and time-consuming to set up
Busted: While there's an initial investment, automation saves time and resources in the long run by reducing manual
Writing automated tests is easy
testing efforts,
Effective test automation requires planning, expertise in testing principles, and the chosen automation tools.
Automated tests are maintenance-free
As applications evolve, automated teste need updates to maintain accuracy, Regular maintenance is essential.
• Only developers can write automated teste
and developers is ideal,
Testers with scripting knowledge can effectively create and maintain automated tests, Collaboration between testers
• Automated tests are slow to execute
9 - 76% Copying resources to the output folder
Modern toole and antimiced test.
testing efforts.
• Automated tests are brittle and break easily
Modern tools and optimised test scripts can ensure efficient test execution.
Techniques like using relative locators and proper test design can make automated tests more robust and less prone to
• You need a large team for tost automation
breaking,
Even small teams can benefit from test automation by starting with a focused scope and prioritising critical areas.
• Open-source tools aren't powerful enough
Many open-source tools like Selenium and Applum offer robust functionalities for various testing needs.
Cloud-based testing tools are expensive
Cloud-based tools offer scalable solutions and can be cost-effective, especially for large test suites
, Record and playback tools are sufficient for test automation
recommended for long-term maintainability,
While record and playback tools can be a starting point, they often create fragile tests. Scripting knowledge is
• Nou can automate everything with a single fram
Cursor Teb
breaking.
• Automated tests don't improve software quality.
Different frameworks cater to various testing needs (UI, API, mobile). Choose the right tool for the job.
improvement.
Automation helps catch regressions early and frees up testers for higher-level testing, leading to overall quality
• Security testing can't be automated
• Usability testing can't be automated
Many tools can automate security tests like SQL injection or parameter tampering checks.
automated,
While the core of usability testing requires human input, some aspects like ease of navigation can be partially
• Automated testing eliminates the need for exploratory testing.
Exploratory testing is crucial for discovering unforeseen issues and requires a tester's creativity.
• Testers will be replaced by automation
Automation empowers testers, allowing them to focus on more strategic tasks and collaborate efiectively with
• There's no ROl for test automation
developers,
return on investment,
The cost savings from reduced manual testing efforte, faster feedback cycles, and improved quality lead to a positive
Test Naming Standards

---

### Source: `docs/BestPractice/MamingStandards.`

Why This Matters
Q
automated.
developers.

---

### Source: `docs/BestPractice/NamingStandards.mdx`

Good naming helps everyone:
• New starters can navigate the project without asking questions
• Subject matter experts can find tests for their features
• Reviewers can understand what a test does from its name
• Future you can remember what you wrote six months ago
Guiding Principles
Names should be immediately understandable by anyone reading them.
1, Legibility First
A new team member should be able to look at a folder, file, or test name and know exactly what it relates to without asking
for clarification,
2. Nº Acronyms
Write full words so meaning is clear to everyone:
Avold
Use Instead
ant lair
international Transfer
CUSTACCE
customerAccount
0 - 26%Copying respires to the output folder
tanhist
transactionistory
A PAA MALAlA Al

---

### Source: `docs/BestPractice/NamingStandards.mdx`

for clarification.
2. No Acronyms
Avoid
intiTxfr
custAcct
transactionHistory
pymtsts
paymentStatus
The few extra characters are worth the clarity.
3, Mirror the Product
and "Case Actions" features, your test folders should match:
Test structure should reflect the application being tested. If the product has a "Case Management" area with "View Cases"
tests/
I casellanagement/
- Viewcases,
- casenctions.
This makes finding tests intuitive - you navigate teste the same way you navigate the application.
Use camalcase throughout for visual consistency, When everything follows the same pattern, readers can focus on meaning
A, Consistent Formatting
rather than deciphering format variations.
M
Avoid
intlTxfr
cus tAcct
pyntSts
caseManagement/
— viewcases/
- caseActions/
Naming by Artifact
Folders
Mirror your application's feature hierarchy:
Application Festure
Folder Path
Case Management → View Cases
caseManagement/viewCases/
Accounts → Balance History
accounts/balancettistory/
Payments → International
Name files after the feature or page they test;
Files
caseclose, ts
accountSummary, ts
9 - 76% Copying respurces to the output folder
caseclose. ts
transactionHlstory.ts
accountSumnary. ts
Test files don't need spec or -test in the name - they're already in the tests folder.
Test Names
Describe what the test does in plain English:
test( 'createCaseWithHighPriority', •..)
test('viewTransactionHistoryForLastMonth', •..)
test( searchCaseByCustomerId', •..)
Selectors
Name selectors by their purpose, not their implementation:
submitButton=button [id="primaryButton"]
customerNameField=[data-testid="customer-name"]
closureReasonDropdown=#closure-reason-select
Test Data
Data files and columns should use the same readable naming:
viewAccountSunnary, ST, 12345678, 1000.00
testName, DATAKEY, accountNumber, expectedBa lance
searchByCardNumber, SIT, 87654321, 2500.00
Relationship Model
Test artifacts map 1:1 to application elements:
Product
Feature
Flow starting page
Element
Test PrejeCt
Test Project
Examples
Good Structure
tests/
• caseManagement/
— viewCases/
- caseActions,
L caseSearch.t
- caseclose. ts
accounts/
- caseEscalate.ts
- account Summary. ts
_objects/
- balancehistory, ts
- caseActions propertie
- accounts, propertie
Good Test Names
test,describe(' caseActions', & tag: ('regression') be l) => 1
test( closeCaseWithResolutionNote', async ({page) » ( )i
test!' reassignCaseTAnotherTeam', async ((page)) = (3);
test(' escalateCaseToSeniorAnalyst',
async ((page}) » 1 ))i
Good Selector N
B - 26% Copying resources to the output folder
test.describe(' caseActions', & tag: ['@regression] 3. () = {
test(' escalateCaseToSeniorAnalyst', async ({page}) → ( }):
test('reassignCaseToAnotherTeam', async ({page?) » (7):
Easy to understand what each selector targets
caseheader litie= [data-testid="case-header"]
errorMessageBanner=(role="alert"]
submitCaseButton=button[type="submit")
#A## Quick Checklist
When naming anything, ask:
- I 1 Mould a new starter understand this?
- 11 Does the structure match the application?
[ 1 Have I avoided acronyms?
- [ 1 An I using camelCase consistently?
#* Detection Commands
Find naming issues in your projects
no bash
Find hyphens or underscores in names
find tests/ supporty name "-" no name "-" I grap -y node modules
•*bash
find tests/ support/ -name "-* -o -name "_* I grep -v node_modules
Find spec or -test suffixes
find tests/ -name ".spec.ts" -o -name "-test.ts"
***# Related Documents
| Document | Purpose |
'post-migration-improvement.nd' / Optimization guidance |
"autox-node-implementation-guide. ad*| Code style rules !
> Questions? Open a discussion
‹a 1d-"bestpractice-requirements linkage">*/a>
# Reguirements Linkage for automation
Spurce, does BestPractice/RequirementsLinkage,mdx*
> Questions?
Open a discussion

---

### Source: `docs/BestPractice/RequirementsLinkage.mdx`

#H what is it?
are required by
The link between the "ask" and the "do". All features and verifications we do in test (and automation)
the specifications supplied in various source documentation built by business users to meet customer
or non-functional
needs for an application.
consumer (script
The source doc for the "need" needs to be associated to the test in whatever way makes it casy for the
developed
creator, Test Manager, Business Leads, Product Owners) to identify that their need has been net by the
solution and tested by the script.
#Am who cares? What benefit?
1 why?
1 who
/ Benefit
1- Head of Technology br/- Product Ownerssor /2- Defect Triageser /2- Application Support or /a-
8 - 26% Copying respurces to the output falder
Minar Mansense A Mule
* Tab Ta
n Pan ABstala al
-I

---

### Source: `docs/BestPractice/RequirementsL1nkage.mdx`

**** What is it?
I Why?
1 Who
1 Benefit
Release Train Engineers br /*- Engineer Managers | "We need code coverage!", cbr / "Where is the
/*"It's ready to ship", br /»"our tean performed the task"ebr /> | "We know what we are putting inte
fenture coverage?", dor /"Where is the test covering this issue?, "ebr />"Why wasn't this done?", br
production, and what we are not putting into production"
I "hat do I need to build?"
1 DeveLopers
1 "I build based on the provided expectations"
1 Quality Managers/Leads
I mahat has/has-not been covered in testing", Gap analysis, Risk reduction, Risk based test Planning
1 we covered the requirements with no gaps"
1 Test script builders/ executors
I "We need to know what to script and execute"
1 Who
Benefit
"We build tests to meet requirements but we only execute what is required for release"
I "What is this thing?"
I Nen team members (and solution designers)
1 New users can use the code repository as their guide to the product and its history
*** What sources should we link
***** As tags on the test for easy ID
Linkage within the
These are the easy ones! They have full broken down acceptance criteria that is easy to indicate
test with qualified step definitions
1, Rally reguirements (story or task) and defects
2, Integration points
***** As a part of the test file description/notes (not the test itself)
quality to approve the
These are mostly full source documents that are broken down by testers to identify key areas of
solution.
2. Confluence/Sharepoint doc (should be linked to the Rally Feature for the stories)
1. Figma docs (should be linked to the Rally Feature for the stories)
3. Solution Architecture Diagrams/Documents
Business Requirement Documents
Business process guidance
and
HungTran Process Hub
### What if there isn't anything to link to?
w9** Legacy application
Please use Business process guidance
assistance for documentation from your Assets Solution Designers or Architects.
and HungTran Process Hub and if you identify gaps and seek
**** Poor Rally definition
definition issues,
Reach out to Manager Engineer for the squad to resolve issues with acceptance criteria or story
included in the exploration phase and come late to the story with better product insight as the
These should be resolved in Progressive elaboration however often the test team members are not
work with your team to ensure integration of test tean members into story definition/estimation
subject matter experts,
sessions,
9 - 76% Copying resources to the output folder
a How do we link in code?
A Gradie: Build Error
4. l
5. Business process guidance and
Please use
#### Poor Rally definition
definition issues.
sessions.
There are multiple ways to express connection to requirements in your test code.
Test tags are optimal for User story numbers, defect numbers and integration identifiers. They are
#**** Tags
easy to search and really help with defining the test execution patterns to eliminate over-testing.
to filter individual tests or whole files at execution time. They can then be used in reporting to
In Java and Node we have variations for test tagging that allow for strings to be entered and utilised
define sub-reports for transparency of (example) all test related to a single integration point or all
tests related to a single story across an execution.
* Test description values
These are ideal for links to documentation (Figma, Confluence etc.) because they are verbose and
usually require interaction to derive detail/value for the users.
By adding them to the test description you allow a lot of product insight to be maintained in your
code and requirements without "archeology" effort trying to find data.
project for all team members and also the "age" of the requirement, allowing future testers to review
Both Jaya and Mode solutions have ability to add logs, but this text can also be
added as comments in
the code file,
****** Examples
WHARE Tags
Both Java and Node solutions have ability to add logs, but this text can also be added as comments in
the code file.
$***** Examples
8: info Java
*** java
* Full information about feature including links to all necessary resource docs
STRIPFILE, TSE))
@Notes (story = "US1961829", defects = "DE56789", integration = {AXIS, CONTROL_M_ BATCH, GCS, SAS,
Test (groups = ("ST"})
@Description ("Friendly, but useful, test description")
©Data
public void action_Feature_SubFeature_Condition() €
tet steps go here
asinfo Node
// Playwright describe example
test, describe('UI Utility examples', ‹ tags l'eux a, async () = f
test, 1t(•Does clickByText find and click by text', (tag: ['@US12345',
1/ Playwright test instance
'@DE98765'
"@ally'.
"@core'h,
await ge, Log desc('Full information about requirement, or link*)
async () → ‹
Il test code goes here
B - 76% Copying resources to the output folder
*''Java
STRIPFILE, TSE})
@Data
into Node
test.describe('UI Utility examples', { tag: ['@UX'] }, async () = {
'@core'1}, async () → {
'@DE98765", '@ally',
J/ WDIO example
import tags from 'mocha-tags-ultra';
tags('"UX")
I/ WDIO test
"describel'Ul Utility examples, asyne function 0 (
tags('US12345', 'DE98765, 'ally, 'Core")
it('Does clickByText find and click by text, async function 0) ‹
await ge report. logDescription("Full information about requirement, or link')
sa jd=" bestpractice-rol"»+/27
* Calculatina.
natomatin" Cursor Tak
@core'), async () → 1
test,it( 'Does clickByText find and click by text', {tag: ['@US12345", '@DE98765', '@ally",
I/ WDIO example
tags ("UX")
<a id="bestpractice-roi">/a>
** Calculating Return on Investment with automation

---

### Source: `docs/BestPractice/ROI.`

for value to be presented to business people you need to give aggregate savings in values they can
#### Overview
understand.
they may think "wow, 40mlns, big deal?!",
They don't know how we run tests or how often, or really how much time it saves testing in general, so
The over all value should be calculated on how long it would take a manual tester to execute the same
tests,
The business calculate these savings in personnel cost savings, so it's always good to represent the
end value as "A man days saved er to calculate the percentage reduction for personnel requirements
Nou would sepresent A man days as a percentage of a work year Then it becomes a people calculation -
how many people are required to do the same action.
Me will be doing an example below where the test suite has 110 tests to complete.
**** Doing the maths...
Nago
ca id-"bestpractice-rol"*/a›

---

### Source: `docs/BestPractice/ROI.`

## Overview
tests.
#### Doing the maths..•
#***# Assumptions
was 230 working days a year for each individual contributor
52 (weeks) * 5 = 260 days. Then minus 20 days annual Leave and, dependant upon your region, you may
have more or less public holidays than Melbourne Victoria. We have 13 public holidays every year, so
we will reduce the day count by *10* to account for that.
That gives us *230% work days in a year.
#***** & Manual tests executed in a day.
evaluation of work across your tean executing manual tests and distribute the accounted effort across
*NOTE,** this is a very customisable variable. You can go up or down, but usually you should do some
the time allowed to get a per person per day count.
tests and days where you are held up with defects on slow execution through large end to end
This value is usually pretty accurate as it accounts for days where you might fly through a stack of
scenarios,
9 - 76% Copying resources to the output folder
ONE DUURN GAU
#H Doing the maths...
#HE Assumptions
scenarios.
#**** 480 mins in an 8h day
60 mins x 8 hours.
**##*# It's also not fair to calculate auto vs manual 1:1
expression of execution value across a year for each manual and auto to allow for the difference.
Auto can execute much faster returning more value to the business than manual, so you need to allow
*#*** Showing our work
I will use shorthand to indicate the value type:
1 Key | Value I
1 € Ifor tests |
1 8→; 1 8→ 1
* I for minutes 1
h 1 for hours
₫ I for days
***** Baseline the manual effort
So the start of the equation is working out manual effort, because that is what the business
1 Step / calculation 1 result 1
understand - man days.
1 8mт8 1 80m 1 80m 1
14 1 219t / at per day 1 13.75d for manual !.
12 113,75d x 480m / 6609m to deliver manually 1 time A
• YUAN GAU
##### Showing our work
I will
/ Key | Value |
It [for tests |
— 1 :--: 1
m | for minutes
I d | for days |
h for hours |
##### Baseline the manual effort
1:-: 18-18-1
| Step I calculation | result |
11 / 110t / 8t per day | 13.75d for manual |
111 -This would mean it could only effectively happen once a month due to other efforts required for
test, s0...- l
13 / 6600m x 12 months | 79200m |
15 / 1320h/8h | 165 man days |
1 4 1 79200m / 60m (to get hours) | 1320h |
#*#*** Then you can do the auto calcs...
time.
Here we will use two values, one to represent current run time, and one to represent the improved run
110t in 4h23m is current run time
110t in 3h45m is the improved run time
| Option 1, same run count as manual:
18-1→1:1
/ Option, accurate run count for auto: | Notes I
1 165 man days |
manual), that is 4 x 165 manual man days.sbr /> <br /> Then you can cale the auto time and represent
660 man days / We execute auto 4 times a month for this suite (instead of once with
/ 4h23m = 263min | 3h45m = 225min | 38 mins saved |
that as manual man days minus auto man days. I
= 2700sbr />2700 / 60m = 45h<br />45h / 8h = 5,625 man days | reduction of 0.95 man days /
| 263m x 12 months = 3156<br />3156m / 60m = 52,6h<br />52,6h / 8h = 6.575 man days | 225m x 12 months
1 263m x 4 runs x 12 months = 12624<br />12624 /60m = 210.4hsbr />12624 /8h = 26,3 man days | 225m x 4
runs x 12 months = 19800msbr /> 10800m / 60m = 180h<br />180h / 8h = 22,5 man days for improved run |
reduced by 3,8 man days /
1 165d - 6.575d = 158,425 total man days reduced <br />158.425 / 165d x 100 = 96% personnel reduction
reduction Percentage improvement = 0.5% A
1 165d - 5.625d = 159,375 total man days reduced <br />159.375 / 165d x 100 = 96.5% personnel
1 465d
- 6.575d = 158.425 total man
days
reducedsbr />158.425 / 165d
personnel
9 - 26% Copying respurces to the output folder
ƯÙ MANS AN U HUMIDI
##*#** It's also not fair to calculate auto vs manual 1:1
Auto can execute much faster returning more value to the business than manual, so you need to allow
expression of execution value across a year for each manual and auto to allow for the difference.
##### Showing our work
I will use shorthand to indicate the value type:
| Key | Value |
1:-: 1:-:1
It for tests I
m
h / for hours |
I for minutes
/ d | for days |
###** Baseline the manual effort
understand - man days.
So the start of the equation is working out manual effort, because that is what the business
I Step | calculation | result |
11 / 110t / 8t per day | 13.75d for manual |
12 / 13.75d x 480m | 6600m to deliver manually 1 time |
test, s0..•- |
1 1 1 _This would mean it could only effectively happen once a month due to other efforts required for
1 4 / 79200m / 60m (to get hours) | 1320h |
1 3 1 6600m x 12 months | 79200m |
1 5 1 1320h/8h | 165 man days |
##*##* Then you can do the auto calcs...
time.
Here we will use two values, one to represent current run time, and one to represent the improved run
110t in 4h23m is current run time
110t in 3h45m is the improved run time
1 3-13-18-1
1 Option 1, same run count as manual:
I Option2, accurate run count for auto: | Notes I
1 165 man days |
manual), that is 4 * 165 manual man days.sbr /> sbr /> Then you can cale the auto time and represent
660 man days | We execute auto 4 times a month for this suite (instead of once with
| 4h23m = 263min | 3h45m = 225min | 38 mins saved /
that as manual man days minus auto man days. I
| 263m x 12 months = 3156<br />3156m / 60m = 52,6h<br />52.6h / 8h = 6.575 man days | 225m x 12 months
1 263m * 4 runs * 12 months = 12624<br />12624 /60m = 210.4hsbr />12624 /8h = 26,3 man days | 225m x 4
= 2700-br />2700 / 60m = 45h<br />45h / 8h = 5,625 man days | reduction of 0.95 man days |
runs x 12 months = 10800mbr/> 10800m / 60m = 180h<br />180h / 8h = 22,5 man days for improved run |
reduced by 3,8 man days 1
1 165d - 6.575d = 158,425 total man days reduced <br />158.425 / 165d x 100 = 96% personnel reduction
1 165d - 5.625d = 159,375 total man days reduced <br />159.375 / 165d x 100 = 96.5% personnel
reductioni Percentage improvement = 0.5% l
1 165₫
- 6.575d = 158.425 total man
days
reduced<br />158.425 / 165d
96% personnel
8 - 26% Copying resources to the output folder
ON PEOAN GAU
test,
so..•- 1
time.
1:- 1:- 18-
| 165 man days |
personnel reduction for improved run over manual Percentage improvement = 0.5% | 660 - 26.3d = 633.7
reduction<br />165d - 5.625d = 159.375 total man days reduced<br />159.375 / 165d x 100 = 96.5%
total man days reduced<br />633.7 / 660 x 100 = 96% personnel reduction for previous run<br />165d -
/»Percentage improvement = 1.6% |
22,5d = 637.5 total man days reduced<br />637.5d / 660d x 100 = 265.6% personnel reduction br
637,5d/660d*100
165d - 22,5d = 637.5 total man days reduced,
You have potentially decreased personnel requirements by 1.6% with this change but by 265.6% over
= total 265,6% personnel reduction for improved run over manual Percentage improvement = 1.6%
manually running,
Let us know if you require more information!
sa 1d="pipelines-index">*/a>
#* Pipelines for Test
