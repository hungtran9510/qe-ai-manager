# 05 AutoX Framework - Mobile and Desktop Testing (`autox-mobile` and `autox-desktop`)

> **Info:** This page covers the two device-side modules of AutoX Java: `autox-mobile` (Appium on the Perfecto cloud) and `autox-desktop` (Windows desktop through AutoIt, UI Automation, SAP GUI Scripting, Sikuli and WinAppDriver). It goes from the C4 context down to classes and method signatures, then gives the steps to rebuild both modules from scratch. Every statement here comes from the source in the `autox-java` repository. Paths are relative to the repository root.

> **Note:** Diagrams are PlantUML. A short text description sits under each diagram.

---

## 1. Summary

| Item | `autox-mobile` | `autox-desktop` |
| :--- | :--- | :--- |
| **Maven coordinates** | `com.hungtran.qeautomation:autox-java-mobile` (parent `autox-java:0.0.0-SNAPSHOT`) | `com.hungtran.qeautomation:autox-java-desktop` (parent `autox-java:0.0.74`) |
| **In the root build** | Yes, listed in root `pom.xml` modules | No. The root pom has `<!--<module>autox-desktop</module>-->`, and `ci/utils.groovy` runs Snyk with `--exclude=autox-desktop` |
| **Java** | 17 | 17 (inherited) |
| **Main technology** | Appium `java-client` 10.0.0, Perfecto `pm-webdriver` 18.6.0.0, `reportium-java` 1.1.22 | AutoIt (`autoitx4java` + JACOB 1.18), mmarquee UIAutomation (`uia-desktop` 0.1), SAP GUI Scripting over JACOB, SikuliX 2.0.4, Appium `java-client` 8.6.0 `WindowsDriver` |
| **Public entry point** | `AutoMobileLibrary.mobile()` returns a per-thread `Mobile` facade | Cucumber steps in `DesktopStepDefinitions` (keyword driven). A small `AutoITUtil.desktop()` facade exists but is not usable yet |
| **Test runner** | TestNG plus Allure annotations | Cucumber plus ExtentReports (through `BootStrap` in `autox-commons`) |
| **Reuse of `autox-commons`** | `EnvProperties`, `LocatorReader`, `Locator`, `Constants`, `FrameworkException`, and the legacy keyword engine classes | Keyword engine (`AbstractTestElement`, `BaseType`, `ElementProcessor`, `AbstractFrameworkDefaultElementProcessor`), enrichers, data sources, `ValidationEngine`, `TestArtifacts`, `SDKClassLoader` |
| **Reuse of `autox-gui`** | No. The module talks to Selenium only through Appium | No |

---

## 2. C4 Level 1 - System context

```plantuml
@startuml
title C4 context
skinparam componentStyle rectangle
left to right direction

component "QE engineer writes TestNG or Cucumber tests" as QE
component "AutoX Java test project" as AX
component "Perfecto cloud device farm" as PF
component "Real Android and iOS devices" as DEV
component "Windows desktop applications incl. SAP GUI" as WIN
component "Perfecto reporting" as PR
component "Test reports" as RPT
component "ELK analytics via auto-sdk-analytics" as ELK

QE --> AX
AX --> PF : Appium W3C over HTTPS
PF --> DEV
PF --> PR : Reportium client
AX --> WIN : COM, UIA, ActiveX,\nimage match, WinAppDriver HTTP
AX --> RPT : Allure and Extent results
AX --> ELK : execution details
@enduml
```

**Diagram description:** A test project depends on the AutoX modules. Mobile tests send Appium commands to the Perfecto cloud, which runs them on real devices and keeps a Perfecto report. Desktop tests drive applications on the same Windows machine through five automation engines. Both write results to Allure or Extent. Desktop also sends step timings to ELK through the `auto-sdk-analytics` library.

---

## 3. C4 Level 2 - Containers (Maven modules)

```plantuml
@startuml
title Module placement
skinparam componentStyle rectangle
top to bottom direction

package "autox-java root pom" {
  component "autox-commons" as C
  component "autox-gui" as G
  component "autox-rest" as R
  component "autox-mobile" as M
  component "autox-desktop - commented out of modules" as D
  component "autox-db" as DB
  component "autox-mainframe" as MF
}

database "Perfecto artifacts, perfecto-cache repo" as P
database "ELK analytics lib, outside repo" as A
database "Windows automation libs" as W

M --> C : autox-java-commons excl. selenium-java, stax-api
D --> C : autox-java-commons
M --> P : java-client 10.0.0, pm-webdriver, reportium
D --> A : auto-sdk-analytics 200-SNAPSHOT
D --> W : autoit, jacob, uia-desktop, sikulix, java-client 8.6.0
@enduml
```

**Diagram description:** `autox-mobile` and `autox-desktop` are siblings of `autox-gui`. Neither depends on `autox-gui`. Both depend on `autox-commons`. The root pom sets `autox.commons.version=${project.version}`, which is how mobile picks up the matching commons version.

### 3.1 Key dependencies (from the module poms)

