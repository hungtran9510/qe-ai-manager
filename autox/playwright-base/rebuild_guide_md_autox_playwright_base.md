# Hướng dẫn dựng lại dự án `autox-playwright-base`

## Dự án này là gì

Repo mẫu để viết test tự động bằng Playwright thông qua thư viện `@hungtran/autox-playwright`. Thư viện này bọc Playwright và cung cấp một đối tượng `qe` với các tiện ích dựng sẵn: `qe.api`, `qe.ui`, `qe.wait`, `qe.mockRoute`, `qe.screen`, `qe.diagnostics`, `qe.data`, `qe.db`, `qe.openSearch`, `qe.visual` (Applitools), `qe.envProps`, `qe.objProps`, `qe.log`, `qe.support`.

Các test trong repo là ví dụ minh họa từng tiện ích, không phải bộ test cho một sản phẩm cụ thể. Kết quả được ghi bằng `qe.log.result(điều_kiện, thông_điệp)` thay vì `expect()`.

---

## Kiến trúc

```text
autox-playwright-base/
├── package.json                    # scripts pnpm + 6 devDependencies pin cứng version
├── .npmrc                          # cấu hình pnpm (hoisted, minimum-release-age)
├── pnpm-workspace.yaml             # repo đơn, cho phép build native: sharp, ssh2, oracledb, cpu-features
├── tsconfig.json                   # ESNext, moduleResolution bundler, types Applitools
├── custom.d.ts                     # khai báo module 'lodash.merge'
├── index.ts                        # export * from './support'
├── autox.playwright.properties.ts  # ProjectProps: đường dẫn, timeout, retries, qTest, LaunchDarkly, Applitools
├── config/
│   ├── conf_example.ts             # cấu hình chạy mặc định: Edge cho @FE + backend cho @BE
│   ├── conf_frontend.ts            # chỉ Edge (@FE)
│   ├── conf_backend.ts             # chỉ backend (@BE)
│   └── env/
│       ├── local.properties        # TARGET=local: DAF, miniappStoreURL, Postgres, OpenSearch, Perfecto
│       └── SIT.properties          # TARGET=SIT: baseURL, Perfecto
├── support/                        # mẫu "custom library" mở rộng AutoX
│   ├── index.ts                    # export exampleUtil + exampleLibrary
│   ├── exampleUtil.ts              # singleton util nhận IPlaywrightLibrary
│   ├── analyticsUtil.ts            # bắt sự kiện window.digitalData (không được export trong index)
│   └── exampleLibrary.ts           # getExampleLibrary(page) -> { util, analytics }
├── tests/
│   ├── README.md
│   ├── _objects/                   # kho locator dạng key=value
│   │   ├── uiUtil.properties       # dùng bởi tests/ui/uiUtil_example.ts
│   │   ├── ios.properties          # cho Perfecto, chưa có test dùng
│   │   └── android.properties      # cho Perfecto, chưa có test dùng
│   ├── non-ui/                     # tag @BE
│   └── ui/                         # tag @FE / @UX
├── Makefile                        # chạy trong Docker image HungTran (thay batect)
├── JenkinsFile.groovy              # pipeline Jenkins cũ, gọi 'make playwright'
├── manifest.yaml                   # cấu hình Harness/NEF 2.0 regression tests trên EKS
├── README.md
├── .gitignore
└── .cursorignore
```

### Luồng cấu hình khi chạy `pnpm test`:
1. `TARGET=local` chọn file `config/env/local.properties` (thư mục lấy từ `envPropsPath` trong `autox.playwright.properties.ts`).
2. `config/conf_example.ts` gọi `sharedConfig({ projectProps })` của AutoX, rồi `lodash.merge` với cấu hình riêng (`timeout: 60s`, `testDir: '../tests'`, bỏ qua `postgresDB_example.ts`).
3. `projects` chia test theo tag trong tên test: `PROJECT_CONFIGS.browser.edge(/@FE/)` và `PROJECT_CONFIGS.backend(/@BE/)`.
4. Trong test, `qe.envProps.get('<key>')` đọc giá trị từ file properties của môi trường; `qe.data.initObjProps('uiUtil')` nạp `tests/_objects/uiUtil.properties` để dùng với `qe.objProps.get('<key>')`.

### Mẫu mở rộng AutoX trong `support/`:
```ts
import { IPlaywrightLibrary, PlaywrightInstance, Page } from '@hungtran/autox-playwright';
const qe: IPlaywrightLibrary = PlaywrightInstance.get();
```

---

## Danh mục test

| File | Tag | Minh hoạ | Cần gì để chạy |
| :--- | :--- | :--- | :--- |
| `tests/non-ui/supportUtil_example.ts` | `@BE` | `qe.support.*` (boolean, OS, số, random, mã hoá) | KHÔNG |
| `tests/non-ui/dataUtil_DatesAndRandomizers.ts` | `@BE` | `qe.data.get` với token `[NUM#]`, `[DATE#]`, `[BIZDATE#]` ... | KHÔNG |
| `tests/non-ui/api_autox_example.ts` | `@BE` | Lấy token DAF rồi gọi miniapp-store qua `qe.api` | Mạng HungTran + `DAF.*`, `miniappStoreURL` |
| `tests/non-ui/api_playwright_vanilla.ts` | `@BE` | Cùng luồng bằng `request.newContext` của Playwright | Như trên |
| `tests/non-ui/postgresDB_example.ts` | `@BE` | `qe.db.getPostgres()` | Postgres qua SSH bastion; bị bỏ qua trong config và trên Linux |
| `tests/non-ui/openSearchUtil_example.ts` | `@BE` | `qe.openSearch.getLogs` | Đang `describe.skip` |
| `tests/ui/browserUtil_example.ts` | `@FE` | `qe.browser.*`, cookie, JS | Mạng HungTran (NUI docs trên GitHub Enterprise) |
| `tests/ui/waitUtil_example.ts` | `@FE` | `qe.wait.*` | Như trên |
| `tests/ui/uiUtil_example.ts` | `@FE` | `qe.ui.*`, `qe.visual.check` (Applitools), object repo | Như trên + `APPLITOOLS_API_KEY` |
| `tests/ui/screenshotUtil_example.ts` | `@UX` | `qe.screen.*`, `qe.files.*` | Như trên |
| `tests/ui/mockRouteUtil_example.ts` | `@FE` | `qe.mockRoute.*` | Hai test gọi thật `miniappStoreURL/teams` |
| `tests/ui/diagnosticsUtil_example.ts` | `@FE` | `qe.diagnostics.*`, Lighthouse | SIT4 NABRWD + Elevate Storybook |

> **Lưu ý:** Test `@UX` không khớp project nào trong `conf_example.ts` (chỉ có `/@FE/` và `/@BE/`), nên `screenshotUtil_example.ts` không chạy với `pnpm test` mặc định.

---

## Biến môi trường và secret

| Biến | Dùng ở đâu | Ghi chú |
| :--- | :--- | :--- |
| `TARGET` | scripts trong `package.json` | `local` hoặc `SIT`, chọn file trong `config/env/` |
| `APPLITOOLS_API_KEY` | `autox.playwright.properties.ts` | Bắt buộc cho `qe.visual` |
| `APPLITOOLS_BRANCH_NAME` | `tests/ui/uiUtil_example.ts` | Tuỳ chọn |
| `AUTOX_QTEST_TOKEN` | qTest | Tuỳ chọn |
| `LAUNCH_DARKLY_API_KEY` | LaunchDarkly | Tuỳ chọn |
| `HTTPS_PROXY` | Applitools proxy trên Linux | Có sẵn trong container CI |

Các khoá trong `config/env/local.properties` cần người dùng tự điền: `DAF.clientID`, `DAF.clientSecret`, `postgresConfig.username`, `postgresConfig.password`, `postgresConfig.ssh.privateKey`, `openSearch.clientId`, `openSearch.clientSecret`. Lấy giá trị từ đội sở hữu hoặc Vault, không commit vào git.

---

## Các bước dựng lại

**Điều kiện trước:** Node.js (khuyến nghị bản LTS có trong Self-Service), `pnpm` 11.22.0 (trùng `packageManager` trong `package.json`), quyền đọc HungTran Artifactory npm (`~/.npmrc` cá nhân có registry và token HungTran), mạng nội bộ HungTran hoặc VPN. Docker (Rancher Desktop) chỉ cần nếu chạy qua `Makefile`.

1. Tạo thư mục `autox-playwright-base` và `git init`.
2. Tạo mọi file trong phần **"Mã nguồn đầy đủ"**, chép nguyên văn.
3. Điền secret vào `config/env/local.properties` trên máy (bỏ qua nếu chỉ chạy test không cần mạng/secret).
4. Cài dependency: `pnpm install` (sinh `pnpm-lock.yaml` và `node_modules`).
5. Cài trình duyệt cho Playwright (một lần): `pnpm run init`. Lưu ý `pnpm init` là lệnh có sẵn của pnpm để tạo `package.json`, không phải script này; phải dùng `pnpm run init`. Nếu máy bị Santa chặn binary trình duyệt, xin cài qua Self-Service.
6. Build TypeScript (tuỳ chọn): `pnpm build`.
7. Chạy test: `pnpm test`.

Chạy trong Docker như CI: `make playwright` (dùng image `autox-node-playwright-env` từ HungTran Artifactory). Lưu ý target `init` và `playwright` trong `Makefile` gọi `yarn run ci:init` và `yarn playwright:test`, hai script này không có trong `package.json` hiện tại (chỉ có `ci:i`, `ci:test`, `autox:ci`). Giữ nguyên như bản gốc; nếu cần chạy được, sửa target thành `pnpm autox:ci`.

---

## Kiểm tra sau khi dựng

1. Có đúng các file liệt kê ở **"Danh sách file"**, nội dung khớp từng byte (so `diff -r` với repo gốc nếu có).
2. `pnpm build` không có lỗi TypeScript.
3. `TARGET=local pnpm playwright test --config config/conf_backend.ts tests/non-ui/supportUtil_example.ts tests/non-ui/dataUtil_DatesAndRandomizers.ts` chạy xanh. Hai file này không cần mạng hay secret nên là phép thử tối thiểu.
4. Với mạng HungTran và secret đã điền: `pnpm test` chạy cả bộ; các test bị skip (OpenSearch, check/uncheck, checkElementByLabel) và Postgres bị bỏ qua là đúng như bản gốc.

---

## Những gì không nằm trong file

| Mục | Lý do | Cách có lại |
| :--- | :--- | :--- |
| `pnpm-lock.yaml` (283 KB) | Quá lớn, sinh tự động | `pnpm install` ở bước 4. Version dependency trực tiếp đã pin cứng trong `package.json`, nhưng dependency gián tiếp có thể khác bản gốc |
| `.DS_Store` | File rác của macOS | Không cần |
| Secret thật trong `config/env/local.properties` | Quy định bảo mật | Người dùng tự điền vào chỗ `<REPLACE_WITH_SECRET>` |

Nguồn: repo `https://github.aus.thenational.com/QE/autox-playwright-base.git`, commit `fa9e9d7`.

---

## Mã nguồn đầy đủ

