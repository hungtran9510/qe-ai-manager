# AutoX Java — Front-End (Swing Desktop & Web Selenium)

> **Note:** Extracted and deduplicated from OCR transcripts (`_TAT_CA_4.txt`, IMG_5534 – IMG_6320).


---

### Source: `docs/Java/Front-End/Swing-`

Desktop/index.mdx
About Swing Desktop
Today it supports Java Swing apps, through qe() - swingDesktop. Support for other desktop technologies can be
autox-java-desktop is the autox module for desktop application automation.
added to the same module later.
Think of qe().swingDesktop as Selenium for a Swing app:
Selenium (Web module)
Swing Desktop
Opens a browser
Starts your app from its JAR
Finds elements by CSS/ Path
Finds controls by the text the user sees (labels, button
text, window titles)
gui(). cLick("Add"
qe() • swingDesktop-click("Add")
A Gradie: Build Error
E Ager
FB
R
U
x
driver quit()
qe() SwingDesktop-quit()
tip Runs unattended on Jenkins Linux agents
esktop Ul tests often need a Windows VM with a logged-in user session. These don't. The same tests you run in Intelli
in on
standard Jenkins Linux agent, on a virtual screen, with no real mouse, no real keyboard and no logged-in user.
esults land in the Allure report with screenshots, like any other autox pipeline.
ee
E Cl Execution.
When it works
stip
tart with java -jar app-jar.
our app must be a Java Swing (or AWT) app that is started as an executable JAR, that is, anything you can
Supported
Not supported
Swing / AWT apps
JavaFX, SWT, web apps, native Windows apps
Executable JAR (has a Main-Class in its manifest)
Apps started from an exe, a Mac -app or Java Web
Start (use the JAR behind them, if there is one)
Windows, Mac, Linux (CI on Linux with a virtual display)
Machines with no display at all
What you get
• Launch the app, work with windows, fields, drop-downs, buttons, menus, tabs, tables and file choosers.
• Built-in assertions (assertTextShown, assertFieldText, •..).
• Every action becomes an Allure step, with screenshots. Passwords are masked automatically.
• Alocator E Inspector: click a control in your app and get the line of code to use.
• Runs on Jenkins Linux agents: no Windows VM, no logged-in user.
Real example
The SecuritEase desktop tests in jbwere-systemtest are built on this module. It is only an example:
these pages use a made-up Orders app so they apply to any Swing app.
A command your app needs that is not on qe() • swingDesktop yet can be written in your own project with
= driver) •
Once it is generic enough for other apps, add it to the module: = Contribute a feature.
Architecture

---

### Source: `docs/Java/Front-End/Swing-Desktop/architecture.mdx)`

Tha fAn
Q
& Agen
R
T
U
1.CSV
example
shitecture

---

### Source: `docs/Java/Front-End/Swing-Desktop/architecture.mdx`

idea in one line
test and the app run in the same Java process (JVM), so the test can see and use every window and control
he app directly. There is no screen screping, no image matching and no real mouse.
One Java process (JVM)
Your TestNG test
ge0.swingDesktop
(started from its JAR)
Your app
lat happens when a test runs
Test
qe().swingDesktop
App (Swing)
launchi
open the desktop app's JAR, read its Main-Class, call main® to start 1
windows open
window ("Login")
type("User ID", -)
find the field next to the "User ID" label, set its text
clickf*Login*)
find the "Login" button, click in
quito
close the app
FB
F1Q
R
Y
U
I.CSV
eutox-supportind
windows open.
window ("Login®)
type ("User ID% Cus)
click(*Loping)
Kind the "Login" button, ellek I
quito
launch() opens the desktop app's JAR (swing-app-jar), reads its Main-Class and calls main () to start the app.
This is why the app must be a JAR.
Every command looks through the app's window and control tree for the control with the text you gave.
it then acts on that control directly, on Swing's Ul thread, and waits until the app is ready.
quit() closes the app.
fo Why the same JVM?
ng in the same JVM gives full control: the test reads real field values, table cells and button states, not
•Is. It is also why clicks and typing work on a Cl agent with no real screen or mouse.
resh app per test
e Selenium (a new browser per test), each test calls launch() at the start and (quit () at the end.
me apps can only start once per JVM (they set JVM-wide settings on start-up). For those, set
ing-newJvnPerLaunch-true:
Test JVM
App JVM (new for every launch)
Your test
ge).swingDesktop
ommands over local
AutoX helper
Your app
launchf) starts a new SVM with your app and a small AutoX helper inside it, so the app and the helper still
Your test code does not change: the same qe() .swingDesktop
share a JM.
calls are passed to the helper.
Q
DIV
FA
F1Q
R
T
U
10 10
zm
share a JVM.
• Your test code does not change: the same qe(). swingDesktop calls are passed to the helper.
• quit() ends that JVM. The next Launch() gets a brand new one.
Setting
Use it when
Swing. newJvmPerLaunch-false (default)
The app can be started and closed many times in one JM
swing. newJvmPerLaunch-true
test fully isolated.
The app can start only once per JVM, or you want each
Where your code goes
build-gradle
src/test/java
adds autox-java-desktop
-Loginscreen. java
1 screens/
one class per window: its locators and actions (Like page objects)
I- tests/
- MainScreen. java
_ OrdersInspector-java
_ OrdersIT.java
TestNG tests that call the screens
src/test/resources
opens the app with the Inspector, to find locators
- autox properties
- data/
swing-app-jar and other settings
- app/
L orders.csv
test data
build/
- orders.jar
the app under test (any path works)
created by a run: allure-results, screenshots, inspector
Write Your First Test

---

### Source: `docs/Java/Front-End/Swing-Desktop/write-test.mdx`

The example app is a made-up Orders app (orders-jar): a Login window, then a main window titled
Orders - ... with a New Order button.
1. Add the dependency
dependencies 1
implementation "org. testng: testng:7.1.0"
implementation "com. hungtran. geautomation: autox-java-desktop:3.0.10"
This gives you gel) •swingDesktop (import static com.hungtran.autox. core.Library.ge: ).
ing
A Gradle: Bulld Error
Q
FA
FB
FO
T
Y
U
I 15