| Module | Dependency | Version | Purpose |
| :--- | :--- | :--- | :--- |
| `mobile` | `io.appium:java-client` | 10.0.0 | `AndroidDriver`, `IOSDriver`, `UiAutomator2Options`, `XCUITestOptions` |
| `mobile` | `com.perfecto:pm-webdriver`, `com.perfecto:http-client` | 18.6.0.0 | Perfecto extensions |
| `mobile` | `com.perfecto.reporting-sdk:reportium-java` | 1.1.22 | Perfecto Smart Reporting |
| `mobile` | `org.apache.httpcomponents:httpclient`, `com.google.guava:guava` | 4.5.13, 32.1.2-jre | Transitive alignment |
| `desktop` | `de.openkeyword:autoit`, `com.hynnet:jacob` | 0.1.50, 1.18 | AutoItX over COM |
| `desktop` | `com.qe-autosdk-resources.desktop:uia-desktop`, `net.java.dev.jna:jna` / `jna-platform`, `com.nativelibs4java:bridj` | 0.1, 5.6.0, 0.7.0 | mmarquee UI Automation |
| `desktop` | `com.sikulix:sikulixapi`, `sikulixlibswin` | 2.0.4, 1.1.1 | Image-based automation |
| `desktop` | `io.appium:java-client` | 8.6.0 | `WindowsDriver` for WinAppDriver |
| `desktop` | `com.hungtran.qeautomation:auto-sdk-analytics` | `200-SNAPSHOT` | `ELKStepDefinition`, `TSExecutionDetails` |

All of these come from HungTran Artifactory. The mobile pom declares the `perfecto-cache` repository and publishes to `QE-AUTOSDK-build` / `QE-AUTOSDK-release` on `artifactory.aus.thenational.com`. `autox-mobile/Jenkinsfile.groovy` builds inside the `sdk-docker-ui-test:2.4` image from `qe-autosdk-docker-build`.

---

## 4. `autox-mobile` - C4 Level 3 components

The module has two generations of code side by side:
* **Fluent API, package `com.hungtran.autox.mobile`.** This is what new tests use, and what the project scaffold (`scaffold/autox-project-generator.sh`) wires into a `BaseTest` as `mobile = AutoMobileLibrary.mobile()`.
* **Legacy keyword engine, packages `com.hungtran.automation.mobile` and `core.engine`.** It drives elements described in data sheets and logs to ExtentReports through the Cucumber `BootStrap`.

```plantuml
@startuml
title Mobile components
skinparam componentStyle rectangle
top to bottom direction

component "Test class" as T
component "AutoMobileLibrary - ThreadLocal facade" as L
component "Mobile - fluent API" as MO
component "Reportium - Perfecto reporting" as RE
component "DriverFactory" as DF
component "LocatorReader - commons" as LR
component "GestureUtil via IGestureUtil" as GU
component "support.ConfigLoader - mobile-devices.json" as CL
component "support.OptionsBuilder - default capabilities and token" as OB
component "MobileDriverFactory - ThreadLocal driver and platform" as MDF
component "AndroidDriver / IOSDriver - Appium 10" as AD

package "Legacy keyword engine" {
  component "core.engine.MobileTestElement / ElementType" as MTE
  component "IMobileInteraction" as IMI
  component "AbstractMobileInteractionImpl" as AMI
  component "AndroidInteractionUtility" as AIU
  component "IOSInteractionUtility" as IIU
  component "AndroidDriverImpl / IOSDriverImpl" as ADI
  component "generic.NativeAppSetUp" as NAS
}

T --> L
L --> MO
L --> RE
MO --> DF
MO --> LR
MO --> GU
DF --> CL
DF --> OB
DF --> MDF
MDF --> AD
MTE --> IMI
IMI <|.. AMI
AMI <|-- AIU
AMI <|-- IIU
AMI --> MDF
MDF --> ADI
@enduml
```

**Diagram description:** The test asks the facade for its thread's `Mobile`. `Mobile` asks `DriverFactory` for a session. The factory looks up the device in a JSON catalog, merges default capabilities, connects to Perfecto, and registers the driver in the legacy `MobileDriverFactory` so that both API generations see the same driver on that thread.

### 4.1 Component responsibilities

| Component | Class | Responsibility |
| :--- | :--- | :--- |
| **Facade** | `com.hungtran.autox.mobile.core.AutoMobileLibrary` | Holds `ThreadLocal<Mobile>` (with `withInitial(Mobile::new)`) and `ThreadLocal<Reportium>`. Exposes `mobile()`, `reportium()` and `cleanup()`. |
| **Fluent API** | `com.hungtran.autox.mobile.Mobile` | Session, locators, context switch, app open/close, typing and clicks, screenshots, screen recording, waits, swipes and scrolls. |
| **Driver factory** | `com.hungtran.autox.mobile.DriverFactory` | Picks Android or iOS from the device catalog and creates `AndroidDriver` or `IOSDriver` against `perfecto.url`. |
| **Device catalog** | `support.ConfigLoader` | Reads `src/test/resources/mobile-devices.json`. Every key of a device entry becomes a capability. |
| **Default capabilities** | `support.OptionsBuilder` | Builds `UiAutomator2Options` / `XCUITestOptions` with Perfecto defaults and the security token read from properties. |
| **Safe logging** | `support.ConfigLogger` | Logs the capability map with chosen keys masked (used with `"securityToken"`). |
| **Thread registry** | `com.hungtran.automation.mobile.MobileDriverFactory` | Singleton with `ThreadLocal<AppiumDriver>` and `ThreadLocal<String> platform`. |
| **Gestures** | `IGestureUtil` / `GestureUtil` | Swipe to top or bottom, swipe until an element shows, Android scroll by text, using the Appium `mobile: swipeGesture` script. |
| **Reporting** | `com.hungtran.autox.mobile.Reportium` | Wraps `ReportiumClient`: `init`, `startTest`, `startStep`, `endStep`, `stopTest`. |
| **Legacy app setup** | `generic.NativeAppSetUp` | Install, uninstall, launch and close an app, and start an Android activity, via Perfecto `executeScript` commands. |
| **Legacy interactions** | `interaction.*` | Keyword actions (click, set text, swipe up, list box, shadow DOM) on `MobileTestElements`. |