### Danh sách file
- `.cursorignore`
- `.gitignore`
- `.npmrc`
- `JenkinsFile.groovy`
- `Makefile`
- `README.md`
- `autox.playwright.properties.ts`
- `config/conf_backend.ts`
- `config/conf_example.ts`
- `config/conf_frontend.ts`
- `config/env/SIT.properties`
- `config/env/local.properties`
- `custom.d.ts`
- `index.ts`
- `manifest.yaml`
- `package.json`
- `pnpm-workspace.yaml`
- `support/analyticsUtil.ts`
- `support/exampleLibrary.ts`
- `support/exampleUtil.ts`
- `support/index.ts`
- `tests/README.md`
- `tests/_objects/android.properties`
- `tests/_objects/ios.properties`
- `tests/_objects/uiUtil.properties`
- `tests/non-ui/api_autox_example.ts`
- `tests/non-ui/api_playwright_vanilla.ts`
- `tests/non-ui/dataUtil_DatesAndRandomizers.ts`
- `tests/non-ui/openSearchUtil_example.ts`
- `tests/non-ui/postgresDB_example.ts`
- `tests/non-ui/supportUtil_example.ts`
- `tests/ui/browserUtil_example.ts`
- `tests/ui/diagnosticsUtil_example.ts`
- `tests/ui/mockRouteUtil_example.ts`
- `tests/ui/screenshotUtil_example.ts`
- `tests/ui/uiUtil_example.ts`
- `tests/ui/waitUtil_example.ts`
- `tsconfig.json`

---

### `.cursorignore`
```gitignore
!HungTran-CEL
!HungTran-CEL/
!reference-context
!reference-context/
!cursor-ignored
!cursor-ignored/
!ai-ignored
!ai-ignored/
!.nabcel
!.nabcel/
!.cursor/commands/HungTran
!.cursor/commands/HungTran/
!.cursor/rules/HungTran
!.cursor/rules/HungTran/
!.cursor/agents/HungTran
!.cursor/agents/HungTran/
!.cursor/hooks/HungTran
!.cursor/hooks/HungTran/
!.cursor/skills/HungTran
!.cursor/skills/HungTran/
!.cursor/skills/CEL-MGMT
!.cursor/skills/CEL-MGMT/
!memories/HungTran
!memories/HungTran/
!.cursor/agents/ext
!.cursor/agents/ext/
!.cursor/hooks/ext
!.cursor/hooks/ext/
!.cursor/skills/ext
!.cursor/skills/ext/
!**/prps/**/.cache/
!**/prps/**/.em-*
!**/prps/**/.lean-runtime/
!**/prps/**/artifacts/
!**/prps/**/artifacts/em-traces/
!**/prps/**/transcripts/
!**/spawn-requests/
!**/spawn-requests/**
!**/ledger.lock
!**/prps/**/*.lock
!**/*.yml.lock
!.cursor/.nabcel-lean-install.lock
!pytest-base*/
!**/*.err
!**/*.err.txt
!.nabcel/cel-execution-analysis/
!.nabcel/cel-execution-analysis/**
```

### `.gitignore`
```gitignore
# Node.js related artifacts
node_modules
build

# IDE specific artifacts
.idea
.vscode
.cursor

# HungTran-CEL related artifacts
/HungTran-CEL/
.nabcel
AGENTS.md
/memories/

# pnpm store (optional, usually outside project)
.pnpm-store
HungTran-CEL
HungTran-CEL/
reference-context
reference-context/
.cursor/commands/HungTran
.cursor/commands/HungTran/
.cursor/rules/HungTran
.cursor/rules/HungTran/
.cursor/agents/HungTran
.cursor/agents/HungTran/
.cursor/hooks/HungTran
.cursor/hooks/HungTran/
.cursor/skills/HungTran
.cursor/skills/HungTran/
.cursor/skills/CEL-MGMT
.cursor/skills/CEL-MGMT/
.nabcel/scripts
.nabcel/scripts/
memories/HungTran
memories/HungTran/
AGENTS.md.bak
.xfiResults/
lite-installer/
prps/**/.cache/
*/prps/**/.cache/
**/prps/**/.cache/
**/prps/**/**/.cache/
.cursor/.workspace-profile.json
.cursor/.endpoint-risk-state.json
.cursor/.ld-flag-cache.json
.cursor/.workspace-profile.log
.nabcel/metrics.json
**/prps/**/.lean-runtime/
**/prps/**/.em-*
**/prps/**/artifacts/
**/prps/**/artifacts/em-traces/
**/prps/**/transcripts/
**/spawn-requests/**
**/ledger.lock
**/prps/**/*.lock
**/*.yml.lock
pytest-base*/
.cursor/.nabcel-lean-install.lock
**/*.err
**/*.err.txt
.cursor/commands/ext
.nabcel/cel-execution-analysis/
.cursor/commands/ext/
.cursor/rules/ext
.cursor/rules/ext/
.cursor/agents/ext
.cursor/agents/ext/
.cursor/hooks/ext
.cursor/hooks/ext/
.cursor/skills/ext
.cursor/skills/ext/
.nabcel/backups
.nabcel/backups/
memories/ext
memories/ext/
```

### `.npmrc`
```ini
# Enable hoisting for compatibility with yarn 1.x layout
# pnpm configuration for HungTran automation testing project
node-linker=hoisted
shamefully-hoist=true

# Delay install of packages published less than 24hrs
minimum-release-age=1440
```

### `JenkinsFile.groovy`
```groovy
env.SKIP_BUILD = "false"
pipeline {
  agent { label 'nodejs-agent' }
  environment {
    NABONE_TOKEN = credentials('NABONE_TOKEN')
  }
  stages {
    stage('Pre-check') {
      steps {
        sh 'git config --global --add safe.directory /code'
        checkSkip()
      }
    }
    stage('AutoX Playwright: install - build - test') {
      when { expression { return env.SKIP_BUILD == "false" } }
      steps {
        script {
          def envVars = sh(script: 'env', returnStdout: true).trim()
          withEnv(["AUTOX_JENKINS_ENV=${envVars}"]) {
            sh 'make playwright'
          }
        }
      }
    }
  }
  post {
    always {
      postProcess()
      cleanWs()
    }
  }
}

def checkSkip() {
  result = sh(script: "git log -1 | grep '.*\\[Skip CI\\].*'", returnStatus: true)
  if (result == 0) {
    echo "'[Skip CI] Bump versions' found in git commit message. Build not required."
    env.SKIP_BUILD = "true"
  }
}

def postProcess() {
  if (env.SKIP_BUILD == "true") {
    currentBuild.result = 'NOT_BUILT'
  }
}
```

### `Makefile`
```makefile
# Makefile to replace batect functionality for autox
# This file replicates all batect tasks using direct Docker commands

# Docker Images (from batect.yml containers)
BUILD_ENV_IMAGE = nabxdocker-build.artifactory.aus.thenational.com/hungtran/hungtran-x-build-env:15.11.16
PLAYWRIGHT_ENV_IMAGE = nabxdocker-build.artifactory.aus.thenational.com/hungtran/autox-node-playwright-env:15.6.21

# Common Docker run options for build-env container
BUILD_ENV_DOCKER_OPTS = --rm \
	-v $(PWD):/code \
	-w /code \
	-e BRANCH_NAME="$(BRANCH_NAME)" \
	-e BUILD_ENVIRONMENT="$(BUILD_ENVIRONMENT)" \
	-e BUILD_NUMBER="$(BUILD_NUMBER)" \
	-e VERSION_TAG="$(SHORT_GIT_COMMIT)" \
	-e VERSION_ALIAS="$(VERSION_ALIAS)" \
	-e APP_NAME="$(APP_NAME)" \
	-e CHANGE_ID="$(CHANGE_ID)" \
	-e CLAIR_HOSTNAME="$(CLAIR_HOSTNAME)" \
	-e GH_USER="$(NPM_USERNAME)" \
	-e GH_TOKEN="$(GH_TOKEN)" \
	-e GH_EMAIL="$(GH_EMAIL)" \
	-e GIT_AUTHOR_NAME="$(NPM_USERNAME)" \
	-e GHE_API_URL="$(GHE_API_URL)" \
	-e GIT_AUTHOR_EMAIL="$(GH_EMAIL)" \
	-e GIT_COMMITTER_NAME="$(NPM_USERNAME)" \
	-e GIT_COMMITTER_EMAIL="$(GH_EMAIL)" \
	-e NPM_USERNAME="$(NPM_USERNAME)" \
	-e NPM_EMAIL="$(NPM_EMAIL)" \
	-e NPM_NAB_REGISTRY="$(NPM_NAB_REGISTRY)" \
	-e NPM_REGISTRY="$(NPM_REGISTRY)" \
	-e NPM_TOKEN="$(NPM_TOKEN)" \
	-e NPM_PASSWORD="$(NPM_PASSWORD)" \
	-e AUTOX_LAUNCHDARKLY_TOKEN="$(LAUNCH_DARKLY_API_KEY)" \
	-e LAUNCH_DARKLY_API_KEY="$(LAUNCH_DARKLY_API_KEY)" \
	-e BABEL_DISABLE_CACHE=true \
	-e HTTP_PROXY=$(http_proxy) \
	-e HTTPS_PROXY=$(https_proxy) \
	-e NO_PROXY="$(no_proxy)" \
	-e http_proxy=$(http_proxy) \
	-e https_proxy=$(https_proxy) \
	-e no_proxy=$(no_proxy)

# Common Docker run options for playwright-env container
PLAYWRIGHT_ENV_DOCKER_OPTS = --rm \
	-v $(PWD):/code \
	-w /code \
	-e BUILD_ENVIRONMENT="$(BUILD_ENVIRONMENT)" \
	-e VERSION_TAG="$(SHORT_GIT_COMMIT)" \
	-e VERSION_ALIAS="$(VERSION_ALIAS)" \
	-e APP_NAME="$(APP_NAME)" \
	-e API_UTIL_CLIENT_ID="$(API_UTIL_CLIENT_ID)" \
	-e API_UTIL_CLIENT_SECRET="$(API_UTIL_CLIENT_SECRET)" \
	-e AUTOX_LAUNCHDARKLY_TOKEN="$(LAUNCH_DARKLY_API_KEY)" \
	-e APPLITOOLS_API_KEY="$(APPLITOOLS_API_KEY)" \
	-e LAUNCH_DARKLY_API_KEY="$(LAUNCH_DARKLY_API_KEY)" \
	-e NABONE_TOKEN="$(NABONE_TOKEN)" \
	-e QTEST_TOKEN="$(QTEST_TOKEN)" \
	-e HTTP_PROXY=$(http_proxy) \
	-e HTTPS_PROXY=$(https_proxy) \
	-e NO_PROXY="$(no_proxy)" \
	-e http_proxy=$(http_proxy) \
	-e https_proxy=$(https_proxy) \
	-e no_proxy=$(no_proxy)

# Build environment tasks
.PHONY: init
init:
	@echo "Install all the packages"
	docker run $(BUILD_ENV_DOCKER_OPTS) $(BUILD_ENV_IMAGE) yarn run ci:init

# Playwright environment tasks
.PHONY: playwright
playwright:
	@echo "Running Playwright acceptance tests"
	docker run $(PLAYWRIGHT_ENV_DOCKER_OPTS) $(PLAYWRIGHT_ENV_IMAGE) yarn playwright:test
```

