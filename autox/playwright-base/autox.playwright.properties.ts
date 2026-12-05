import { BrowserType, DeviceName, ScreenOrientation, MatchLevel } from '@applitools/eyes-playwright';
import { IPlaywrightProjectProps, AssetTeam, TestPhase } from '@hungtran/autox-playwright';

const ProjectProps: IPlaywrightProjectProps = {
  productName: 'autox-playwright-library',
  frameworkType: 'playwright',
  retries: 1,
  retriesCI: 1,
  dashboard: {
    console: true,
    assetTeam: AssetTeam.ENTERPRISE_QUALITY_ENGINEERING,
    testPhase: TestPhase.SIT
  },
  appIDs: 'PlaywrightExample',
  envPropsPath: './config/env/',
  queryPropsPath: './tests/_queries/',
  testDataPath: './tests/_data/',
  baseObjectPath: './tests/_objects/',
  downloadsPath: './build/downloads/',
  chartTemplate: './resources/chart/sampleChart.html',
  maxWorkers: 4, // number of configured tests to run consecutively
  maxWorkersCI: 1, // number of configured tests to run consecutively in CI
  runner: 'local',
  connectionRetryCount: 1,
  logType: 'trace', // Level of logging verbosity : trace | debug | info | warn | error | silent
  allure: {
    customPluginPath: './resources/customAllure/',
    disableMochaHooks: true,
    disableWebdriverStepsReporting: true,
    disableWebdriverScreenshotsReporting: false,
    addConsoleLogs: false,
    removeSkips: true
  },
  connectionRetryTimeout: 100000,
  waitForTimeout: 3000,
  pageLoadWait: 90000,
  implicitWait: 0,
  mochaTimeout: 190000,
  scriptWait: 6000,
  interval: 200, // used between attempts
  qTest: {
    token: process.env.AUTOX_QTEST_TOKEN!,
    projectID: -1,
    suiteID: -1
  },
  launchDarkly: {
    apikey: process.env.LAUNCH_DARKLY_API_KEY!,
    projectKey: 'hungtran-x'
  },
  applitools: {
    enable: true,
    apikey: process.env.APPLITOOLS_API_KEY!,
    url: 'https://nabeyes.applitools.com',
    applicationName: 'autox',
    branchName: 'main',
    batchName: 'base',
    concurrency: 20,
    verboseConsoleLogs: false,
    sendDOM: true,
    runnerType: 'classic',
    proxy: process.platform === 'linux' ? process.env.HTTPS_PROXY! : '',
    imageTesterJar: '',
    showLogs: false,
    matchTimeout: 18000,
    matchLevel: MatchLevel.Layout,
    parentBranchName: 'develop',
    screens: [
      // Desktop browsers
      {
        width: 1024,
        height: 1366,
        name: BrowserType.EDGE_CHROMIUM
      },
      {
        width: 768,
        height: 1024,
        name: BrowserType.FIREFOX
      },
      {
        width: 1440,
        height: 900,
        name: BrowserType.SAFARI
      },
      // Mobile device
      {
        screenOrientation: ScreenOrientation.PORTRAIT,
        deviceName: DeviceName.iPhone_11_Pro_Max
      }
    ]
  }
};

export default ProjectProps;