### 4.2 Driver factory and capabilities
`DriverFactory.launchSession(deviceName, enableWebView...)` calls `ConfigLoader.getPlatform(deviceName)`, then switches on `IOS` / `ANDROID`. After the driver exists it calls `MobileDriverFactory.getInstance().setCurrentDriver(driver)` and `setPlatform(platform)`.

| Capability | Android (`uiAutomator2DefaultOptions`) | iOS (`getXcuiTestOptions`) |
| :--- | :--- | :--- |
| `automationName` | `Appium` | `XCUITest` |
| `openDeviceTimeout` | 30 | 30 |
| `autoInstrument`, `screenshotOnError` | `true`, `true` | `true`, `true` |
| `highResolutionScreenshot` | `false` | `false` |
| `perfecto:waitForPageLoad` | `true` | `true` |
| `perfecto:options` | `{securityToken: <from perfecto.securityToken>}` | same |
| **Web view extras** | Set after the driver is created, so they have no effect (see Pitfalls) | `webviewConnectTimeout=90000`, `safariInitialUrl`, `safariAllowPopups` |
| **Implicit wait** | 60 seconds after creation | 60 seconds after creation |

Device entries look like this (serial replaced):

```javascript
// src/test/resources/mobile-devices.json (shape)
{
  "Pixel7A":     { "platformName": "Android", "deviceName": "<device-serial>" },
  "iPhone_11_Pro": { "platformName": "iOS",     "deviceName": "<device-serial>" }
}
```

An unknown device name fails with `Device Name '%s' not found in mobile-devices.json`.

**Cloud versus local:** The fluent API only connects to `perfecto.url`. There is no local Appium server switch. The legacy `AndroidDriverImpl` / `IOSDriverImpl` also target Perfecto, using `perfecto.android.deviceId` / `perfecto.ios.deviceId` and an optional proxy (`perfecto.proxyHost`, `perfecto.proxyPort`), which they apply as `http(s).proxyHost/Port` system properties. Their implicit wait is 5 seconds.

### 4.3 App install and launch
App lifecycle goes through Perfecto script commands passed to `executeScript`. The parameter key depends on the platform:

```java
// Mobile.openApp (abridged)
@Step("Open application {0}")
public void openApp(String appID) {
    Map<String, Object> params = new HashMap<>();
    params.put(getPlatform().equalsIgnoreCase("android") ? "name" : "identifier", appID);
    driver.executeScript("mobile:application:open", params);
}
// closeApp uses mobile:application:close
```

Failures are wrapped in `recovery.FrameworkException`. The legacy `NativeAppSetUp` adds `mobile:application:install` / `uninstall` and `mobile:startActivity` (Android only).

### 4.4 Element strategy
* Locators live in CSV or JSON files under `src/test/resources`. `Mobile.configureLocators(String... files)` loads them with `LocatorReader.readFilesAsLocatorMap` from `autox-commons` into a case-insensitive `Map<String, Locator>`.
* CSV header: `key,selector,type,isShadow`. JSON: `[{"key": "...", "selector": "..."}]`.
* Selector type is guessed from the text: it is XPath if the selector starts with `/` or `(`, otherwise CSS. The `type` column is not used by the fluent API.
* **Dynamic locators:** a selector may contain `%s`. Call `withDynamicLocatorArguments(args...)` before the action. The arguments are cleared after one use.
* **Contexts:** `switchContext("NATIVE_APP")`, `switchToWebView()` (matches context names containing `webview`, `chromium` or `chrome`, otherwise throws `NoSuchContextException`), `getContextHandles()`, `containsContext()`.

### 4.5 Gestures

| Method | Mechanism |
| :--- | :--- |
| `Mobile.swipeDownToElement` / `swipeUpToElement` / `swipeToElement(key, Direction, max)` | Perfecto `mobile:touch:swipe` with start and end percentages. Implicit wait drops to 1 second while searching. |
| `Mobile.iosScrollToElement(key)` | `mobile:scroll` with the element id |
| `Mobile.androidScrollToText(text, partial)` | `UiScrollable` through `AppiumBy.androidUIAutomator` |
| `GestureUtil.swipeToExtreme` / `swipeScreen` / `swipeToElement(By, int, boolean...)` | Appium `mobile:swipeGesture` with `left`, `top`, `width`, `height`, `direction`, `percent` |

### 4.6 Screenshots, video and reporting
* `screenshotToFile()` writes a UUID-named jpg to `build` (Gradle) or `target` (Maven), whichever exists.
* `startScreenRecording()` / `stopScreenRecording()` save `target/<platform>_video.mp4`.
* `screenshot()` is an Allure `@Attachment` that returns PNG bytes.
* `Reportium.init(driver)` builds a `PerfectoExecutionContext` from `perfecto.reportium.projectName`, `projectVersion` and `tags`.

### 4.7 Thread model and parallel runs
Each test thread gets its own `Mobile` and `Reportium` from the facade ThreadLocals, and its own driver and platform in `MobileDriverFactory`. The test must release them: `BaseTest` in the module tests does this in `@AfterMethod`.