### `README.md`
```markdown
# autox-playwright-base

## Using this project:

### Prerequisite (one time only!)
- UPDATE `package.json`:
  - `name` field with the name for your project
- If running locally, you can use docker (with Rancher Desktop)
  - Update `pwDocker` script with your repository path here: `<update-repo-path>`
  - you can get the version number for the image here
- Then run the initialisation command. This will install the required artifacts in your system for browser interaction. It should only be required once.
  `pnpm init`

### Install:
  `pnpm i`

### Build:
Not required unless you are doing something intricate in support files. This will be project dependant.

### Test:
  `pnpm test`
or for debug, you may want to open the Playwright Utility with UI active (to watch the execution),
However this option will only become available once we have cleared the Santa approvals.
  `pnpm ui`
```

### `autox.playwright.properties.ts`
```ts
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
```

### `config/conf_backend.ts`
```ts
import { defineConfig, sharedConfig, PROJECT_CONFIGS } from '@hungtran/autox-playwright';
import ProjectProps from '../autox.playwright.properties';
import merge from 'lodash.merge';

const config = defineConfig(
  merge(
    sharedConfig({
      projectProps: ProjectProps
    }),
    {
      navigationTimeout: 60000,
      timeout: 60000,
      testDir: '../tests',
      testIgnore: ['**/postgresDB_example.ts'],
      testMatch: '**/*.ts',
      projects: [PROJECT_CONFIGS.backend(/@BE/)]
    }
  )
);

export default config;
```

### `config/conf_example.ts`
```ts
import { defineConfig, sharedConfig, PROJECT_CONFIGS } from '@hungtran/autox-playwright';
import merge from 'lodash.merge';
import ProjectProps from '../autox.playwright.properties';

const config = defineConfig(
  merge(
    sharedConfig({
      projectProps: ProjectProps
    }),
    {
      navigationTimeout: 60000,
      timeout: 60000,
      testDir: '../tests',
      testIgnore: ['**/postgresDB_example.ts'],
      testMatch: '**/*.ts',
      projects: [PROJECT_CONFIGS.browser.edge(/@FE/), PROJECT_CONFIGS.backend(/@BE/)]
    }
  )
);

export default config;
```

### `config/conf_frontend.ts`
```ts
import { defineConfig, sharedConfig, PROJECT_CONFIGS } from '@hungtran/autox-playwright';
import merge from 'lodash.merge';
import ProjectProps from '../autox.playwright.properties';

const config = defineConfig(
  merge(
    sharedConfig({
      projectProps: ProjectProps
    }),
    {
      navigationTimeout: 60000,
      timeout: 60000,
      testDir: '../tests',
      testMatch: '**/*.ts',
      projects: [PROJECT_CONFIGS.browser.edge(/@FE/)]
    }
  )
);

export default config;
```

### `config/env/SIT.properties`
```properties
# SIT - env config for the web + native-mobile sample.
# Read by AutoX coreSetup() when TARGET=SIT.
baseURL=https://playwright.dev/

# MOBILE - Perfecto repo paths for the MiniApp Native TestHarness.
# Same AUT as the canonical Perfecto example in apps/wdio_base so the sample
# reuses proven object repositories (tests/_objects/android|ios.properties).
perfecto.IOS=GROUP:HungTran-X/ios/MiniAppNative-TestHarness-iOS-5.3.2.ipa
perfecto.IOS.BundleID=au.com.hungtran.mobile.react-native-support-demo
perfecto.IOS.Resign=true
perfecto.ANDROID=GROUP:HungTran-X/android/MiniAppNative-TestHarness-Android-debug-2.3.3.apk
perfecto.ANDROID.Package=au.com.hungtran.sdk.reactnative.demo
perfecto.ANDROID.Activity=au.com.hungtran.sdk.reactnative.demo.presentation.main.impl.MainActivity
```

### `config/env/local.properties`
```properties
api.key=./resources/certs/hungtran.key
api.cert=./resources/certs/hungtran.pem

DAF.URL=https://stg02.idp.intapi.extnp.national.com.au/v1/idp/oauth/token
DAF.clientID=<REPLACE_WITH_SECRET>
DAF.clientSecret=<REPLACE_WITH_SECRET>
DAF.grantType=client_credentials
DAF.scope=nabx:miniapp nabx:miniapp:read nabx:shell nabx:shell:read nabx:team nabx:team:read hungtran:evergreen:read hungtran:evergreen:trigger hungtran:evergreen

miniappStoreURL=https://stg02.nabx.intapi.extnp.national.com.au/v1/nabx/miniapp-store-service

postgresConfig.username=<REPLACE_WITH_SECRET>
postgresConfig.database=postgres
postgresConfig.password=<REPLACE_WITH_SECRET>
postgresConfig.host=eqe-metrics-dev.lz393.awsnp.national.com.au
postgresConfig.port=5432
postgresConfig.ssh.host=bastion.lz393.awsnp.national.com.au
postgresConfig.ssh.username=ec2-user
postgresConfig.ssh.port=22
postgresConfig.ssh.privateKey=<REPLACE_WITH_SECRET>

# OPENSEARCH
openSearch.baseUrl=https://dev01.monitoring.intapi.extnp.national.com.au
openSearch.clientId=<REPLACE_WITH_SECRET>
openSearch.clientSecret=<REPLACE_WITH_SECRET>
openSearch.scope=monitoring:qe_poc:qe_ts
daf.baseUrl=https://stg01.idp.intapi.extnp.national.com.au

# MOBILE - Perfecto repo paths for the MiniApp Native TestHarness.
# Same AUT as the canonical Perfecto example in apps/wdio_base so the sample
# reuses proven object repositories (tests/_objects/android|ios.properties).
perfecto.IOS=GROUP:HungTran-X/ios/MiniAppNative-TestHarness-iOS-5.3.2.ipa
perfecto.IOS.BundleID=au.com.hungtran.mobile.react-native-support-demo
perfecto.IOS.Resign=true
perfecto.ANDROID=GROUP:HungTran-X/android/MiniAppNative-TestHarness-Android-debug-2.3.3.apk
perfecto.ANDROID.Package=au.com.hungtran.sdk.reactnative.demo
perfecto.ANDROID.Activity=au.com.hungtran.sdk.reactnative.demo.presentation.main.impl.MainActivity
```

### `custom.d.ts`
```ts
declare module 'lodash.merge';
```

### `index.ts`
```ts
export * from './support';
```

### `manifest.yaml`
```yaml
application:
  appName: 'autox-playwright-base'
  labels:
    costCentre: A1244
  pipeline:
    githubReleaseBranch: 'main'
  regressionTests:
    platform: eks
    enabled: true
    buildEnvironment:
      image: hungtran-x-build-env:15.11.46
      containerMemory: '8Gi'
      containerCpu: '2'
    testEnv:
      image: autox-node-playwright-env:15.6.64
      containerMemory: '8Gi'
      containerCpu: '4'
#pipeline:
#  template:
#    identifier: testingapplicationregressionnonprod
#    templateInputs:
#      stages:
#        - stage:
#            identifier: Run_on_Delegate
#            type: Custom
#            spec:
#              execution:
#                steps:
#                  - step:
#                      type: ShellScript
#                      identifier: Get_Manifest
#                      spec:
#                        environmentVariables:
#                          - name: BUILD_ENV_CONTAINER_IMAGE
#                            type: String
#                            value: hungtran-x-build-env:15.1.9
#                          - name: BUILD_ENV_CONTAINER_MEMORY
#                            type: String
#                            value: "8Gi"
#                          - name: BUILD_ENV_CONTAINER_CPU
#                            type: String
#                            value: "2"
#                          - name: TEST_ENV_CONTAINER_IMAGE
#                            type: String
#                            value: autox-node-playwright-env:15.6.70
#                          - name: TEST_ENV_CONTAINER_MEMORY
#                            type: String
#                            value: "8Gi"
#                          - name: TEST_ENV_CONTAINER_CPU
#                            type: String
#                            value: "4"
#        - stage:
#            identifier: Yarn_Test_Run
#            type: CI
#            variables:
#              - name: TEST_SCRIPT
#                type: String
#                value: autox
#              - name: DB_PROPERTY_FILE_LOCATION
#                type: String
#                value: ""
#              - name: POSTGRES_USERNAME
#                type: Secret
#                value: ""
#              - name: POSTGRES_PASSWORD
#                type: Secret
#                value: ""
#        - stage:
#            identifier: Gradle_Test_Run
#            type: CI
#            variables:
#              - name: REGRESSION_TEST_FUNCTION
#                type: String
#                value: ""
#              - name: TEST_ENVIRONMENT
#                type: String
#                value: ""
#              - name: TEST_SUITE_PATH
#                type: String
#                value: ""
#      variables:
#        - name: CLUSTER_NAME
#          type: String
#          default: default
#          value: default
#  properties:
#    ci:
#      codebase:
#        repoName: autox-playwright-base
#        connectorRef: githubeksnonprod
#        build:
#          type: branch
#          spec:
#            branch: main
```

### `package.json`
```json
{
  "version": "1.0.0",
  "name": "test-me",
  "description": "To be used with @hungtran/autox-playwright package for the development of automation testing for HungTran",
  "type": "module",
  "main": "index.js",
  "packageManager": "pnpm@11.22.0",
  "repository": "https://github.aus.thenational.com/QE/autox-playwright-base.git",
  "keywords": [],
  "license": "ISC",
  "author": "HungTran QE team",
  "private": true,
  "scripts": {
    "autox:ci": "pnpm ci:i && pnpm ci:build && pnpm ci:test",
    "autox": "pnpm i && pnpm build && pnpm test",
    "i": "pnpm clean && pnpm install",
    "build": "rm -rf ./build && tsc -p tsconfig.json",
    "ci:i": "pnpm install --frozen-lockfile",
    "ci:build": "tsc -p tsconfig.json",
    "test": "pnpm clean:allure && TARGET=local pnpm playwright test --config config/conf_example.ts",
    "test:ui": "pnpm clean:allure && TARGET=local pnpm playwright test --ui --debug --config config/conf_example.ts",
    "init": "pnpm dlx playwright install --with-deps",
    "ci:test": "TARGET=local pnpm playwright test --config config/conf_example.ts",
    "clean": "rm -rf ./node_modules/@hungtran",
    "clean:allure": "rm -rf ./build/logs/*/allure/*"
  },
  "devDependencies": {
    "@applitools/eyes-playwright": "1.48.1",
    "@hungtran/autox-playwright": "3.3.18",
    "lodash.merge": "4.6.2",
    "moment": "2.31.0",
    "moment-business-days": "1.2.0",
    "ts-node": "10.9.2",
    "typescript": "5.5.3"
  }
}
```

### `pnpm-workspace.yaml`
```yaml
# pnpm workspace configuration
# Single-package project (not a monorepo)
packages: []

allowBuilds:
  oracledb: true
  cpu-features: true
  ssh2: true
  sharp: true
```

