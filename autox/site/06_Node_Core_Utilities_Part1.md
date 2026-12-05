# AutoX Node Core — A11y, API, Data Utilities, Diagnostics & .autox Config

> **Note:** Extracted and deduplicated from OCR transcripts (`_TAT_CA_4.txt`, IMG_5534 – IMG_6320).


---

### Source: `docs/Node/Core/a11yUt11.mdx`

Enabled for?
WDIO and Cypress
Accessibility testing ensures that an organization's website, apps, and digital content are accessible to individuals
Overview
with visual, auditory, cognitive, and motor disabilities
arning
A Gradie: Build Error
FA
FO
R
T
Y
U
P
inal
by ® Deque. AXE assists with the identification of issues with Accessibility within the
We use © AXE, the industry standard for accessibility automation provided
business and consumer web solutions provided by HungTran.
AXE is the only tool endorsed by the HungTran A11Y team.
at the earliest point in a release. Our solution simplifies the method delivery in order for the automation to be
autox enables AXE use across frameworks, utilised from development to test, in order to identify accessibllity issues
seamless with standard execution of test.
The ally-initAxeWithUrl(<url›) command sets the provided url before injecting the axe-core library into the current
Implementation
page.
The ally-check(| command takes the document and passes it to axe.run. The results of running axe-core are checked for
violations, and if any exist, they are logged to the terminal, and the tests will fall.
The ally. check(<knownBug?>) command takes the document and passes it to axe.run. The results of running axe-core
checked for violations, and if any exist they are logged to the terminal. If a known issue is present we mark the Defect
are
ID as a string parameter: a11y. check(*DE12345*): or mark with true: a11y• check(true): // TODO DE12345.
© Let us know if you require more information!
Application Programming Interface (API)

---

### Source: `docs/Node/Core/apiUt11.mdx`

What is API?
software. ® MORE
A set of definitions and protocols for building and integrating application
In our solution we use it as a tool to set or get data for test during execution, or for verifying steps during
execution via API calls. it is especially useful in SIT environments as part of an overall regression suite.
NOTE: We recommend a swagger based testing tool for End to End API solution testing, not autox. Reason? autox cannot
consume a swagger file and output a series of tests. Use the HungTran Inner Source solution for AP| testing or just use
Postman with Newman which will allow you to completely test and API.
How do we test it?
• Inside the test we define the host, endpoint, headers and payloads associated with the tests.
• The Api Handler util will then consume the test date and parameters provided and open a direct secure connection to
Varning
the Microservicas host provided.
FA
FB
FO
R
T
U
P
al
l ingestion. csv
• eutax-support.md *

---

### Source: `docs/Node/Core/apiUt1l.mdx`

Overview
software, © MORE
• The test data and information is passed to the Microservices as a genuine HTTPS request,
• The response of the API call will then be visible in logs and test results as an outcome.
• and will await and handle the response back from the service.
Purpose
Usage
User action
3 apiutilts
GET/PUSH/POST/DELETE
For automating
Methods added to the test
YES
case via qe.api.*
functional test flow. Can be
actions as part of a
used for complete API
testing or as part of a Ul
confirmed/verified for
test series where data is
or to extract data needed
actions that are taken in Ul,
for Ul test flows.
© opiutil examplets
of automating APis and the
To showcase the complexity
Examples are intended to
YES
be used as a guide for
methods we have created to
testing various issues and
ring
FA
FO
R
Y
P
ninal
MS- SSE
Files
Usage
Э apiutilts
YES
©apiutil_example.ts
YES
simplify that complexity
indicate or replace End to
capabilities of API but not to
End testing of an API
solution.
NOTE: This is a autox library for WDIO only however Cypress has its own API tooling built in.
Technology
We use ® AXIOS, a promise based HTTP client for the browser and node js. ® MORE
The solution works very well with WDIO and the driver/browser objects and is a preferred developer solution for React
based application development and testing.
Implementation
conventional checks required in verifying APis. The example test file is especially detailed to showcase how much the
Extra methods were added to allow users to update headers, check for valid response or response status and various other
user reguires to add their own data for headers, parameters, or to form their own methods for reusing similar functional
checks.
* Let us know if you require more information!
Applitools visual testing
Warning
A Cradle: Bulld Error
Q
5 Agent S
FB
R
Y
nal Window
06 13
me autox-support.d
Overview
Visual testing is a form of regression test that ensures that screens that were correct have not changed unexpectedly.
This is achieved by running an application, and saving screen snapshots at key points called checkpoints. These
screenshots are then compared to previously stored baseline images, and any visually significant differences are reported.
Applitools allows you to do automated visual Ul testing. It automatically test the look & feel and user experience of the app.
Purpose
That is, verifying each Ul element in each page appears in the right color, shape, position, and size, and that it does not
Applitools takes it a step further by doing a DOM snapshot, not a screenshot this allows for the code to be displayed across
overlap or hide other Ul elements.
multiple configurations and rendered and evaluated at a much more granular level.
What is Feature?
Visual Testing Process
For more documents related to applitools please refer ® Applitools Docs link.
How do we test it?
We do conventional tests for Ul for either System Test or Integration, and at appropriate points add checks which will be
sent, at runtime, to Applitools and verified.
Files
Usage
User action
(tileName
UseCase
ActionHow
UserShouldAction
| NOTE: isWDIOOrCypREssOrBoth
Applitools is integrated with autox using Eyes SDKs provided by Applitools. Eyes provides a variety of SDKs for various
programming languages and webdriver technologies.
Prerequisite
1. To run visual Ul tests using Eyes SDKs we need to obtain API key.
2, After logging into the Eyes Account, click on the user icon at the top right of the window and choose the "My API
1. We need an Eyes Account to get an API Key.
2, We need to create a Test folder structure under the application project that we are going to test.
Key" option. Your key will be displayed.
1. For sample Test folder structure please refer the autox Template Project ® autox-wdio-base.
3. Applitools Eyes related classes are defined in applitoolsUtilts file inside autox framework.
4. This file is part of autox Framework and not editable for Testers. Any feature enhancement requirements need to
updated to autor team to implement using the ® Issues link.
Warning A Gradie: Buid itor
eden houndstadin an cursor lab a
ANANA RAINMALGAR!
Agent:
FA
orminal
Holp
Fllos
Filo
Usage
(tileNamo)
UsoCase
ActlonHow
Technology
Implementation
5. Applitools related configurations need to be updated in ge project properties.ts file. This file should be in your test
folder.
1. Sample Code:
appLicationNane: 'hungtran-x-qe', batchName: 'QE_Framework BuildCheck', branchName: 'master"
plitools: ( urt: 'https://nabeyes.appl1tools.com', apiKey: 'Your Applitools API Key XXXXXX',
concurrency: 20, sendDOM: true, verboseConsoleLogs: false, screenLists screens,
runnertype:
6. Now we can start writing the test scripts in the test folder.
"gride )
As of now we have defined below three basic functions in applitoolsUtilts file using the defined classes from Applitools
Varlations
Eyes,
2, check - used to set config, open browser, check the page based on the matchlevel given and close the browser
1. InitApplitools - used to initiate a session
3, collectResults - used to get results.
Below Example scripts are avalleble in the latest autox project from the ® Git Repository
Examples
va: Warning
*X ordie: Bulld Error
CE Age
R
U
rminal
т 13
Variations
Eyes.
Folder Path : /hungtran-x-ge/test_mocha/features
1. applitoolsUtiL Classic_test.ts
2. applitoolsUtiL Grid_test.ts
Run visual tests from Harness CD pipeline
Steps
1. Fetch the CIDR of the Harness landing zones for your tenant
Identify the CIDR block(s) used by the Harness landing zones for your specific tenant environment.
2. Get the CIDR whitelisted from Applitools servers
Email support@applitools.com with the CIDR details obtained in Step 1 and request them to whitelist the IP range on
3. Raise a forward proxy policy update request
their servers.
Submit a forward proxy policy update request via the ServiceNow portal:
• Request form: ® Forward Proxy Policy Update
• Sample request for reference: RITM3265536
4. Configure environment variables in manifest. yml
Pass the Applitools API key and HTTP proxy settings as environment variables in the regressionTests block of your
manifest.yml file;
Replace <APPLITOOLS_API, KEY> with the actual API key from vault
G. Pass the proxy to the Applitools configuration
The HTTPS_PROXY environment varlable set in Step 4 must also be wired into the Applitools configuration so that the
SDK routes traffic through the forward proxy,
: Warning
G Agent
FA
FB
R
T
U
P
al
x
Steps
manifest.ynl file:
Read the proxy URL from the environment variable and pass it to the Configuration object:
6. Run the pipeline from Harness with visual tests
Trigger the testing-application-regression-nonprod pipeline from Harness to execute your tests with visual testing
enabled.
© Let us know if you require more information!
Data utilities

---

### Source: `docs/Node/Core/dataUt11.`

Enabled for?
WDIO, Playwright, and Jest.
DATA HANDLING for test
Test date used within automation supplies the values a test applies to fields, selectors, and assertions. This allows a single
Overview
script to cover multiple pathways by changing the date row, the DATAKEY, or a generated token.
Test date for the framework CSV format is stored in * csv files. These live under the path supplied by testDataPath in
Working with the library
ge, project, properties.ts. The template projects use testDataPath: *./tests/_data/". Every •cs file under that
arning
Д Gradle: Bulld Error
FA
FB
FO
T

---

### Source: `docs/Node/Core/dataUtil.mdx`

directory, including sub-folders, is eligible to load.
DATAKEY is required when those files are read. Set it on the run command (DATAKEY-ST). Only rows whose second column
equals process.env.DATAKEY are kept.
Each loaded row is stored under:
{fileName) ((Line)l. (TestName). (DataKey)
fiLeName is the CSV name without extension. Line is the source line index (the header is 0, so the first data row is (1).
The lookup used at runtime is the suffix {TestName). (DataKey} •
Example columns:
TestName, DataKey, FieldName, TextField, ButtonName
NUIT Button_Check, ST, Strawberry, Elephant walks into a bar, Submit
For DATAKEY-ST and a file named buttons.csv, that row is stored as buttons [1) NUTT_Button_Check. ST with
FieldName, TextField, and ButtonName. After the row is selected, await qe.data.get ('ButtonName") returns
Submit.
Changing DATAKEY selects a different row for the same test name. A value wrapped in square brackets, such as [DATE] or
(NUMBA), is generated when it is read.
Fields may be wrapped in double quotes. A comme inside quotes stays in the value, and the surrounding quotes are
removed. Blank lines are ignored.
: Warning
Unw Aste fe handler in the austny
A Gradie: Build Error
G Agent
FA
FO
R
Y
U
P
How data is handled in the autox Node framework, and how to read it from a test.
Data handling is one of the most important parts of testing. autox core utils load CSV test data, generate values from
autox Node Purpose
tokens, and read environment, object, and query property files.
CSV is used for the standard test-data files because the file size is light, the format works on any system, it opens in Excel
for business users, and it stays portable.
XLS was disregarded for that standard format because those workbooks can be large and can contain graphics, pivot
tables, and formulas. Separate Excel readers are available when a workbook is the source.
What is the Data Utility?
General test data
• WDIO loads that map during configuration and selects the row for the current test before each test.
• CSV files under testDataPath are combined into one map.
• qe.data.get reads the active row and expands generator tokens.
• Jest and Playwright select a row when the test calls setTestData.
Randomisers
qe.data.get returns dynamic data when the value is a token:
• Dates: current date, offset date, and business date using DATE and BIZDATE
• Random strings using STR and ALPHA
• Random dollar amounts using CASH
• Random integers using NUM
• Field actions using CLEAR, BLANK, SKIP, and NULL
• Names, phone numbers, and email addresses through getName, getPhone, getMobile, get InternationalPhone, and
Warning
Q
FA
• =1119
FIQ
R
T
Y
U
Al generated content may be incorrect
minal
T 18
(VI
getEmait
The token and its parameters are wrapped in l and 1.
Other files
• Environment properties, object selectors, and SQL query files load through qe. data. initEnvProps, (initobjProps,
• CSV and Excel files that do not use the TestName / DataKey layout are read through qe.files. csv and
and initQueryProps.
qe.files.excel.
How do we use it?
CSV example
Field
Description
DATA ROWS
TestName and DataKey are iterations. See Iterative tests,
Each row of data is for a test. Several rows with the same
Separate values with a comma.
FIRST ROW
Column headers. This row is not test data.
TEST CASE NAME
the same name with a different DataKey when the same
First column. The value matches the test title 1:1. Re-use
test runs in more than one environment. WDIO strips @tag
text from the title before it looks up the row.
DATA KEY
command.
Second column. The value matches DATAKEY from the run
COLUMN NAMES
Any header you want to retrieve with qe. data.get or
underscore, is the usual form. Spaces make the key harder
qe. testData-get. A single word, or words separated by
to use.
FIELD VALUES
Any literal value, a quoted value, or a randomiser token.
NOTE: CSV oluains 1
are useful for editina these files inside the IDE
Q
FA
FB
FO
R
Y
U
P
x
FELD VALUES
1 NOTE: CSV plugins for intelliJ and VS Code are useful for editing these files inside the IDE.
Files
Purpose
Usage
User action
@ dataUtilts
property loading
Test data, generators, and
qe.data.*
YES & NO
and setTestData from
WDIO calls setAllData
configuration and hooks.
iterations, and on Jest and
Call them yourself for
Playwright.
@ dataUtil.interface.ts
including IName
Types for ge-data,
Imported with the library
NO
® Data providers
DATE, BIZDATE, NUM,
Token implementations for
Used by qe.data.get
NO
BLANK, SKIP, and CLEAR
CASH, STR, ALPHA, NULL,
® csvUtilts
TestName / DataKey layout
CSV files that are not the
qe.files.csv.*
YES
@ excelUtil.ts
Excel workbooks
qe.files.excel.*
YES
© Dates and randomisers
examples
Token and generator
Copy the calls into a test
YES
® Data from files
reads
Arbitrary CSV and Excel
YES
© Iteration data
Several rows for one test
Copy the loop into a test
YES
name
The same examples are under apps/wdio_base/tests/backend/•
va: Warning
LE Age
FA
FB
FO
R
Y
U
minal
T 13
NO
© csvutil.ts
YES
@ excelUtilts
qe.fites.excel.*
YES
YES
@ Data from files
reads
YES
9 Iteration data
YES
name
String and number tokens are generated in Node. moment formats dates. Business-day skipping is applied in the date
Technology
provider for day offsets, and for month or year offsets that land on a weekend. properties-reader loads -properties
and •sql query files. Papa Parse converts arbitrary CSV to and from JSON. ExcelJS reads and writes -xlsx workbooks.
getName and getEmail draw from a built-in set of 2000 names.
Implementation
WDIO calls setAllData() while the shared configuration is built, then calls setTestData (title) before each test. The
Loading and reading test data
title has @tag text removed. That call selects the first matching row.
Jest and Playwright do not select a row in their hooks. Call setTestData in the test. setTestData loads every CSV when
the combined map is empty.
setAl!Data() before the count when no earlier call has loaded the CSVs.
getIterationRowsCount counts rows already in that map. It does not load files itself. On Jest and Playwright, call
Method
Description
Parameters
Return
Example
setAliDatal)
under testDataPath
Reads every •CSV
None
Mapsstring,
qe.data.setAllData
and stores the
string»
combined map on
ge,aliData.
setData (dataf ile)
Parses one CSV into
datafile: string
Map<string,
ge data. setData(*/
: Warning
A Gradie: Build Error
Q
E Agent
FA
FB
R
T
Y
U
Verminal
• autor-supportmd X
string
setData (dataftle)
the same row shape.
dataftles string
The caller stores the
- full path
hapestring,
Napestring,
o,data,Setbatal°/
strings
V)
path/to/buttons.cs
returned map,
usual entry point.
setAliData is the
settestData (testila
ge?)
se, iterationt.
Selects the row
whose key ends with
testilanes string
(DATAKEY) and
(testilane).
- TestName column
Promisedlapestring
await
iteration?:
• strings
al IT Button Che
ge data.settestoat
test data.
stores it as the active
number - zero-based
match. Omit it, or
ck', 0, ge)
rOW
pass 0, for the first
instance. Pass ge so
gel - library
ge, testlata is that
TOW
unt (testilase)
gett terationhousco
for testilane and the
Counts loaded rows
number
onRowsCount ('Itera
ge data getiterati
current DATAKEY •
tivedata)
get (valuckey)
If the key is present,
Reads the active row.
1 string 1 -
valuckey: string
nulb
Promisesstring l
ge data-get(*Butto
await
the cell is used.
token. An array uses
column name, or a
nilane")
Square brackets are
qe.data-get(* [NUHa
ahait
token is generated. A
stripped, and a known
the first entry
missing key is
token can be passed
returned as text, so a
directly.
has (va luckey)
Checks the active row
I string 11
Promise<bootears
qe.data.has *Butto
await
are not expanded,
for a column. Tokens
nam
currentData)
gettestDatalkey.
Resolves a Ul value.
string!)
keys string l
Promise<string l
await
With no
returns get (key)
currentData?:
nuLl
qe.data.getTestDat
currentbata,
al "Buttontane",
va: Warning
when that column.
string | null
undefined)
await
G Age
VA
• I
R
U
rminal
x
unti testamel
current DATAKEY.
for testame and the
tiveData)
onkowstount itera
get (valuekey)
If the key is present,
Reads the active row.
valueKeys string
nulls
Promise<string
qe.data.get Butto
await
Square brackets are
the cell is used.
I string! -
column name, or a
nName')
the first entry
token. An array uses
qe. data-get (* [NUM#
await
token is generated. A
stripped, and a known
missing key is
returned as text, so a
token can be passed
directly.
has (valueKey)
Checks the active row
I stringli
valueKey: string
Promise<boolean>
qe.data.has( Butto
await
for a column. Tokens
are not expanded.
currentdata
getTestData (key,
With no
Resolves a Ul value.
stringl
keys string l
Promisesstring |
undefined)
a( 'ButtonName',
qe.data.getTestDat
await
currentData?:
null»
returns get (key)
currentdata,
exists, otherwise the
when that column
string | null
await
key text. With
al 'field'.
returns
"Submit")
when that string is
get (currentData)
otherwise returns
itself a column name,
unchanged.
isDataType(keyValu
Reports whether the
keyValue: string
(Promise<boolean>
qe data.isDataType
await
token. Pass the token
text is a generator
("DATE#10")
without brackets. A
true
numeric string returns
"qe. data, isDataType
await
false. NAME is
generate a name with
recognised here;
('42") → false
getNane().
debug_PrintDataMap
Writes aliData and
None
(Promisesvoid»
qe. data debug. Prin
await
debug log.
testData to the
tDataMaps ()
: Warning
A Gradie: Build Error
FA
FB
Fo
R
Y
F
erminal
currentuata,
•Submit' y
get (currentbata)
currentData
PromisesbooLean>
qe.data.isDataType
await
('DATE#10') →
true
await
(°42") → false
getName() .
S()
debug PrintDataMap
None
Promise<void»
await
qe data.debug_ Prin
get returns null when the cell or the token resolves to null ( [NULL]. [BLANK]. [SKIP] ). A missing column returns the
key text.
(await qe.data.has( 'ButtonName')) {
const label = await qe.data.get( 'ButtonName' );
const today = await qe.data.get (' [DATE#yyYy-MM-dd] *):
Give each iteration the same TestName and DataKey. setTestData walks the matching rows in load order. The iteration
Iterative tests
argument is that zero-based position, which is separate from the line number stored in the map key.
qe.data.setAllData():
const rowcount = qe.data.getIterationRowsCount( 'IterativeData'):
for (let 1 = 0; 1 < rowCount; i*+) 1
await qe.data.setTestData ('IterativeData', 1, ge):
const when = await qe.data.get ('DATE_ EXAMPLE"):
const animal = qe. testData.get ('iterationSample');
reguired. A fixed count works the same way: await qe.data setTestData("IterationSample", 1, ge).
On WDIO the before-test hook already selects the first row. Call setTestData again inside the test when a later iteration is
If no row matches and the active map is empty, setTestData writes a debug line naming the ((TestName). (DATAKEY)
suffix it expected, and returns an empty map.
a: Warning
5 Agen
FA
FB
R
rminal
for (let 1 = 0j 1 < rowCounts 1+4) €
Data generation methods
Function Name
Description
Parameters
Return
Example/s
getName (
Generates a first and
built-in set of 2000
last name from the
None
Promise<IName>
qe.data.getName()
await
"John", last:
→ { first:
names are chosen
names. The two
"Smith" I
independently.
getPhone (spaces?
Australian landline: 0
Generates an
spaces?: boolean
Promisesstring?
qe.data.getPhone()
await
plus nine digits (01-
→ "0248193756"
qe.data.getPhone(t
await
rue) → "02 4819
3756"
one (spaces?)
getinternationalPh
Generates +61 plus
Promise<string>
qe.data.getinterna
await
nine digits. The
spaced form is +61,
tionalPhone () →
and the last digit is
four digits, four digits,
"+61482193756"
await
omitted.
tionalPhone(true)
→ "+61 4821 9375"
getMobile(spaces?
Generates 04 plus
await
from 10000000 to
an eight-digit number
qe.data.getMobile(
→ 0412345678"
third digit is 1-9.
99999999, 50 the
await
true)
→ "0412 345
; Warning
A Gradle: Bulld Error
Q
Agent
PIl
R
U
erminal
awast
tionalPhone (true)
→ "461 4821 9375"
from 20000000 to
spaces? boolean
qe.data.getMobite(
await
) → "0412345678"
99999999, so the
await
true) → "0412 345
last?)
getEmail(first,
Builds (first).
Name-domain) in
{last)@trandomLast
IName
firsts string l
Promisesstring>
ge data-getEmail('
await
lower case. The
last? string
domain is one of
when first is a
Jane', 'Citizen')
biz, a1o, sit,
•com, •co, •net,
string
en. com, au"
"jane. citizenanguy
qe.data.getEmail(a
await
optional •au.
-gov, with an
qe.data.getName())
wait
ALPHA strings omit vowels (a, C, 1. ©. U) so the result is less likely to form a word. STR uses that same letter set, plus
digits and this symbol set:
141088640)_+*=11:010:08
Neither token includes a space.
(STR] and (ALPHA] take exactly one length. [NUM] and [CASH] take either one length or a lower and upper bound. A
missing or extra parameter throws Expected parameters not supplied.
Use the pattern as the argument to qe.data.get, or place it in a CSV cell and read that column.
Data randomiser patterns
qe.data.get(* [DATEsyyyy/MM/dd] *) returns a date such as 2026/01/06•
Arguments after the first are classified independently, so the order of offset, unit, and format can vary:
• a number, or a value that starts with - is the offset
• a single letter is the unit: D days, M months, Y years (any case). The default unit is days
• any other text is a moment format string
The default format is DD/MM/yyyy • yyyy is accepted as the four-digit year.
Date patterns
/a: Warning
Pattern
A Gradie: Build Error
Usage Description/Example
Code Example
G Agen
FA
FB
FO
R
(DATE)
Today, DD/MM/Yyyy
qe. data get (' [DATE)") →
("01/06/2026"
(DATES INCREMENT)
Offset in days
days from today
ge data-get (" [DATE#10]") → 10
qe.data-get (* [DATE#-5]") → 5
days ago
(DATE#FORMATI
Today in a moment format
dd] ') → "2026-06-01"
qe.data-get (* [DATE#уУу-ММ-
IDATEFTYPES INCREMENTI
Offset by days, months, or years
qe.data-get (' [DATE#D#20] * → 20
months from today
years from today
qe.data get (' [DATE#Y#8]*) → 8
(DATESTYPER INCREMENT#FNT]
Offset with a custom format. The
qe. data-get (* [DATE#Y#8#ууУУ/DD/M
order
three arguments can appear in any
M]') → "2034/01/06%
dd]*) → five days ago
qe.data-get (* [DATE#-5#yyyy-MM-
A month offset keeps today's day number, limited to the length of the current month before the shift. A one-letter format is
read as a unit, so use a format that is longer than one character.
Business date patterns
over and does not consume the offset. Publie holidays are not skipped. A month or year offset that lands on a weekend
BIZDATE uses the same arguments as DATE. Day offsets count Monday to Friday only. Each Saturday or Sunday is stepped
moves forward to Monday.
(BIZDATE) with no offset returns todey, including when today is Saturday or Sunday.
va: Warning
FA
FB
FO
R
U
07 13
C
order
ge data.get (* COATES-Styyyy-M-
Pattern
Usage Description/Example
Code Example
(BIZDATE)
Today, DD/MM/yyyy
qe.data-get (* [BIZDATE)") →
"01/06/2026*
(BI DATES INCREMENTI
Offset in business days
qe.data-get(* [BIZDATE#10]*) → 10
business days from today
IBIZDATE TYPER INCREMENT]
Business-day offset, or a month/year
qe.data-get(' (BIZDATE#D#20] ') →
offset adjusted off the weekend
months from today, or the following
qe.data.get('[BIZDATE#M#5]') → 5
Monday
years from today, or the following
qe.data-get(' [BIZDATE#Y#2]*) → 2
IBIZDATESTYPE#INCREMENT#FMT]
The same offset with a custom format
MM-dd] ") → "2027-06-01", or the
qe.data.get (' [BIZDATE#Y#1#уУУУ=
following Monday
String patterns
(STRELEN
Random letters, digits, and symbols of
qe data get (" [STR#10]*) →
the requested length
"Bpf$k2htnw"
(CALPHAFLEN)
length, vowels excluded
Random letters of the requested
ge-data get (' [ALPHA#9] *) →
("ksMSykcwp"
Number patterns
5 AC
FA
FO
U
(BEZDATERTYPESINCREMENT&FNTI
(STRALEN)
CALPHASLENJ
qe.data.get (' [ALPHA#9] ") →
"ksMSykcwp"
Pattern
Usage Description/Example
Code Example
[NUMADIGITSI
Random integer with exactly N digits.
qe.data get (' (NUM#4] *) → "5823"
The first digit is (1-9
(1000 - 9999)
qe.data-get (' [NUM#6] ') →
"482913" (100000 - 999999)
(NUM#LBoundsUBound]
Random integer from the lower bound
qe.data.get (* [NUM#10#99) *) →
to the upper bound, inclusive
qe.data.get (' (NUM#50#50] *) →
The dollar portion follows the same rules as NUM. Cents are then added from 0.01 to 0.99, so the result always has two
Cash/currency patterns
decimal places and is never a round dollar.
(CASHIDIGITS)
N whole digits, plus cents
qe. data.get (' [CASH#S]") →
qe.data get (' [CASH#3] ') →
*482.91" (100.01 - 999.99)
(CASH#LBound#UBound)
bounds, plus cents. The upper bound
A whole-dollar value inside the
qe. data-get (' [CASH#1#100] ")
("16.91"
(1.01 - 100.99
va: Warning
FB
FA
FO
R
T
Y
minal
T 13
ratter
Lode exampie
(NUNADIGITS!
qe.data-get (* (NUM#61*) →
(NUMRL.Bound#UBound)
("44%
de data-get (' (NUM/104991") →
qe. data-get (' (NUM#50N501") →
Pattern
Usage Description/Example
Code Example
(CASHEDIGITS]
can therefore display as (bound. 99
qe.data.get (* [CASH#1#100]9) →
("16.91" (1.01 - 100.99)
"11.47" (11.01 - 11.99)
ge-data-get (' [CASH#11#11] *) →
Action keywords
Usage Description
(NULL)
Returns null
ge,data-get (' (NULL]") → null
(BLANK)
qe.data.get (' [BLANK] *) → null
[SKIP)
Returns (null. Use it when a step
should leave a field untouched
(qe. data get(" [SKIP]*) → null
(CLEAR]
Returns a single space. Ul steps use
ge data get (' [CLEAR] ") → " "
that space to clear a fleld
Environment, object, and query properties
These loaders publish maps on the ge instance. Paths come from ge project properties.ts.
Warning
FA
FD
R
Y
U
P
minal
Method
Description
Parameters
Return
Example
initEnvProps())
Loads
(envPropsPath)
None
Mapsstring,
qe.envProps-get('b
s into qe. envProps.
(TARGET) • propertie
string>
aseURL')
at startup. The
coreSetup calls this
default directory is
6/config/env/ •
SnitobjProps(.e.pr
Loads each name as
(void
extension
names without an
string[1 -file
• propsFiles:
ps ("loginsso'.
ge data. initobjPro
opsfiles)
or (name). json from
(name) • properties
'ulutil')
including sub-folders,
baseObjectPath,
sername' )
qe.objProps.get("u
into ge-objProps.
earlier keys. A
Later files override
missing file throws.
is
The default directory
JSON files are a flat
/tests/_objects/•
object of string
values.
eName)
initQueryProps(f11
Loads
fileName: string
(f1LeName). sql into
{queryPropsPath)
— name without
void
rops ('users")
ge data. initQueryP
qe.dbQueries.get("
file is a properties list:
de. dbQueries. The
updateUser')
queryName-SOL. The
o/tests/_queries/•
U helpers resolve a selector from qe. obj Props when the test passes the property key. Oracle
Warning
A Gradie: Build Error
5 Agent S
FA
FO
w7
Fa
F1Q
R
Y
P
minal
т. 13
a auto
upport.nd x
including sub-folder
basedbjectPath,
extensio
qe.objProps•get(°u
into qe.objProps.
sernane*)
eartier keys. A
Later files override
missing file throws.
The default directory
is
JSON files are a flat
/tests/_objects/•
object of string
values.
eNane)
initQueryProps(fil
Loads
(fileNane). sql into
(queryPropsPath-
filelane: string
- name without
void
rops ('users")
qe.data.initQueryP
file is a properties list:
ge dbQueries. The
updateUser*)
qe.dbQueries-get(*
queryName-SQL. The
default directory is
•/tests/_queries/•
Ul helpers resolve a selector from qe. objProps when the test passes the property key. Oracle
getqueryResult (queryllane, fileNase, parans) calls iniQueryProps, then replaces each - in the SQL with the next
entry in parans.
updateUser-update APP_USER.USERS_ LIST set thread_id = "' where USER_ID = 'a°
qe. data. initObjProps(" Loginss0):
const usernane = qe.objProps-get('username"):
ge data. initQueryProps("users'):
const sql = qe.dbQueries.get('updateUser*):
Use these when the file is not keyed by TestName and DataKey. Paths can be built from ge-projectProps.testDataPath.
CSV and Excel files outside the test-data layout
Method
Description
Parameters
Return
example
(datafile,
qe.files.CsV.toHAP
Reads a CSV as an
dataFile: string
Promise of an array
avait
headerRow?)
array of maps. With a
header row, keys are
boolean
headerRow?:
of maps
(filePath, true)
the column names.
the column index.
Without one, keys are
Warning
Q
FA
FA
R
Y
U
P
ninal
dataffles string
headerRow?s
qe.files.csv.toMAP
await
N(dataFile,
qe.files. csv. tojso
objects when
dataFiles string
objects, or arrays of
Promise of row
await
cells
as arrays of cells
headerRow is true, or
N(filePath, true)
when it is false.
SON(j sonData,
qe.files.csv. from
Converts JSON to a
object ill
jsonData:
Promisesstring>
qe.files.csv.from)
await
removeHeader?)
CSV string.
string 0101 l
SON (rows)
string
removeHeader?:
qe.files-csv.joinl
directoryPath,
from other CVs onto
Appends columns
name, primary file,
Directory, output
Promise<void>
"combined",
" /tests/ _data/*,
qe.files.csv.join(
await
fileName,
-otherfile)
mainfile,
mainFile and writes
duplicated column is
{fileName). csv . A
then further file
names
"people',
prefixed with its
"address")
source file name.
Names are supplied
without • csv.
ate(desfilePath,
qe.files.csv•gener
Writes a CSV. Each
Destination directory,
qe.files.csv.gener
await
is one column, top to
array after the header
file name,
writeVertical,
fileNane,
ate('./build/',
column is padded
bottom. A short
header cells, then one
"out', false,
header,
with NO-DATA.
array per column
['1',
['id', 'name"],
•e columns)
"John Sample'])
['Jane Citizen',
SON ( sourcefile,
qe.files. excel. tos
Reads a workbook. A
string
sourcefile:
Rows for one sheet,
await
that sheet's rows.
sheet name returns
sheetName?:
or an object keyed by
Narning
sheetNar
A Gradie: Build Error
ne?)
sheet name
SON(*. /tests/ data
FA
FB
FO
R
U
P
т 13
directoryPath,
qe.files.csv.joint
Appends columns
mainFile,
fileName,
from other CSVs onto
name, primary file,
Directory, output
Promise<void>
await
mainFile and writes
names
then further file
qe.f1les.CsvoJoin(
otherfile)
duplicated column is
(f11eNane). csv. A
" /tests/_data/',
"combined',
prefixed with its
"'people',
Names are supplled
source file name.
"address')
Without •CSV•
ate(desFilePath,
qe.files.csv.gener
Writes a CSV. Each
file name,
Destination directory,
await
filellane,
array after the header
writeVertical,
qe.files.csv-gener
header.
is one column, top to
bottom. A short
array per column
header cells, then one
ate("./build/",
.. Columns)
with NO-DATA.
column is padded
'out', false,
['1',
l'id',
"John Sample' ])
['Jane Citizen',
'2'1,
'name"],
qe.files.excel. to]
sheet name returns
Reads a workbook. A
string
sourcefile:
Rows for one sheet,
sheet name
or an object keyed by
qe.files.excel.toJ
await
sheetName?)
SON (sourceFile,
With no name, the
that sheet's rows.
sheetName?:
SON("./tests/_data
/sample-xlsx',
result is keyed by
Client Detail
supplies the keys.
sheet name. Row 1
Record')
d (sourceFile)
qe.files.excel.rea
workbook, including
Returns the ExcelJS
Promise<Workbool
await
cell metadata.
sheets, formulas, and
ample-xlsx')
d(* • /tests/_data/s
ate(data,
qe.files.excel.cre
Each key is a sheet
Builds a workbook.
Sheet data, optional
S
ExcelCreateOption
Promise<Workbook
await
options?)
name and each value
rows b, {
atel{ Customers:
objects. Options
is an array of row
true H)
freezeHeader:
frozen header, header
cover auto-filter, a
style, and column
width.
elworkbook,
qe.files.excel.say
an exisx path and
Writes a workbook to
path
Workbook, full output
Promisesvold»
qe.files.excel.sav
await
outputPath)
creates the directory
va: Warning
A Gradie: Build Error
when it is missing.
•/build/out,
XLSX™
5 Agen
FA
FB
FO
R
Y
U
options?
ateldata,
exce treateuption
geofiles excel.cre
atel Customers:
rows 1, 1
outputPath
e(workbook,
an xisx path and
path
Promise<void>
await
/build/out.xlsx'
eloutputPath,
qe. files.JSONTOFIL
to disk.
Writes a JSON value
Output path, object
Promise<vold>
qe.files.JSONToF11
await
e('./build/rows.js
on', rows)
const firstNane = people[1].firstName;
const people = await qe.files.csv.toJSON(°${qe-projectProps.testDataPath}people.csv', true):
const fieldName = sheet [2] ['Field Name']:
const sheet - await qe.files. excel.toJSON('/tests/_data/sample.xIsx', 'Client Detail Record"):
* Let us know if you require more information!
DiagnosticsUtil

---

### Source: `docs/Node/Core/diagnostics.mdx`

We utilise the Chrome ® DevTools getMetrics solution in our DiagnosticsUtil to pull page metrics for use in test for either
debug or quality gates to ensure consistent customer experiences.
false flags or mismanaged expectations from the metric values
We really recommend reading up on the DevTools metrics capabllity before implementing it in your project so you dont get
page rendering order
Accessing the Metrics
The solution is avallable in the ELibrary however you must ensure that:
2, the solution is running against CHROME either in headless or non-headless mode
1. the diagnostics parameter in the ge-project. properties file is set to true
: Warning
CE Agent!
FA
FO
U
rminal
8. 13

---

### Source: `docs/Node/Core/diagnostics.mdx`

3. the method browser.enablePerformanceAudits() is in your before hook
Methods available
returns an object containing the following metrics:
qe.diagnostics.getDiagnosticMetrics
timeToFirstByte: number;
donContentLoaded: number;
serverResponseTime: number;
firstVisualChange: number;
firstContentfulPaint: number;
firstPaint: number;
firstMeaningfulPaint: number;
load: number;
interactive: number;
totalBlockingTime: number;
speedIndex: number;
cumulativeLayoutShift: number;
maxPotentialFID: number;
Metrics can be accessed by retrieving the metrics set and using the named params to return a value.
const metrice. any = Await
s.netniannosticMetrirsl):
LE Agent:
FA
FB
Fo
R
U
P
erminal
largestContentfulPaint: number:
lastVisualChange: number:
load: number:
de.
const metrics: any = await qe.diagnostics.getDiagnosticMetrics():
console. Log(* serverResponseTime: $(metrics-serverResponseTime}*):
Example print of all values from the getDiagnosticMetrics method:
Metric
Result example
Measuring
More information...
timeloFirstByte
the time between the
@ web.dev
request for a resource and
response begins to arrive
when the first byte of a
serverResponserime
the initial server response
@ shaytoder.com
time (not an average)
domContentLoaded
the point when both the
no stylesheets that are
DOM is ready and there are
execution
blocking JavaScript
firstVisualChange
when something for the first
@ wikitech-static
time is painted within the
a: Warning
viewnort
E Agent
FA
R
U
minal Window
3. the method browser.enablePerformanceAudits() is in your before hook
Methods available
returns an object containing the following metrics:
qe.diagnostics.getDiagnosticNetrics
timeToFirstByte: number;
serverResponseTime: number:
firstVisualChange: number;
donContentLoaded: number;
firstPaint: number;
firstContentfulPaint: number:
firstMeaningfulPaint: number;
interactive: number;
lastVisualChange: number:
speedindex: number:
load: number;
maxPotentiaLFID: number;
totalBlockingTime: number;
cumulativeLayoutShift: number;
Metrics can be accessed by retrieving the metrics set and using the named params to return a value.
console. log(* serverResponseTime:$(metrics.serverResponseTime}*);
const metrics: any = await qe.diagnostics.getDiagnosticMetrics():
Example print of all values from the getDiagnosticMetrics method:
Metric
Result example
Measuring
More Information...
timeToFirstByte
the time between the
@ web.dev
when the first byte of a
request for a resource and
response begins to arrive
serverResponsel ime
the Initial server response
@ shaytoder.com
time (not an average)
domContentLoaded
the point when both the
DOM is ready and there are
no stylesheets that are
blocking JaveScript
execution
firstVisualChange
when something for the first
® wikitech-static
time is painted within the
viewnort
minal
firstContentfulPaint
the time when the browser
the time from navigation to
* sitespeed.io
renders the first bit of
content from the DOM
firstMeaningfulPaint
when the primary content of
a page is visible to the user
largestContentfulPaint
the time from when the user
initiates loading the page
text block is rendered within
until the largest image or
the viewport
lastVisualchange
within the viewport
when the last paint happens
@ wikitech-static
interactive
how long it takes a page to
@ site
become fully interactive
load
that the browser has
at this point user can see
• stackoverflow
finished loading and page is
ready on their screen
speedindex
how quickly content is
@ web.dev
page load
visually displayed during
totalBlockingtime
the total amount of time
between First Contentful
Paint and Time to
maxPotentialFID
how soon after the user
® debugbear
input the browser starts
processing the event
cumulativeLayoutShift
0017877575014409286
how much content moves
@ debugbear
around on the page after
being rendered
Returns e number for the overall Perfermance Score. The Performance score is a weighted average of the metric scores.
qe.diagnostics.getPerformanceScore
© source
ge diagnostics meetsPerfermancescore
J-0%
mAba
rminal
vetween ruse cumenu
© debugbear
© debugbear:
Compares a provided Performance Score value to the result from the page and returns boolean
Returns a number value (milliseconds) of the Server Response Time
qe.diagnostics.getServerResponseTime
Compares a provided Server Response Time value to the result from the page and returns boolean
qe.diagnostics.-getspeecindex
Similar to "meets*" methods however if the target performance value is not met the verify method will fail the test.
qe.diagnostics.verifySpeedIndex
Metrics in a Google Lighthouse report
it helps to think of page speed metrics in a few categories:
• How long did the server take to start sending the page
• Time to First Byte (TTFB), or Server Response Time falls under this category
• How long did it take for the page to show certain things on the page
• First Contentful Paint (FCP), Speed Index, and Largest Contentful Paint (LCP) fall under this category
• How long did it take for the page to start responding to user interactions
• Time to Interactive (TTI) and Total Blocking Time (TBT) fall under this category
What do all of these metrics even measure?
What is Time to First Byte (TTFB)?
to First Byte used to be featured as a main metric tracked by Google Lighthouse. In more recent versions, it's featured a
Time to First Byte measures the time between requesting a page, and getting the first byte of data back from a server. Ti
DIV
erminal
de. diagnostics. verifyPerformanceScore
audit named "Reduce initial server response time".
Google considers values greater than 600ms to be bad.
Some people don't worry as much about this metric since they believe that they can't influence it, but that's not necessar
true.
There are two places you can fix your TTFB:
Time spent on the server
Your backend server does have some influence on TTFB, with the main contributors being server-side rendering, databa:
queries, API calls, load balancing, your actual app's code, the server's load itself (particularly if you're using cheap share
hosting).
You can improve your TTFB on your server by:
• Upgrading your server's specs (more RAM, more CPU), or paying more for a better hosting provider
• Upgrading your database's specs (assuming It's on a different server to your app server)
• Optimising your backend code
Time spent being transmitted
The time spent transferring date from the server to the browser is often overlooked, but there are some easy wins here.
If you're not using a CDN, every request to your website (including images, CSS and JavaScript), gets routed across th
world to your server,
As mentioned in Ten Ways to Improve WordPress Page Speed, using a CDN gives you hundreds of little servers across
world close to your users, that massively reduce the time it takes to load your page.
ng - 0%
FB
rou can improve your i irs on your server by:
What is First Contentful Paint (FCP)?
First Contentful Paint measures the time it takes the browser to load the first visible block of text, or image on your page.
Google considers FCP values of:
greater than 2 seconds, but less than 4 seconds as moderate
less than 2 seconds as fast
If you have a particularly high FCP value, it might be worth double checking how fonts load on your page. You want to
greater than 4 seconds as slow
ensure your text is visible while your fonts load to minimise FCP.
What is Speed Index?
Speed index measures how quickly visible content loads over time. As a metric, it rewards pages that provide a good use
experience (that is, show visible content as soon as possible), and punishes pages that download all of their JavaScript
CSS before displaying anything.
Essentially this metric penalises websites that load just a header and footer, then take 10 seconds to load content, while
rewarding sites that load all content gradually over the same period of time.
As a user, you typically visit a webpage because you want to see its content. Visiting a website that loads its content slo
is generally a frustrating experience, and we're more likely to abandon a page that takes ages to show anything.
Google considers Speed index values of:
In contrast with FCP, Largest Contentful Paint measures the time it takes the browser to load the largest visible block c
text, or image on your page.
This metric can be dramatically different between mobile and desktop, depending on how much content you show wh
page first loads,
ding - 0%
A Gradie: Build Error
PD
Ninal
• loss than 4.3 seconds as fast
page first loads.
What is Time to Interactive (TTI)?
Time to Interactive measures the time it takes for a webpage to be fully interactive, which Google defines as:
• Event handlers are registered for most visible elements on the page
• The page displays content
• User interactions are responded to within 60ms
Til penalisos pages that optimise for content visibility at the expense of interactivity. That is, you can see the content, but
you can't scroll or clicking on things has no effect.
Sites with slow TTI often use Server-Side Rendering (SSR) - a page is sent to the user with complete HTML and CSS, but
effectively no scripts, It looks loaded, but actually isn't - not until we finish downloading /Query, and 2.5MB of other
JavaScript dependencios,
@ Let us know if you require more information!
autox Environment Properties Management
Fo
T
Message Copilot
ninal
Q
T
dinal

---

### Source: `docs/Node/Core/dotAutoXFile.mdx`

The autox model provides a simplified, secure approach to environment variable management that extends the dotenv
Overview
pattern by centralizing secrets in the user's home directory.
Problem: Test automation requires sensitive configuration data (API keys, tokens, credentials) that must be:
Use Case
• Kept secure and out of version control
• Consistent between local development and CI/CD pipelines
• Accessible across multiple projects
Solution: Store all sensitive variables in a single ~/, autox file (standard text file only, similar to a *properties or *xtx file)
that gets automatically loaded by the framework at runtime,
Why Wellse
This Annroach
T
ninal
Why We Use This Approach
• Security: Sensitive data never enters repositories
• Simplicity: One file manages all secrets across projects
• Consistency: Same process.env access pattern everywhere
• Portability: Seamless transition from local to pipeline execution
• Zero Configuration: Automatic detection and loading
How It Works
Note: to use the same model for Java projects, please follow ® this guide
Implementation
Any autox managed project (for node) will import the required dependencies and then locate your local User profile
directory and look for the •autox file in there.
Example:
Mac: Users/P345678/•autox
Windows: c: \users\p345678\.autox
Local Development
1. Create ~/. autox file in home directory:
APPLITOOLS_API_KEY=your_key_here
AUTOX_QTEST_TOKEN=your_token_here
AUTOX_LAUNCHDARKLY_TOKEN=your_Id_token
to ensure all file extensions are visible at all times.
NOTE: in windows sometime a created file will have a hidden extension. Turn on Extension visibility for your Windows OS
2. Framework automatically detects and loads variables at startup
3. Access variables using standard process. env.VARIABLE_NAME pattern
Pipeline Execution
• CI/CD systems provide variables through native environment systems
• Same process, eny access pattern works unchanged
• No code modifications needed between environments
Benefits
© Java; Warning
Q
T
Message Copilot
minal
• Universal Access: Variables available to all autox projects automatically
• Pipeline Ready: Assumes variables exist via process. env pattern
• Developer Experience: One-time setup, works everywhere
• Cross-Platform: Works on Windows, macOS, and Linux
• Secure by Default: No accidental commits of sensitive data
DynamoDB Data Interactions