```java
// AutoMobileLibrary
public class AutoMobileLibrary {
    private static final ThreadLocal<Mobile> mobileThreadLocal = ThreadLocal.withInitial(Mobile::new);
    private static final ThreadLocal<Reportium> reportiumThreadLocal = ThreadLocal.withInitial(Reportium::new);
    public static Mobile mobile() { return mobileThreadLocal.get(); }
    public static Reportium reportium() { return reportiumThreadLocal.get(); }
    public static void cleanup() { mobileThreadLocal.remove(); reportiumThreadLocal.remove(); }
}
```

### 4.8 Legacy keyword engine
* `core.engine.MobileTestElement extends AbstractTestElement implements FrameworkTestElement` carries a `By` locator, a type, an optional custom class, an XPath, and shadow DOM settings.
* `core.engine.ElementType extends BaseType` defines the keywords: `TEXT_BOX`, `CHECK_BOX`, `BUTTON`, `OBUTTON`, `LABEL`, `OLINK`, `DROPDOWN*`, `EXISTANCE`, `RETRY_CLICK`, `SEND_KEYS`, `STATIC_WAIT`, `CUSTOM`, `SWIPE_UP`, `CUSTOMPATH`.
* `IMobileInteraction` methods take `(MobileTestElement, String portalInUse)`: `clickButton`, `clickOptionalButton`, `clickCheckBox`, `setTextValue`, `getText`, `captureScreenshot`, `sendKeys`, `custompath`, `swipeUP`, `listBox`.
* `AbstractMobileInteractionImpl` gets the driver from `MobileDriverFactory`, waits with `WebDriverWait` (10 seconds, presence of element), handles shadow DOM with a JavaScript `querySelector` chain, and lets an application plug in its own wait through `genericAfterWaitMethod` (`AppSpecificWait`, found at run time with `SDKClassLoader.findImplementingClassFromRepo(AppSpecificWait.class)`).

---

## 5. `autox-desktop` - C4 Level 3 components

Desktop is a Windows-only, keyword-driven engine. A Cucumber scenario names an engine, launches an application, and passes rows of test elements from Excel or a Cucumber DataTable. A factory picks the engine, a second factory picks the matching element processor, and a per-engine utility performs each keyword.

```plantuml
@startuml
title Desktop components
skinparam componentStyle rectangle
top to bottom direction

component "Cucumber feature tagged @DESKTOP" as F
component "DesktopStepDefinitions" as SD
component "ThirdPartyFrameworkPreReq - JACOB dll, WinAppDriver start/stop" as PR
component "commons enrichers and data sources" as ENR
component "DesktopEngineFactory.getEngine" as EF
component "AutoItEngine" as AE
component "UiaEngine" as UE
component "SapEngine / SapDriverImpl" as SE
component "SikuliEngine / SikuliDriverImpl" as SKE
component "WinAppDriverEngine" as WE
component "ProcessorFactory.getProcessor" as PF
component "AutoItElementProcessor" as AP
component "UiaElementProcessor" as UP
component "SapElementProcessor" as SP
component "SikuliElementProcessor" as SKP
component "WinAppElementProcessor" as WP
component "AutoItElementProcessorUtil" as APU
component "UiaElementProcessorUtil" as UPU
component "SapElementProcessorUtil / SapInteractionUtil" as SPU
component "SikuliElementProcessorUtil" as SKU
component "WinAppElementProcessorUtil" as WPU
component "DesktopBaseElementProcessor extends AbstractFrameworkDefaultElementProcessor" as BASE
component "ELKStepDefinition / TSExecutionDetails" as ELK

F --> SD
SD --> PR
SD --> ENR
SD --> EF
EF --> AE
EF --> UE
EF --> SE
EF --> SKE
EF --> WE
SD --> PF
PF --> AP
PF --> UP
PF --> SP
PF --> SKP
PF --> WP
AP --> APU
UP --> UPU
SP --> SPU
SKP --> SKU
WP --> WPU
AP --> BASE
UP --> BASE
SP --> BASE
SKP --> BASE
WP --> BASE
WP --> ELK
@enduml
```

**Diagram description:** Step definitions prepare native prerequisites, ask the engine factory for the selected tool, enrich the step rows with commons enrichers, then hand them to the processor that matches the engine. All five processors share the commons base processor for screenshots, artifacts and static waits.

### 5.1 Engines

| Tool name | Engine class | What `getEngine()` returns | Notes |
| :--- | :--- | :--- | :--- |
| `AUTOIT` | `AutoItEngine` | `static AutoItX` | A `ComFailException` means `AutoItX3.dll` is not registered. JACOB dll path is set by `ThirdPartyFrameworkPreReq`. |
| `UIA` | `UiaEngine` | `UIAutomation.getInstance()` | mmarquee UI Automation through JNA |
| `SAP` | `SapEngine` | JACOB `ActiveXComponent` | `SapDriverImpl`: `ComThread.InitSTA`, `SapROTWr.SapROTWrapper`, `GetROTEntry("SAPGUI")`, `GetScriptingEngine`, first connection, first session |
| `SIKULI` | `SikuliEngine` | `new Screen()` | Element ids are image files |
| `WINAPP` | `WinAppDriverEngine` | itself, with capabilities `deviceName=WindowsPC`, `platformName=Windows` | `createSession(appPath)` opens a `WindowsDriver` at `http://127.0.0.1:4723`, implicit wait 20 seconds |

Any other name throws an exception saying the tool is not integrated.