### `support/analyticsUtil.ts`
```ts
import { IPlaywrightLibrary, Page } from '@hungtran/autox-playwright';

/**
 * Analytics Helper for capturing and validating digitalData events
 * Compliant with HungTran Test Data Security Standards
 */
export interface IAnalyticsEvent {
  eventType: string;
  data: {
    [key: string]: any;
  };
}

export interface IAnalyticsUtil {
  setupEventCapture(): Promise<void>;
  getCapturedEvents(): Promise<IAnalyticsEvent[]>;
  waitForEvent(eventType: string, timeout?: number): Promise<IAnalyticsEvent | null>;
  getDigitalDataObject(): Promise<any>;
  verifyEventExists(eventType: string): Promise<boolean>;
  findEventByType(events: IAnalyticsEvent[], eventType: string): IAnalyticsEvent | undefined;
  logEvents(events: IAnalyticsEvent[]): Promise<void>;
}

export class AnalyticsUtil implements IAnalyticsUtil {
  private page: Page;
  private qe: IPlaywrightLibrary;

  constructor(qe: IPlaywrightLibrary, page: Page) {
    this.page = page;
    this.qe = qe;
  }

  private static instance: IAnalyticsUtil;

  public static getInstance(qe: IPlaywrightLibrary, page: Page): IAnalyticsUtil {
    if (!AnalyticsUtil.instance) AnalyticsUtil.instance = new AnalyticsUtil(qe, page);
    return AnalyticsUtil.instance;
  }

  /**
   * Setup event capture before page loads
   * Intercepts digitalData.event.push() calls
   */
  async setupEventCapture(): Promise<void> {
    await this.page.addInitScript(() => {
      (window as any).capturedAnalyticsEvents = [];
      Object.defineProperty(window, 'digitalData', {
        value: {
          page: {},
          event: {
            push: function (...args: any[]) {
              (window as any).capturedAnalyticsEvents.push(...args);
              return Array.prototype.push.apply(this, args);
            }
          },
          components: []
        },
        writable: true,
        configurable: true
      });
    });
  }

  /**
   * Get all captured analytics events
   * @returns Array of captured analytics events
   */
  async getCapturedEvents(): Promise<IAnalyticsEvent[]> {
    return await this.page.evaluate(() => {
      return (window as any).capturedAnalyticsEvents || [];
    });
  }

  /**
   * Wait for specific event type with timeout
   * @param eventType - The event type to wait for
   * @param timeout - Maximum wait time in milliseconds
   * @returns The matched event or null if timeout
   */
  async waitForEvent(eventType: string, timeout: number = 5000): Promise<IAnalyticsEvent | null> {
    const startTime = Date.now();
    while (Date.now() - startTime < timeout) {
      const events = await this.getCapturedEvents();
      const event = events.find((e: IAnalyticsEvent) => e.eventType === eventType);
      if (event) {
        return event;
      }
      await this.page.waitForTimeout(100);
    }
    return null;
  }

  /**
   * Get digitalData object structure for validation
   * @returns digitalData object from window
   */
  async getDigitalDataObject(): Promise<any> {
    return await this.page.evaluate(() => {
      return (window as any).digitalData;
    });
  }

  /**
   * Verify if an event type was fired
   * @param eventType - The event type to check
   * @returns True if event exists
   */
  async verifyEventExists(eventType: string): Promise<boolean> {
    const events = await this.getCapturedEvents();
    return events.some((e: IAnalyticsEvent) => e.eventType === eventType);
  }

  /**
   * Find event by type in events array
   * @param events - Array of analytics events
   * @param eventType - Event type to find
   * @returns Matched event or undefined
   */
  findEventByType(events: IAnalyticsEvent[], eventType: string): IAnalyticsEvent | undefined {
    return events.find((e) => e.eventType === eventType);
  }

  /**
   * Log events for debugging (masks any PII)
   * Compliant with SecNFR - No PII in logs
   * @param events - Events to log
   */
  async logEvents(events: IAnalyticsEvent[]): Promise<void> {
    const sanitizedEvents = events.map((event) => ({
      eventType: event.eventType,
      timestamp: new Date().toISOString(),
      dataKeys: Object.keys(event.data)
    }));
    await this.qe.log.debug(`Captured ${events.length} analytics events`);
    await this.qe.log.debug(JSON.stringify(sanitizedEvents, null, 2));
  }
}
```

### `support/exampleLibrary.ts`
```ts
import { IPlaywrightLibrary, PlaywrightInstance, Page } from '@hungtran/autox-playwright';
import { IAnalyticsUtil, AnalyticsUtil } from './analyticsUtil';
import { IExampleUtil, ExampleUtil } from './exampleUtil';

export interface IExampleLibrary {
  analytics: IAnalyticsUtil;
  util: IExampleUtil;
}

export function getExampleLibrary(page: Page): IExampleLibrary {
  const qe: IPlaywrightLibrary = PlaywrightInstance.get();
  return {
    analytics: AnalyticsUtil.getInstance(qe, page),
    util: ExampleUtil.getInstance(qe)
  };
}
```

### `support/exampleUtil.ts`
```ts
import { IPlaywrightLibrary, Page } from '@hungtran/autox-playwright';

export interface IExampleUtil {
  navigate(page: Page, exampleString: string): Promise<boolean>;
}

export class ExampleUtil implements IExampleUtil {
  qe: IPlaywrightLibrary;

  private constructor(qe: IPlaywrightLibrary) {
    this.qe = qe;
  }

  private static instance: IExampleUtil;

  public static getInstance(qe: IPlaywrightLibrary): IExampleUtil {
    if (!ExampleUtil.instance) ExampleUtil.instance = new ExampleUtil(qe);
    return ExampleUtil.instance;
  }

  public async navigate(page: Page, exampleString: string): Promise<boolean> {
    await page.goto('https://example.com/components/accordion');
    const textContent = await page.textContent('.example-selector');
    return textContent === exampleString;
  }
}
```

### `support/index.ts`
```ts
export * from './exampleLibrary';
export * from './exampleUtil';
```

### `tests/README.md`
```markdown
# Example tests

Other test examples using the AutoX Core Library features are shared here:
https://github.aus.thenational.com/qe/autox-jest-base

They are available in all published AutoX frameworks in the same way. You can access them with `qe.`

## Examples:
- `qe.api.` to access the Axios Library
- `qe.data.` Load CSVs or JSON files to maps, or to randomise dates, numbers or strings
- `qe.confluence.` to write things to Confluence spaces - good for backing up reports
- `qe.db.` to access the DB tools for:
  - `qe.db.getPostgres()` / `qe.db.getPostgres('label')`
  - `qe.db.getDynamoDB()` / `qe.db.getDynamoDB('label')`
  - `qe.db.getOracle()` / `qe.db.getOracle('label')`
  - `qe.db.getMSSql()` / `qe.db.getMSSql('label')`
- `qe.files.` to open files, write to directories
- `qe.qTest.` to write to Test solution for project integration
- `qe.darkly.` to modify LaunchDarkly toggels for your application
- `qe.goc.` to add patterns for your applications TVT execution for the GOC.
- `qe.performance.` to add transaction timings for your solution
- And much, much more...
```

### `tests/_objects/android.properties`
```properties
appBase=//hierarchy/android.widget.FrameLayout[1]
sit1=//*[@resource-id="au.com.hungtran.sdk.reactnative.demo:id/rb_sit_1"]
sit3=//*[@resource-id="au.com.hungtran.sdk.reactnative.demo:id/rb_sit_3"]
sit4=//*[@resource-id="au.com.hungtran.sdk.reactnative.demo:id/rb_sit_4"]
sit5=//*[@resource-id="au.com.hungtran.sdk.reactnative.demo:id/rb_sit_5"]
miniAppIDText=//*[@resource-id="au.com.hungtran.sdk.reactnative.demo:id/tie_bundle_id"]
bundleHashText=//*[@resource-id="au.com.hungtran.sdk.reactnative.demo:id/tie_bundle_hash"]
title=//android.view.View[@text="Apps"]
launch=//android.widget.Button[@text="Launch"]
nin=//*[@content-desc="NIN"]
alertMessage=//*[@resource-id="android:id/message"]
alertConfirm=//*[@resource-id="android:id/button1"]
terminal=//*[@resource-id="au.com.hungtran.sdk.reactnative.demo:id/tv_log"]
```

### `tests/_objects/ios.properties`
```properties
appBase=//XCUIElementTypeApplication
sit1=//XCUIElementTypeButton[@label="sit1"]
sit3=//XCUIElementTypeButton[@label="sit3"]
sit4=//XCUIElementTypeButton[@label="sit4"]
sit5=//XCUIElementTypeButton[@label="sit5"]
miniAppIDText=//XCUIElementTypeTextField[@value="MiniApp ID:"]
bundleHashText=//XCUIElementTypeTextField[@value="Bundle Hash:"]
title=//XCUIElementTypeStaticText[1]/XCUIElementTypeStaticText[@label="Apps"]
launch=//XCUIElementTypeButton[@label="Launch"]
alertConfirm=//*[@name="alert.confirm"]
alertMessage=//*[@name="AlertViewMessage"]
terminal=//XCUIElementTypeScrollView/XCUIElementTypeOther[1]/XCUIElementTypeOther[1]/XCUIElementTypeTextView[1]
```

### `tests/_objects/uiUtil.properties`
```properties
overview=#overview
checkbox_field=#myCheckboxField
button_group_option_3=input#group01-3
text_input_field=#myInput
```

### `tests/non-ui/api_autox_example.ts`
```ts
import { qe, test } from '@hungtran/autox-playwright';

let token = '';

async function initToken() {
  if (token !== '') return token;

  const payload = {
    client_id: qe.envProps.get('DAF.clientID'),
    client_secret: qe.envProps.get('DAF.clientSecret'),
    grant_type: qe.envProps.get('DAF.grantType'),
    scope: qe.envProps.get('DAF.scope')
  };

  const response = await qe.api.returnPost({
    uri: qe.envProps.get('DAF.URL')!,
    headers: {
      'Content-Type': 'application/json'
    },
    requestBody: payload
  });

  const status = response.status();
  const data = await response.json();
  await qe.log.result(status === 200, `Token request should return 200, got ${status}`);
  token = data.access_token;
  return token;
}

async function createTeam() {
  await initToken();
  const teamData = {
    name: `QE_Team_${Date.now()}`,
    status: 'NEW',
    groups: ['QE1']
  };

  const uri = qe.envProps.get('miniappStoreURL') + '/teams';
  const response = await qe.api.returnPost({
    uri: uri,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      'x-hungtran-accesstoken': token
    },
    requestBody: teamData
  });

  const status = response.status();
  const data = await response.json();
  await qe.log.result(status === 201, `Team creation should return 201, got ${status}`);
  return data.teamId;
}

async function getTeam(teamId: string) {
  const response = await qe.api.returnGet(
    `${qe.envProps.get('miniappStoreURL')}/teams/${teamId}`,
    {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      'x-hungtran-accesstoken': token
    }
  );
  const data = await response.json();
  await qe.log.result(response.status() === 200, `Get team should return 200, got ${response.status()}`);
  return { status: response.status(), data };
}

test.describe('QELibrary API Tests', { tag: ['@BE'] }, () => {
  test('should create and retrieve team using QELibrary', async () => {
    const teamId = await createTeam();
    const response = await getTeam(teamId);
    const responseArray: Map<string, string> = new Map(Object.entries(response.data));
    await qe.log.result(responseArray.has('teamId'), `Field[teamId] should be found in response [${response}]`);
    const fieldValue = responseArray.get('teamId');
    await qe.log.result(
      fieldValue !== undefined,
      `Value [${fieldValue}] for response field [teamId] should been retrieved`
    );
  });
});
```

