# Hướng Dẫn Chi Tiết Dựng Lại Toàn Bộ Framework `hungtran-x-qe`

**Mục tiêu:** Tài liệu này cung cấp đầy đủ cấu trúc thư mục, cấu hình và nội dung mã nguồn của package `@hungtran/x-qe-core` (dưới tên package trong `package.json` là `autoX-node` phiên bản `1.0.44`) cùng toàn bộ hệ sinh thái tích hợp. Bạn có thể làm theo từng bước dưới đây để tái tạo chính xác 100% framework từ con số không.

---

## Mục Lục

1. [Tổng Quan Kiến Trúc & Cấu Trúc Thư Mục](#1-tổng-quan-kiến-trúc--cấu-trúc-thư-mục)
2. [Bước 1: Khởi Tạo Dự Án & Các File Cấu Hình Gốc](#bước-1-khởi-tạo-dự-án--các-file-cấu-hình-gốc)
3. [Bước 2: Điểm Vào Chính & Hệ Thống Lõi (`src/index.ts`, `src/config/`, `src/context/`, `src/core/`)](#bước-2-điểm-vào-chính--hệ-thống-lõi)
4. [Bước 3: Các Kiểu Dữ Liệu & Hằng Số (`src/constants/`, `src/types/`)](#bước-3-các-kiểu-dữ-liệu--hằng-số)
5. [Bước 4: CLI & Hệ Thống Tự Động Khởi Tạo (`src/cli/`)](#bước-4-cli--hệ-thống-tự-động-khởi-tạo)
6. [Bước 5: Giao Diện Người Dùng & Tương Tác Trình Duyệt (`src/ui/`)](#bước-5-giao-diện-người-dùng--tương-tác-trình-duyệt)
7. [Bước 6: Lớp Tích Hợp API & GraphQL (`src/api/`)](#bước-6-lớp-tích-hợp-api--graphql)
8. [Bước 7: Hệ Thống Đọc Dữ Liệu (`src/data-readers/`)](#bước-7-hệ-thống-đọc-dữ-liệu)
9. [Bước 8: Hệ Thống Báo Cáo & Tích Hợp Xray/Zephyr/Teams/Email (`src/reporters/`, `src/integrators/`)](#bước-8-hệ-thống-báo-cáo--tích-hợp)
10. [Bước 9: Tiện Ích Mở Rộng & Trình Điều Khiển (`src/utils/`, `src/driver/`)](#bước-9-tiện-ích-mở-rộng--trình-điều-khiển)
11. [Bước 10: Xây Dựng, Đóng Gói & Kiểm Thử](#bước-10-xây-dựng-đóng-gói--kiểm-thử)

---

## 1. Tổng Quan Kiến Trúc & Cấu Trúc Thư Mục

Framework được thiết kế theo kiến trúc modular trên nền tảng **TypeScript**, kết hợp **Playwright** (cho UI/API/Visual Testing), **Cucumber.js** (cho BDD), **Winston** (cho Logging), và **AJV** (cho Schema Validation).

```text
hungtran-x-qe/
├── .husky/
│   └── pre-commit
├── .vscode/
│   └── settings.json
├── src/
│   ├── api/
│   │   ├── graphql/
│   │   │   └── GraphQLHelper.ts
│   │   ├── ApiHelper.ts
│   │   ├── ApiRequestBuilder.ts
│   │   ├── ApiResponseValidator.ts
│   │   └── AuthHelper.ts
│   ├── cli/
│   │   ├── commands/
│   │   │   ├── create.ts
│   │   │   └── run.ts
│   │   ├── templates/
│   │   │   └── project-scaffold/
│   │   └── index.ts
│   ├── config/
│   │   ├── ConfigManager.ts
│   │   ├── EnvironmentConfig.ts
│   │   └── PlaywrightConfigFactory.ts
│   ├── constants/
│   │   ├── BrowserConstants.ts
│   │   ├── FrameworkConstants.ts
│   │   └── HttpStatusCodes.ts
│   ├── context/
│   │   ├── ScenarioContext.ts
│   │   ├── TestContext.ts
│   │   └── World.ts
│   ├── core/
│   │   ├── BasePage.ts
│   │   ├── BaseTest.ts
│   │   ├── HookManager.ts
│   │   └── PluginManager.ts
│   ├── data-readers/
│   │   ├── CsvReader.ts
│   │   ├── DataReaderFactory.ts
│   │   ├── ExcelReader.ts
│   │   ├── JsonReader.ts
│   │   └── YamlReader.ts
│   ├── driver/
│   │   ├── BrowserFactory.ts
│   │   ├── DeviceEmulator.ts
│   │   └── PageManager.ts
│   ├── integrators/
│   │   ├── EmailIntegrator.ts
│   │   ├── JiraIntegrator.ts
│   │   ├── TeamsIntegrator.ts
│   │   ├── XrayIntegrator.ts
│   │   └── ZephyrIntegrator.ts
│   ├── reporters/
│   │   ├── AllureReporterHelper.ts
│   │   ├── CustomHtmlReporter.ts
│   │   └── JsonSummaryReporter.ts
│   ├── types/
│   │   ├── api.types.ts
│   │   ├── config.types.ts
│   │   ├── reporter.types.ts
│   │   └── ui.types.ts
│   ├── ui/
│   │   ├── actions/
│   │   │   ├── ClickActions.ts
│   │   │   ├── DropdownActions.ts
│   │   │   ├── FrameActions.ts
│   │   │   ├── InputActions.ts
│   │   │   ├── KeyboardMouseActions.ts
│   │   │   └── WaitActions.ts
│   │   ├── assertions/
│   │   │   ├── ElementAssertions.ts
│   │   │   ├── PageAssertions.ts
│   │   │   └── VisualAssertions.ts
│   │   ├── locators/
│   │   │   ├── LocatorResolver.ts
│   │   │   └── SmartLocator.ts
│   │   └── ElementWrapper.ts
│   ├── utils/
│   │   ├── CryptoUtil.ts
│   │   ├── DateUtil.ts
│   │   ├── FileUtil.ts
│   │   ├── Logger.ts
│   │   ├── RandomDataUtil.ts
│   │   ├── RetryUtil.ts
│   │   └── SchemaValidator.ts
│   └── index.ts
├── .eslintignore
├── .eslintrc.json
├── .gitignore
├── .npmignore
├── .prettierrc
├── cucumber.js
├── jest.config.js
├── package.json
├── README.md
└── tsconfig.json
```

---

## Bước 1: Khởi Tạo Dự Án & Các File Cấu Hình Gốc

Tạo thư mục gốc `hungtran-x-qe` và tạo các file cấu hình nền tảng sau:

### 1.1. `package.json`

```json
{
  "name": "autoX-node",
  "version": "1.0.44",
  "description": "HUNGTRAN X-QE Enterprise Test Automation Core Framework built with Playwright, TypeScript, and Cucumber",
  "main": "dist/index.js",
  "types": "dist/index.d.ts",
  "bin": {
    "autox": "./dist/cli/index.js",
    "hungtran-x-qe": "./dist/cli/index.js"
  },
  "scripts": {
    "clean": "rimraf dist",
    "build": "npm run clean && tsc -p tsconfig.json",
    "lint": "eslint \"src/**/*.ts\" --fix",
    "format": "prettier --write \"src/**/*.ts\"",
    "test": "jest",
    "prepare": "husky install"
  },
  "keywords": [
    "playwright",
    "cucumber",
    "automation",
    "testing",
    "hungtran-x-qe",
    "autox"
  ],
  "author": "HUNGTRAN QE Engineering Team",
  "license": "ISC",
  "dependencies": {
    "@cucumber/cucumber": "^10.3.1",
    "@playwright/test": "^1.42.1",
    "ajv": "^8.12.0",
    "ajv-formats": "^2.1.1",
    "axios": "^1.6.7",
    "chalk": "^4.1.2",
    "commander": "^12.0.0",
    "crypto-js": "^4.2.0",
    "csv-parse": "^5.5.5",
    "dayjs": "^1.11.10",
    "dotenv": "^16.4.5",
    "fs-extra": "^11.2.0",
    "inquirer": "^8.2.6",
    "js-yaml": "^4.1.0",
    "lodash": "^4.17.21",
    "nodemailer": "^6.9.11",
    "pixelmatch": "^5.3.0",
    "pngjs": "^7.0.0",
    "uuid": "^9.0.1",
    "winston": "^3.11.0",
    "xlsx": "^0.18.5"
  },
  "devDependencies": {
    "@types/crypto-js": "^4.2.2",
    "@types/fs-extra": "^11.0.4",
    "@types/inquirer": "^8.2.10",
    "@types/jest": "^29.5.12",
    "@types/js-yaml": "^4.0.9",
    "@types/lodash": "^4.14.202",
    "@types/node": "^20.11.24",
    "@types/nodemailer": "^6.4.14",
    "@types/pixelmatch": "^5.2.6",
    "@types/pngjs": "^6.0.5",
    "@types/uuid": "^9.0.8",
    "@typescript-eslint/eslint-plugin": "^7.1.0",
    "@typescript-eslint/parser": "^7.1.0",
    "eslint": "^8.57.0",
    "eslint-config-prettier": "^9.1.0",
    "eslint-plugin-prettier": "^5.1.3",
    "husky": "^9.0.11",
    "jest": "^29.7.0",
    "prettier": "^3.2.5",
    "rimraf": "^5.0.5",
    "ts-jest": "^29.1.2",
    "ts-node": "^10.9.2",
    "typescript": "^5.3.3"
  }
}
```

### 1.2. `tsconfig.json`

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "commonjs",
    "lib": ["ES2022", "DOM"],
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true,
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "moduleResolution": "node",
    "experimentalDecorators": true,
    "emitDecoratorMetadata": true,
    "baseUrl": ".",
    "paths": {
      "@api/*": ["src/api/*"],
      "@cli/*": ["src/cli/*"],
      "@config/*": ["src/config/*"],
      "@constants/*": ["src/constants/*"],
      "@context/*": ["src/context/*"],
      "@core/*": ["src/core/*"],
      "@readers/*": ["src/data-readers/*"],
      "@driver/*": ["src/driver/*"],
      "@integrators/*": ["src/integrators/*"],
      "@reporters/*": ["src/reporters/*"],
      "@types/*": ["src/types/*"],
      "@ui/*": ["src/ui/*"],
      "@utils/*": ["src/utils/*"]
    }
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist", "**/*.spec.ts", "**/*.test.ts"]
}
```

### 1.3. `.eslintrc.json`, `.prettierrc`, `.gitignore`, `.npmignore`

**`.eslintrc.json`**
```json
{
  "parser": "@typescript-eslint/parser",
  "extends": [
    "eslint:recommended",
    "plugin:@typescript-eslint/recommended",
    "plugin:prettier/recommended"
  ],
  "parserOptions": {
    "ecmaVersion": 2022,
    "sourceType": "module"
  },
  "env": {
    "node": true,
    "es2022": true,
    "jest": true
  },
  "rules": {
    "@typescript-eslint/no-explicit-any": "warn",
    "@typescript-eslint/explicit-function-return-type": "off",
    "@typescript-eslint/no-unused-vars": ["error", { "argsIgnorePattern": "^_" }],
    "prettier/prettier": "error"
  }
}
```

**`.prettierrc`**
```json
{
  "semi": true,
  "trailingComma": "all",
  "singleQuote": true,
  "printWidth": 100,
  "tabWidth": 2,
  "arrowParens": "always",
  "endOfLine": "lf"
}
```

**`.gitignore`**
```text
node_modules/
dist/
coverage/
reports/
logs/
test-results/
playwright-report/
.env
.env.*
!.env.example
.DS_Store
*.log
```

**`.npmignore`**
```text
src/
tests/
.husky/
.vscode/
.eslintrc.json
.prettierrc
tsconfig.json
jest.config.js
*.log
```

### 1.4. `cucumber.js` & `jest.config.js`

**`cucumber.js`**
```javascript
module.exports = {
  default: {
    requireModule: ['ts-node/register'],
    require: ['src/core/HookManager.ts', 'features/step-definitions/**/*.ts'],
    format: [
      'progress-bar',
      'json:reports/cucumber-report.json',
      'html:reports/cucumber-report.html'
    ],
    formatOptions: {
      snippetInterface: 'async-await'
    },
    publishQuiet: true,
    parallel: 2
  }
};
```

**`jest.config.js`**
```javascript
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/src', '<rootDir>/tests'],
  testMatch: ['**/__tests__/**/*.ts', '**/?(*.)+(spec|test).ts'],
  collectCoverageFrom: ['src/**/*.ts', '!src/**/*.d.ts', '!src/cli/templates/**'],
  coverageDirectory: 'coverage',
  moduleNameMapper: {
    '^@api/(.*)$': '<rootDir>/src/api/$1',
    '^@cli/(.*)$': '<rootDir>/src/cli/$1',
    '^@config/(.*)$': '<rootDir>/src/config/$1',
    '^@constants/(.*)$': '<rootDir>/src/constants/$1',
    '^@context/(.*)$': '<rootDir>/src/context/$1',
    '^@core/(.*)$': '<rootDir>/src/core/$1',
    '^@readers/(.*)$': '<rootDir>/src/data-readers/$1',
    '^@driver/(.*)$': '<rootDir>/src/driver/$1',
    '^@integrators/(.*)$': '<rootDir>/src/integrators/$1',
    '^@reporters/(.*)$': '<rootDir>/src/reporters/$1',
    '^@types/(.*)$': '<rootDir>/src/types/$1',
    '^@ui/(.*)$': '<rootDir>/src/ui/$1',
    '^@utils/(.*)$': '<rootDir>/src/utils/$1'
  }
};
```

---

## Bước 2: Điểm Vào Chính & Hệ Thống Lõi

### 2.1. `src/index.ts`

```typescript
// Core Exports
export * from './core/BasePage';
export * from './core/BaseTest';
export * from './core/HookManager';
export * from './core/PluginManager';

// Config Exports
export * from './config/ConfigManager';
export * from './config/EnvironmentConfig';
export * from './config/PlaywrightConfigFactory';

// Context Exports
export * from './context/ScenarioContext';
export * from './context/TestContext';
export * from './context/World';

// Constants & Types
export * from './constants/BrowserConstants';
export * from './constants/FrameworkConstants';
export * from './constants/HttpStatusCodes';
export * from './types/api.types';
export * from './types/config.types';
export * from './types/reporter.types';
export * from './types/ui.types';

// Driver Exports
export * from './driver/BrowserFactory';
export * from './driver/DeviceEmulator';
export * from './driver/PageManager';

// UI Exports
export * from './ui/ElementWrapper';
export * from './ui/actions/ClickActions';
export * from './ui/actions/DropdownActions';
export * from './ui/actions/FrameActions';
export * from './ui/actions/InputActions';
export * from './ui/actions/KeyboardMouseActions';
export * from './ui/actions/WaitActions';
export * from './ui/assertions/ElementAssertions';
export * from './ui/assertions/PageAssertions';
export * from './ui/assertions/VisualAssertions';
export * from './ui/locators/LocatorResolver';
export * from './ui/locators/SmartLocator';

// API Exports
export * from './api/ApiHelper';
export * from './api/ApiRequestBuilder';
export * from './api/ApiResponseValidator';
export * from './api/AuthHelper';
export * from './api/graphql/GraphQLHelper';

// Data Readers
export * from './data-readers/CsvReader';
export * from './data-readers/DataReaderFactory';
export * from './data-readers/ExcelReader';
export * from './data-readers/JsonReader';
export * from './data-readers/YamlReader';

// Integrators & Reporters
export * from './integrators/EmailIntegrator';
export * from './integrators/JiraIntegrator';
export * from './integrators/TeamsIntegrator';
export * from './integrators/XrayIntegrator';
export * from './integrators/ZephyrIntegrator';
export * from './reporters/AllureReporterHelper';
export * from './reporters/CustomHtmlReporter';
export * from './reporters/JsonSummaryReporter';

// Utils
export * from './utils/CryptoUtil';
export * from './utils/DateUtil';
export * from './utils/FileUtil';
export * from './utils/Logger';
export * from './utils/RandomDataUtil';
export * from './utils/RetryUtil';
export * from './utils/SchemaValidator';
```

### 2.2. `src/config/ConfigManager.ts`

```typescript
import * as dotenv from 'dotenv';
import * as fs from 'fs-extra';
import * as path from 'path';
import * as yaml from 'js-yaml';
import { FrameworkConfig } from '../types/config.types';
import { Logger } from '../utils/Logger';

export class ConfigManager {
  private static instance: ConfigManager;
  private config: FrameworkConfig;

  private constructor() {
    dotenv.config();
    this.config = this.loadDefaultConfig();
    this.mergeEnvironmentConfig();
  }

  public static getInstance(): ConfigManager {
    if (!ConfigManager.instance) {
      ConfigManager.instance = new ConfigManager();
    }
    return ConfigManager.instance;
  }

  private loadDefaultConfig(): FrameworkConfig {
    return {
      env: process.env.TEST_ENV || 'qa',
      baseUrl: process.env.BASE_URL || 'http://localhost:3000',
      apiBaseUrl: process.env.API_BASE_URL || 'http://localhost:3000/api',
      browser: (process.env.BROWSER as any) || 'chromium',
      headless: process.env.HEADLESS !== 'false',
      timeout: Number(process.env.TIMEOUT) || 30000,
      navigationTimeout: Number(process.env.NAV_TIMEOUT) || 60000,
      retries: Number(process.env.RETRIES) || 1,
      workers: Number(process.env.WORKERS) || 2,
      viewport: {
        width: Number(process.env.VIEWPORT_WIDTH) || 1920,
        height: Number(process.env.VIEWPORT_HEIGHT) || 1080,
      },
      screenshotOnFailure: process.env.SCREENSHOT_ON_FAILURE !== 'false',
      videoRecording: (process.env.VIDEO_RECORDING as any) || 'retain-on-failure',
      traceRecording: (process.env.TRACE_RECORDING as any) || 'retain-on-failure',
      slowMo: Number(process.env.SLOW_MO) || 0,
      reportDir: process.env.REPORT_DIR || 'reports',
      custom: {},
    };
  }

  private mergeEnvironmentConfig(): void {
    const env = this.config.env;
    const possiblePaths = [
      path.resolve(process.cwd(), `config/${env}.json`),
      path.resolve(process.cwd(), `config/${env}.yaml`),
      path.resolve(process.cwd(), `config/${env}.yml`),
      path.resolve(process.cwd(), 'autox.config.json'),
    ];

    for (const filePath of possiblePaths) {
      if (fs.existsSync(filePath)) {
        try {
          const raw = fs.readFileSync(filePath, 'utf8');
          const parsed = filePath.endsWith('.json') ? JSON.parse(raw) : yaml.load(raw);
          this.config = { ...this.config, ...(parsed as Partial<FrameworkConfig>) };
          Logger.info(`Loaded configuration from: ${filePath}`);
        } catch (error) {
          Logger.error(`Failed to parse config file at ${filePath}: ${error}`);
        }
      }
    }
  }

  public getConfig(): FrameworkConfig {
    return this.config;
  }

  public get<K extends keyof FrameworkConfig>(key: K): FrameworkConfig[K] {
    return this.config[key];
  }

  public set<K extends keyof FrameworkConfig>(key: K, value: FrameworkConfig[K]): void {
    this.config[key] = value;
  }
}
```

### 2.3. `src/config/EnvironmentConfig.ts` & `src/config/PlaywrightConfigFactory.ts`

**`src/config/EnvironmentConfig.ts`**
```typescript
import { ConfigManager } from './ConfigManager';

export class EnvironmentConfig {
  public static getEnvName(): string {
    return ConfigManager.getInstance().get('env');
  }

  public static getBaseUrl(): string {
    return ConfigManager.getInstance().get('baseUrl');
  }

  public static getApiBaseUrl(): string {
    return ConfigManager.getInstance().get('apiBaseUrl');
  }

  public static getVariable(key: string, defaultValue = ''): string {
    return process.env[key] || defaultValue;
  }

  public static getRequiredVariable(key: string): string {
    const val = process.env[key];
    if (!val) {
      throw new Error(`Missing required environment variable: ${key}`);
    }
    return val;
  }
}
```

**`src/config/PlaywrightConfigFactory.ts`**
```typescript
import { PlaywrightTestConfig, devices } from '@playwright/test';
import { ConfigManager } from './ConfigManager';

export class PlaywrightConfigFactory {
  public static createConfig(overrides: Partial<PlaywrightTestConfig> = {}): PlaywrightTestConfig {
    const cfg = ConfigManager.getInstance().getConfig();

    const baseConfig: PlaywrightTestConfig = {
      timeout: cfg.timeout,
      retries: cfg.retries,
      workers: cfg.workers,
      outputDir: `${cfg.reportDir}/test-artifacts`,
      reporter: [
        ['list'],
        ['html', { outputFolder: `${cfg.reportDir}/playwright-html`, open: 'never' }],
        ['json', { outputFile: `${cfg.reportDir}/playwright-results.json` }],
      ],
      use: {
        baseURL: cfg.baseUrl,
        headless: cfg.headless,
        viewport: cfg.viewport,
        navigationTimeout: cfg.navigationTimeout,
        screenshot: cfg.screenshotOnFailure ? 'only-on-failure' : 'off',
        video: cfg.videoRecording,
        trace: cfg.traceRecording,
        launchOptions: {
          slowMo: cfg.slowMo,
        },
      },
      projects: [
        {
          name: 'chromium',
          use: { ...devices['Desktop Chrome'] },
        },
        {
          name: 'firefox',
          use: { ...devices['Desktop Firefox'] },
        },
        {
          name: 'webkit',
          use: { ...devices['Desktop Safari'] },
        },
      ],
    };

    return {
      ...baseConfig,
      ...overrides,
      use: {
        ...baseConfig.use,
        ...overrides.use,
      },
    };
  }
}
```

### 2.4. `src/context/ScenarioContext.ts`, `src/context/TestContext.ts`, `src/context/World.ts`

**`src/context/ScenarioContext.ts`**
```typescript
export class ScenarioContext {
  private store: Map<string, unknown> = new Map();

  public set<T>(key: string, value: T): void {
    this.store.set(key, value);
  }

  public get<T>(key: string): T | undefined {
    return this.store.get(key) as T | undefined;
  }

  public getRequired<T>(key: string): T {
    if (!this.store.has(key)) {
      throw new Error(`Key "${key}" not found in ScenarioContext.`);
    }
    return this.store.get(key) as T;
  }

  public has(key: string): boolean {
    return this.store.has(key);
  }

  public delete(key: string): boolean {
    return this.store.delete(key);
  }

  public clear(): void {
    this.store.clear();
  }
}
```

**`src/context/TestContext.ts`**
```typescript
import { Browser, BrowserContext, Page, APIRequestContext } from '@playwright/test';
import { ScenarioContext } from './ScenarioContext';

export class TestContext {
  private static instance: TestContext;
  private browser?: Browser;
  private browserContext?: BrowserContext;
  private page?: Page;
  private apiContext?: APIRequestContext;
  public readonly scenarioContext: ScenarioContext;

  private constructor() {
    this.scenarioContext = new ScenarioContext();
  }

  public static getInstance(): TestContext {
    if (!TestContext.instance) {
      TestContext.instance = new TestContext();
    }
    return TestContext.instance;
  }

  public setBrowser(browser: Browser): void {
    this.browser = browser;
  }

  public getBrowser(): Browser {
    if (!this.browser) throw new Error('Browser is not initialized in TestContext.');
    return this.browser;
  }

  public setBrowserContext(context: BrowserContext): void {
    this.browserContext = context;
  }

  public getBrowserContext(): BrowserContext {
    if (!this.browserContext) throw new Error('BrowserContext is not initialized in TestContext.');
    return this.browserContext;
  }

  public setPage(page: Page): void {
    this.page = page;
  }

  public getPage(): Page {
    if (!this.page) throw new Error('Page is not initialized in TestContext.');
    return this.page;
  }

  public setApiContext(apiContext: APIRequestContext): void {
    this.apiContext = apiContext;
  }

  public getApiContext(): APIRequestContext {
    if (!this.apiContext) throw new Error('APIRequestContext is not initialized in TestContext.');
    return this.apiContext;
  }

  public reset(): void {
    this.scenarioContext.clear();
    this.page = undefined;
    this.browserContext = undefined;
  }
}
```

**`src/context/World.ts`**
```typescript
import { World as CucumberWorld, IWorldOptions, setWorldConstructor } from '@cucumber/cucumber';
import { Browser, BrowserContext, Page, APIRequestContext } from '@playwright/test';
import { ScenarioContext } from './ScenarioContext';

export class CustomWorld extends CucumberWorld {
  public browser?: Browser;
  public context?: BrowserContext;
  public page?: Page;
  public apiContext?: APIRequestContext;
  public scenarioContext: ScenarioContext;

  constructor(options: IWorldOptions) {
    super(options);
    this.scenarioContext = new ScenarioContext();
  }
}

setWorldConstructor(CustomWorld);
```

### 2.5. `src/core/BasePage.ts`, `src/core/BaseTest.ts`, `src/core/HookManager.ts`, `src/core/PluginManager.ts`

**`src/core/BasePage.ts`**
```typescript
import { Page, Locator } from '@playwright/test';
import { ElementWrapper } from '../ui/ElementWrapper';
import { LocatorResolver } from '../ui/locators/LocatorResolver';
import { WaitActions } from '../ui/actions/WaitActions';
import { PageAssertions } from '../ui/assertions/PageAssertions';
import { ConfigManager } from '../config/ConfigManager';
import { Logger } from '../utils/Logger';

export abstract class BasePage {
  protected readonly page: Page;
  protected readonly waitActions: WaitActions;
  public readonly pageAssertions: PageAssertions;

  constructor(page: Page) {
    this.page = page;
    this.waitActions = new WaitActions(page);
    this.pageAssertions = new PageAssertions(page);
  }

  public async navigateTo(relativePath = '/'): Promise<void> {
    const baseUrl = ConfigManager.getInstance().get('baseUrl');
    const targetUrl = relativePath.startsWith('http')
      ? relativePath
      : `${baseUrl.replace(/\/$/, '')}/${relativePath.replace(/^\//, '')}`;
    Logger.info(`Navigating to URL: ${targetUrl}`);
    await this.page.goto(targetUrl, { waitUntil: 'domcontentloaded' });
  }

  public element(selectorOrLocator: string | Locator, description?: string): ElementWrapper {
    const locator =
      typeof selectorOrLocator === 'string'
        ? LocatorResolver.resolve(this.page, selectorOrLocator)
        : selectorOrLocator;
    return new ElementWrapper(this.page, locator, description || String(selectorOrLocator));
  }

  public async getTitle(): Promise<string> {
    return this.page.title();
  }

  public getCurrentUrl(): string {
    return this.page.url();
  }

  public async reload(): Promise<void> {
    Logger.info('Reloading current page');
    await this.page.reload({ waitUntil: 'domcontentloaded' });
  }

  public async waitForPageLoad(): Promise<void> {
    await this.waitActions.waitForNetworkIdle();
  }
}
```

**`src/core/BaseTest.ts`**
```typescript
import { test as base, expect } from '@playwright/test';
import { ApiHelper } from '../api/ApiHelper';
import { ConfigManager } from '../config/ConfigManager';

export type FrameworkFixtures = {
  apiHelper: ApiHelper;
  configManager: ConfigManager;
};

export const test = base.extend<FrameworkFixtures>({
  configManager: async ({}, use) => {
    await use(ConfigManager.getInstance());
  },
  apiHelper: async ({ request }, use) => {
    const helper = new ApiHelper(request);
    await use(helper);
  },
});

export { expect };
```

**`src/core/HookManager.ts`**
```typescript
import { BeforeAll, AfterAll, Before, After, Status, setDefaultTimeout } from '@cucumber/cucumber';
import { Browser } from '@playwright/test';
import { BrowserFactory } from '../driver/BrowserFactory';
import { ConfigManager } from '../config/ConfigManager';
import { CustomWorld } from '../context/World';
import { Logger } from '../utils/Logger';
import { PluginManager } from './PluginManager';
import * as fs from 'fs-extra';
import * as path from 'path';

let sharedBrowser: Browser;

setDefaultTimeout(ConfigManager.getInstance().get('timeout') || 60000);

BeforeAll(async function () {
  Logger.info('=== Starting Test Execution Suite ===');
  const config = ConfigManager.getInstance().getConfig();
  await fs.ensureDir(config.reportDir);
  sharedBrowser = await BrowserFactory.launchBrowser(config.browser, {
    headless: config.headless,
    slowMo: config.slowMo,
  });
  await PluginManager.getInstance().triggerHook('onSuiteStart');
});

Before(async function (this: CustomWorld, scenario) {
  Logger.info(`Starting Scenario: ${scenario.pickle.name}`);
  const config = ConfigManager.getInstance().getConfig();
  this.browser = sharedBrowser;
  this.context = await sharedBrowser.newContext({
    viewport: config.viewport,
    recordVideo:
      config.videoRecording !== 'off' ? { dir: `${config.reportDir}/videos/` } : undefined,
  });

  if (config.traceRecording !== 'off') {
    await this.context.tracing.start({ screenshots: true, snapshots: true });
  }

  this.page = await this.context.newPage();
  await PluginManager.getInstance().triggerHook('onScenarioStart', scenario);
});

After(async function (this: CustomWorld, scenario) {
  const config = ConfigManager.getInstance().getConfig();
  const safeName = scenario.pickle.name.replace(/[^a-zA-Z0-9_-]/g, '_');

  if (scenario.result?.status === Status.FAILED && this.page) {
    Logger.error(`Scenario Failed: ${scenario.pickle.name}`);
    if (config.screenshotOnFailure) {
      const screenshotPath = path.join(config.reportDir, 'screenshots', `${safeName}.png`);
      await fs.ensureDir(path.dirname(screenshotPath));
      const buffer = await this.page.screenshot({ path: screenshotPath, fullPage: true });
      this.attach(buffer, 'image/png');
    }
  }

  if (this.context && config.traceRecording !== 'off') {
    const shouldKeepTrace =
      config.traceRecording === 'on' ||
      (config.traceRecording === 'retain-on-failure' &&
        scenario.result?.status === Status.FAILED);
    if (shouldKeepTrace) {
      const tracePath = path.join(config.reportDir, 'traces', `${safeName}.zip`);
      await fs.ensureDir(path.dirname(tracePath));
      await this.context.tracing.stop({ path: tracePath });
    } else {
      await this.context.tracing.stop();
    }
  }

  await PluginManager.getInstance().triggerHook('onScenarioEnd', scenario);

  if (this.page) await this.page.close();
  if (this.context) await this.context.close();
});

AfterAll(async function () {
  await PluginManager.getInstance().triggerHook('onSuiteEnd');
  if (sharedBrowser) {
    await sharedBrowser.close();
  }
  Logger.info('=== Completed Test Execution Suite ===');
});
```

**`src/core/PluginManager.ts`**
```typescript
import { Logger } from '../utils/Logger';

export interface FrameworkPlugin {
  name: string;
  onSuiteStart?: () => Promise<void> | void;
  onSuiteEnd?: () => Promise<void> | void;
  onScenarioStart?: (scenario: unknown) => Promise<void> | void;
  onScenarioEnd?: (scenario: unknown) => Promise<void> | void;
}

export class PluginManager {
  private static instance: PluginManager;
  private plugins: FrameworkPlugin[] = [];

  private constructor() {}

  public static getInstance(): PluginManager {
    if (!PluginManager.instance) {
      PluginManager.instance = new PluginManager();
    }
    return PluginManager.instance;
  }

  public register(plugin: FrameworkPlugin): void {
    Logger.info(`Registering plugin: ${plugin.name}`);
    this.plugins.push(plugin);
  }

  public async triggerHook(
    hookName: keyof Omit<FrameworkPlugin, 'name'>,
    payload?: unknown,
  ): Promise<void> {
    for (const plugin of this.plugins) {
      const handler = plugin[hookName];
      if (typeof handler === 'function') {
        try {
          await handler(payload as never);
        } catch (err) {
          Logger.error(`Error executing hook "${hookName}" in plugin "${plugin.name}": ${err}`);
        }
      }
    }
  }
}
```

---

## Bước 3: Các Kiểu Dữ Liệu & Hằng Số

### 3.1. `src/constants/BrowserConstants.ts`, `FrameworkConstants.ts`, `HttpStatusCodes.ts`

**`src/constants/BrowserConstants.ts`**
```typescript
export enum BrowserTypeEnum {
  CHROMIUM = 'chromium',
  FIREFOX = 'firefox',
  WEBKIT = 'webkit',
  CHROME = 'chrome',
  EDGE = 'msedge',
}

export const DEFAULT_VIEWPORT = {
  WIDTH: 1920,
  HEIGHT: 1080,
};
```

**`src/constants/FrameworkConstants.ts`**
```typescript
export const FRAMEWORK_NAME = 'hungtran-x-qe';
export const PACKAGE_NAME = 'autoX-node';
export const DEFAULT_TIMEOUT = 30000;
export const DEFAULT_POLLING_INTERVAL = 500;
export const DEFAULT_RETRY_COUNT = 3;
export const DEFAULT_REPORT_DIR = 'reports';
export const DEFAULT_LOG_DIR = 'logs';
```

**`src/constants/HttpStatusCodes.ts`**
```typescript
export enum HttpStatusCodes {
  OK = 200,
  CREATED = 201,
  ACCEPTED = 202,
  NO_CONTENT = 204,
  BAD_REQUEST = 400,
  UNAUTHORIZED = 401,
  FORBIDDEN = 403,
  NOT_FOUND = 404,
  METHOD_NOT_ALLOWED = 405,
  CONFLICT = 409,
  UNPROCESSABLE_ENTITY = 422,
  TOO_MANY_REQUESTS = 429,
  INTERNAL_SERVER_ERROR = 500,
  BAD_GATEWAY = 502,
  SERVICE_UNAVAILABLE = 503,
  GATEWAY_TIMEOUT = 504,
}
```

### 3.2. `src/types/config.types.ts`, `api.types.ts`, `ui.types.ts`, `reporter.types.ts`

**`src/types/config.types.ts`**
```typescript
export type SupportedBrowser = 'chromium' | 'firefox' | 'webkit' | 'chrome' | 'msedge';
export type ArtifactMode = 'on' | 'off' | 'retain-on-failure' | 'on-first-retry';

export interface ViewportConfig {
  width: number;
  height: number;
}

export interface FrameworkConfig {
  env: string;
  baseUrl: string;
  apiBaseUrl: string;
  browser: SupportedBrowser;
  headless: boolean;
  timeout: number;
  navigationTimeout: number;
  retries: number;
  workers: number;
  viewport: ViewportConfig;
  screenshotOnFailure: boolean;
  videoRecording: ArtifactMode;
  traceRecording: ArtifactMode;
  slowMo: number;
  reportDir: string;
  custom: Record<string, unknown>;
}
```

**`src/types/api.types.ts`**
```typescript
export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'HEAD' | 'OPTIONS';

export interface ApiRequestOptions {
  headers?: Record<string, string>;
  params?: Record<string, string | number | boolean>;
  data?: unknown;
  form?: Record<string, string | number | boolean>;
  multipart?: Record<string, unknown>;
  timeout?: number;
  failOnStatusCode?: boolean;
}

export interface ApiResponseWrapper<T = unknown> {
  status: number;
  statusText: string;
  headers: Record<string, string>;
  body: T;
  rawText: string;
  responseTimeMs: number;
}

export interface GraphQLPayload {
  query: string;
  variables?: Record<string, unknown>;
  operationName?: string;
}
```

**`src/types/ui.types.ts`**
```typescript
export type LocatorStrategy =
  | 'css'
  | 'xpath'
  | 'text'
  | 'role'
  | 'testid'
  | 'label'
  | 'placeholder'
  | 'alt';

export interface ClickOptions {
  button?: 'left' | 'right' | 'middle';
  clickCount?: number;
  delay?: number;
  force?: boolean;
  timeout?: number;
}

export interface TypeOptions {
  delay?: number;
  clearBefore?: boolean;
  pressEnter?: boolean;
  timeout?: number;
}

export interface VisualCompareOptions {
  threshold?: number;
  maxDiffPixels?: number;
  maxDiffPixelRatio?: number;
  fullPage?: boolean;
  updateBaseline?: boolean;
}
```

**`src/types/reporter.types.ts`**
```typescript
export interface TestCaseResult {
  id: string;
  name: string;
  suite: string;
  status: 'PASSED' | 'FAILED' | 'SKIPPED' | 'PENDING';
  durationMs: number;
  errorMessage?: string;
  stackTrace?: string;
  screenshotPath?: string;
  tags?: string[];
}

export interface ExecutionSummary {
  projectName: string;
  environment: string;
  startTime: string;
  endTime: string;
  totalDurationMs: number;
  totalTests: number;
  passed: number;
  failed: number;
  skipped: number;
  passRate: number;
  results: TestCaseResult[];
}
```

---

## Bước 4: CLI & Hệ Thống Tự Động Khởi Tạo

### 4.1. `src/cli/index.ts`

```typescript
#!/usr/bin/env node
import { Command } from 'commander';
import { registerCreateCommand } from './commands/create';
import { registerRunCommand } from './commands/run';

const program = new Command();

program
  .name('autox')
  .description('CLI tool for HUNGTRAN X-QE Automation Framework (autoX-node)')
  .version('1.0.44');

registerCreateCommand(program);
registerRunCommand(program);

program.parse(process.argv);
```

### 4.2. `src/cli/commands/create.ts`

```typescript
import { Command } from 'commander';
import * as inquirer from 'inquirer';
import * as fs from 'fs-extra';
import * as path from 'path';
import chalk from 'chalk';

export function registerCreateCommand(program: Command): void {
  program
    .command('create [projectName]')
    .description('Scaffold a new HUNGTRAN X-QE automation project')
    .action(async (projectName?: string) => {
      const answers = await inquirer.prompt([
        {
          type: 'input',
          name: 'name',
          message: 'Enter project name:',
          default: projectName || 'my-hungtran-x-qe-project',
          when: !projectName,
        },
        {
          type: 'list',
          name: 'runner',
          message: 'Choose test runner style:',
          choices: ['Playwright Test', 'Cucumber BDD'],
          default: 'Playwright Test',
        },
        {
          type: 'input',
          name: 'baseUrl',
          message: 'Enter default application Base URL:',
          default: 'https://example.com',
        },
      ]);

      const finalName = projectName || answers.name;
      const targetDir = path.resolve(process.cwd(), finalName);

      if (fs.existsSync(targetDir)) {
        console.log(chalk.red(`Directory ${finalName} already exists!`));
        process.exit(1);
      }

      console.log(chalk.cyan(`Creating new automation project in ${targetDir}...`));

      await fs.ensureDir(path.join(targetDir, 'config'));
      await fs.ensureDir(path.join(targetDir, 'tests'));
      await fs.ensureDir(path.join(targetDir, 'pages'));
      await fs.ensureDir(path.join(targetDir, 'data'));

      const projectPkg = {
        name: finalName,
        version: '1.0.0',
        scripts: {
          test:
            answers.runner === 'Cucumber BDD'
              ? 'npx cucumber-js'
              : 'npx playwright test',
        },
        dependencies: {
          'autoX-node': '^1.0.44',
          '@playwright/test': '^1.42.1',
          typescript: '^5.3.3',
        },
      };

      await fs.writeJson(path.join(targetDir, 'package.json'), projectPkg, { spaces: 2 });
      await fs.writeJson(
        path.join(targetDir, 'config', 'qa.json'),
        {
          env: 'qa',
          baseUrl: answers.baseUrl,
          browser: 'chromium',
          headless: true,
        },
        { spaces: 2 },
      );

      console.log(chalk.green(`\nProject "${finalName}" created successfully!`));
      console.log(chalk.yellow(`Next steps:\n  cd ${finalName}\n  npm install\n  npm test`));
    });
}
```

### 4.3. `src/cli/commands/run.ts`

```typescript
import { Command } from 'commander';
import { execSync } from 'child_process';
import chalk from 'chalk';

export function registerRunCommand(program: Command): void {
  program
    .command('run')
    .description('Execute automation tests with framework environment overrides')
    .option('-e, --env <env>', 'Target environment (dev, qa, staging, prod)', 'qa')
    .option('-b, --browser <browser>', 'Browser (chromium, firefox, webkit)', 'chromium')
    .option('--headed', 'Run browser in headed mode', false)
    .option('-t, --tags <tags>', 'Cucumber tag expression')
    .option('--runner <runner>', 'Test runner: playwright or cucumber', 'playwright')
    .action((options) => {
      process.env.TEST_ENV = options.env;
      process.env.BROWSER = options.browser;
      process.env.HEADLESS = options.headed ? 'false' : 'true';

      console.log(
        chalk.cyan(
          `Running tests [Runner: ${options.runner} | Env: ${options.env} | Browser: ${options.browser}]`,
        ),
      );

      try {
        if (options.runner === 'cucumber') {
          const tagArg = options.tags ? `--tags "${options.tags}"` : '';
          execSync(`npx cucumber-js ${tagArg}`, { stdio: 'inherit', env: process.env });
        } else {
          const grepArg = options.tags ? `--grep "${options.tags}"` : '';
          execSync(`npx playwright test --project=${options.browser} ${grepArg}`, {
            stdio: 'inherit',
            env: process.env,
          });
        }
      } catch (err) {
        console.error(chalk.red('Test execution failed.'));
        process.exit(1);
      }
    });
}
```

---

## Bước 5: Giao Diện Người Dùng & Tương Tác Trình Duyệt

### 5.1. `src/driver/BrowserFactory.ts`, `DeviceEmulator.ts`, `PageManager.ts`

**`src/driver/BrowserFactory.ts`**
```typescript
import { chromium, firefox, webkit, Browser, LaunchOptions } from '@playwright/test';
import { SupportedBrowser } from '../types/config.types';
import { Logger } from '../utils/Logger';

export class BrowserFactory {
  public static async launchBrowser(
    browserType: SupportedBrowser = 'chromium',
    options: LaunchOptions = {},
  ): Promise<Browser> {
    Logger.info(`Launching browser: ${browserType} (headless: ${options.headless ?? true})`);

    switch (browserType.toLowerCase()) {
      case 'firefox':
        return firefox.launch(options);
      case 'webkit':
        return webkit.launch(options);
      case 'chrome':
        return chromium.launch({ ...options, channel: 'chrome' });
      case 'msedge':
        return chromium.launch({ ...options, channel: 'msedge' });
      case 'chromium':
      default:
        return chromium.launch(options);
    }
  }
}
```

**`src/driver/DeviceEmulator.ts`**
```typescript
import { devices, BrowserContextOptions } from '@playwright/test';

export class DeviceEmulator {
  public static getDeviceDescriptor(deviceName: string): BrowserContextOptions {
    const descriptor = devices[deviceName];
    if (!descriptor) {
      throw new Error(
        `Device "${deviceName}" is not recognized by Playwright. Example valid names: "iPhone 14", "Pixel 7", "iPad Pro 11".`,
      );
    }
    return descriptor;
  }
}
```

**`src/driver/PageManager.ts`**
```typescript
import { BrowserContext, Page } from '@playwright/test';
import { Logger } from '../utils/Logger';

export class PageManager {
  private context: BrowserContext;
  private pages: Page[] = [];
  private activePageIndex = 0;

  constructor(context: BrowserContext, initialPage?: Page) {
    this.context = context;
    if (initialPage) {
      this.pages.push(initialPage);
    }

    this.context.on('page', (newPage) => {
      Logger.info('New tab/popup page detected and registered.');
      this.pages.push(newPage);
      this.activePageIndex = this.pages.length - 1;
    });
  }

  public getActivePage(): Page {
    if (this.pages.length === 0) {
      throw new Error('No open pages available in PageManager.');
    }
    return this.pages[this.activePageIndex];
  }

  public async openNewTab(url?: string): Promise<Page> {
    const page = await this.context.newPage();
    if (url) {
      await page.goto(url);
    }
    return page;
  }

  public async switchToTab(index: number): Promise<Page> {
    if (index < 0 || index >= this.pages.length) {
      throw new Error(`Invalid tab index: ${index}. Open tabs count: ${this.pages.length}`);
    }
    this.activePageIndex = index;
    const targetPage = this.pages[index];
    await targetPage.bringToFront();
    return targetPage;
  }

  public async closeCurrentTab(): Promise<void> {
    const current = this.getActivePage();
    await current.close();
    this.pages.splice(this.activePageIndex, 1);
    this.activePageIndex = Math.max(0, this.pages.length - 1);
  }
}
```

### 5.2. `src/ui/locators/LocatorResolver.ts` & `SmartLocator.ts`

**`src/ui/locators/LocatorResolver.ts`**
```typescript
import { Page, Locator } from '@playwright/test';

export class LocatorResolver {
  public static resolve(page: Page, selector: string): Locator {
    if (selector.startsWith('xpath=') || selector.startsWith('//') || selector.startsWith('(//')) {
      return page.locator(selector);
    }
    if (selector.startsWith('text=')) {
      return page.getByText(selector.replace(/^text=/, ''));
    }
    if (selector.startsWith('testid=')) {
      return page.getByTestId(selector.replace(/^testid=/, ''));
    }
    if (selector.startsWith('label=')) {
      return page.getByLabel(selector.replace(/^label=/, ''));
    }
    if (selector.startsWith('placeholder=')) {
      return page.getByPlaceholder(selector.replace(/^placeholder=/, ''));
    }
    if (selector.startsWith('alt=')) {
      return page.getByAltText(selector.replace(/^alt=/, ''));
    }
    if (selector.startsWith('role=')) {
      const raw = selector.replace(/^role=/, '');
      const [rolePart, namePart] = raw.split('::');
      return namePart
        ? page.getByRole(rolePart.trim() as any, { name: namePart.trim() })
        : page.getByRole(rolePart.trim() as any);
    }
    return page.locator(selector);
  }
}
```

**`src/ui/locators/SmartLocator.ts`**
```typescript
import { Page, Locator } from '@playwright/test';
import { LocatorResolver } from './LocatorResolver';
import { Logger } from '../../utils/Logger';

export class SmartLocator {
  private page: Page;
  private selectors: string[];
  private description: string;

  constructor(page: Page, selectors: string[], description = 'SmartElement') {
    if (!selectors || selectors.length === 0) {
      throw new Error('SmartLocator requires at least one selector.');
    }
    this.page = page;
    this.selectors = selectors;
    this.description = description;
  }

  public async find(timeoutPerSelector = 3000): Promise<Locator> {
    for (let i = 0; i < this.selectors.length; i++) {
      const selector = this.selectors[i];
      const locator = LocatorResolver.resolve(this.page, selector).first();
      try {
        await locator.waitFor({ state: 'attached', timeout: timeoutPerSelector });
        if (i > 0) {
          Logger.warn(
            `[Self-Healing] Primary locator failed for "${this.description}". Resolved using fallback #${i}: ${selector}`,
          );
        }
        return locator;
      } catch {
        // Continue to next fallback selector
      }
    }
    throw new Error(
      `Unable to locate "${this.description}" using any of the provided selectors: ${JSON.stringify(this.selectors)}`,
    );
  }
}
```

### 5.3. Các Lớp Hành Động (`src/ui/actions/*`)

**`src/ui/actions/ClickActions.ts`**
```typescript
import { Locator } from '@playwright/test';
import { ClickOptions } from '../../types/ui.types';
import { Logger } from '../../utils/Logger';

export class ClickActions {
  public static async click(locator: Locator, description: string, options?: ClickOptions): Promise<void> {
    Logger.info(`Clicking on [${description}]`);
    await locator.click(options);
  }

  public static async doubleClick(locator: Locator, description: string, options?: ClickOptions): Promise<void> {
    Logger.info(`Double clicking on [${description}]`);
    await locator.dblclick(options);
  }

  public static async rightClick(locator: Locator, description: string): Promise<void> {
    Logger.info(`Right clicking on [${description}]`);
    await locator.click({ button: 'right' });
  }

  public static async forceClick(locator: Locator, description: string): Promise<void> {
    Logger.info(`Force clicking on [${description}]`);
    await locator.click({ force: true });
  }

  public static async hover(locator: Locator, description: string): Promise<void> {
    Logger.info(`Hovering over [${description}]`);
    await locator.hover();
  }
}
```

**`src/ui/actions/InputActions.ts`**
```typescript
import { Locator } from '@playwright/test';
import { TypeOptions } from '../../types/ui.types';
import { Logger } from '../../utils/Logger';

export class InputActions {
  public static async fill(locator: Locator, value: string, description: string, maskLog = false): Promise<void> {
    const loggedVal = maskLog ? '********' : value;
    Logger.info(`Filling [${description}] with value: "${loggedVal}"`);
    await locator.fill(value);
  }

  public static async typeSequentially(
    locator: Locator,
    value: string,
    description: string,
    options?: TypeOptions,
  ): Promise<void> {
    Logger.info(`Typing into [${description}]`);
    if (options?.clearBefore) {
      await locator.clear();
    }
    await locator.pressSequentially(value, { delay: options?.delay ?? 50 });
    if (options?.pressEnter) {
      await locator.press('Enter');
    }
  }

  public static async clear(locator: Locator, description: string): Promise<void> {
    Logger.info(`Clearing [${description}]`);
    await locator.clear();
  }

  public static async check(locator: Locator, description: string): Promise<void> {
    Logger.info(`Checking checkbox/radio [${description}]`);
    await locator.check();
  }

  public static async uncheck(locator: Locator, description: string): Promise<void> {
    Logger.info(`Unchecking checkbox [${description}]`);
    await locator.uncheck();
  }

  public static async uploadFile(locator: Locator, filePaths: string | string[], description: string): Promise<void> {
    Logger.info(`Uploading file(s) to [${description}]: ${JSON.stringify(filePaths)}`);
    await locator.setInputFiles(filePaths);
  }
}
```

**`src/ui/actions/DropdownActions.ts`**
```typescript
import { Locator } from '@playwright/test';
import { Logger } from '../../utils/Logger';

export class DropdownActions {
  public static async selectByValue(locator: Locator, value: string, description: string): Promise<void> {
    Logger.info(`Selecting value "${value}" in dropdown [${description}]`);
    await locator.selectOption({ value });
  }

  public static async selectByLabel(locator: Locator, label: string, description: string): Promise<void> {
    Logger.info(`Selecting label "${label}" in dropdown [${description}]`);
    await locator.selectOption({ label });
  }

  public static async selectByIndex(locator: Locator, index: number, description: string): Promise<void> {
    Logger.info(`Selecting index ${index} in dropdown [${description}]`);
    await locator.selectOption({ index });
  }
}
```

**`src/ui/actions/FrameActions.ts`**
```typescript
import { Page, FrameLocator } from '@playwright/test';

export class FrameActions {
  public static getFrameLocator(page: Page, frameSelector: string): FrameLocator {
    return page.frameLocator(frameSelector);
  }

  public static getNestedFrameLocator(page: Page, frameSelectors: string[]): FrameLocator {
    if (frameSelectors.length === 0) {
      throw new Error('At least one frame selector is required.');
    }
    let current = page.frameLocator(frameSelectors[0]);
    for (let i = 1; i < frameSelectors.length; i++) {
      current = current.frameLocator(frameSelectors[i]);
    }
    return current;
  }
}
```

**`src/ui/actions/KeyboardMouseActions.ts`**
```typescript
import { Page, Locator } from '@playwright/test';
import { Logger } from '../../utils/Logger';

export class KeyboardMouseActions {
  public static async pressKey(page: Page, key: string): Promise<void> {
    Logger.info(`Pressing keyboard key: ${key}`);
    await page.keyboard.press(key);
  }

  public static async dragAndDrop(source: Locator, target: Locator, description = 'element'): Promise<void> {
    Logger.info(`Dragging and dropping [${description}]`);
    await source.dragTo(target);
  }

  public static async scrollIntoView(locator: Locator, description: string): Promise<void> {
    Logger.info(`Scrolling [${description}] into view`);
    await locator.scrollIntoViewIfNeeded();
  }
}
```

**`src/ui/actions/WaitActions.ts`**
```typescript
import { Page, Locator } from '@playwright/test';

export class WaitActions {
  private page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  public async waitForVisible(locator: Locator, timeout?: number): Promise<void> {
    await locator.waitFor({ state: 'visible', timeout });
  }

  public async waitForHidden(locator: Locator, timeout?: number): Promise<void> {
    await locator.waitFor({ state: 'hidden', timeout });
  }

  public async waitForNetworkIdle(timeout?: number): Promise<void> {
    await this.page.waitForLoadState('networkidle', { timeout });
  }

  public async waitForUrlContains(substring: string, timeout?: number): Promise<void> {
    await this.page.waitForURL((url) => url.href.includes(substring), { timeout });
  }

  public async sleep(ms: number): Promise<void> {
    await this.page.waitForTimeout(ms);
  }
}
```

### 5.4. Các Lớp Kiểm Tra & `ElementWrapper` (`src/ui/assertions/*`, `src/ui/ElementWrapper.ts`)

**`src/ui/assertions/ElementAssertions.ts`**
```typescript
import { Locator, expect } from '@playwright/test';

export class ElementAssertions {
  public static async toBeVisible(locator: Locator, timeout?: number): Promise<void> {
    await expect(locator).toBeVisible({ timeout });
  }

  public static async toBeHidden(locator: Locator, timeout?: number): Promise<void> {
    await expect(locator).toBeHidden({ timeout });
  }

  public static async toHaveText(locator: Locator, expected: string | RegExp, timeout?: number): Promise<void> {
    await expect(locator).toHaveText(expected, { timeout });
  }

  public static async toContainText(locator: Locator, expected: string | RegExp, timeout?: number): Promise<void> {
    await expect(locator).toContainText(expected, { timeout });
  }

  public static async toHaveValue(locator: Locator, expected: string | RegExp, timeout?: number): Promise<void> {
    await expect(locator).toHaveValue(expected, { timeout });
  }

  public static async toBeEnabled(locator: Locator, timeout?: number): Promise<void> {
    await expect(locator).toBeEnabled({ timeout });
  }

  public static async toBeDisabled(locator: Locator, timeout?: number): Promise<void> {
    await expect(locator).toBeDisabled({ timeout });
  }

  public static async toHaveAttribute(
    locator: Locator,
    name: string,
    value: string | RegExp,
    timeout?: number,
  ): Promise<void> {
    await expect(locator).toHaveAttribute(name, value, { timeout });
  }
}
```

**`src/ui/assertions/PageAssertions.ts`**
```typescript
import { Page, expect } from '@playwright/test';

export class PageAssertions {
  private page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  public async toHaveTitle(expected: string | RegExp, timeout?: number): Promise<void> {
    await expect(this.page).toHaveTitle(expected, { timeout });
  }

  public async toHaveUrl(expected: string | RegExp, timeout?: number): Promise<void> {
    await expect(this.page).toHaveURL(expected, { timeout });
  }
}
```

**`src/ui/assertions/VisualAssertions.ts`**
```typescript
import { Page, Locator, expect } from '@playwright/test';
import * as fs from 'fs-extra';
import * as path from 'path';
import { PNG } from 'pngjs';
import pixelmatch from 'pixelmatch';
import { VisualCompareOptions } from '../../types/ui.types';
import { Logger } from '../../utils/Logger';

export class VisualAssertions {
  public static async matchPlaywrightSnapshot(
    target: Page | Locator,
    snapshotName: string,
    options?: VisualCompareOptions,
  ): Promise<void> {
    await expect(target).toHaveScreenshot(snapshotName, {
      threshold: options?.threshold ?? 0.2,
      maxDiffPixels: options?.maxDiffPixels,
      maxDiffPixelRatio: options?.maxDiffPixelRatio,
    });
  }

  public static async comparePngBuffers(
    baselinePath: string,
    actualBuffer: Buffer,
    diffOutputPath: string,
    threshold = 0.1,
  ): Promise<{ diffPixels: number; mismatchPercentage: number }> {
    if (!fs.existsSync(baselinePath)) {
      await fs.ensureDir(path.dirname(baselinePath));
      await fs.writeFile(baselinePath, actualBuffer);
      Logger.info(`Baseline image created at: ${baselinePath}`);
      return { diffPixels: 0, mismatchPercentage: 0 };
    }

    const baselineImg = PNG.sync.read(await fs.readFile(baselinePath));
    const actualImg = PNG.sync.read(actualBuffer);

    if (baselineImg.width !== actualImg.width || baselineImg.height !== actualImg.height) {
      throw new Error(
        `Image dimensions mismatch: baseline (${baselineImg.width}x${baselineImg.height}) vs actual (${actualImg.width}x${actualImg.height})`,
      );
    }

    const { width, height } = baselineImg;
    const diff = new PNG({ width, height });

    const diffPixels = pixelmatch(baselineImg.data, actualImg.data, diff.data, width, height, {
      threshold,
    });

    const mismatchPercentage = (diffPixels / (width * height)) * 100;

    if (diffPixels > 0) {
      await fs.ensureDir(path.dirname(diffOutputPath));
      await fs.writeFile(diffOutputPath, PNG.sync.write(diff));
    }

    return { diffPixels, mismatchPercentage };
  }
}
```

**`src/ui/ElementWrapper.ts`**
```typescript
import { Page, Locator } from '@playwright/test';
import { ClickActions } from './actions/ClickActions';
import { InputActions } from './actions/InputActions';
import { DropdownActions } from './actions/DropdownActions';
import { ElementAssertions } from './assertions/ElementAssertions';
import { ClickOptions, TypeOptions } from '../types/ui.types';

export class ElementWrapper {
  private readonly page: Page;
  private readonly locator: Locator;
  private readonly description: string;

  constructor(page: Page, locator: Locator, description: string) {
    this.page = page;
    this.locator = locator;
    this.description = description;
  }

  public getLocator(): Locator {
    return this.locator;
  }

  public async click(options?: ClickOptions): Promise<void> {
    await ClickActions.click(this.locator, this.description, options);
  }

  public async doubleClick(options?: ClickOptions): Promise<void> {
    await ClickActions.doubleClick(this.locator, this.description, options);
  }

  public async rightClick(): Promise<void> {
    await ClickActions.rightClick(this.locator, this.description);
  }

  public async hover(): Promise<void> {
    await ClickActions.hover(this.locator, this.description);
  }

  public async fill(value: string, maskLog = false): Promise<void> {
    await InputActions.fill(this.locator, value, this.description, maskLog);
  }

  public async type(value: string, options?: TypeOptions): Promise<void> {
    await InputActions.typeSequentially(this.locator, value, this.description, options);
  }

  public async clear(): Promise<void> {
    await InputActions.clear(this.locator, this.description);
  }

  public async check(): Promise<void> {
    await InputActions.check(this.locator, this.description);
  }

  public async uncheck(): Promise<void> {
    await InputActions.uncheck(this.locator, this.description);
  }

  public async selectByValue(value: string): Promise<void> {
    await DropdownActions.selectByValue(this.locator, value, this.description);
  }

  public async selectByLabel(label: string): Promise<void> {
    await DropdownActions.selectByLabel(this.locator, label, this.description);
  }

  public async getText(): Promise<string> {
    return (await this.locator.textContent()) || '';
  }

  public async getInputValue(): Promise<string> {
    return this.locator.inputValue();
  }

  public async getAttribute(name: string): Promise<string | null> {
    return this.locator.getAttribute(name);
  }

  public async isVisible(): Promise<boolean> {
    return this.locator.isVisible();
  }

  public async assertVisible(timeout?: number): Promise<void> {
    await ElementAssertions.toBeVisible(this.locator, timeout);
  }

  public async assertHidden(timeout?: number): Promise<void> {
    await ElementAssertions.toBeHidden(this.locator, timeout);
  }

  public async assertText(expected: string | RegExp, timeout?: number): Promise<void> {
    await ElementAssertions.toHaveText(this.locator, expected, timeout);
  }

  public async assertContainsText(expected: string | RegExp, timeout?: number): Promise<void> {
    await ElementAssertions.toContainText(this.locator, expected, timeout);
  }
}
```

---

## Bước 6: Lớp Tích Hợp API & GraphQL

### 6.1. `src/api/ApiRequestBuilder.ts`, `ApiHelper.ts`, `ApiResponseValidator.ts`, `AuthHelper.ts`

**`src/api/ApiRequestBuilder.ts`**
```typescript
import { ApiRequestOptions, HttpMethod } from '../types/api.types';

export class ApiRequestBuilder {
  private method: HttpMethod = 'GET';
  private endpoint = '';
  private options: ApiRequestOptions = {
    headers: {},
    params: {},
  };

  public setMethod(method: HttpMethod): this {
    this.method = method;
    return this;
  }

  public setEndpoint(endpoint: string): this {
    this.endpoint = endpoint;
    return this;
  }

  public addHeader(key: string, value: string): this {
    this.options.headers = { ...this.options.headers, [key]: value };
    return this;
  }

  public setHeaders(headers: Record<string, string>): this {
    this.options.headers = { ...this.options.headers, ...headers };
    return this;
  }

  public setBearerToken(token: string): this {
    return this.addHeader('Authorization', `Bearer ${token}`);
  }

  public addQueryParam(key: string, value: string | number | boolean): this {
    this.options.params = { ...this.options.params, [key]: value };
    return this;
  }

  public setQueryParams(params: Record<string, string | number | boolean>): this {
    this.options.params = { ...this.options.params, ...params };
    return this;
  }

  public setJsonBody(data: unknown): this {
    this.addHeader('Content-Type', 'application/json');
    this.options.data = data;
    return this;
  }

  public setTimeout(timeoutMs: number): this {
    this.options.timeout = timeoutMs;
    return this;
  }

  public build(): { method: HttpMethod; endpoint: string; options: ApiRequestOptions } {
    return {
      method: this.method,
      endpoint: this.endpoint,
      options: this.options,
    };
  }
}
```

**`src/api/ApiHelper.ts`**
```typescript
import { APIRequestContext } from '@playwright/test';
import { ApiRequestOptions, ApiResponseWrapper, HttpMethod } from '../types/api.types';
import { ConfigManager } from '../config/ConfigManager';
import { Logger } from '../utils/Logger';

export class ApiHelper {
  private requestContext: APIRequestContext;
  private defaultHeaders: Record<string, string> = {};

  constructor(requestContext: APIRequestContext) {
    this.requestContext = requestContext;
  }

  public setDefaultHeader(key: string, value: string): void {
    this.defaultHeaders[key] = value;
  }

  public setBearerToken(token: string): void {
    this.defaultHeaders['Authorization'] = `Bearer ${token}`;
  }

  public async sendRequest<T = unknown>(
    method: HttpMethod,
    endpoint: string,
    options: ApiRequestOptions = {},
  ): Promise<ApiResponseWrapper<T>> {
    const apiBaseUrl = ConfigManager.getInstance().get('apiBaseUrl');
    const url = endpoint.startsWith('http')
      ? endpoint
      : `${apiBaseUrl.replace(/\/$/, '')}/${endpoint.replace(/^\//, '')}`;

    const mergedHeaders = { ...this.defaultHeaders, ...(options.headers || {}) };
    Logger.info(`[API ${method}] -> ${url}`);

    const startTime = Date.now();
    const response = await this.requestContext.fetch(url, {
      method,
      headers: mergedHeaders,
      params: options.params,
      data: options.data,
      form: options.form,
      timeout: options.timeout,
      failOnStatusCode: options.failOnStatusCode ?? false,
    });
    const responseTimeMs = Date.now() - startTime;

    const rawText = await response.text();
    let parsedBody: unknown = rawText;
    try {
      parsedBody = JSON.parse(rawText);
    } catch {
      // Non-JSON response body
    }

    Logger.info(`[API ${method}] <- Status: ${response.status()} (${responseTimeMs}ms)`);

    return {
      status: response.status(),
      statusText: response.statusText(),
      headers: response.headers(),
      body: parsedBody as T,
      rawText,
      responseTimeMs,
    };
  }

  public get<T = unknown>(endpoint: string, options?: ApiRequestOptions): Promise<ApiResponseWrapper<T>> {
    return this.sendRequest<T>('GET', endpoint, options);
  }

  public post<T = unknown>(endpoint: string, options?: ApiRequestOptions): Promise<ApiResponseWrapper<T>> {
    return this.sendRequest<T>('POST', endpoint, options);
  }

  public put<T = unknown>(endpoint: string, options?: ApiRequestOptions): Promise<ApiResponseWrapper<T>> {
    return this.sendRequest<T>('PUT', endpoint, options);
  }

  public patch<T = unknown>(endpoint: string, options?: ApiRequestOptions): Promise<ApiResponseWrapper<T>> {
    return this.sendRequest<T>('PATCH', endpoint, options);
  }

  public delete<T = unknown>(endpoint: string, options?: ApiRequestOptions): Promise<ApiResponseWrapper<T>> {
    return this.sendRequest<T>('DELETE', endpoint, options);
  }
}
```

**`src/api/ApiResponseValidator.ts`**
```typescript
import { expect } from '@playwright/test';
import { ApiResponseWrapper } from '../types/api.types';
import { SchemaValidator } from '../utils/SchemaValidator';
import * as _ from 'lodash';

export class ApiResponseValidator {
  public static assertStatusCode(response: ApiResponseWrapper, expectedStatus: number): void {
    expect(
      response.status,
      `Expected status ${expectedStatus} but got ${response.status}. Body: ${response.rawText}`,
    ).toBe(expectedStatus);
  }

  public static assertResponseTimeBelow(response: ApiResponseWrapper, maxMs: number): void {
    expect(response.responseTimeMs).toBeLessThanOrEqual(maxMs);
  }

  public static assertJsonPathEquals(
    response: ApiResponseWrapper,
    jsonPath: string,
    expectedValue: unknown,
  ): void {
    const actual = _.get(response.body, jsonPath);
    expect(actual).toEqual(expectedValue);
  }

  public static assertJsonSchema(response: ApiResponseWrapper, schema: object): void {
    const result = SchemaValidator.validate(schema, response.body);
    expect(result.valid, `JSON Schema validation failed: ${JSON.stringify(result.errors)}`).toBe(
      true,
    );
  }
}
```

**`src/api/AuthHelper.ts`**
```typescript
import { ApiHelper } from './ApiHelper';

export class AuthHelper {
  public static encodeBasicAuth(username: string, password: string): string {
    const token = Buffer.from(`${username}:${password}`).toString('base64');
    return `Basic ${token}`;
  }

  public static async fetchOAuth2ClientCredentialsToken(
    apiHelper: ApiHelper,
    tokenUrl: string,
    clientId: string,
    clientSecret: string,
    scope?: string,
  ): Promise<string> {
    const form: Record<string, string> = {
      grant_type: 'client_credentials',
      client_id: clientId,
      client_secret: clientSecret,
    };
    if (scope) {
      form.scope = scope;
    }

    const res = await apiHelper.post<{ access_token: string }>(tokenUrl, { form });
    if (res.status >= 400 || !res.body?.access_token) {
      throw new Error(`Failed to obtain OAuth2 token: ${res.status} - ${res.rawText}`);
    }
    return res.body.access_token;
  }
}
```

### 6.2. `src/api/graphql/GraphQLHelper.ts`

```typescript
import { ApiHelper } from '../ApiHelper';
import { ApiResponseWrapper, GraphQLPayload } from '../../types/api.types';

export class GraphQLHelper {
  private apiHelper: ApiHelper;
  private graphqlEndpoint: string;

  constructor(apiHelper: ApiHelper, graphqlEndpoint = '/graphql') {
    this.apiHelper = apiHelper;
    this.graphqlEndpoint = graphqlEndpoint;
  }

  public async executeQuery<T = unknown>(
    query: string,
    variables?: Record<string, unknown>,
    operationName?: string,
    headers?: Record<string, string>,
  ): Promise<ApiResponseWrapper<T>> {
    const payload: GraphQLPayload = {
      query,
      variables,
      operationName,
    };
    return this.apiHelper.post<T>(this.graphqlEndpoint, {
      headers: { 'Content-Type': 'application/json', ...(headers || {}) },
      data: payload,
    });
  }
}
```

---

## Bước 7: Hệ Thống Đọc Dữ Liệu

### 7.1. `JsonReader.ts`, `YamlReader.ts`, `CsvReader.ts`, `ExcelReader.ts`, `DataReaderFactory.ts`

**`src/data-readers/JsonReader.ts`**
```typescript
import * as fs from 'fs-extra';

export class JsonReader {
  public static read<T = unknown>(filePath: string): T {
    return fs.readJsonSync(filePath) as T;
  }
}
```

**`src/data-readers/YamlReader.ts`**
```typescript
import * as fs from 'fs-extra';
import * as yaml from 'js-yaml';

export class YamlReader {
  public static read<T = unknown>(filePath: string): T {
    const content = fs.readFileSync(filePath, 'utf8');
    return yaml.load(content) as T;
  }
}
```

**`src/data-readers/CsvReader.ts`**
```typescript
import * as fs from 'fs-extra';
import { parse } from 'csv-parse/sync';

export class CsvReader {
  public static read<T = Record<string, string>>(filePath: string): T[] {
    const content = fs.readFileSync(filePath, 'utf8');
    return parse(content, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
    }) as T[];
  }
}
```

**`src/data-readers/ExcelReader.ts`**
```typescript
import * as XLSX from 'xlsx';

export class ExcelReader {
  public static readSheet<T = Record<string, unknown>>(filePath: string, sheetName?: string): T[] {
    const workbook = XLSX.readFile(filePath);
    const targetSheet = sheetName || workbook.SheetNames[0];
    const worksheet = workbook.Sheets[targetSheet];
    if (!worksheet) {
      throw new Error(`Sheet "${targetSheet}" not found in Excel file: ${filePath}`);
    }
    return XLSX.utils.sheet_to_json<T>(worksheet);
  }
}
```

**`src/data-readers/DataReaderFactory.ts`**
```typescript
import * as path from 'path';
import { JsonReader } from './JsonReader';
import { YamlReader } from './YamlReader';
import { CsvReader } from './CsvReader';
import { ExcelReader } from './ExcelReader';

export class DataReaderFactory {
  public static readData<T = unknown>(filePath: string, sheetName?: string): T {
    const ext = path.extname(filePath).toLowerCase();
    switch (ext) {
      case '.json':
        return JsonReader.read<T>(filePath);
      case '.yaml':
      case '.yml':
        return YamlReader.read<T>(filePath);
      case '.csv':
        return CsvReader.read(filePath) as unknown as T;
      case '.xlsx':
      case '.xls':
        return ExcelReader.readSheet(filePath, sheetName) as unknown as T;
      default:
        throw new Error(`Unsupported test data file extension: ${ext}`);
    }
  }
}
```

---

## Bước 8: Hệ Thống Báo Cáo & Tích Hợp

### 8.1. Reporters (`src/reporters/*`)

**`src/reporters/JsonSummaryReporter.ts`**
```typescript
import * as fs from 'fs-extra';
import * as path from 'path';
import { ExecutionSummary } from '../types/reporter.types';

export class JsonSummaryReporter {
  public static async writeSummary(outputPath: string, summary: ExecutionSummary): Promise<void> {
    await fs.ensureDir(path.dirname(outputPath));
    await fs.writeJson(outputPath, summary, { spaces: 2 });
  }
}
```

**`src/reporters/CustomHtmlReporter.ts`**
```typescript
import * as fs from 'fs-extra';
import * as path from 'path';
import { ExecutionSummary } from '../types/reporter.types';

export class CustomHtmlReporter {
  public static async generateReport(outputPath: string, summary: ExecutionSummary): Promise<void> {
    const rows = summary.results
      .map(
        (r) => `
      <tr class="${r.status.toLowerCase()}">
        <td>${r.suite}</td>
        <td>${r.name}</td>
        <td><strong>${r.status}</strong></td>
        <td>${r.durationMs} ms</td>
        <td>${r.errorMessage || '-'}</td>
      </tr>`,
      )
      .join('');

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>HUNGTRAN X-QE Execution Report</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 24px; background: #f8f9fa; }
    .cards { display: flex; gap: 16px; margin-bottom: 24px; }
    .card { background: #fff; padding: 16px 24px; border-radius: 8px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
    table { width: 100%; border-collapse: collapse; background: #fff; }
    th, td { border: 1px solid #dee2e6; padding: 10px; text-align: left; }
    th { background: #212529; color: #fff; }
    tr.passed td:nth-child(3) { color: #198754; }
    tr.failed td:nth-child(3) { color: #dc3545; }
  </style>
</head>
<body>
  <h1>HUNGTRAN X-QE Test Execution Summary</h1>
  <p>Environment: <strong>${summary.environment}</strong> | Pass Rate: <strong>${summary.passRate.toFixed(2)}%</strong></p>
  <div class="cards">
    <div class="card">Total: <strong>${summary.totalTests}</strong></div>
    <div class="card">Passed: <strong>${summary.passed}</strong></div>
    <div class="card">Failed: <strong>${summary.failed}</strong></div>
    <div class="card">Skipped: <strong>${summary.skipped}</strong></div>
  </div>
  <table>
    <thead>
      <tr><th>Suite</th><th>Test Case</th><th>Status</th><th>Duration</th><th>Error</th></tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>
</body>
</html>`;

    await fs.ensureDir(path.dirname(outputPath));
    await fs.writeFile(outputPath, html, 'utf8');
  }
}
```

**`src/reporters/AllureReporterHelper.ts`**
```typescript
import * as fs from 'fs-extra';
import * as path from 'path';

export class AllureReporterHelper {
  public static async writeEnvironmentProperties(
    resultsDir: string,
    props: Record<string, string>,
  ): Promise<void> {
    await fs.ensureDir(resultsDir);
    const content = Object.entries(props)
      .map(([k, v]) => `${k}=${v}`)
      .join('\n');
    await fs.writeFile(path.join(resultsDir, 'environment.properties'), content, 'utf8');
  }
}
```

### 8.2. Integrators (`src/integrators/*`)

**`src/integrators/JiraIntegrator.ts`**
```typescript
import axios from 'axios';
import { Logger } from '../utils/Logger';

export class JiraIntegrator {
  private baseUrl: string;
  private authHeader: string;

  constructor(baseUrl: string, email: string, apiToken: string) {
    this.baseUrl = baseUrl.replace(/\/$/, '');
    this.authHeader = `Basic ${Buffer.from(`${email}:${apiToken}`).toString('base64')}`;
  }

  public async createDefect(
    projectKey: string,
    summary: string,
    description: string,
  ): Promise<string> {
    const response = await axios.post(
      `${this.baseUrl}/rest/api/2/issue`,
      {
        fields: {
          project: { key: projectKey },
          summary,
          description,
          issuetype: { name: 'Bug' },
        },
      },
      { headers: { Authorization: this.authHeader, 'Content-Type': 'application/json' } },
    );
    Logger.info(`Created Jira defect: ${response.data.key}`);
    return response.data.key;
  }
}
```

**`src/integrators/XrayIntegrator.ts`**
```typescript
import axios from 'axios';
import { Logger } from '../utils/Logger';

export class XrayIntegrator {
  private xrayBaseUrl: string;

  constructor(xrayBaseUrl = 'https://xray.cloud.getxray.app/api/v2') {
    this.xrayBaseUrl = xrayBaseUrl.replace(/\/$/, '');
  }

  public async authenticateCloud(clientId: string, clientSecret: string): Promise<string> {
    const res = await axios.post(`${this.xrayBaseUrl}/authenticate`, {
      client_id: clientId,
      client_secret: clientSecret,
    });
    return res.data;
  }

  public async importCucumberResults(token: string, cucumberJsonReport: unknown): Promise<unknown> {
    const res = await axios.post(
      `${this.xrayBaseUrl}/import/execution/cucumber`,
      cucumberJsonReport,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      },
    );
    Logger.info('Successfully imported Cucumber execution results to Xray.');
    return res.data;
  }
}
```

**`src/integrators/ZephyrIntegrator.ts`**
```typescript
import axios from 'axios';
import { Logger } from '../utils/Logger';

export class ZephyrIntegrator {
  private baseUrl: string;
  private bearerToken: string;

  constructor(bearerToken: string, baseUrl = 'https://api.zephyrscale.smartbear.com/v2') {
    this.bearerToken = bearerToken;
    this.baseUrl = baseUrl.replace(/\/$/, '');
  }

  public async publishTestExecution(
    projectKey: string,
    testCaseKey: string,
    statusName: 'Pass' | 'Fail' | 'Blocked',
    comment?: string,
  ): Promise<void> {
    await axios.post(
      `${this.baseUrl}/testexecutions`,
      {
        projectKey,
        testCaseKey,
        statusName,
        comment,
      },
      {
        headers: {
          Authorization: `Bearer ${this.bearerToken}`,
          'Content-Type': 'application/json',
        },
      },
    );
    Logger.info(`Published Zephyr result [${statusName}] for ${testCaseKey}`);
  }
}
```

**`src/integrators/TeamsIntegrator.ts`**
```typescript
import axios from 'axios';
import { ExecutionSummary } from '../types/reporter.types';
import { Logger } from '../utils/Logger';

export class TeamsIntegrator {
  public static async sendExecutionCard(
    webhookUrl: string,
    summary: ExecutionSummary,
  ): Promise<void> {
    const themeColor = summary.failed > 0 ? 'DC3545' : '198754';
    const card = {
      '@type': 'MessageCard',
      '@context': 'http://schema.org/extensions',
      themeColor,
      summary: `Test Execution Report - ${summary.projectName}`,
      sections: [
        {
          activityTitle: `HUNGTRAN X-QE Test Report: ${summary.projectName}`,
          activitySubtitle: `Environment: ${summary.environment}`,
          facts: [
            { name: 'Total Tests', value: String(summary.totalTests) },
            { name: 'Passed', value: String(summary.passed) },
            { name: 'Failed', value: String(summary.failed) },
            { name: 'Pass Rate', value: `${summary.passRate.toFixed(2)}%` },
          ],
          markdown: true,
        },
      ],
    };

    await axios.post(webhookUrl, card);
    Logger.info('Sent execution summary notification to Microsoft Teams.');
  }
}
```

**`src/integrators/EmailIntegrator.ts`**
```typescript
import * as nodemailer from 'nodemailer';
import { Logger } from '../utils/Logger';

export interface SmtpConfig {
  host: string;
  port: number;
  secure?: boolean;
  user: string;
  pass: string;
}

export class EmailIntegrator {
  public static async sendReportEmail(
    smtp: SmtpConfig,
    options: {
      from: string;
      to: string | string[];
      subject: string;
      htmlBody: string;
      attachmentPaths?: string[];
    },
  ): Promise<void> {
    const transporter = nodemailer.createTransport({
      host: smtp.host,
      port: smtp.port,
      secure: smtp.secure ?? smtp.port === 465,
      auth: {
        user: smtp.user,
        pass: smtp.pass,
      },
    });

    await transporter.sendMail({
      from: options.from,
      to: options.to,
      subject: options.subject,
      html: options.htmlBody,
      attachments: (options.attachmentPaths || []).map((p) => ({ path: p })),
    });

    Logger.info(`Report email sent to ${JSON.stringify(options.to)}`);
  }
}
```

---

## Bước 9: Tiện Ích Mở Rộng

### 9.1. `Logger.ts`, `CryptoUtil.ts`, `DateUtil.ts`, `FileUtil.ts`, `RandomDataUtil.ts`, `RetryUtil.ts`, `SchemaValidator.ts`

**`src/utils/Logger.ts`**
```typescript
import * as winston from 'winston';
import * as path from 'path';
import * as fs from 'fs-extra';

const logDir = 'logs';
fs.ensureDirSync(logDir);

export const Logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.printf(({ timestamp, level, message }) => {
      return `[${timestamp}] [${level.toUpperCase()}]: ${message}`;
    }),
  ),
  transports: [
    new winston.transports.Console(),
    new winston.transports.File({ filename: path.join(logDir, 'execution.log') }),
    new winston.transports.File({ filename: path.join(logDir, 'error.log'), level: 'error' }),
  ],
});
```

**`src/utils/CryptoUtil.ts`**
```typescript
import * as CryptoJS from 'crypto-js';

export class CryptoUtil {
  public static encrypt(plainText: string, secretKey: string): string {
    return CryptoJS.AES.encrypt(plainText, secretKey).toString();
  }

  public static decrypt(cipherText: string, secretKey: string): string {
    const bytes = CryptoJS.AES.decrypt(cipherText, secretKey);
    return bytes.toString(CryptoJS.enc.Utf8);
  }

  public static sha256(input: string): string {
    return CryptoJS.SHA256(input).toString();
  }
}
```

**`src/utils/DateUtil.ts`**
```typescript
import dayjs from 'dayjs';

export class DateUtil {
  public static now(format = 'YYYY-MM-DD HH:mm:ss'): string {
    return dayjs().format(format);
  }

  public static addDays(days: number, format = 'YYYY-MM-DD'): string {
    return dayjs().add(days, 'day').format(format);
  }

  public static subtractDays(days: number, format = 'YYYY-MM-DD'): string {
    return dayjs().subtract(days, 'day').format(format);
  }
}
```

**`src/utils/FileUtil.ts`**
```typescript
import * as fs from 'fs-extra';

export class FileUtil {
  public static async ensureDirectory(dirPath: string): Promise<void> {
    await fs.ensureDir(dirPath);
  }

  public static exists(filePath: string): boolean {
    return fs.existsSync(filePath);
  }

  public static async cleanDirectory(dirPath: string): Promise<void> {
    await fs.emptyDir(dirPath);
  }
}
```

**`src/utils/RandomDataUtil.ts`**
```typescript
import { v4 as uuidv4 } from 'uuid';

export class RandomDataUtil {
  public static uuid(): string {
    return uuidv4();
  }

  public static randomString(length = 8): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }

  public static randomEmail(domain = 'example.com'): string {
    return `user_${this.randomString(6).toLowerCase()}_${Date.now()}@${domain}`;
  }

  public static randomInt(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }
}
```

**`src/utils/RetryUtil.ts`**
```typescript
import { Logger } from './Logger';

export class RetryUtil {
  public static async retry<T>(
    fn: () => Promise<T>,
    maxAttempts = 3,
    delayMs = 1000,
    label = 'operation',
  ): Promise<T> {
    let lastError: unknown;
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        return await fn();
      } catch (err) {
        lastError = err;
        Logger.warn(`Attempt ${attempt}/${maxAttempts} failed for "${label}": ${err}`);
        if (attempt < maxAttempts) {
          await new Promise((res) => setTimeout(res, delayMs));
        }
      }
    }
    throw lastError;
  }
}
```

**`src/utils/SchemaValidator.ts`**
```typescript
import Ajv, { ErrorObject } from 'ajv';
import addFormats from 'ajv-formats';

const ajv = new Ajv({ allErrors: true });
addFormats(ajv);

export class SchemaValidator {
  public static validate(
    schema: object,
    data: unknown,
  ): { valid: boolean; errors: ErrorObject[] | null | undefined } {
    const validateFn = ajv.compile(schema);
    const valid = validateFn(data);
    return {
      valid: Boolean(valid),
      errors: validateFn.errors,
    };
  }
}
```

---

## Bước 10: Xây Dựng, Đóng Gói & Kiểm Thử

Sau khi hoàn tất tất cả các file mã nguồn ở trên, thực thi tuần tự các lệnh sau tại thư mục gốc `hungtran-x-qe`:

```bash
# 1. Cài đặt toàn bộ dependencies
npm install

# 2. Cài đặt trình duyệt Playwright
npx playwright install

# 3. Kiểm tra quy chuẩn mã nguồn (Lint & Format)
npm run lint
npm run format

# 4. Biên dịch TypeScript sang thư mục dist/
npm run build

# 5. Chạy unit tests kiểm tra lõi framework
npm test

# 6. (Tùy chọn) Đóng gói thành file .tgz hoặc link local để sử dụng ở dự án khác
npm pack
# hoặc
npm link
```

Khi đã link hoặc cài đặt package `autoX-node` vào dự án kiểm thử mới, bạn có thể khởi tạo nhanh một project mẫu bằng CLI:

```bash
npx autox create my-new-automation-suite
```