### 5.2 Driver lifecycle
1. `@Before("@DESKTOP")` reads property `desktopFrameworkToUse` and calls `new ThirdPartyFrameworkPreReq(tool).prepare()`. For `AUTOIT` it loads `src/test/resources/desktop/<jacobDllVersionToUse, default jacob-1.19-x64.dll>` and sets `LibraryLoader.JACOB_DLL_PATH`. For `WINAPP` it starts `src/test/resources/desktop/winappdriver/WinAppDriver.exe`, but only when `os.name` equals `Windows 10`.
2. `I launch "<app>" App` reads `<app>.appPath`, gets the engine, and launches with `AutoItX.run`, `UIAutomation.launchOrAttach` or `WinAppDriverEngine.createSession`.
3. `I switch to desktop engine "<tool>"` waits 5 seconds and swaps the engine within a scenario.
4. Each step list runs through `ProcessorFactory.getProcessor(engine).processElements(elements)`.
5. `@After("@DESKTOP")` calls `cleanUp()` (stops WinAppDriver), prints test artifacts, attaches a screenshot on failure (SAP uses `captureSAPScreenshot`), and flushes the Extent report.

### 5.3 Element access
`DesktopTestElement extends AbstractTestElement implements FrameworkTestElement` describes one step row. Fields: `type`, `customClass`, `windowTitle`, `id`, `advancedModeDetectionString`, `elementClassName`, `windowText`, and x/y coordinates.

`DesktopElementType extends BaseType` lists about 45 keywords such as `TEXT_BOX`, `OTEXT_BOX`, `BUTTON`, `OBUTTON`, `LABEL`, `COMBO_BOX`, `CHECK_BOX`, `TABLE`, `MENU_ITEM`, `TAB`, `WAIT_FOR_WINDOW`, `CLOSE`, `CUSTOM`, `WINACTIVE`, `MAXIMIZE`, `NEGATIVE_CHECK`, `VALIDATEEXCELVALUE`, `PAGEDOWN`. An `O` prefix means the step is optional.

| Engine utility | How it finds and drives a control |
| :--- | :--- |
| `AutoItElementProcessorUtil` | `winWait(windowTitle)`, then `controlSetText`, `controlSend`, `controlClick`, `controlCommandSelectString`, `controlGetText` using the AutoIt advanced mode string |
| `UiaElementProcessorUtil` | `getDesktopWindow(Utils.findWindowName(...))`, `Utils.waitForElement`, then `getEditBoxByAutomationId` / `getButtonByAutomationId` |
| `SapElementProcessorUtil` + `SapInteractionUtil` | Calls `session.invoke("FindById", id)`, then `setProperty` / `invoke` on the returned component. Has the largest keyword set, including table sub-actions |
| `SikuliElementProcessorUtil` | `Screen` click and type on image matches for `BUTTON`, `TEXT_BOX`, `LABEL` |
| `WinAppElementProcessorUtil` | Locator by name or class name from `advancedModeDetectionString`, otherwise XPath from the `id`. `LABEL` either captures into `TestArtifacts` (`CAPTURE(x)`) or validates with `ValidationEngine` |

Rows that are not desktop elements (a commons `FrameworkBaseElement`) are handled by the base processor: `SCREENSHOT` (honours `screenshot.delay`), `UPDATE_ARTIFACT` and `STATIC_WAIT`.

---

## 6. Configuration properties

Both modules read properties through `EnvProperties.getInstance().getProperty(...)` from `autox-commons`, so they come from `autox.properties` plus the environment file chosen by the commons loader.

| Module | Property | Used by | Meaning |
| :--- | :--- | :--- | :--- |
| `mobile` | `perfecto.url` | `DriverFactory`, legacy drivers | Perfecto Appium hub URL (test value `https://hungtran.perfectomobile.com/nexperience/perfectomobile/wd/hub`) |
| `mobile` | `perfecto.securityToken` | `OptionsBuilder`, legacy drivers | Perfecto token. Supply it from a secret store or CI credential, never a committed file |
| `mobile` | `perfecto.reportium.enable`, `.projectName`, `.projectVersion`, `.tags` | `Reportium` | Smart Reporting context |
| `mobile` | `perfecto.android.deviceId`, `perfecto.ios.deviceId`, `perfecto.android.browser`, `perfecto.proxyHost`, `perfecto.proxyPort` | `AndroidDriverImpl`, `IOSDriverImpl` (legacy) | Device selection and proxy |
| `mobile` | file `mobile-devices.json` | `ConfigLoader` | Logical device name to capabilities |
| `desktop` | `desktopFrameworkToUse` | `DesktopStepDefinitions` | `AUTOIT`, `UIA`, `SAP`, `SIKULI` or `WINAPP` |
| `desktop` | `<app>.appPath` | launch step | Executable path for the named app |
| `desktop` | `jacobDllVersionToUse` | `ThirdPartyFrameworkPreReq` | JACOB dll file name under `src/test/resources/desktop` |
| `desktop` | `screenshot.delay` | WinApp processor | Delay before a `SCREENSHOT` step |

---

## 7. Sequence - one step from test code to report

### 7.1 Mobile: `mobile().click("plus")`

```plantuml
@startuml
title Mobile click sequence
participant "Test (TestNG)" as T
participant "AutoMobileLibrary" as L
participant "Mobile" as M
participant "Locator map" as LR
participant "Allure" as A
participant "AndroidDriver (Appium 10)" as D
participant "Perfecto device" as P

T -> L : mobile()
L -> T : Mobile for this thread
T -> M : click("plus")
M -> A : @Step "Click on plus" starts
M -> LR : locators.get("plus")
M -> M : formatDynamicLocator, determineLocatorType (XPath or CSS)
M -> D : findElement(By)
D -> P : W3C find element
P -> D : element id
M -> D : element.click()
D -> P : W3C click
M -> A : step passed (or failed with exception)
M -> T : this (chain next call)
@enduml
```