### `tests/non-ui/api_playwright_vanilla.ts`
```ts
import { qe, request, test } from '@hungtran/autox-playwright';

let apiContext: any;
let token = '';

async function initDAFToken() {
  if (token !== '') return token;
  if (qe.envProps.get('DAF.clientID') === undefined || qe.envProps.get('DAF.URL') === undefined) {
    throw new Error('DAF.URL environment property is undefined or empty');
  }
  if (qe.envProps.get('DAF.clientID') === undefined) throw new Error('envProps value is undefined');
  const response = await apiContext.post(qe.envProps.get('DAF.URL'), {
    headers: {
      'Content-Type': 'application/json',
      'Retry-After': '60'
    },
    data: {
      client_id: qe.envProps.get('DAF.clientID'),
      client_secret: qe.envProps.get('DAF.clientSecret'),
      grant_type: qe.envProps.get('DAF.grantType'),
      scope: qe.envProps.get('DAF.scope')
    }
  });
  await qe.log.result(response.status() === 200, `Token request should return 200, got ${response.status()}`);
  const responseData = await response.json();
  token = responseData.access_token;
  return token;
}

async function getHeaders() {
  await initDAFToken();
  const headers: any = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
    'x-hungtran-accesstoken': token
  };
  return headers;
}

async function createTeam() {
  const teamData = {
    name: `QE_Team_${Date.now()}`,
    status: 'NEW',
    groups: ['QE1']
  };
  const response = await apiContext.post(`${qe.envProps.get('miniappStoreURL')}/teams`, {
    headers: await getHeaders(),
    data: teamData
  });
  await qe.log.result(response.status() === 201, `Team creation should return 201, got ${response.status()}`);
  const responseData = await response.json();
  return responseData.teamId;
}

async function getTeam(teamId: string) {
  const response = await apiContext.get(`${qe.envProps.get('miniappStoreURL')}/teams/${teamId}`, {
    headers: await getHeaders()
  });
  await qe.log.result(response.status() === 200, `Get team should return 200, got ${response.status()}`);
  return response;
}

test.describe('Generic Playwright API Tests', { tag: ['@BE'] }, () => {
  test.beforeAll(async () => {
    apiContext = await request.newContext({
      proxy: {
        server: 'per-context'
      }
    });
  });

  test('should create and retrieve team using Playwright', async () => {
    await initDAFToken();
    const teamId = await createTeam();
    const response = await getTeam(teamId);
    const responseData = await response.json();
    await qe.log.result(Object.hasOwn(responseData, 'teamId'), 'Response should have teamId property');
    await qe.log.result(responseData.teamId === teamId, `teamId should be ${teamId}, got ${responseData.teamId}`);
  });
});
```

### `tests/non-ui/dataUtil_DatesAndRandomizers.ts`
```ts
import { qe, test } from '@hungtran/autox-playwright';
import moment from 'moment';
import momentBiz from 'moment-business-days';

test.describe('DataUtil RANDOMIZERS and DATES Suite', { tag: ['@BE'] }, () => {
  const strConst = 'BCDFGHJKLMNPQRSTVWXYZbcdfghjklmnpqrstvwxyz';
  const str09 = '0123456789';
  const strNon = '/*-+~!@$%^&*()_+-=[]:;.,/{}:?';

  test('get CASH tests - single param generates N-digit dollar amount', async () => {
    try {
      await qe.data.get('[CASH#]');
    } catch (err: any) {
      await qe.log.result(
        err.toString().includes('Expected parameters not supplied for'),
        'Invalid variable should error'
      );
    }

    const cashWithoutRange = (await qe.data.get('[CASH#5]'))!;
    const parsedCash = parseFloat(cashWithoutRange);
    await qe.log.result(
      parsedCash >= 10000 && parsedCash <= 99999,
      `Cash Value: ${parsedCash} should be between 10000 and 99999 inclusive`
    );
  });

  test('get CASH tests - range params generate dollar amount between bounds', async () => {
    const testCash = (await qe.data.get('[CASH#1#9]'))!;
    const parsedTestCash = parseFloat(testCash);
    await qe.log.result(
      testCash.length === 4,
      'Parsed cash has correct chars (1 dollar, 1 decimal point, 2 cents)'
    );
    await qe.log.result(testCash === parsedTestCash.toFixed(2), 'After parsing cash ensure same value occurs');
    await qe.log.result(
      parsedTestCash >= 1 && parsedTestCash <= 9.99,
      'Cash Value should be between 1 and 9.99 inclusive'
    );

    const testCashLarger = (await qe.data.get('[CASH#1000#10000]'))!;
    const parsedTestCashLarger = parseFloat(testCashLarger);
    await qe.log.result(
      testCashLarger.length === 7 || testCashLarger.length === 8,
      'Parsed cash has correct amount of chars'
    );
    await qe.log.result(
      parsedTestCashLarger >= 1000 && parsedTestCashLarger <= 10000.99,
      'Cash Value should be between 1000 and 10000.99 inclusive'
    );

    const testCashSameBounds = (await qe.data.get('[CASH#11#11]'))!;
    const parsedTestCashSameBounds = parseFloat(testCashSameBounds);
    await qe.log.result(testCashSameBounds.length === 5, 'Parsed cash has correct chars for same bounds');
    await qe.log.result(
      parsedTestCashSameBounds >= 11 && parsedTestCashSameBounds <= 11.99,
      'Cash Value should be between 11 and 11.99 inclusive'
    );
  });

  test('get NUM tests - single param generates N-digit integer', async () => {
    try {
      await qe.data.get('[NUM#]');
    } catch (err: any) {
      await qe.log.result(
        err.toString().includes('Expected parameters not supplied for'),
        'Invalid variable should error'
      );
    }

    const numWithoutRanges = (await qe.data.get('[NUM#4]'))!;
    const parsedNum = parseInt(numWithoutRanges, 10);
    await qe.log.result(numWithoutRanges.length === 4, 'Parsed num has correct amount of chars');
    await qe.log.result(!isNaN(parsedNum), 'Parsed num is a number');
    await qe.log.result(
      parsedNum >= 1000 && parsedNum <= 9999,
      `Num Value ${parsedNum} should be between 1000 and 9999 inclusive`
    );
  });

  test('get NUM tests - range params generate integer between bounds', async () => {
    const testNum = (await qe.data.get('[NUM#10#99]'))!;
    const parsedTestNum = parseInt(testNum, 10);
    await qe.log.result(testNum.length === 2, 'Parsed num has correct amount of chars');
    await qe.log.result(!isNaN(parsedTestNum), 'Parsed num is a number');
    await qe.log.result(parsedTestNum >= 10 && parsedTestNum <= 99, 'Num Value should be between 10 and 99');

    const testNumLarger = (await qe.data.get('[NUM#10000#100000]'))!;
    const parsedTestNumLarger = parseInt(testNumLarger, 10);
    await qe.log.result(
      testNumLarger.length === 5 || testNumLarger.length === 6,
      'Parsed num has correct amount of chars'
    );
    await qe.log.result(parsedTestNumLarger >= 10000 && parsedTestNumLarger <= 100000, 'Num Value in range');

    const testNumSameBounds = (await qe.data.get('[NUM#50#50]'))!;
    const parsedTestNumSameBounds = parseInt(testNumSameBounds, 10);
    await qe.log.result(parsedTestNumSameBounds === 50, 'Same bounds should return exact value');
  });

  test('get STR tests - generates random alphanumeric+special string', async () => {
    try {
      await qe.data.get('[STR#10#20]');
    } catch (err: any) {
      await qe.log.result(
        err.toString().includes('Expected parameters not supplied for'),
        'Invalid variable should error'
      );
    }

    const testRandom = (await qe.data.get('[STR#10]'))!;
    await qe.log.result(testRandom.length === 10, 'Get value returns correct length string');
    let correctChars = true;
    for (const checkChar of testRandom) {
      if (!(strConst + str09 + strNon).includes(checkChar)) {
        correctChars = false;
      }
    }
    await qe.log.result(correctChars, 'Char in random string is in specified set');
  });

  test('get ALPHA tests - generates alphabetic-only string', async () => {
    try {
      await qe.data.get('[ALPHA#10#20]');
    } catch (err: any) {
      await qe.log.result(
        err.toString().includes('Expected parameters not supplied for'),
        'Invalid variable should error'
      );
    }

    const testAlpha = (await qe.data.get('[ALPHA#20]'))!;
    await qe.log.result(testAlpha.length === 20, 'Get value returns correct length string');
    let correctChars = true;
    for (const checkChar of testAlpha) {
      if (!strConst.includes(checkChar)) {
        correctChars = false;
      }
    }
    await qe.log.result(correctChars, 'Char in alpha string is in specified set of alphabetical letters');
  });

  test('get NULL, BLANK, SKIP tests - action keywords return null', async () => {
    const testNull = await qe.data.get('[NULL]');
    const testBlank = await qe.data.get('[BLANK]');
    const testSkip = await qe.data.get('[SKIP]');
    await qe.log.result(testNull === null, `Get value NULL returns null [${testNull}]`);
    await qe.log.result(testBlank === null, `Get value BLANK returns null [${testBlank}]`);
    await qe.log.result(testSkip === null, `Get value SKIP returns null [${testSkip}]`);
  });

  test('get DATE tests - current date and increments', async () => {
    const testDateNoIncrement = await qe.data.get('[DATE]');
    const checkNoIncrement = new Date(Date.now());
    const formattedCheckNoIncrement = moment(checkNoIncrement).format('DD/MM/YYYY');
    await qe.log.result(
      testDateNoIncrement === formattedCheckNoIncrement,
      'Date with no increment returns current date'
    );

    const testDateIncrementNoTypeFlag = await qe.data.get('[DATE#10]');
    const checkDate = new Date(Date.now());
    checkDate.setDate(checkDate.getDate() + 10);
    const formattedCheckDate = moment(checkDate).format('DD/MM/YYYY');
    await qe.log.result(
      testDateIncrementNoTypeFlag === formattedCheckDate,
      'Date with only increment returns correct result'
    );
  });

  test('get DATE tests - type flags (D, M, Y) for different increments', async () => {
    const testDateIncrementWithDateFlag = await qe.data.get('[DATE#D#20]');
    const checkDateD = new Date(Date.now());
    checkDateD.setDate(checkDateD.getDate() + 20);
    const formattedCheckDateD = moment(checkDateD).format('DD/MM/YYYY');
    await qe.log.result(
      testDateIncrementWithDateFlag === formattedCheckDateD,
      'Date with D flag and increment returns correct result'
    );

    const testDateIncrementWithMonthFlag = await qe.data.get('[DATE#M#5]');
    const checkMonth = new Date(Date.now());
    checkMonth.setMonth(checkMonth.getMonth() + 5);
    const formattedCheckMonth = moment(checkMonth).format('DD/MM/YYYY');
    await qe.log.result(
      testDateIncrementWithMonthFlag === formattedCheckMonth,
      'Date with M flag and increment returns correct result'
    );

    const testDateIncrementWithYearFlag = await qe.data.get('[DATE#Y#8]');
    const checkYear = new Date(Date.now());
    checkYear.setFullYear(checkYear.getFullYear() + 8);
    const formattedCheckYear = moment(checkYear).format('DD/MM/YYYY');
    await qe.log.result(
      testDateIncrementWithYearFlag === formattedCheckYear,
      'Date with Y flag and increment returns correct result'
    );
  });

  test('get DATE tests - custom format patterns', async () => {
    const testFormatting = await qe.data.get('[DATE#Y#8#YYYY/DD/MM]');
    const checkYear = new Date(Date.now());
    checkYear.setFullYear(checkYear.getFullYear() + 8);
    const formattedCheckFormatting = moment(checkYear).format('YYYY/DD/MM');
    await qe.log.result(
      testFormatting === formattedCheckFormatting,
      'Date with custom format returns correct result'
    );
  });

  test('get BIZDATE tests - business day calculations', async () => {
    const testBizDateNoIncrement = await qe.data.get('[BIZDATE]');
    const checkNoIncrementBiz = new Date(Date.now());
    const formattedCheckNoIncrementBiz = moment(checkNoIncrementBiz).format('DD/MM/YYYY');
    await qe.log.result(
      testBizDateNoIncrement === formattedCheckNoIncrementBiz,
      'BizDate with no increment returns current date'
    );

    const testBizDateIncrementNoTypeFlag = await qe.data.get('[BIZDATE#10]');
    const checkBizDate = momentBiz(new Date(Date.now())).businessAdd(10);
    const formattedCheckBizDate = checkBizDate.format('DD/MM/YYYY');
    await qe.log.result(
      testBizDateIncrementNoTypeFlag === formattedCheckBizDate,
      'BizDate with increment skips weekends correctly'
    );

    const testBizDateIncrementWithMonthFlag = await qe.data.get('[BIZDATE#M#5]');
    const checkMonthBiz = new Date(Date.now());
    checkMonthBiz.setMonth(checkMonthBiz.getMonth() + 5);
    const correctedCheckMonth = !momentBiz(checkMonthBiz).isBusinessDay()
      ? momentBiz(checkMonthBiz).nextBusinessDay()
      : momentBiz(checkMonthBiz);
    const formattedCheckMonthBiz = momentBiz(correctedCheckMonth).format('DD/MM/YYYY');
    await qe.log.result(
      testBizDateIncrementWithMonthFlag === formattedCheckMonthBiz,
      'BizDate with M flag adjusts to next business day if needed'
    );
  });

  test('get NAME tests - generates random Australian names', async () => {
    const name: any = await qe.data.getName();
    await qe.log.result(
      typeof name.first === 'string' &&
        typeof name.last === 'string' &&
        name.first.length > 0 &&
        name.last.length > 0 &&
        /^[a-zA-Z\s'-]+$/.test(name.first) &&
        /^[a-zA-Z\s'-]+$/.test(name.last),
      `getName() returns valid name object: ${name.first} ${name.last}`
    );

    const nextName: any = await qe.data.getName();
    await qe.log.result(
      name.first !== nextName.first || name.last !== nextName.last,
      `getName() generates different names each call: ${name.first} ${name.last} vs ${nextName.first} ${nextName.last}`
    );
  });

  test('get Phone tests - Australian landline format', async () => {
    const phoneNull = await qe.data.getPhone();
    const phoneTrue = await qe.data.getPhone(true);
    const phoneFalse = await qe.data.getPhone(false);
    await qe.log.result(
      !phoneNull.includes(' ') && phoneTrue.includes(' ') && !phoneFalse.includes(' '),
      `getPhone(spaces) controls formatting: no-param[${phoneNull}] false[${phoneFalse}] true[${phoneTrue}]`
    );
    await qe.log.result(
      phoneNull !== phoneFalse && phoneNull !== phoneTrue,
      'getPhone() generates different numbers each call'
    );
  });

  test('get International Phone tests - +61 format', async () => {
    const phoneIntNull = await qe.data.getInternationalPhone();
    const phoneIntTrue = await qe.data.getInternationalPhone(true);
    const phoneIntFalse = await qe.data.getInternationalPhone(false);
    await qe.log.result(
      phoneIntNull.startsWith('+61') && phoneIntFalse.startsWith('+61') && phoneIntTrue.startsWith('+61'),
      'getInternationalPhone() starts with +61'
    );
    await qe.log.result(
      !phoneIntNull.includes(' ') && phoneIntTrue.includes(' ') && !phoneIntFalse.includes(' '),
      `getInternationalPhone(spaces) controls formatting: no-param[${phoneIntNull}] true[${phoneIntTrue}]`
    );
  });

  test('get Mobile tests - Australian mobile format starting with 04', async () => {
    const mobileNull = await qe.data.getMobile();
    const mobileTrue = await qe.data.getMobile(true);
    const mobileFalse = await qe.data.getMobile(false);
    await qe.log.result(
      mobileNull.startsWith('04') && mobileFalse.startsWith('04') && mobileTrue.startsWith('04'),
      'getMobile() generates numbers starting with 04'
    );
    await qe.log.result(
      !mobileNull.includes(' ') && mobileTrue.includes(' ') && !mobileFalse.includes(' '),
      `getMobile(spaces) controls formatting: no-param[${mobileNull}] true[${mobileTrue}]`
    );
    await qe.log.result(
      mobileNull !== mobileFalse && mobileNull !== mobileTrue,
      'getMobile() generates different numbers each call'
    );
  });

  test('get Email tests - generates email from name params', async () => {
    const name = await qe.data.getName();
    const emailParams = await qe.data.getEmail('Roger', 'Dodger');
    const emailGetName = await qe.data.getEmail(name);
    await qe.log.result(
      emailParams.includes('@') && emailParams.toLowerCase().includes('roger'),
      `getEmail(first, last) generates valid email: ${emailParams}`
    );
    await qe.log.result(
      emailGetName.includes('@') && emailGetName.toLowerCase().includes(name.first.toLowerCase()),
      `getEmail(nameObj) generates valid email: ${emailGetName}`
    );
    const email1 = (await qe.data.getEmail(name)).split('@')[1];
    const email2 = (await qe.data.getEmail(name)).split('@')[1];
    await qe.log.result(email1 !== email2, `getEmail() randomises domain each call: ${email1} vs ${email2}`);
  });

  test('isDataType unit testing - validates supported data type keywords', async () => {
    const dataTypes = ['ALPHA', 'BLANK', 'BIZDATE', 'CASH', 'CLEAR', 'DATE', 'NULL', 'NUM', 'SKIP', 'STR'];
    for (const dataType of dataTypes) {
      await qe.log.result(await qe.data.isDataType(dataType), `DataType "${dataType}" should return true`);
    }
    for (let numberInput = 0; numberInput < 5; numberInput++) {
      await qe.log.result(
        !(await qe.data.isDataType(numberInput.toString())),
        `Number input "${numberInput}" should return false`
      );
    }
  });
});
```