---

### Source: `docs/Java/Front-End/Swing-Desktop/write-test.mdx`

dependencies t
2. Point to the app
src/test/resources/autox•properties:
swing.app.jaresrc/test/resources/app/orders.jar
3. One class per screen
Locators are the texts the user sees, kept as constants at the top of the class.
public class LoginScreen {
private static final String TITLE = "Login";
private static final String PASSWORD = "Password";
private static final String USER_ ID = "User ID";
private static final String LOGIN_BUTTON = "Login";
public MainScreen login(String user, String password) ‹
qe() - swingDesktop.window (TITLE);
gef) -swingDesktop. type(PASSWORD, password);
qe().swingDesktop. type(USER_ID, user);
qe() -swingDesktop.click(LOGIN_BUTTON);
qe(). log-pass ("Logged in as {0}", user);
return new MainScreen();
public class MainScreen 1
private static final String TITLE = "Orders - "3
private static final
private
static final String NEW_ORDER = "New Order":
private static final String PRODUCT = "Product";
String CUSTOMER = "Customer"g
private static final String SAVE = "Save";
public MainScreen addOrder(String customer, String product) f
ning
FA
F1C
U
I lo
private static final String
CUSTOMER = "Customer"g
PRODUCT = "Product"g
SAVE = "Save" g
qe() .swingDesktop.click (NEW_ORDER);
qe(). swingDesktop. type(CUSTOMER, customer):
qe().swingDesktop.dialog("New Order");
qe() • swingDesktop-select (PRODUCT, product):
qe() -swingDesktop-clickAndWaitToClose(SAVE);
return this;
public void assertorderShown (String customer) {
qe().swingDesktop.assertTextShown (customer);
4. The test
public class OrdersIT {
public void closeApp() i
@AfterMethod(alwaysRun = true)
qe().swingDesktop-quit();
public void addorder () 4
qe().swingDesktop. launch();
new LoginScreen()
• Login(qe() properties ("orders. username"), qe() •properties("orders password"))
•assertOrderShown ("ACME Pty Ltd");
•addorder("ACME Pty Ltd", "Widget")
ng
B AC
FA
FO
R
Y
U
lal
нер
T 13
@Test
gel) - swingDesktop. launch():
5. Run it
• IntelliJ: right-click the test, then Run. The app opens on your screen and the test drives it.
• Gradle: /gradlew test -tests "*OrdersIT" -Dorders username-XXX -Dorders. password=XXX
#caution
Never put real passwords in autox-properties or in code. Pass them as -D options or put them in ~/.autox. See
E Configuration.
The rules
Why
Call window("title") (or dialog) before acting
Every command works on the current window
launch() at the start, quit() in
Each test gets a fresh app, even after a failure
Use
cLickAndWaitToClose for buttons that close a popup
It waits for the popup to go before the next step
Don't add Thread-sleep
Every command already waits, up to
swing.timeout.seconds
Commands cheat sheet
Area
Commands
App
Launch(), launch(jar, args...), quit()
Windows
dialog(title), optionalWindow(title, timeout),
window(title), window(title, timeout),
currentWindow(), windowText()
Fields
(type( label, value), typeAndEnter (label, value),
getText (label)
Drop-
downs
select(label,
getSelected (label)
Varning
FA
FO
T
Y
U
Don tadd Thread. sleep
Area
App
Drop-downs
items (label)
(select (label, item), getSelected (label),
Buttons, menus, tabs
(click(text), clickAndWaitToClose(text),
rightClick(label, type, item), selectTab(title)
menu("File", "Open"), menultem(text),
Tables
rows (tableTitle), columnValues (column),
value), doubleClickRow(table, column, value),
rowsWithColumn (column), selectRow(table, column,
sortBy(table, column), selectedRow (table)
Files
chooseFile(buttonText, path),
dropFiles (panelTitle, paths...
Assertions
assertTextShown, assertTextContains,
assertButtonDisabled, assertWindowShown,
assertFieldText, assertButtonEnabled,
assertWindowNotShown
Waits
waitUntil (description, timeout, () → condition)
Report
screenshot (name), step(name, (). → ...)
A command that is not in this list can be written in your own project. See E A command that is missing.
A popup that only sometimes appears:
gel). swingDesktop,optionalWindow("Warning", Duration.ofSeconds (5)). ifPresent (w → {
gef). swingDesktop.cl1ckAndWaitToClose("0K");
gef). swingDesktop. window(w) ;
55 Age
FB
FO
F1Q
FA
R
U
Vindow
T 13
qe() •swingDesktop. clickAndWaitToClose("0K"):
ocators

---

### Source: `docs/Java/Front-End/Swing-Desktop/locators.`

Vhat a locator is here
sinfo A locator is the text the user sees
lo CSS, no Path: just the label, button text or window title on screen.
lo locator file. The Web module keeps locators in a CSV (Locators/* cs) because CSS and XPath are long and
ode that uses it. One place to read, one place to change.
ard to read. Here a locator is plain text like "Save", so it stays in the screen class as a constant, next to the
To find a...
Use its...
Example
title, or just its start
"Orders
window ("Orders - ") matches
- PROD"
Popup (dialog)
dialog ("New Order")
Text field
label beside it
type ("Customer", "ACME")
Drop-down
select ("Product", "Widget")
Button
text on it
click("Save")
Menu item
menu path
menu ("File", "Export")
Tab
tab title
selectTab ("History")
Table
title on its border, plus a column name
selectRow("Orders", "Customer",
"ACME")
Any text
the text itself
assertTextShown ("Order saved")
Use only the start of a window title when the rest changes between environments: "Orders - * instead of
nip
"Orders - SITA server 2".
A Gradle: Bulld Error
E Agent S
FA
FB
FO
T
U
click( "Save")
Tab
Table
stip
Where locators go
At the top of the screen class, as constants. One class per window or popup:
public class NewOrderPopup {
private static final String
TITLE = "New Order";
PRODUCT = "Product";
CUSTOMER = "Customer";
private static final
String
SAVE = "Save";
public void add(String customer, String product) i
qe() swingDesktop. type(CUSTOMER, customer);
qe() -swingDesktop.dialog(TITLE);
qe() -swingDesktop.select (PRODUCT, product);
qe().swingDesktop.clickAndWaitToClose(SAVE);
When the app's wording changes, you change one constant.
Finding locators: the Inspector
The Inspector is like "Inspect element" in a browser. It opens your app; click any control and it prints the
line of code to use:
- Inspected component
8 'Orders - PROD'
Label
Component
: javax. swing.JTextField
8 •Customer®
Locator
ge( ).swingDesktop.window("Orders");
11 full title: Orders - PROD
gef). swingDesktop. type("'Customer", "...");
ning
At Shann
FB
FO
R
U
'Orders - PROD'
Label
'Customer'
qe(). swingDesktop. type("Customer",
"...");
How to set it up and run it, and how to read its HTML report: E Inspector.
When two controls have the same text
window.
The Inspector tells you, and gives a line that picks the right one. Even so, prefer a label that is unique in the
Inspector (find locators)

---

### Source: `docs/Java/Front-End/Swing-Desktop/inspector.mdx`

The Inspector is "Inspect element" for a Swing app. It opens your app; you click any control, and it prints
the gel)-swingDesktop line to use for it.
It is part of autox-java-desktop (com.hungtran.autox.swing-SwingInspector ), so there is nothing extra to install.
1. Point it at your app's JAR
Use the same swing-app-jar as your tests (autox. properties):
swing. app-jar=src/test/resources/app/orders-jar
2. Add a launcher class
Add this under src/test/java:
import java.nio.file,Path;
import com.hungtran.autox.swing.SwingInspector;
import static com. hungtran,autox.core.Library-ge;
public class OrdersInspector {
public static void main(Strinall aras) 1
arning
A Gradie: Build Error
FA
Fo
R
T
U
T 16
import
com. hungtran, autox. swing SwingInspector;
Swing Inspector. launch(Path.of (qe() • properties ("swing-app-jar")));
• If the app needs start-up arguments, add them after the path: SwingInspector. launch(jar, "--env", "sit").
• If the app asks for the Windows certificate store (swing.windowsTrustStoreAlias-true in your tests), add
WindowsTrustStoreAlias.install(): (com.hungtran.autox.swing) as the first line of main.
3. Run it
Right-click OrdersInspector, then Run 'Ordersinspector.main()". Or with Gradle:
tasks. register(' inspector', JavaExec) {
mainClass = 'OrdersInspector'
classpath = sourceSets.test.runtimeClasspath
•/gradlew inspector
No launcher class? Use an intelliJ Application run configuration instead: main class
com. hungtran.autox. swing-SwingInspector, program arguments (path/to/app-jar, classpath of your test module.
4. Use it
The app opens as normal. Log in by hand, go to the screen you want, then:
Do this
You get
Click a control
Its details and locator in the console. The click still reaches
the app
AltOption + click
Every control in that window, as a tree
Hover + F8
Same as click, without clicking (Mac: fn + F8)
Hover + F9
Same as Alt + click (Mac: fn + F9)
Q
FA
R
U
MAYDAY
A Ingestion. esv
me autox-support.ind
x
Alvoption + click
What the console shows
Click any controls its locator is printed here and the
= Swing Inspector
Option/Alt+click: print the window's full component tree.
click still reaches the application as normal.
Every locator is also saved to .../build/inspector/locators-2026-11-16_11-20-05. html
Keyboard alternative: hover + FB (locator) / F9 (tree).
Application output: .../build/inspector/app-output. log
• Orders - PROD'
- Inspected component
Component
Label
• javax. swing.JTextField
State
: enabled=true,
° 'Customer'
Path
Locator
• OrdersFrame > ... › JPanel > TextField
editable=true
qe(). swingDesktop-window("Orders");
gel) • swingDesktop. type("Customer",
"...");
11 full title: Orders - PROD
Line
Means
Full title of the window you clicked in
The Swing control type
Text / Label
The control's own text, or the label beside it (only shown
when there is one)
State, Tooltip, Name, Cell, Tab
Extra detall when it applies, for example the row and
column for a table cell
arning
Q
FA
FO
R
T
U
unal
Windou
Label
*Orders - PROD'
Path
State
enabled=true,
"Customer'
gel) - swingDesktop. type("Customer", "...");
Line
Means
Hindow
ponent
Path
Where the control sits in the window
The lines to copy into your screen class
The locator lines are checked before they are printed:
• The window line keeps only the start of the title, because the rest usually changes between environments.
• A type / select / getText line by label is printed only if that label really leads to the clicked control.
if not, you get a line that picks it by position, with the reason.
• If two buttons in the window have the same text, the Inspector says so.
The HIML report
it in a browser.
Every click is also added to build/inspector/locators-sdi
(target/... in Maven projects). Open
Time
Control
Text
Label
Code
11:20:31
Login
TextField
User ID
gel) . swingDe
User ID",
sktop.type("
Varning
"): CODV
FA
FO
U
minal
T 13
The HTML report
it in a browser:
Every click is also added to build/inspector/locators-‹date> stine›.html (target/.. In Maven projects). Open
Time
Text
Label
Code
Login
STextField
sktop.typel"
qe() -swingDe
"..."); Copy
11:20:35
Login
Button
Login
sktop-clickl
qe() •Swingbe
"Login");
Copy
• One row per click, in the order you clicked, each with a Copy button.
• A new file for each run, so earlier runs are kept. Refresh the page to see new clicks.
Options
VM option
Default
Effect
-Dinspector.appOutput=console
app output goes to
Keeps the app's own output in the
(build/inspector/app-output. log
console
the Kerberos terminal prompt is
Lets you answer the app's Kerberos
Dinspector.kerberosConsole=true
skipped
username/password prompt in the
Inspect a screen your test has reached
To skip the manual steps, call SwingInspector. install() from a test once it has reached the screen, then keep the
test paused (a breakpoint works):
new LoginScreen(). login(user, password);
SwingInspector. install();
// clicks now print locators
This works only with the default swing.newJvmPerLaunch=false, where the app runs in the test's JVM.
Test Data

---

### Source: `docs/Java/Front-End/Swing-Desktop/test`

-data.mdx
Warning
A Gradle: Bulld Error
FA
FO
linal

---

### Source: `docs/Java/Front-End/Swing-Desktop/test-data.mdx`

Test date is read from CSV files with DataUt11, the same as the other autox Java modules.
1. The CSV
Field, TC_ADD_ORDER_sit, TC_ADD_ORDER_prod
Customer, ACME Pty Ltd, Globex Ltd
Product, Widget, Widget
OrderDate, (TIMESTAMP_ TNFORMAT (dd-MMM-yyyy) }, (TIMESTAMP_IN_ FORMAT (dd-MMM- yyyy)}
Reference, ORD-(RANDOMNUMBER (6)}, ORD-(RANDOMNUMBER(6))-
Part
Means
First column (Field)
The name you read in code: getTestData ("Customer")
Header row
stest cases renvironment». The environment is
envoUse in autox•properties
Keywords
(RANDOMNUMBER (6)} and (TIMESTAMP_IN_ FORMAT(dd-
MMM-yyyy)} are filled in when read, so each run gets new
values
2. Pick the file and test case, then read it
Do this inside the @Test method. A class can hold saveral tests. and each one namas its own casa id.
Varning
Q
FA
Fo
Fa
al
import static com.hungtran.autox.ut1ls.DataUt1l.getTestData;
import
com. hungtran.autox. utils.DataUtil;
public void addorder() f
@Test
DataUti. configureinputData("data/orders.csv", "TC_ADD_ORDER");
qe() swingDesktop select ("Product", getTestData("Product" )):
qe() - swingDesktop. type("Customer", getTestData ("Customer")) :
The path is relative to src/test/resources, with no leading . A second test in the same class calls
configureinputdata again with its own id, for example TC_CANCEL ORDER.
gettestbata can also be called from a screen class, after the test has configured the file and the case.
Data that is not test data
Data
Where
Usernames, passwords
-D options or ~/ autox, never the CSV. See E
Configuration
App path, timeouts
autox-properties. See E Configuration
More on CSV data: E Test Data Management.

---

### Source: `docs/Java/Front-End/Swing-Desktop/configuration.mdx`

All settings go in src/test/resources/autox-properties.
Desktop properties
Property
Default
What it does
shing-app-jar
none
Path to the app's JAR, relative to the
project folder. launch() starts it
swing, timeout. seconds
How long every command waits for a
window or control before failing
rning
FA
FB
Data
Where
More on CSV data:
E Test Data Management.

---

### Source: `docs/Java/Front-End/Swing-Desktop/configuration.mdx`

swing-app-jar
none
swing. newJvnPerLaunch
false
each launch(). Use it for apps that
true starts the app in a new JVM on
can start only once per JVM. See
Architecture
swing-windows TrustStoreAlias
false
true for apps that ask for the
and other non-Windows machines it
Windows certificate store: on Linux
uses the Java trust store instead
Example:
envToUse=sit
swing.app.jar=src/test/resources/app/orders.jar
swing.newJvmPerLaunch=false
swing.windowsTrustStoreAlias=false
# App login: keep blank in git
orders. usernames
orders. passwords
ning
FA
U
I 10
envToUse sit
orders. username=
orders password=
Read any property in code with gel) • properties ("orders username").
Where values come from
Later ones win:
1. autox. properties
cenTolse». properties, for example sit. properties
3. ~/-autox in your home folder (your own machine only)
4. -D options, for example -swing. timeout-seconds=120
Keep them blank in autox properties. Locally, put them in ~/. autox. In Jenkins, pass them as (-D options from
-caution Passwords
build parameters. Values of properties with pass in their name are masked in logs and reports.
Passing -D options through Cradle
Gradle does not pass - options to the test JVM by itself. Add this to build gradle:
test {
System-properties.findAll { it.key.toString() =~ /(swing|orders)\..+/ || it.key = 'envToUse' }
•each { systemProperty it.key, it.value }
Reporting and Logging

---

### Source: `docs/Java/Front-End/Swing-Desktop/reporting.mdx`

You get these without writing any extra code.
Every gef).swinaDesktop command is an Allure step, for example Type ACME* into 'Customer or
Allure report
G Agen
FA
FB
R
T
Y
U

---

### Source: `docs/Java/Front-End/Swing-Desktop/reporting.mdx`

Click Save.
• Passwords are masked: typing into a field whose label contains "password" shows trik.
• A failed step shows the reason, such as No button 'Save' in window "New Order'.
• Launch shows as Launch orders jar, or Launch orders. jar in a new JVM when swing-newJvmPerLaunch=true.
Open it after a run:
allure serve build/allure-results
Your own steps and messages
gel). log-pass("Order {0} saved", reference);
Il a passed line in the report
qe()-swingDesktop.step("Add an order", () → {
qe().swingDesktop.click("Save");
qe() - swingDesktop. type("Customer",
"ACE");
// groups the steps inside it
Screenshots
qe()-swingDesktop.screenshot ("after-save");
• The screenshot is attached to the Allure step and saved to build/screenshots/after-save.png.
• It is painted from the app's window, not taken from the screen, so it also works on Cl.
Console log
The same steps go to the console and the Jenkins log, so you can follow a run without opening Allure:
SwingDriver - Step: Click 'New Order'
11:28:12 INFO
SwingDriver - Window 'New Order' is shown
11:28:31 INFO
SwingDriver - Done: Click 'Save' (3.3s)
11:28:36 WARN
SwingDriver - Failed: Select 'Gadget' in 'Product' after 5.1s: No item 'Gadget' ...
SwingDriver - Still waiting for a window titled 'Orders' (15.0s of 60s)
Line
Means
Step:
A step started
arning
A Gradle: Bulld Error
FA
FO
R
U
11:28:31
11:28:16
INFO
INFO
'Gadget ...
Line
Means
Step:
Done?
A step finished (shown only for steps that took 1 second or
more)
Still waiting for ...
Printed every 15 seconds during a long wait
Failed:
A step failed, with the reason
N. Log,
With swing. new nPerLaunch-true, the app's own console output goes to build/swing-sessions/<date>_stime>
one file per launch.
Cl Execution

---

### Source: `docs/Java/Front-End/Swing-Desktop/ci-execution.mdx`

stip No Windows VM, no logged-in user
Swing Desktop tests run on a standard Jenkins Linux agent. Clicks and typing go straight to the app's controls,
not through a real mouse or keyboard, and screenshots are drawn from the app's windows. So nobody needs to be logged
in, and nothing on the agent can get in the way.
the tests on it, the same as on your machine.
A Swing app needs a screen. Jenkins Linux agents have none, so the job starts a virtual screen (Xvfb) and runs
What the agent needs
Need
Why
Java (same version as the app)
Runs the tests and the app
Xufb
Virtual screen for the app's windows.
Fonts (fontconfig and one font package, for example
Swing cannot draw text without them
Dejavu
Network access to the app's servers
Same as a manual user
A trust store with the HungTran CA, if the app uses HTTPS
So the app trusts HungTran certificates on Linux
larning
FA
FO
R
Y
U
Need
Why
Xvfb
DejaVu)
scaution
Do not set -Djava.awt.her
ss=true. Swing windows cannot open in headless mode.
Jenkins pipeline
pipeline t
agent { label 'linux' }
parameters {
password (name: 'APP_PASSWORD', description: 'App password')
string (name: 'APP_USERNAME", description: 'App login')
stages {
stage( 'Desktop tests') {
steps {
reaches the log.
// Single quotes: the password never enters the Groovy string. set +x: it never
sh •.•
Xvfb :99 -screen 0 1920x1080x24 -nolisten tcp &
set +x
•/gradlew test \
export DISPLAY=:99
-Dorders. password="$APP_PASSWORD" \
-Dorders. username-"SAPP_USERNAME" \
-Dswing.windowsTrustStoreAlias=true
inning
D
FA
R
Y
U
stages t
post
always {
allure results: [lpath: 'build/allure-results'1l
The - options reach the tests only if build.gradle passes them on. See
E Configuration.
Trust store (HTTPS apps)
If the app talks to HungTran servers over HTTPS, give the test JVM a trust store that contains the HungTran issuing CA:
test {
systemProperty 'javax.net.ssl.trustStore', file('ci-truststore.jks').absolutePath
Build ci-truststore.jks in the job: copy the JDK's cacerts and add the HungTran CA to it with keytool -importcert.
Full working example
installs Xvib and fonts if they are missing, checks connectivity, and builds the trust store. Copy it as a starting
ci/JenkinsfileSecuritEase-groovy in @ jbwere-systemtest does all of the above. It also finds a free display,
point.
If it fails only on Cl
Symptom
Fix
HeadlessException / No XI1 DISPLAY
Xfb is not running, or DISPLAY is not exported in the
same sh step
Varning
A Gradle: Bulld Error
FA
R
T
Y
U
always 1
alture results: (path: "buitd/alture-results*]1
test (
Fix
Windows open but text is missing
Install fonts on the agent
App stuck at login or start-up
(build/swing sessions/ when
Network or trust store issue. Check the app log
swing-newl vmPerLaunch=true)
Still waiting for ... then timeout
Agent is slower: raise -Dswing-tineout-seconds=120
A command that is missing

---

### Source: `docs/Java/Front-End/Swing-Desktop/custom-command.mdx`

The commands on qe()-swingDesktop cover the usual controls. A checkbox, a tree, or a toolip may be missing. When y
need that for one app and cannot wait for a new autox-java-desktop release, write the command in your own test projec
driver() returns the SwingDriver behind qe() -svingDesktop. That driver can find a control and work with the Swing
component directly.
a: Warning
FA
FS
FB
R
Y
U
View
Go
Run
Terminal Window
Fix

---

### Source: `docs/Java/Front-End/Swing-Desktop/custom-command.`

import com. hungtran.autox. swing-SwingDriver;
import java.awt.Window;
import javax.swing.JCheckBox;
public void setCheckBox(String label, boolean selected) throws Exception t
Window window = driver.waitForWindowTitled(qe() •swingDesktop.currentWindow());
SwingDriver driver = qe() .swingDesktop.driver();
SwingDriver.onEdt (() → 1
JCheckBox box = driver.byLabel (window, label, CheckBox.class);
if (box. isSelected() /= selected) &
box.doClick();
return null;
Put this on your screen class and call it from the test. onEdt runs the read and the click on Swing's own thread, driverl)
works only while the app runs in the test JVM (swing-new]vmPerLaunch-false, the default).
The list of SwingDriver functions, with examples, is ® Available functions in the module guide. That guide is on the
1K 400
Fo
FIQ
APL
feature/swing-desktop branch. The control you get back is a normal Swing component, documented in the ® JDK Swing
Contribute a feature.
Once the command is useful for more than one app, add it to autox-java-desktop so every project gets it. See E

---

### Source: `docs/Java/Front-End/Swing-Desktop/contribute.mdx`

java-desktop.
A new Swing Desktop feature goes into the autox-desktop module of ® autox-java. That module is published as autox-
1. Raise an issue on ® autox-java. Say what the feature does and which app needs it.
2. Clone the repo and work in the desktop module.
git clone https://g1thub.aus.thenational.com/QE/autox-java.git
cd autox-java/autox-desktop
3. Add the command in these two classes, both under (sc/main/java/com/hungtran/autox/swing/, and add a test that
shows it.
Class
What you add
lava: Warning
A Gradle: Bulld Error
C
FA
Fo
FB
R
T
Y
U

---

### Source: `docs/Java/Front-Ena/Swang-Uesktop/contr1bute.mdx`

Class
SwingDesktop
(qe(). swingDesktop-click(text)
The method a test calls, such as
SwingDriver
this through driver
Finding the control and using it. SwingDesktop reaches
4. Raise a pull request on ® autox-java and link the issue.
If you need the command in a test before that release is out, write it in your own project with E driver () . Move it here once
it is generic enough for other apps.
Web

---

### Source: `docs/Java/Front-End/Web/index.mdx`

Getting Started
Overview
GUI Module leverages ® Selenium WebDriver for web automation.
Features
• Automated browser driver management with WebDriver Manager( Manual browser driver management with local driver
• Use <b>autox</b>GUILibrary-gui() [com.hungtran.autox.gui.core] method for web browser automation.
• Object repository(csvjson) for enhanced test maintenance and usability
binaries as fall back option).
• Shadow DOM Interaction using CSS Selector and XPATH
• Built in Assertions on WebElements and Text
• Reporting using Allure
arning
FA
Fo
R
T
U
P
Al generated content may be incorrect
• Window
Notes
autox use Selenium java bindings.
sinfo
autox is capable of automating all web browsers supported by Selenium project. However, HungTran recommends using Edge
sinfo
browser for testing.
GUI Library High level class diagram
•cUl Class Library Diagram
Installation

---

### Source: `docs/Java/Front-End/Web/installation.mdx`

a tip
autox Template Projects(TestNG) are preconfigured with GUI Module
Please refer E Template Project Installation
If you want to add GUI module to an existing Java project.
Add the following dependency to your build.gradle file;
compile 'com.hungtran.geautomation: autox-java-gui:102-SNAPSHOT*
Sync your Gradle project to download the required dependencies.
Configuration

---

### Source: `docs/Java/Front-End/Meb/configuration.mdx`

No additional setup required if you are using autox Template projects.
satip
ng
FA
FB
FO
R
Y
P

---

### Source: `docs/Java/Front-End/Web/configuration.mdx`

stip
Please follow steps below for existing Java projects
Create properties file.
satip
autox-properties file is used to configure gui framework details such as browserName
useWebDriverManager etc.
This step is optional if api environment configuration is not required.
1. Create autox.properties in /src/test/resources
2. Paste following key value pairs.
autox properties # Environment name. This will be used to determine environment properties file to use
envioUse=siti
browserName=Edge
# Set browser name for execution
useWebDrivermanager-true
# To use "lo github.bonigarcia.wdm.WebDriverManager for driver binary management
Write a Ul Test

---

### Source: `docs/Java/Front-End/Web/write`

-test.mdx
Given below is a sample TestNG Test written using autox GUl module.
*caution
Make sure you have Edge browser installed.
Please refer E Driver Management documentation if you are running tests in AURDEV
Automated browser driver management may not work in AURDEV network due to security restrictions.
network
Please follow the steps below;
Create Object repository
ring
A Gradie: Build Error
FA
FB
FO
F1Q
R
T
U
P
al
x

---

### Source: `docs/Java/Front-End/Web/write-test.`

secaution
Copy below CSV contents into src/test/resources/locators/ToDoApp-csy
Object Repository CSV
TaskName, #todo-input
Key, selector
DueDate, #due-date
Add, #add-btn
Category,#category
TaskNameInFirstRow, table tr td
Create a TestNG Test
Copy below test script into a test class.
import static com.hungtran.autox.gui.core.<b>autoxs/b>GUILibrary-gui;
Test
public void addTask_TODOL1stApp() {
String appUrl = "https://github.aus.thenational.com/pages/QEAutomation/auto-sdk-practice-
website/apps/todo-list/index.html";
/*Below method is used to configure object repository( csv)
File path should be relative to src/test/resources folder.
gui(). configureLocators ("locators/ToDoApp. csv*);
ning
FA
FB
U
P
@Test
gui() -goTo(appUrl);
gui(). launch("Edge");
gui(). type("TaskName", "Generate Artifactory Certificate");
/* TaskName is the key of task name locator in object repository */
gul(). type("DueDate", "12/12/2026"):
gul(). click("Add");
gul() -selectByVisibleText ("Category", "Work");
gui() -webElement ("TaskNameInFirstRow") .shouldBeDisplayed():
Explanation
Method
Description
To configure object repository.
Multiple locator files can be specified as Java Variable
Arguments.
Opens Edge browser.
in sdk. properties file
gui(.launch(), can be used to launch browser configured
Navigate to web url
Certificate 8
gui (). type(*TaskNan
enerate Artifactory
Type into text field.
autox will read configured CSV file(e) to get the ui locator
TaskName is the key in object repository.
value based on key
Select dropdown value.
Category is the key in object repository and
ning
FA
FO
R
P
T 13
guil) - goto(appUrU):
Certificate"):
gul() - type("TaskName", "Generate Artifactory
Work is the dropdown value to be selected
gui()-Click("Add*):
Click on Ul element
gui().webElement("TaskNaneInFirstRow" ).shouldBeDi
Assert that the TaskNameInFirstRow element is displayed
splayed():
in Ul
Run GUI Test

---

### Source: `docs/Java/Front-End/Web/execution-mdx)`

Run from Intellij IDEA
TestNG
Use TestNG XML or Intellij IDE built in feature to execute a TestNG Test
Assertions

---

### Source: `docs/Java/Front-End`

tions. mdx
By using assertions, you can ensure that the We
sainto
App behaves as expected. qui () method provides basic assertions
ng
A Gradie: Build Error
R
T
P
x
.. ... ....

---

### Source: `docs/Java/Front-End/Web/execution.`

estNG

---

### Source: `docs/Java/Front-End/Meb/assertions.mdx`

By using assertions, you can ensure that the WebApp behaves as expected. gut() method provides basic assertions
sinfo
web element object. autox also includes Assert) dependency which can be used advanced assertions. All assertion
against
statements will be
added to Allure Report automatically
Sample Assertions - Included in GUI Module
gui().webElement("TaskNameInFirstRow")
//Rest of the code..
•hasAttributeValue("id", "taskId")
•shouldBeDisplayed ()
•isEnabled()
•isButton()
•isLink);
Dynamic Locators

---

### Source: `docs/Java/Front-End/Web/dynamic-locators.mdx)`

values at runtime. It's particularly useful when you have elements on a web page that have similar structures but differ in
The withDynamicLocatorArgunents method is used to dynamically replace placeholders in a locator string with actual
some specific attribute or text.
The locator provided in the locator file should have a placeholder &s which will be replaced with the value passed
as argument to withDynamicLocatorArguments at runtime.
Usage
gef)-gu1().withDynamicLocatorArguments(*dynamic-value-2-121","lo~2"):
FA
FB
R
T
Y
U
P
minal

---

### Source: `docs/Java/Front-End/Web/dynamic-locators.mdx`

Usage
qe() -gui() -withDynamicLocatorArguments ("dynamic-value-1-111", "10-2"):
Locator file
Key, selector
creditCardAppLication,//input [@id='&' and '&s']
Driver Management

---

### Source: `docs/Java/Front-End/Web/driver-management.mdx`

Due to security policies within HungTran, certain network environments(AURDEV) may restrict or block downloads from the
caution
public internet, impacting the automatic setup process facilitated by WebDriver Manager.
If you encounter problems with WebDriver Manager due to network restrictions, an automated fallback mechanism can be
used.
This requires you to disable the WebDriver Manager and add a few properties in the autox properties file.
Any required Edge Binaries available will be automatically downloaded and published in artifactory as HungTran updates
Automated Download of Edge Binaries from Artifactory
software,
Edge Binaries:
eatip
© https://artifactory.aus.thenational.com/artifactory/ms-edge-driver-remote-cache/
© https://artifactory.aus.thenational.com/artifactory/chrome-for-testing-public-cache/
Chrome Binaries:
a: Warning A Gradle: Bulld Error
Q
5 Agen
FA
R
Y
U
software.
stip
Automated Download of Edge Binaries
1. In the autox properties file, set the useWebDriverManager property to false. This action disables the
2. Add/Update the below properties in the autox properties file and run your test
automatic driver setup.
Property Key
Value
useWebDrivermanager
'false'
PAGELOAD TIMEOUT
IMPLICITLYWAIT_TIMEOUT
browser-maximize
'false / true
artifactory.username
Your P-ID
artifactory.api.key
Your Artifactory Token
3. The code will automatically download the executable in the src/test/resources/drivers folder within the project
directory based on the current version of Edge Browser and modify permissions based on OS Type.
Binary filename
Given below is the default name when you download the driver binaries
OS Version
Driver Binary Filename
WINDOWS
msedgedriver. exe
MAC
msedgedriver
LINUX
A Gradle: Bulld Error
ling
FA
FO
R
T
Y
U
P
al
m autox-supportind X
usedgedriver. exe
MAC
LINUX
A similar approach for other drivers like - Chrome, Firefox ,ete will be Implemented shortly
stip
Copy iOS app ID