**Diagram description:** The step shows in Allure because `click` carries `@Step("Click on {0}")`. Perfecto keeps its own report when the test called `reportium().init(...)` and `startStep(...)`.

### 7.2 Desktop: one DataTable row

```plantuml
@startuml
title Desktop step sequence
participant "Cucumber" as C
participant "DesktopStepDefinitions" as S
participant "Enrichers / TableFormatter" as E
participant "ProcessorFactory" as PF
participant "WinAppElementProcessor" as P
participant "WinAppElementProcessorUtil" as U
participant "WindowsDriver to WinAppDriver" as W
participant "Extent / ELK" as R

C -> S : I execute below desktop test steps for "App"
S -> E : enrich values, build List of FrameworkTestElement
S -> PF : getProcessor(engine)
PF -> S : WinAppElementProcessor(driver)
S -> P : processElements(elements)
P -> U : processElement(DesktopTestElement)
U -> W : findElement by name, class name or xpath, then sendKeys or click
P -> R : TSExecutionDetails timing and status, screenshot on failure
P -> R : finally ELKStepDefinition.setTsExecutiondetails
@enduml
```

**Diagram description:** A Cucumber step turns table rows into framework test elements, the factory returns the WinApp processor, and the processor drives WinAppDriver once per row. Each row's timing and status go to the Extent report and to ELK.

---

## 8. C4 Level 4 - Classes and key signatures

### 8.1 Mobile

```plantuml
@startuml
title Mobile class diagram

class AutoMobileLibrary {
  +{static} mobile() : Mobile
  +{static} reportium() : Reportium
  +{static} cleanup() : void
}

class Mobile {
  -locators : Map<String, Locator>
  -driver : AppiumDriver
  -dynamicLocatorArguments : Object[]
  +configureLocators(String... files) : void
  +openSession(String deviceName) : AppiumDriver
  +launchSession(String deviceName, boolean... webView) : AppiumDriver
  +android(String deviceName, boolean webView) : AndroidDriver
  +ios(String deviceName, boolean webView) : IOSDriver
  +androidDriver() : AndroidDriver
  +iosDriver() : IOSDriver
  +switchContext(String ctx, boolean... partial) : Mobile
  +switchToWebView() : void
  +openApp(String appId) : void
  +closeApp(String appId) : void
  +click(String key) : Mobile
  +type(String key, String text) : void
  +withDynamicLocatorArguments(Object... args) : Mobile
  +getElementText(String key) : String
  +swipeToElement(String key, Direction d, int max) : Mobile
  +iosScrollToElement(String key) : Mobile
  +gestures() : IGestureUtil
  +screenshotToFile() : void
  +startScreenRecording() : void
  +stopScreenRecording() : void
  +forceWait(Duration d) : Mobile
  +quitSession() : void
}

class DriverFactory
class ConfigLoader {
  +{static} getPlatform(String deviceName) : String
  +{static} loadOptionsFromJSON(String deviceName) : BaseOptions
}
class OptionsBuilder {
  +{static} uiAutomator2DefaultOptions() : UiAutomator2Options
  +{static} getXcuiTestOptions() : XCUITestOptions
}
class MobileDriverFactory {
  -driver : ThreadLocal<AppiumDriver>
  -platform : ThreadLocal<String>
  +{static} getInstance() : MobileDriverFactory
  +setCurrentDriver(AppiumDriver d) : void
  +getCurrentDriver() : AppiumDriver
  +removeCurrentDriverAndPlatform() : void
}
interface IGestureUtil {
  +swipeToTopOfScreen() : void
  +swipeToBottomOfScreen() : void
  +swipeScreen(Direction d) : void
  +swipeToElement(By by, int max, boolean... partial) : boolean
}
class GestureUtil
class Reportium {
  +init(AppiumDriver d) : Reportium
  +startTest(String name, String... tags) : void
  +startStep(String name) : void
  +endStep() : void
  +stopTest() : void
}

AutoMobileLibrary --> Mobile
AutoMobileLibrary --> Reportium
Mobile --> DriverFactory
DriverFactory --> ConfigLoader
DriverFactory --> OptionsBuilder
DriverFactory --> MobileDriverFactory
IGestureUtil <|.. GestureUtil
Mobile --> IGestureUtil
@enduml
```

### 8.2 Desktop

```plantuml
@startuml
title Desktop class diagram

interface IDesktopEngine {
  +getEngine() : Object
}

class DesktopEngineFactory {
  +{static} getEngine(String toolName) : IDesktopEngine
}

class ProcessorFactory {
  +{static} getProcessor(IDesktopEngine engine) : ElementProcessor
}

interface ElementProcessor {
  +processElements(List<FrameworkTestElement> els) : void
}

class AbstractFrameworkDefaultElementProcessor {
  +updateArtifacts()
  +takeScreenShot()
  +staticWait()
}

class DesktopBaseElementProcessor

class WinAppElementProcessor {
  +WinAppElementProcessor(WindowsDriver driver)
  +processElements(List<FrameworkTestElement> els) : void
}

class WinAppDriverEngine {
  +createSession(String appPath) : WindowsDriver
  +getEngine() : Object
}

class DesktopTestElement {
  -type : DesktopElementType
  -id : String
  -windowTitle : String
  -elementClassName : String
  -advancedModeDetectionString : String
  -windowText : String
}

class ThirdPartyFrameworkPreReq {
  +ThirdPartyFrameworkPreReq(String tool)
  +prepare() : void
  +cleanUp() : void
}

IDesktopEngine <|.. AutoItEngine
IDesktopEngine <|.. UiaEngine
IDesktopEngine <|.. SapEngine
IDesktopEngine <|.. SikuliEngine
IDesktopEngine <|.. WinAppDriverEngine
DesktopEngineFactory --> IDesktopEngine
ProcessorFactory --> ElementProcessor
AbstractFrameworkDefaultElementProcessor <|-- DesktopBaseElementProcessor
ElementProcessor <|.. WinAppElementProcessor
DesktopBaseElementProcessor <|-- WinAppElementProcessor
WinAppElementProcessor --> WinAppElementProcessorUtil
WinAppElementProcessorUtil --> DesktopTestElement
@enduml
```