### `tests/non-ui/openSearchUtil_example.ts`
```ts
import { qe, test } from '@hungtran/autox-playwright';

test.describe.skip('OpenSearch Util', { tag: ['@BE'] }, () => {
  test('should retrieve logs using a saved search template', async () => {
    const response = await qe.openSearch.getLogs(
      'strategy_and_innovation:pilot_onboarding_api_v1',
      'strategyinnovation_nonprod*',
      {
        pilotName: 'example'
      }
    );

    await qe.log.result(
      ((response as any).responses[0] as any).status === 200,
      `OpenSearch response status should be 200, got ${(response as any).responses[0].status}`
    );
  });
});
```

### `tests/non-ui/postgresDB_example.ts`
```ts
import { qe, test } from '@hungtran/autox-playwright';

// will work in linux, just have to sort out secrets
if (process.platform !== 'linux') {
  test.describe('PostgresQL Test Suite', { tag: ['@BE'] }, () => {
    test.beforeAll(async () => {
      await qe.log.label('nabAppID', 'autox-postgresDB');
    });

    test('Postgres DB - Retrieving from table', async () => {
      test.setTimeout(30000);
      const output = await qe.db
        .getPostgres()
        .returnQueryResult(
          undefined,
          "SELECT COUNT(*) FROM test_execution te WHERE te.framework = 'autox-playwright'",
          true
        );

      process.stdout.write(`Columns are: ${await output!.fields.map((field) => field.name)}\n`);
      output!.rows.forEach((val) => process.stdout.write(JSON.stringify(val) + '\n'));
    });
  });
}
```

### `tests/non-ui/supportUtil_example.ts`
```ts
import { qe, test } from '@hungtran/autox-playwright';

test.describe('Support Utility examples', { tag: ['@BE'] }, () => {
  test.beforeEach(async () => {
    await qe.log.label('nabAppID', 'autox-support');
  });

  test('Verify the Support utils', async () => {
    await qe.log.result((await qe.support.toBool('testing')) === false, 'toBool("testing") should be false');
    await qe.log.result((await qe.support.toBool('true')) === true, 'toBool("true") should be true');
    await qe.log.result((await qe.support.toBool(1)) === true, 'toBool(1) should be true');

    if ((await qe.support.getOS()) === 'Linux') {
      await qe.log.result((await qe.support.isLinux()) === true, 'isLinux() should be true on Linux');
      await qe.log.result((await qe.support.isMac()) === false, 'isMac() should be false on Linux');
    } else if ((await qe.support.getOS()) === 'Windows') {
      await qe.log.result((await qe.support.isWin()) === true, 'isWin() should be true on Windows');
      await qe.log.result((await qe.support.isLinux()) === false, 'isLinux() should be false on Windows');
    } else if ((await qe.support.getOS()) === 'Mac') {
      await qe.log.result((await qe.support.isMac()) === true, 'isMac() should be true on Mac');
      await qe.log.result((await qe.support.isWin()) === false, 'isWin() should be false on Mac');
    }

    await qe.log.result((await qe.support.isNumber('abc')) === false, 'isNumber("abc") should be false');
    await qe.log.result((await qe.support.isNumber(123)) === true, 'isNumber(123) should be true');
    await qe.log.result((await qe.support.isNull(null)) === true, 'isNull(null) should be true');
    await qe.log.result((await qe.support.isNull('test')) === false, 'isNull("test") should be false');

    const str20 = await qe.support.randomString(20);
    await qe.log.result(str20.length === 20, `randomString(20) length should be 20, got ${str20.length}`);
    const str0 = await qe.support.randomString(0);
    await qe.log.result(str0.length === 0, `randomString(0) length should be 0, got ${str0.length}`);

    const password = 'strongpassword';
    const sampleText = 'Hello, World!';
    const encrypted = await qe.support.encryptString(sampleText, password);
    await qe.log.result(encrypted !== undefined, 'Encrypted string should be defined');
    await qe.log.result(typeof encrypted === 'string', `Encrypted should be a string, got ${typeof encrypted}`);
    await qe.log.result(encrypted.length > 0, 'Encrypted string should not be empty');
    await qe.log.result(!encrypted.includes(sampleText), 'Encrypted string should not contain the original text');
    await qe.log.result(encrypted.includes(':'), 'Encrypted string should use authenticated format with HMAC');

    const hmacPart = encrypted.split(':')[0];
    await qe.log.result(hmacPart.length === 64, `HMAC should be 64 hex chars (SHA256), got ${hmacPart.length}`);

    const decrypted = await qe.support.decryptString(encrypted, password);
    await qe.log.result(decrypted.success === true, 'Decryption should succeed');
    await qe.log.result(
      decrypted.data === sampleText,
      `Decrypted data should be "${sampleText}", got "${decrypted.data}"`
    );

    const invalidDecrypt = await qe.support.decryptString('InvalidEncryptedText', password);
    await qe.log.result(invalidDecrypt.success === false, 'Decryption of invalid text should fail');

    const failCheck = await qe.support.decryptString(encrypted, 'wrongpassword');
    await qe.log.result(failCheck.success === false, 'Decryption with wrong password should fail');

    const splitResult = await qe.support.splitMulti('hello-world/Playwright Test', ['-', '/', ' ']);
    await qe.log.result(
      JSON.stringify(splitResult) === JSON.stringify(['hello', 'world', 'Playwright', 'Test']),
      `splitMulti should return ["hello", "world", "Playwright", "Test"], got ${JSON.stringify(splitResult)}`
    );

    const noDelimResult = await qe.support.splitMulti('NoDelimitersHere', ['-']);
    await qe.log.result(
      JSON.stringify(noDelimResult) === JSON.stringify(['NoDelimitersHere']),
      `splitMulti with no match should return ["NoDelimitersHere"], got ${JSON.stringify(noDelimResult)}`
    );

    const emptyDelimResult = await qe.support.splitMulti('Hello, World!', []);
    await qe.log.result(
      JSON.stringify(emptyDelimResult) === JSON.stringify(['Hello, World!']),
      `splitMulti with empty delimiters should return original, got ${JSON.stringify(emptyDelimResult)}`
    );
  });

  test('Where am I running...', async () => {
    if (qe.support.isJenkins()) {
      await qe.log.result(process.env.WORKSPACE !== undefined, 'Workspace should exist in env vars');
    } else if (qe.support.isHarness()) {
      await qe.log.result(process.env.WORKSPACE !== undefined, 'Workspace should exist in env vars');
    } else {
      await qe.log.result(process.env.WORKSPACE === undefined, 'Workspace should not exist in local vars');
    }
  });
});
```