`ElementProcessor` and `AbstractFrameworkDefaultElementProcessor` come from `autox-commons`. The same shape repeats for AutoIt, UIA, SAP and Sikuli: one engine class, one processor, one processor utility.

---

## 9. Consumer usage (from the module tests)

### 9.1 Android native app (`AndroidTest`, device `Pixel7A`)

```java
mobile().configureLocators("androidLocators.csv");
mobile().openSession("Pixel7A");
reportium().init(mobile().androidDriver());
reportium().startTest("Calculator");
mobile().startScreenRecording();
reportium().startStep("Add numbers");
mobile().switchContext("NATIVE_APP");
mobile().openApp("com.google.android.calculator");
mobile().forceWait(Duration.ofSeconds(2))
    .click("clear").click("one").click("plus").click("nine").click("equal")
    .screenshotToFile();
mobile().stopScreenRecording();
reportium().endStep();
reportium().stopTest();
```

### 9.2 Web view and dynamic locator (pattern from `IOSTests` and `AndroidWebTest`)

```java
mobile().configureLocators("iosLocators.json");
mobile().openSession("iPhone_11_Pro");
mobile().switchToWebView();
mobile().goTo("https://www.hungtran.com.au");
mobile().withDynamicLocatorArguments("Personal").click("menuItem"); // selector contains %s
mobile().swipeDownToElement("footerLink", 5);
```

The locator keys above are illustrative. The method calls are the ones the tests use.

### 9.3 Cleanup (`BaseTest`)

```java
@AfterMethod
public void close() {
    mobile().quitSession();
    AutoMobileLibrary.cleanup();
}
```

### 9.4 Desktop feature (from the step definitions)

```gherkin
@DESKTOP
Scenario: Fill a form in a Windows app
  Given I launch "Notepad" App
  And I execute below desktop test steps for "Notepad"
    | id | name   | type     | value       |
    | 15 | editor | TEXT_BOX | Hello AutoX |
  Given I switch to desktop engine "UIA"
  When I execute "Notepad" desktop application test steps from "NotepadSteps"
```

The DataTable column names above are illustrative. The real columns are whatever `TableFormatter` maps onto `DesktopTestElement` fields. The step texts are taken from the `@Given`, `@When` and `@And` annotations in `DesktopStepDefinitions`. There is no working desktop test in the repository: `AutoITTests.java` is fully commented out and sits outside `src/test/java`.

---

## 10. Rebuild from scratch

### 10.1 Ordered steps - mobile
1. Create module `autox-java-mobile` depending on `autox-java-commons` (exclude `selenium-java` so Appium brings its own Selenium) and `io.appium:java-client`. Add Perfecto `reportium-java` only if Perfecto reporting is needed. Resolve everything from HungTran Artifactory.
2. Write a device catalog (today `ConfigLoader`): load `mobile-devices.json`, return platform and a `BaseOptions` with every key copied as a capability.
3. Write capability defaults (today `OptionsBuilder`): platform defaults plus `perfecto:options.securityToken` read from a secret source. Mask the token in logs.
4. Write `DriverFactory` with one method `AppiumDriver create(String deviceName)`. Merge defaults with catalog options, set every capability before creating the driver, and read the hub URL from properties so a local Appium URL can be used.
5. Write the `Mobile` facade holding one driver and a locator map. Start with `openSession`, `configureLocators`, `click`, `type`, `getElementText`, `switchContext`, `screenshot`, `quitSession`. Annotate actions with Allure `@Step`.
6. Write `AutoMobileLibrary` with `ThreadLocal` instances and `cleanup()`. Document that tests must call `quitSession()` and `cleanup()` in `@AfterMethod`.
7. Add gestures, app lifecycle (`mobile:application:*`), recording and Reportium as optional parts.
8. Add unit tests for the catalog and locator resolution, and one device test per platform behind a TestNG group.

### 10.2 Ordered steps - desktop
1. Decide which engines are needed. Each engine adds native binaries (JACOB dll, `AutoItX3.dll` registration, `WinAppDriver.exe`, Sikuli native libraries) that must come from approved HungTran sources.
2. Define `IDesktopEngine` and one class per engine. Keep engine state per instance, not static.
3. Define `DesktopTestElement` and the keyword enum on top of the commons keyword engine (`AbstractTestElement`, `BaseType`).
4. Write one `ElementProcessor` per engine extending `AbstractFrameworkDefaultElementProcessor`, delegating each keyword to an engine utility.
5. Write `DesktopEngineFactory` and `ProcessorFactory`. Prefer a map from tool name to a provider over `instanceof` chains.
6. Add Cucumber steps for prepare, launch, switch engine, execute rows and cleanup. Add a plain Java facade (the intent of `AutoITUtil.desktop()`) for TestNG users.
7. Add the module back to the root pom only when it builds on the CI agent. Desktop tests need a Windows runner.