### `tests/ui/browserUtil_example.ts`
```ts
import { qe, test } from '@hungtran/autox-playwright';

test.describe('Browser Utility examples', { tag: ['@FE'] }, async () => {
  const validUrl = 'https://github.aus.thenational.com/pages/HungTran-X/nui-react-docs/master/';

  test.beforeEach(async () => {
    await qe.log.label('nabAppID', 'autox-browserUtil');
  });

  test('goToUrl - Navigate to URL without options successfully', async ({ page }) => {
    await page.goto(validUrl, {});
    const currentUrl = page.url();
    await qe.log.result(currentUrl === validUrl, `URL should be "${validUrl}", got "${currentUrl}"`);
    await qe.log.result(
      /.*github\.aus\.thenational\.com.*/.test(currentUrl),
      `URL should contain "github.aus.thenational.com", got "${currentUrl}"`
    );
  });

  test('goToUrl - Navigate using custom waitUntil successfully', async ({ page }) => {
    const response = await page.goto(validUrl, {
      waitUntil: 'commit'
    });
    await qe.log.result(response?.status() === 200, `Response status should be 200, got ${response?.status()}`);
    await qe.log.result(!(await page.locator('a > img').isVisible()), 'Image should not be visible before load');
    await page.waitForLoadState('load');
    await page.locator('a > img').waitFor({
      state: 'visible',
      timeout: 15000
    });
    await qe.log.result(await page.locator('a > img').isVisible(), 'Image should be visible after load');
  });

  test('getBrowserType successfully', async ({ page }) => {
    const browserType = await qe.browser.getBrowserType();
    await qe.log.result(browserType === 'chromium', `Browser type should be "chromium", got "${browserType}"`);
  });

  test('executeScript successfully', async ({ page }) => {
    const scriptResult = await qe.browser.executeJavaScript(async () => {
      await new Promise((resolve) => setTimeout(resolve, 100));
      return 'abc';
    });
    await qe.log.result(/abc/.test(scriptResult), `Script result should match "abc", got "${scriptResult}"`);
    await page.goto(validUrl);
    const titleResult = await qe.browser.executeJavaScript('document.title');
    await qe.log.result(
      /Nab/.test(titleResult as string),
      `Document title should contain "Nab", got "${titleResult}"`
    );
  });

  test('Verify browser title successfully', async ({ page }) => {
    await page.goto(validUrl);
    const title = await page.title();
    await qe.log.result(title === 'Nab UI - React', `Title should be "Nab UI - React", got "${title}"`);
    await qe.log.result(title !== 'Playwright', `Title should not be "Playwright", got "${title}"`);
    await qe.log.result(/.*Nab/.test(title), `Title should match pattern ".*Nab", got "${title}"`);
  });

  test('Add/get/clear cookies successfully', async ({ page }) => {
    const sampleCookies = {
      name: 'first',
      value: '1',
      url: validUrl
    };
    await test.step('set cookies', async () => {
      await qe.browser.addCookies([
        sampleCookies,
        {
          name: 'second',
          value: '2',
          url: 'http://localhost'
        }
      ]);
    });
    await test.step('verify set cookies', async () => {
      const actualCookies = await qe.browser.getCookies();
      await qe.log.result(actualCookies.length === 2, `Should have 2 cookies, got ${actualCookies.length}`);
      await qe.log.result(
        actualCookies[0].name === 'first',
        `First cookie name should be "first", got "${actualCookies[0].name}"`
      );
      const filteredCookies = await qe.browser.getCookies(validUrl);
      await qe.log.result(
        filteredCookies.length === 1,
        `Should have 1 cookie for validUrl, got ${filteredCookies.length}`
      );
    });
    await test.step('clean cookies and verify', async () => {
      await qe.browser.clearCookies({
        name: 'first'
      });
      const afterClear = await qe.browser.getCookies();
      await qe.log.result(
        afterClear.length === 1,
        `Should have 1 cookie after clearing "first", got ${afterClear.length}`
      );
      await qe.browser.clearCookies();
      const afterClearAll = await qe.browser.getCookies();
      await qe.log.result(
        afterClearAll.length === 0,
        `Should have 0 cookies after clearing all, got ${afterClearAll.length}`
      );
    });
  });
});
```

### `tests/ui/diagnosticsUtil_example.ts`
```ts
import { qe, test } from '@hungtran/autox-playwright';

test.describe('Diagnostics Utility examples', { tag: ['@FE'] }, async () => {
  test.beforeEach(async () => {
    await qe.log.label('nabAppID', 'autox-diagnosticsUtil');
  });

  test('Getting the browser metrics and browser performance metrics', async ({ page }) => {
    const url = 'https://nabrwd-sit4-nabrwd.ewcs.extnp.hungtran.com.au/';
    const { exec } = await import('child_process');
    await new Promise((resolve) => {
      exec(`curl -I "${url}"`, (error: any, stdout: string) => {
        console.log('Curl response:', stdout);
        if (error) console.log('Curl error:', error.message);
        resolve(stdout);
      });
    });

    await qe.screen.screenshot();
    await page.goto(url, {
      waitUntil: 'domcontentloaded',
      timeout: 0
    });
    await qe.wait.forDisplayed('#quick-login');
    await qe.log.result(await page.locator('#quick-login').isVisible(), 'Quick login element should be visible');
    await qe.screen.screenshot();
    const paintMetrics = await qe.diagnostics.getBrowserPerformanceMetrics();
    console.log('::: Paint Metrics :::', JSON.stringify(paintMetrics, null, 2));
    await qe.diagnostics.getMetrics();
  });

  test('lighthouse with Playwright', async ({ page }) => {
    try {
      await qe.diagnostics.performLighthouseAudit(
        'https://github.aus.thenational.com/pages/HungTran-X/elevate/main/?path=/docs/components-component-tracker--documentation',
        {
          performance: 10,
          accessibility: 10,
          'best-practices': 10,
          seo: 10
        },
        9224
      );
    } finally {
      await page.close();
    }
  });
});
```

### `tests/ui/mockRouteUtil_example.ts`
```ts
import { qe, Route, test } from '@hungtran/autox-playwright';

test.describe('Mock Route Utility examples', { tag: ['@FE'] }, async () => {
  let callbackTriggered: boolean;

  test.beforeEach(async () => {
    await qe.log.label('nabAppID', 'autox-mockRouteUtil');
    callbackTriggered = false;
  });

  test('should mock a single route with delay, and callback', async ({ page }) => {
    const startTime = Date.now();
    const delayMs = 500;
    await qe.mockRoute.route({
      options: {
        endpoint: 'https://mock.api/test',
        status: 200,
        body: 'mocked'
      },
      delayMs,
      routeCallback: (route: Route) => {
        callbackTriggered = true;
        route.fulfill({
          status: 200,
          body: 'mocked'
        });
      }
    });
    const response = await page.evaluate(async () => {
      const res = await fetch('https://mock.api/test');
      return {
        status: res.status,
        body: await res.text()
      };
    });
    const endTime = Date.now();
    await qe.log.result(
      response.status === 200 && response.body === 'mocked',
      `Response should be {status: 200, body: "mocked"}, got {status: ${response.status}, body: "${response.body}"}`
    );
    await qe.log.result(
      endTime - startTime >= delayMs,
      `Elapsed time should be >= ${delayMs}ms, got ${endTime - startTime}ms`
    );
    await qe.log.result(callbackTriggered === true, 'Route callback should have been triggered');
  });

  test('should mock multiple routes using routes() method', async ({ page }) => {
    await qe.mockRoute.routes([
      {
        options: {
          endpoint: 'https://mock.api/1',
          status: 200,
          body: 'mocked1'
        }
      },
      {
        options: {
          endpoint: 'https://mock.api/2',
          status: 404,
          body: 'not found'
        }
      }
    ]);
    const response1 = await page.evaluate(async () => {
      const res = await fetch('https://mock.api/1');
      return res.text();
    });
    const response2 = await page.evaluate(async () => {
      const res = await fetch('https://mock.api/2');
      return res.text();
    });
    await qe.log.result(response1 === 'mocked1', `Route /1 should return "mocked1", got "${response1}"`);
    await qe.log.result(response2 === 'not found', `Route /2 should return "not found", got "${response2}"`);
  });

  test('should NOT delay, or trigger callback when not specified', async ({ page }) => {
    const startTime = Date.now();
    await qe.mockRoute.route({
      options: {
        endpoint: 'https://mock.api/test',
        status: 200,
        body: 'mocked'
      }
    });
    const response = await page.evaluate(async () => {
      const res = await fetch('https://mock.api/test');
      return {
        status: res.status,
        body: await res.text()
      };
    });
    const endTime = Date.now();
    await qe.log.result(
      response.status === 200 && response.body === 'mocked',
      `Response should be {status: 200, body: "mocked"}, got {status: ${response.status}, body: "${response.body}"}`
    );
    await qe.log.result(
      endTime - startTime < 500,
      `Elapsed time should be < 500ms, got ${endTime - startTime}ms`
    );
    await qe.log.result(callbackTriggered === false, 'Route callback should not have been triggered');
  });

  test('should mock route using routeWithConditions() method when shouldMockFn return true', async ({ page }) => {
    await qe.mockRoute.routeWithCondition({
      options: {
        endpoint: 'https://mock.api/test',
        status: 200,
        body: 'mocked'
      },
      shouldMockFn: () => true
    });
    const response = await page.evaluate(async () => {
      const res = await fetch('https://mock.api/test');
      return {
        status: res.status,
        body: await res.text()
      };
    });
    await qe.log.result(
      response.status === 200 && response.body === 'mocked',
      `Conditional mock response should be {status: 200, body: "mocked"}, got {status: ${response.status}, body: "${response.body}"}`
    );
  });

  test('should not mock route using routeWithConditions() method when shouldMockFn return false', async ({
    page
  }) => {
    await qe.mockRoute.routeWithCondition({
      options: {
        endpoint: '**/teams',
        status: 403,
        body: 'Forbidden'
      },
      shouldMockFn: () => false
    });
    const response = await page.goto(`${qe.envProps.get('miniappStoreURL')}/teams`);
    await qe.log.result(
      response?.status() !== 403,
      `Response status should not be 403 when mock is disabled, got ${response?.status()}`
    );
  });

  test('should mock multiple routes using routesWithConditions() method when shouldMockFn returns true', async ({
    page
  }) => {
    await qe.mockRoute.routesWithConditions([
      {
        options: {
          endpoint: 'https://mock.api/1',
          status: 200,
          body: 'mocked1'
        },
        shouldMockFn: () => true
      },
      {
        options: {
          endpoint: 'https://mock.api/2',
          status: 404,
          body: 'not found'
        },
        shouldMockFn: () => true
      }
    ]);
    const response1 = await page.evaluate(async () => {
      const res = await fetch('https://mock.api/1');
      return res.text();
    });
    const response2 = await page.evaluate(async () => {
      const res = await fetch('https://mock.api/2');
      return res.text();
    });
    await qe.log.result(response1 === 'mocked1', `Conditional route /1 should return "mocked1", got "${response1}"`);
    await qe.log.result(
      response2 === 'not found',
      `Conditional route /2 should return "not found", got "${response2}"`
    );
  });

  test('should reset routes and allow real requests after reset', async ({ page }) => {
    await qe.mockRoute.route({
      options: {
        endpoint: '**/teams',
        status: 200,
        body: JSON.stringify({
          id: 1
        })
      }
    });
    await qe.mockRoute.resetRoutes();
    const response = await page.goto(`${qe.envProps.get('miniappStoreURL')}/teams`);
    await qe.log.result(
      response?.status() !== 200,
      `After reset, response status should not be mocked 200, got ${response?.status()}`
    );
  });
});
```