### 10.3 Minimal interfaces

```java
public interface MobileSession {
    AppiumDriver open(String deviceName);
    void close();
}

public interface LocatorResolver {
    By resolve(String key, Object... args); // must not change the cached locator
}

public interface DesktopEngine {
    void start(String appPath);
    ElementProcessor processor();
    void stop();
}
```

### 10.4 Design decisions and trade-offs

| Decision in the code | Benefit | Cost |
| :--- | :--- | :--- |
| **ThreadLocal facade with a static accessor** | Short test code (`mobile().click(...)`) and safe parallel methods | Leaks if `cleanup()` is skipped. Hidden global state |
| **Device catalog in JSON, all keys copied as capabilities** | New devices and capabilities need no code change | No validation. Typos reach Perfecto |
| **Locators in CSV or JSON files keyed by name** | Shared with `autox-gui` through `LocatorReader`. Non-developers can edit | Selector type is guessed. No compile-time check |
| **Perfecto `executeScript` for lifecycle and swipes** | Works on real cloud devices | Ties tests to Perfecto. Does not run on a local Appium server |
| **Desktop multi-engine factory** | One keyword vocabulary over five technologies, engine switch mid-scenario | Static engines, Windows only, many native binaries |
| **Keyword rows from Excel or DataTable** | Business testers can write steps | Debugging is harder. Logic hides in processor switches |

### 10.5 Extension points
* **New mobile device:** add an entry to `mobile-devices.json`.
* **New gesture:** add a method to `IGestureUtil` and `GestureUtil`, exposed through `Mobile.gestures()`.
* **Application-specific wait (legacy engine):** implement `core.engine.AppSpecificWait`. `SDKClassLoader` finds it at run time.
* **New desktop engine:** implement `IDesktopEngine`, add a case to `DesktopEngineFactory` and `ProcessorFactory`, add a processor and a utility.
* **New desktop keyword:** add a constant to `DesktopElementType` and a case in the engine utility. `CUSTOM` with `customClass` is the escape hatch.

### 10.6 Pitfalls found in the current code
> **Warning:**
* A Perfecto security token is committed in the mobile test `autox.properties`. Rotate it and load the token from a CI credential or secret store.
* `DriverFactory.android` sets the web view capabilities after creating the driver, so they never reach the device. `Mobile.openSession` also always passes `enableWebView=false`.
* `Mobile.determineLocatorType` only returns XPath or CSS. The `ID`, `NAME` and other branches are unreachable, and the locator `type` column is ignored.
* `formatDynamicLocator` writes the formatted selector back with `locator.setSelector`. After the first call the cached locator no longer contains `%s`, so later calls with different arguments reuse the first value.
* `swipeToElement` leaves the implicit wait at 1 second when it finds the element.
* `forceWait` uses `Thread.sleep`. Prefer explicit waits.
* Both `Reportium` classes report every test as passed in `stopTest()`. `generic.Reportium` and `NativeAppSetUp.installApp` contain hardcoded project and app values.
* Two driver paths exist (`DriverFactory` and the legacy `AndroidDriverImpl`/`IOSDriverImpl`) with different waits and property names.
* `testng.xml` in the mobile tests refers to a class that does not exist.
* Desktop is excluded from the root build and Snyk scans, and its parent version (`0.0.74`) does not match the root.
* Desktop engines are static (`AutoItEngine`, `SapEngine`), so parallel scenarios share state.
* `ProcessorFactory` creates `new DesktopGlobalHelper()` instead of using the singleton, and opens a new SAP session for every call.
* `WinAppElementProcessor` adds a `FAIL` execution record in its `finally` block on every run.
* `AutoITUtil` never sets its session field, so its methods throw `NullPointerException`.
* `WinAppDriver` only starts when `os.name` is exactly `Windows 10`.
* `auto-sdk-analytics:200-SNAPSHOT` is a SNAPSHOT dependency, so builds are not reproducible.

---

## 11. Source map

| Area | Path |
| :--- | :--- |
| **Mobile fluent API** | `autox-mobile/src/main/java/com/hungtran/autox/mobile/` (`Mobile`, `DriverFactory`, `GestureUtil`, `Reportium`, `core/AutoMobileLibrary`, `support/*`) |
| **Mobile legacy engine** | `autox-mobile/src/main/java/com/hungtran/automation/mobile/`, `autox-mobile/src/main/java/core/engine/` |
| **Mobile tests and resources** | `autox-mobile/src/test/` (`AndroidTest`, `IOSTests`, `ConfigLoaderTests`, `mobile-devices.json`, `androidLocators.csv`, `iosLocators.json`) |
| **Desktop** | `autox-desktop/src/main/java/com/hungtran/automation/desktop/` (factories, elements, base processor), `.../automation/infrastructure/{autoit,uia,sap,sikuli,winapp}/` (engines, processors, utilities), `.../qeautomation/stepdefinition/` (`DesktopStepDefinitions`), `.../autox/AutoITUtil.java` |
| **Shared commons** | `autox-commons`: `LocatorReader`, `model.Locator`, `EnvProperties`, `Constants`, `BootStrap`, `ElementProcessor`, `AbstractFrameworkDefaultElementProcessor` |
| **Scaffold** | `scaffold/autox-project-generator.sh` (adds or removes `autox-java-mobile` and the `mobile()` wiring) |