### `tests/ui/screenshotUtil_example.ts`
```ts
import { qe, test } from '@hungtran/autox-playwright';

test.describe('Screenshot Utility examples', { tag: ['@UX'] }, async () => {
  test.beforeEach(async ({ page }) => {
    await qe.log.label('nabAppID', 'autox-screenshotUtil');
    await page.goto('https://github.aus.thenational.com/pages/HungTran-X/nui-react-docs/master/');
  });

  test('Verify user can take screenshots', async () => {
    const fullPage = await qe.screen.screenshot('fullPage');
    await qe.log.result(
      await qe.files.exists(fullPage),
      `The full page screenshot should exist in the path:${fullPage}`
    );
    const fullscreenSize = await qe.files.size(fullPage);

    const viewport = await qe.screen.screenshot('viewport', false);
    await qe.log.result(
      await qe.files.exists(viewport),
      `The viewport screenshot should exist in the path:${viewport}`
    );
    const viewportSize = await qe.files.size(viewport);

    const selector = await qe.screen.screenshotElement('.Table__TableStyled-inzbUQ', 'engagement table');
    await qe.log.result(
      await qe.files.exists(selector),
      `The selector screenshot should exist in the path:${selector}`
    );
    const selectorSize = await qe.files.size(selector);

    await qe.log.result(
      fullscreenSize >= viewportSize,
      `The Full Page screenshot should be bigger than the Viewport screenshot: ${fullscreenSize} >= ${viewportSize}`
    );
    await qe.log.result(
      viewportSize > selectorSize,
      `The Viewport screenshot should be bigger than the selector screenshot: ${viewportSize} >= ${selectorSize}`
    );
  });
});
```

### `tests/ui/uiUtil_example.ts`
```ts
import { qe, test } from '@hungtran/autox-playwright';
import { test as applitoolsTest } from '@applitools/eyes-playwright/fixture';
import { getExampleLibrary, IExampleLibrary } from '../../support';

let demo: IExampleLibrary;

test.describe('UI Utility examples', { tag: ['@FE'] }, async () => {
  test.beforeEach(async ({ page }) => {
    qe.data.initObjProps('uiUtil');
    (global as any).currentPage = page;
    if (!process.env.APPLITOOLS_BRANCH_NAME) {
      const branchName = await qe.support.getGitBranchName();
      process.env.APPLITOOLS_BRANCH_NAME = branchName;
    }
    await qe.log.label('nabAppID', 'autox-uiUtil');
  });

  applitoolsTest('get started link', async ({ page }) => {
    await page.goto('https://github.aus.thenational.com/pages/HungTran-X/nui-react-docs/master/', {
      timeout: 10000
    });
    const pageTitle = await page.title();
    await qe.log.result(
      /Nab UI - React/.test(pageTitle),
      `Page title should match "Nab UI - React", got "${pageTitle}"`
    );

    await test.step('confirm we are on the right screen', async (step) => {
      step.skip(qe.process.BROWSER === 'webkit', 'The feature is not available in Webkit');
      await qe.visual.check('Home', qe.projectProps.applitools.matchLevel);
    });

    await page
      .getByRole('link', {
        name: 'Getting started'
      })
      .click();
    await page.waitForLoadState('domcontentloaded', {
      timeout: 5000
    });

    const heading = page.getByRole('heading', {
      name: 'Getting started'
    });
    await qe.log.result(await heading.isVisible(), 'Getting started heading should be visible');
    await qe.visual.checkRegion('Getting Started Section', '.Page__Container-eUbTcM');
  });

  test('Test getText function', async ({ page }) => {
    await page.goto('https://github.aus.thenational.com/pages/HungTran-X/nui-react-docs/master/components/AudioPlayer', {
      waitUntil: 'domcontentloaded'
    });
    const text = await qe.ui.getText(qe.objProps.get('overview')!);
    await qe.log.result(text !== null, `Expected text should return [${text}]`);
  });

  test('Test click function', async ({ page }) => {
    await page.goto(
      'https://github.aus.thenational.com/pages/HungTran-X/nui-react-docs/master/components/buttongroupitem',
      {
        waitUntil: 'domcontentloaded'
      }
    );
    await qe.ui.click(qe.objProps.get('button_group_option_3')!, {
      force: true
    });
  });

  test.skip('Test check/uncheck function', async ({ page }) => {
    await page.goto('https://github.aus.thenational.com/pages/HungTran-X/nui-react-docs/master/components/checkbox', {
      waitUntil: 'domcontentloaded'
    });
    await qe.ui.check(qe.objProps.get('checkbox_field')!);
    await qe.ui.unCheck(qe.objProps.get('checkbox_field')!);
  });

  test('Test fill/cleartext function', async ({ page }) => {
    await page.goto('https://github.aus.thenational.com/pages/HungTran-X/nui-react-docs/master/components/forminput', {
      waitUntil: 'domcontentloaded'
    });
    await qe.ui.fill(qe.objProps.get('text_input_field')!, 'my text');
    await qe.ui.clearText(qe.objProps.get('text_input_field')!);
  });

  test('Test clickByText function', async ({ page }) => {
    await page.goto('https://github.aus.thenational.com/pages/HungTran-X/nui-react-docs/master/components/button', {
      waitUntil: 'domcontentloaded'
    });
    await qe.ui.clickByText('Equal value 1');
  });

  test('Test selectDropDownMenuOfLabelByText function', async ({ page }) => {
    await page.goto('https://github.aus.thenational.com/pages/HungTran-X/nui-react-docs/master/components/dropdown', {
      waitUntil: 'domcontentloaded'
    });
    await qe.ui.selectDropDownMenuOfLabelByText('List of options(Optional)', 'Option 1');
  });

  test.skip('Test checkElementByLabel and unCheckElementByLabel function', async ({ page }) => {
    await page.goto('https://github.aus.thenational.com/pages/HungTran-X/nui-react-docs/master/components/checkbox', {
      waitUntil: 'domcontentloaded'
    });
    await qe.ui.checkElementByLabel('Check the box');
    await qe.ui.unCheckElementByLabel('Check the box');

    await page.goto('https://github.aus.thenational.com/pages/HungTran-X/nui-react-docs/master/components/checkbox', {
      waitUntil: 'domcontentloaded'
    });
    await qe.ui.checkElementByLabelInGroup('Select some options(Optional)', 'Option 1');
    await qe.ui.unCheckElementByLabelInGroup('Select some options(Optional)', 'Option 1');
  });

  test('Test selectDropDownMenuOfLabelById function', async ({ page }) => {
    await page.goto('https://github.aus.thenational.com/pages/HungTran-X/nui-react-docs/master/components/dropdown', {
      waitUntil: 'domcontentloaded'
    });
    await qe.ui.selectDropDownMenuOfLabelById('List of options(Optional)', 1);
  });

  test('Test fillByLabel/clearTextByLabel function', async ({ page }) => {
    await page.goto('https://github.aus.thenational.com/pages/HungTran-X/nui-react-docs/master/components/forminput', {
      waitUntil: 'domcontentloaded'
    });
    await qe.ui.fillByLabel('First name(Optional)', 'My name');
    await qe.ui.clearTextByLabel('First name(Optional)');
  });
});
```

### `tests/ui/waitUtil_example.ts`
```ts
import { qe, test } from '@hungtran/autox-playwright';

test.describe('Wait Utility examples', { tag: ['@FE'] }, async () => {
  test.beforeEach(async ({ page }) => {
    await qe.log.label('nabAppID', 'autox-waitUtil');
    await page.goto('https://github.aus.thenational.com/pages/HungTran-X/nui-react-docs/master/');
  });

  test('Verify a locator is clickable', async ({ page }) => {
    const isButtonClickable = await qe.wait.forClickable(page.locator('.MenuLink__StyledLink-'));
    await qe.log.result(isButtonClickable === true, 'Button should be clickable');
  });

  test('Verify locators are displayed', async ({ page }) => {
    await page.waitForLoadState('domcontentloaded');
    const areLocatorsDisplayed = await qe.wait.forDisplayed([
      '.Logo__Wrapper-bzwKYh',
      '.Sidebar__Menus-flsOIy',
      '.Table__TableStyled-inzbUQ'
    ]);
    await qe.log.result(areLocatorsDisplayed === true, 'All locators should be displayed');
  });

  test('Verify external link opens in new window', async ({ page }) => {
    await qe.wait.forPageLoad();
    const editDocumentLink = page.getByRole('link', {
      name: 'Edit this document'
    });
    await qe.wait.forClickable(editDocumentLink);
    await editDocumentLink.click();
    const isAnotherPageLoaded = await qe.wait.forAnotherPageLoad();
    await qe.log.result(isAnotherPageLoaded === true, 'Another page should have loaded');
  });
});
```

### `tsconfig.json`
```json
{
  "compilerOptions": {
    "target": "ESNext",
    "module": "ESNext",
    "outDir": "./build",
    "sourceMap": false,
    "esModuleInterop": true,
    "forceConsistentCasingInFileNames": true,
    "strict": true,
    "skipLibCheck": true,
    "allowSyntheticDefaultImports": true,
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noFallthroughCasesInSwitch": true,
    "types": [
      "@applitools/eyes-playwright"
    ]
  },
  "exclude": [
    "node_modules",
    "build",
    "HungTran-CEL"
  ],
  "compileOnSave": true
}
```