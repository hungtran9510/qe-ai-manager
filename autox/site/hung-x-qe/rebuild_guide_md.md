# Hướng dẫn Dựng lại Framework `@nab/nab-x-qe` (autoX Node)

Tài liệu này hướng dẫn từng bước cách xây dựng lại từ đầu thư viện lõi **`@nab/nab-x-qe`** (thuộc hệ sinh thái **autoX-node**) — nền tảng kiểm thử tự động (Test Automation Framework) chuẩn hóa dành cho các dự án Node.js / TypeScript tại NAB.

---

## 1. Tổng quan & Kiến trúc hệ thống

`@nab/nab-x-qe` đóng vai trò là lớp lõi (Core Engine) cung cấp:
* **Configuration Management:** Quản lý cấu hình đa môi trường (`local`, `dev`, `sit`, `uat`, `prod`) và biến môi trường bảo mật.
* **HTTP / API Client Wrapper:** Tích hợp sẵn cơ chế retry, logging request/response, xác thực OAuth2/JWT và quản lý correlation ID.
* **Custom Reporter & Logger:** Chuẩn hóa định dạng log (structured logging) và xuất báo cáo tương thích với CI/CD (Allure, JUnit XML, Zephyr/Jira).
* **Test Data & Utility Helpers:** Các tiện ích sinh dữ liệu động, xử lý ngày giờ, mã hóa và đọc file cấu hình.

### Cấu trúc thư mục chuẩn

```text
nab-x-qe/
├── src/
│   ├── config/             # Quản lý cấu hình môi trường & schema validation
│   ├── core/               # Core engine, lifecycle hooks, context management
│   ├── http/               # REST/GraphQL client wrappers, interceptors, auth
│   ├── logger/             # Winston/Pino structured logger & masking dữ liệu nhạy cảm
│   ├── reporters/          # Custom reporters (Allure, JUnit, Console)
│   ├── utils/              # Data generators, retry helpers, file parsers
│   └── index.ts            # Entry point export toàn bộ public APIs
├── tests/
│   ├── unit/               # Unit tests cho từng module nội bộ
│   └── integration/        # Integration tests xác minh luồng hoạt động
├── .npmrc                  # Cấu hình registry JFrog Artifactory nội bộ
├── package.json
├── tsconfig.json
└── README.md
```

---

## 2. Yêu cầu hệ thống (Prerequisites)

Trước khi bắt đầu khởi tạo dự án, đảm bảo môi trường phát triển đáp ứng các yêu cầu sau:
* **Node.js:** Phiên bản LTS (`>= 18.x` hoặc `20.x`).
* **Package Manager:** `npm` (`>= 9.x`) hoặc `yarn` / `pnpm`.
* **TypeScript:** `>= 5.x`.
* **Quyền truy cập Artifactory:** Đã cấu hình token xác thực với JFrog Artifactory nội bộ của NAB trong file `~/.npmrc`.

---

## 3. Khởi tạo dự án từ đầu (Project Scaffolding)

### 3.1. Tạo thư mục và khởi tạo `package.json`

```bash
mkdir nab-x-qe && cd nab-x-qe
npm init -y
```

Cập nhật file `package.json` với thông tin package scoped của tổ chức:

```json
{
  "name": "@nab/nab-x-qe",
  "version": "1.0.0",
  "description": "Core Test Automation Framework for autoX Node ecosystem",
  "main": "dist/index.js",
  "types": "dist/index.d.ts",
  "scripts": {
    "build": "tsc -p tsconfig.json",
    "clean": "rimraf dist",
    "lint": "eslint \"src/**/*.ts\"",
    "test": "jest",
    "test:coverage": "jest --coverage",
    "prepublishOnly": "npm run clean && npm run build"
  },
  "keywords": ["nab", "autox", "automation", "testing", "qe"],
  "license": "UNLICENSED",
  "private": false
}
```

### 3.2. Cài đặt Dependencies

Cài đặt các thư viện lõi và công cụ phát triển (DevDependencies):

```bash
# Runtime dependencies
npm install axios dotenv joi winston uuid

# Development & TypeScript dependencies
npm install -D typescript @types/node @types/uuid ts-node rimraf \
  jest ts-jest @types/jest eslint @typescript-eslint/parser @typescript-eslint/eslint-plugin
```

### 3.3. Cấu hình TypeScript (`tsconfig.json`)

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "CommonJS",
    "lib": ["ES2022"],
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true,
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist", "tests"]
}
```

---

## 4. Triển khai các Module Lõi (Core Modules)

### 4.1. Module Logger (`src/logger/logger.ts`)

Cung cấp hệ thống ghi log tập trung, tự động che giấu (mask) các trường dữ liệu nhạy cảm như `password`, `token`, `authorization`, `apiKey`.

```typescript
import winston from 'winston';

const SENSITIVE_KEYS = ['password', 'token', 'authorization', 'secret', 'apikey'];

function maskSensitiveData(obj: unknown): unknown {
  if (!obj || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) return obj.map(maskSensitiveData);

  const masked: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj as Record<string, unknown>)) {
    if (SENSITIVE_KEYS.some((k) => key.toLowerCase().includes(k))) {
      masked[key] = '***MASKED***';
    } else if (typeof value === 'object') {
      masked[key] = maskSensitiveData(value);
    } else {
      masked[key] = value;
    }
  }
  return masked;
}

export const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss.SSS' }),
    winston.format.printf(({ timestamp, level, message, ...meta }) => {
      const cleanMeta = Object.keys(meta).length ? ` ${JSON.stringify(maskSensitiveData(meta))}` : '';
      return `[${timestamp}] [${level.toUpperCase()}]: ${message}${cleanMeta}`;
    })
  ),
  transports: [new winston.transports.Console()],
});
```

---

### 4.2. Module Configuration (`src/config/`)

Quản lý nạp cấu hình theo biến môi trường `TEST_ENV` và xác thực tính hợp lệ bằng `Joi`.

#### 4.2.1. Định nghĩa Interface cấu hình (`src/config/types.ts`)

```typescript
export type EnvironmentName = 'local' | 'dev' | 'sit' | 'uat' | 'prod';

export interface AuthConfig {
  tokenUrl: string;
  clientId: string;
  clientSecret: string;
  scope?: string;
}

export interface FrameworkConfig {
  env: EnvironmentName;
  baseUrl: string;
  timeoutMs: number;
  retryCount: number;
  auth?: AuthConfig;
}
```

#### 4.2.2. Schema Validation (`src/config/schema.ts`)

```typescript
import Joi from 'joi';

export const configSchema = Joi.object({
  env: Joi.string().valid('local', 'dev', 'sit', 'uat', 'prod').required(),
  baseUrl: Joi.string().uri().required(),
  timeoutMs: Joi.number().integer().min(1000).default(30000),
  retryCount: Joi.number().integer().min(0).max(5).default(2),
  auth: Joi.object({
    tokenUrl: Joi.string().uri().required(),
    clientId: Joi.string().required(),
    clientSecret: Joi.string().required(),
    scope: Joi.string().optional(),
  }).optional(),
});
```

#### 4.2.3. Config Loader (`src/config/configLoader.ts`)

```typescript
import * as fs from 'fs';
import * as path from 'path';
import dotenv from 'dotenv';
import { configSchema } from './schema';
import { EnvironmentName, FrameworkConfig } from './types';
import { logger } from '../logger/logger';

dotenv.config();

export class ConfigLoader {
  private static instance: FrameworkConfig;

  public static load(configDir = path.resolve(process.cwd(), 'config')): FrameworkConfig {
    if (this.instance) {
      return this.instance;
    }

    const env = (process.env.TEST_ENV || 'dev') as EnvironmentName;
    const configFilePath = path.join(configDir, `${env}.json`);

    if (!fs.existsSync(configFilePath)) {
      throw new Error(`Configuration file not found for environment '${env}' at: ${configFilePath}`);
    }

    const rawConfig = JSON.parse(fs.readFileSync(configFilePath, 'utf-8'));

    // Override bằng biến môi trường nếu có
    const mergedConfig = {
      ...rawConfig,
      env,
      baseUrl: process.env.BASE_URL || rawConfig.baseUrl,
      auth: rawConfig.auth
        ? {
            ...rawConfig.auth,
            clientId: process.env.CLIENT_ID || rawConfig.auth.clientId,
            clientSecret: process.env.CLIENT_SECRET || rawConfig.auth.clientSecret,
          }
        : undefined,
    };

    const { error, value } = configSchema.validate(mergedConfig, { abortEarly: false });
    if (error) {
      throw new Error(`Invalid framework configuration: ${error.message}`);
    }

    logger.info(`Loaded configuration for environment: ${env}`);
    this.instance = value as FrameworkConfig;
    return this.instance;
  }
}
```

Tài liệu Kiến trúc & Chi tiết Từng Module / File — AutoX Node (@hungtran/hungtran-x-qe v1.0.44)
Tài liệu này cung cấp bản đặc tả kỹ thuật chi tiết toàn diện về cấu trúc mã nguồn, cơ chế vận hành, thiết kế hướng module và vòng đời chạy test của framework kiểm thử tự động AutoX Node (@hungtran/hungtran-x-qe phiên bản v1.0.44). Tài liệu dành riêng cho kỹ sư Quality Engineering (QE), SDET và kỹ sư tự động hóa tại hungtran.
Phần 1: Tổng quan Kiến trúc Monorepo & Luồng Khởi tạo
1. Bức tranh Tổng thể Monorepo (lerna + yarn workspaces)
AutoX Node được xây dựng dưới dạng kiến trúc Monorepo, quản lý bởi Lerna kết hợp Yarn Workspaces. Thiết kế này giải quyết bài toán phân tách giữa phần thư viện lõi dùng chung (core publishable library) và dự án kiểm thử đầu cuối của người tiêu thụ (consumer test project).

Thư viện lõi (packages/hungtran-x-qe/): Nằm trong workspace quản lý của Yarn. Đây là nơi chứa toàn bộ engine điều khiển WebDriverIO, các lớp wrapper (UI, API, Data, Mobile, Performance), bộ type definitions, assets biểu đồ và script khởi tạo. Module này được đóng gói và phát hành lên Artifactory nội bộ dưới tên @hungtran/hungtran-x-qe.
Dự án Consumer mẫu (test/): Nằm ngoài khai báo workspaces trong file package.json gốc. Dự án này đóng vai trò vừa là bộ kiểm thử chấp nhận (acceptance test suite) cho chính framework, vừa là khung mẫu chuẩn (boilerplate) cho các đội dự án khác. Trong file test/package.json, thư viện được liên kết cục bộ dạng:

"@hungtran/hungtran-x-qe": "file:../packages/hungtran-x-qe/dist/"

Cách tổ chức này cho phép biên dịch và kiểm thử ngay các thay đổi của core framework mà không cần xuất bản trước lên Artifactory.

Cơ chế Build kép CommonJS & ESM: Nhằm đảm bảo khả năng tương thích cao nhất giữa hệ sinh thái Node.js truyền thống và các công cụ hiện đại, packages/hungtran-x-qe áp dụng quy trình biên dịch hai pha độc lập trước khi tạo gói phân phối dist/:
tsconfig.cjs.json biên dịch TypeScript thành mã CommonJS tại thư mục build/cjs, đồng thời xuất các định nghĩa kiểu tĩnh .d.ts vào build/types.
tsconfig.esm.json biên dịch TypeScript sang chuẩn ECMAScript Modules tại thư mục build/esm.
Lệnh copyfiles tổng hợp các file package.json, README.md, LICENSE.md, thư mục assets/ và toàn bộ mã nguồn từ build/ vào thư mục tự chứa duy nhất packages/hungtran-x-qe/dist/.
2. Mô hình Service Locator (IQELibrary & configRegistry)
AutoX Node không khởi tạo các đối tượng utility dạng tĩnh đơn thuần (global singletons cố định), mà sử dụng mô hình Dynamic Service Locator để đảm bảo khả năng mở rộng, cô lập luồng chạy song song và cho phép override logic tiện ích ở cấp dự án.

Đối tượng trung tâm qe: Là một thực thể triển khai giao diện IQELibrary, tập hợp đầy đủ các instance của toàn bộ hệ thống tiện ích (data, ui, api, report, wait, db, ally, device...).
Lưu trữ động theo ngữ cảnh thực thi: Đối tượng qe được lưu trong một bảng băm Map<string, IQELibrary> cục bộ bên trong configRegistry.ts, truy xuất thông qua khóa định danh lấy từ biến môi trường process.env.AUTOX_CONFIG_ID.
Cơ chế truy xuất động: Mọi lớp tiện ích con (*Util.ts) không lưu giữ một tham chiếu cứng tới đối tượng cha qe. Thay vào đó, mỗi khi cần gọi chéo sang tiện ích khác, lớp sẽ gọi getter getQELibrary(). Điều này mang lại hai lợi ích kỹ thuật quan trọng:
Tránh hoàn toàn lỗi tham chiếu vòng (circular dependency) trong quá trình khởi tạo các module TypeScript.
Cho phép người dùng hoặc dự án con ghi đè một phần đối tượng qe (monkey patching hoặc extends custom utility) tại runtime mà không phá vỡ liên kết của các lớp khác.

// Trích xuất mô hình truy xuất động từ configRegistry.ts
const configStore = new Map<string, IQELibrary>();

export const setLibraryInstance = (instance: IQELibrary): void => {

  const configId = process.env.AUTOX_CONFIG_ID || "DEFAULT";
|---|configStore.set(configId, instance);
};

export const getQELibrary = (): IQELibrary => {
  const configId = process.env.AUTOX_CONFIG_ID || "DEFAULT";
  const instance = configStore.get(configId);
  if (!instance) {
    throw new Error(`AutoX: Instance for config ID [${configId}] not found!`);
  }
  return instance;
};
3. Mười Bước Khởi tạo Tuần tự khi Chạy Test (QESharedConfig)
Khi một lệnh chạy test WDIO CLI được kích hoạt, framework tiến hành nạp cấu hình thông qua hàm điều phối QESharedConfig(...) với 10 bước tuần tự:

Nạp File Cấu hình Kênh: WDIO CLI đọc file cấu hình chỉ định (ví dụ test/config/conf_example.ts). File này import và gọi hàm QESharedConfig(...).
Khởi tạo Tham số Môi trường (initConfigParams): Đọc các đối số truyền vào từ dòng lệnh CLI hoặc biến môi trường (TARGET, RUNTYPE, BROWSER, DEVICE, TAGS, RETRY, DEBUG...).
Tạo Instance Mặc định (getQELibraryDefaults): Khởi tạo cấu trúc IQELibrary mới toanh, tạo mới các instance rỗng của 22 utility classes và các đối tượng Map lưu trữ cấu hình.
Hòa nhập Cấu hình Ghi đè (lodash.merge): Merge instance mặc định của qe với cấu trúc qeLibOverrides do dự án consumer tùy biến truyền vào.
Đăng ký Service Locator (setLibraryInstance): Lưu đối tượng qe đã hoàn thiện vào configRegistry theo khóa AUTOX_CONFIG_ID.
Thiết lập Đường dẫn Hệ thống (initLogPaths): Xác định và tạo mới các thư mục chứa kết quả thực thi (reports/, logs/, screenshots/, allure-results/).
Đăng ký Lifecycle Hooks (setHooksQE): Gán danh sách 11 hook chuẩn của WebDriverIO (beforeSuite, beforeTest, afterTest, afterSuite, onComplete...) vào dispatcher trung tâm qe.hooks.
Nạp Dữ liệu & Biến môi trường (qe.data.initEnvProps): Đọc các file thuộc tính .properties tương ứng với biến TARGET (ví dụ SIT1.properties), nạp các locator đối tượng (_objects/) và câu truy vấn CSDL (_queries/) vào RAM.
Dựng Cấu hình Cơ sở của WDIO: Thiết lập các thuộc tính nền tảng như specs, exclude, maxInstances, logLevel, bail, waitforTimeout, connectionRetryTimeout, reporters (Spec, Allure, JUnit).
Rẽ nhánh Capabilities theo RUNTYPE: Dựa trên giá trị biến RUNTYPE, framework tiến hành hợp nhất cấu hình driver tương ứng:
browser: Nạp DevToolsConfig, ChromeConfig, EdgeConfig, FirefoxConfig hoặc SafariConfig.
grid: Nạp ServerConfig kết nối tới cụm Selenium Grid nội bộ hungtran.
appium: Nạp appium.conf.ts cho thiết bị di động Android/iOS cục bộ hoặc CI runner.
perfecto: Nạp perfecto.conf.ts để kết nối thiết bị thật/ảo trên nền tảng đám mây Perfecto Mobile.
Phần 2: Chi tiết Từng File ở Gốc Monorepo, Hạ tầng Build, CI/CD & Scripts
1. Bảng Chi tiết các File Cấu hình và Hạ tầng Gốc
Thư mục gốc của monorepo (hungtran-x-qe-master/) chứa các tệp điều khiển quy trình biên dịch, quét mã tĩnh, phân luồng CI và container hóa:

Tên File
Vai trò Kiến trúc
Mô tả Chi tiết & Cách Dùng
package.json
Bộ điều phối toàn dự án
Khai báo 4 nhóm script chính: LOCAL macOS (cài đặt, chạy thử Mac), CI (các lệnh container Batect), DEV (biên dịch nhanh), và WINDOWS (các script tương đương cho WinOS). Sử dụng trường resolutions để ghim cứng phiên bản các gói phụ thuộc dễ bị xung đột (got, minimist, bl). Khai báo adapter cz-conventional-changelog cho commitizen.
lerna.json
Cấu hình Monorepo
Thiết lập "version": "independent" để phiên bản các gói có thể cập nhật linh hoạt, "npmClient": "yarn" và "useWorkspaces": true để tận dụng cơ chế chia sẻ node_modules tối ưu của Yarn.
tsconfig.json
Cấu hình Type Root
Đóng vai trò cấu hình TypeScript tổng thể ("composite": true), bật chế độ tham chiếu dự án (project references), thiết lập "strictNullChecks": false để đảm bảo tính mềm dẻo khi tương tác với các thư viện cũ.
tsconfig.eslint.json
Phạm vi Lint
Mở rộng từ tsconfig.json, xác định phạm vi quét tĩnh của ESLint trên toàn bộ các file .ts, .js, cấu hình trong packages/ và test/.
batect & batect.yml
Container hóa Tác vụ CI
Script bash wrapper (batect) và file mô tả hạ tầng. Định nghĩa 3 container nội bộ chuẩn hungtran: build-env (Node, Yarn, Java 11), wdio-env (Chrome, Firefox, Xvfb, Java) và snyk-env. Cấu hình các task thực thi: package (biên dịch core), build-test (biên dịch bộ test), wdio (chạy test trên headless browser), tvt (chạy Test Verification Testing), perfecto-web/android/ios, snyk-sast/sca-scan (quét bảo mật mã nguồn) và publish (đẩy artifact lên Artifactory).
Jenkinsfile
Luồng Declarative Pipeline
Quản trị vòng đời tích hợp liên tục (CI/CD) gồm 4 stage: Pre-check (quét commit message nhằm bỏ qua build nếu có tag [Skip CI]), Build package (chạy batect task package), Test (chạy song song 5 nhánh: Unit Test, TVT, Web E2E, Snyk SCA, Snyk SAST), và Publish packages (chỉ kích hoạt khi merge vào nhánh master, đẩy package lên kho nội bộ). Nạp sẵn các credentials: APP_CREDENTIALS, PERFECTO_TOKEN, SNYK_TOKEN.
docker-compose-postgres.yml
Môi trường DB Local
Dựng nhanh cơ sở dữ liệu PostgreSQL cục bộ (port 5432) kèm container khởi tạo schema và nạp dữ liệu mẫu ban đầu, phục vụ kiểm thử module postgresUtil.
docker-compose-dynamo.yml
Môi trường NoSQL Local
Dựng container Amazon DynamoDB Local (port 8000) cho phép kiểm thử và mô phỏng các thao tác CRUD thông qua dynamoUtil mà không tốn chi phí hạ tầng cloud thật.
.editorconfig
Chuẩn hóa Định dạng Code
Cấu hình định dạng đồng nhất cho toàn bộ IDE: bảng mã UTF-8, thụt lề bằng 2 ký tự khoảng trắng (space), kết thúc file bằng dòng trống mới, loại bỏ khoảng trắng thừa cuối dòng.
.gitignore & .npmignore
Bỏ qua Tệp Rác
Ngăn chặn commit và đóng gói các thư mục tạm: node_modules, dist, build, reports, logs, .batect, các chứng chỉ bảo mật .pfx, .pem và file cấu hình môi trường chứa secret.
README.md & LICENSE.md
Tài liệu & Bản quyền
Hướng dẫn nhanh cách cài đặt, chạy test và tuyên bố bản quyền sở hữu trí tuệ nội bộ của National Australia Bank (hungtran).
.github/*_TEMPLATE.md
Mẫu Issue & Pull Request
Định chuẩn quy trình đóng góp mã nguồn nội bộ: yêu cầu mô tả ngữ cảnh, kiểm tra tiêu chí kiểm thử, phân loại rủi ro và gắn nhãn Jira ticket hợp lệ.

2. Chi tiết 8 Shell Scripts trong Thư mục scripts/
scripts/checkBasicEnvMacOS.sh:
Mục đích: Kiểm tra tính tương thích của môi trường phát triển trên hệ điều hành macOS.
Nội dung thực thi: Kiểm tra sự tồn tại và phiên bản của Homebrew, Node.js (yêu cầu >=16), Yarn, Java Development Kit (yêu cầu JDK 11 để chạy Allure và Selenium Server), các biến môi trường JAVA_HOME, ANDROID_HOME (nếu có làm việc với thiết bị di động).
scripts/checkBasicEnvWinOS.sh:
Mục đích: Kiểm tra điều kiện môi trường phát triển trên hệ điều hành Windows.
Nội dung thực thi: Kiểm tra biến môi trường hệ thống qua PowerShell/CMD, xác thực đường dẫn cài đặt Node.js, Yarn, Java 11 trong %PATH%, cấu hình thực thi script của PowerShell (Set-ExecutionPolicy).
scripts/copyTemplateRepo.sh:
Mục đích: Scaffold một dự án kiểm thử mới dựa trên template chuẩn của framework.
Nội dung thực thi: Tự động sao chép toàn bộ thư mục test/ ra một thư mục đích do người dùng chỉ định, thay thế tên gói, dọn dẹp các đường dẫn tương đối và khởi tạo file package.json độc lập cho dự án mới.
scripts/diff.sh:
Mục đích: So sánh sự khác biệt cấu hình giữa các môi trường kiểm thử.
Nội dung thực thi: Sử dụng lệnh diff của hệ điều hành để so sánh chéo các cặp file thuộc tính môi trường trong thư mục test/config/env/ (ví dụ giữa SIT1.properties và UAT.properties), giúp phát hiện kịp thời các biến cấu hình bị thiếu hoặc sai lệch format.
scripts/fix_env.sh:
Mục đích: Khắc phục nhanh các lỗi xung đột môi trường cục bộ và cache npm.
Nội dung thực thi: Thực hiện chuỗi lệnh dọn dẹp triệt để: xóa toàn bộ thư mục node_modules ở thư mục gốc và các packages con, xóa tệp yarn.lock, dọn dẹp cache của Yarn (yarn cache clean), sau đó kích hoạt cài đặt lại từ đầu thông qua yarn install.
scripts/perfecto.sh:
Mục đích: Hỗ trợ tương tác với nền tảng kiểm thử đám mây Perfecto Mobile.
Nội dung thực thi: Đọc token xác thực Perfecto từ biến môi trường PERFECTO_TOKEN, gọi các REST API của Perfecto để kiểm tra tính khả dụng của danh sách thiết bị (còn online hay đang bị khóa), hỗ trợ tải lên file cài đặt ứng dụng (.apk, .ipa) vào kho lưu trữ media của Perfecto trước khi bắt đầu suite test.
scripts/setup.sh:
Mục đích: Thiết lập toàn diện môi trường làm việc ban đầu sau khi clone repository.
Nội dung thực thi: Phân quyền thực thi (chmod +x) cho toàn bộ các file bash trong scripts/ và batect, chạy kiểm tra môi trường, cài đặt các dependencies thông qua yarn install, và tiến hành build core package lần đầu tiên.
scripts/updateDependencies.sh:
Mục đích: Quét và nâng cấp các thư viện phụ thuộc của framework.
Nội dung thực thi: Tích hợp công cụ npm-check-updates (ncu) để kiểm tra các phiên bản mới của các thư viện bên thứ ba (WebdriverIO, Axios, Allure, Lodash...), đồng thời tự động cập nhật lại các phiên bản an toàn trong block resolutions của file package.json.
Phần 3: Chi tiết Thư viện Lõi packages/hungtran-x-qe/ — Cấu hình, Types & Assets
1. Nhóm Entry Point, Packaging & Ambient Types
packages/hungtran-x-qe/package.json:
Định nghĩa gói phát hành của core framework.
Thiết lập entry points: "main": "cjs/index.js", "module": "esm/index.js", "types": "types/index.d.ts".
Khai báo danh mục files xuất xưởng (files: ["cjs", "esm", "types", "assets"]).
Khai báo toàn bộ các thư viện phụ thuộc runtime như @wdio/allure-reporter, @wdio/cli, @wdio/local-runner, @wdio/mocha-framework, axios, jasypt, lodash, papaparse, pg, oracledb, @aws-sdk/client-dynamodb, @axe-core/webdriverio, @applitools/eyes-webdriverio.
packages/hungtran-x-qe/index.ts:
Điểm nhập chính của package (Barrel export).
Xuất toàn bộ API từ các thư mục con: export * from './config', export * from './support', export * from './types'.
packages/hungtran-x-qe/tsconfig.json, tsconfig.cjs.json, tsconfig.esm.json:
Bộ 3 tệp cấu hình trình biên dịch TypeScript.
tsconfig.json đóng vai trò base config: bật declaration, declarationMap, sourceMap, esModuleInterop.
tsconfig.cjs.json cấu hình module hóa dạng "module": "CommonJS" và trỏ output vào build/cjs cùng build/types.
tsconfig.esm.json cấu hình "module": "ESNext" và output ra build/esm.
packages/hungtran-x-qe/global.d.ts:
Mở rộng đối tượng toàn cục NodeJS.Global trong môi trường thực thi của Node.js:
Khai báo biến global.QE_PROJECT_PROPS (chứa toàn bộ object cấu hình dự án được nạp) và global.QE_FRAMEWORK (chứa định danh và phiên bản của core framework).
packages/hungtran-x-qe/custom.d.ts:
Khai báo module môi trường (ambient module declarations) cho các thư viện thiếu typing chính thức hoặc bị lỗi type:
Định nghĩa interface cho adm-zip, allure-commandline, global-agent (quản lý HTTP proxy doanh nghiệp), jasypt (mã hóa chuẩn PBEWithMD5AndDES), mocha-tags-ultra, papaparse, perfecto-reporting, uuid.
Chứa lớp shim giả lập type definitions cho lighthouse nhằm tránh xung đột khi chạy audit hiệu năng qua Chrome DevTools.
packages/hungtran-x-qe/types/*:
Hệ thống định nghĩa kiểu tĩnh toàn diện:
types/index.ts: Barrel export toàn bộ type của hệ thống.
types/config/IQELibrary.ts: Interface quan trọng nhất, định nghĩa cấu trúc của đối tượng qe bao gồm mọi class utility và map lưu trữ.
types/config/IProjectProps.ts: Định nghĩa schema toàn bộ cấu hình dự án (AssetTeam, thông tin ứng dụng, cờ tích hợp, đường dẫn dữ liệu).
types/config/IDeviceConfig.ts & IBrowserConfig.ts: Định nghĩa cấu trúc capability cho thiết bị di động và trình duyệt.
types/utils/*: Tập hợp 22 interfaces (IUIUtil.ts, IAPIUtil.ts, IDataUtil.ts, IReportUtil.ts, IWaitUtil.ts...) ánh xạ 1-1 với các lớp triển khai thực tế trong support/, đảm bảo tính chặt chẽ về type safety.
2. Nhóm Assets (packages/hungtran-x-qe/assets/)
assets/allureScripts/:
Chứa hạ tầng phục vụ hiển thị báo cáo Allure mà không cần cài đặt Node CLI toàn cục:
Server.jar: Máy chủ HTTP nhúng viết bằng Java, lắng nghe trên cổng tĩnh 6229.
openAllureReport.bat & openAllureReport.sh: Các tập lệnh một chạm cho Windows và Unix/macOS. Khi được kích hoạt, script tự động gọi Server.jar trỏ vào thư mục reports/allure-report và mở trình duyệt mặc định hiển thị kết quả kiểm thử hoàn chỉnh.
README.txt: Hướng dẫn vận hành và các tham số đổi cổng nếu xảy ra xung đột.
assets/chartTemplate/:
Các tệp HTML mẫu dựa trên Handlebars:
singleChartTemplate.html & multipleChartTemplate.html: Định dạng sẵn khung DOM, nạp sẵn thư viện Chart.js từ Artifactory nội bộ hungtran. Được chartUtil sử dụng để biên dịch các biểu đồ thống kê thời gian phản hồi API, SLA UX và mức độ bao phủ kiểm thử ra dạng tệp HTML độc lập.
3. Nhóm Cấu hình WDIO (packages/hungtran-x-qe/config/)
config/index.ts: Barrel export toàn bộ logic cấu hình.
config/configRegistry.ts: Lớp quản lý registry chứa các instance IQELibrary theo cơ chế cách ly AUTOX_CONFIG_ID, đóng vai trò trái tim của kiến trúc Service Locator.
config/qe.shared.conf.ts: Trọng tâm khởi tạo cấu hình WebDriverIO. Định nghĩa hàm QESharedConfig(), nạp các giá trị mặc định cho timeouts, retry, reporters (tích hợp Spec Reporter cho console, JUnit Reporter cho CI Jenkins, và Allure Reporter xuất artifact), thiết lập định dạng log và kết nối luồng xử lý theo các cờ runtime.
config/qe.hooks.ts: Module adapter mỏng. Chuyển hướng toàn bộ 11 lifecycle hooks chuẩn của WebDriverIO (như before, beforeSuite, beforeTest, afterTest, afterSuite, onComplete...) tới lớp điều phối nghiệp vụ tập trung hooksUtil.ts.
config/browser/browser.conf.ts: Thiết lập capabilities chuyên sâu cho trình duyệt:
DevToolsConfig: Cấu hình chạy trực tiếp qua giao thức Chrome DevTools Protocol (CDP) không cần driver trung gian.
ServerConfig: Cấu hình chạy qua Selenium Grid độc lập (chỉ định hostname, port, path).
PerfectoConfig: Cấu hình chạy trình duyệt web trên đám mây Perfecto (nạp bảo mật securityToken).
ChromeConfig, EdgeConfig, FirefoxConfig, SafariConfig: Chứa các flags tối ưu hóa tốc độ, tắt infobars, kích hoạt headless, bỏ qua cảnh báo chứng chỉ SSL (--ignore-certificate-errors) và thiết lập kích thước cửa sổ chuẩn.
config/browser/browsers.ts: Bảng ma trận ánh xạ phiên bản trình duyệt mặc định được kiểm định đối với từng hệ điều hành (macOS, Windows, Linux).
config/devices/appium.conf.ts: Dành riêng cho kiểm thử di động tự động thông qua Appium:
Khởi tạo cổng kết nối mặc định 4723, gán relaxedSecurity: true để cho phép can thiệp sâu vào shell của thiết bị.
Tự động sinh appium:* capabilities phù hợp cho Android (UiAutomator2, nạp appPackage, appActivity) và iOS (XCUITest, nạp bundleId, thiết lập automationName).
config/devices/perfecto.conf.ts: Điều khiển môi trường kiểm thử di động đa thiết bị thực tế trên nền tảng Perfecto Mobile:
Kết nối tới cloud gateway hungtran.perfectomobile.com.
Hỗ trợ cờ DEVICE=all để phân tách ma trận thực thi song song trên tất cả thiết bị được cấp phép cho dự án, hoặc chấp nhận danh sách thiết bị ngăn cách bởi dấu phẩy.
Nạp các capabilities nâng cao: chụp màn hình tự động, quay video phiên chạy, phân tích nhật ký mạng thiết bị.
Phần 4: Chi tiết Toàn bộ Các Module & File trong packages/hungtran-x-qe/support/
Thư mục support/ chứa toàn bộ mã nguồn xử lý logic thực thi của framework, được phân thành 5 nhóm module chức năng chuyên biệt:

packages/hungtran-x-qe/support/
├── index.ts, defaultQELibrary.ts, projectProps.ts, hooksUtil.ts, supportUtil.ts
├── uiUtil.ts, uiActions.ts, uiChecks.ts, verify.ts, waitUtil.ts, browserUtil.ts, deviceUtil.ts
├── allyUtil.ts, applitoolsUtil.ts, diagnosticsUtil.ts, transactionUtil.ts
├── dataUtil.ts, provider/ (10 files)
└── fileUtil.ts, apiUtil.ts, reportUtil.ts, stepReporter.ts, eqeMetricsDashboardUtil.ts,
    assetTeams.ts, tagsUtil.ts, chartUtil.ts, confluenceUtil.ts, launchDarklyUtil.ts,
    postgresUtil.ts, oracleUtil.ts, dynamoUtil.ts
1. Nhóm Lõi & Lifecycle
support/index.ts: Barrel export toàn bộ các tiện ích, constants, và data providers.
support/defaultQELibrary.ts:
Hàm nhà máy getQELibraryDefaults(): Khởi tạo mới toàn bộ các instance tiện ích (new UIUtil(), new APIUtil()...).
Khởi tạo các cấu trúc lưu trữ dữ liệu rỗng: allData (dữ liệu CSV tổng), testData (dữ liệu hàng hiện tại), envProps (biến môi trường), objProps (kho locator UI), dbQueries (truy vấn SQL), txnMap (quản lý đo SLA).
Chuẩn hóa cấu trúc qe.process (lưu trữ metadata tiến trình) và định hình đối tượng qe.paths (các đường dẫn tuyệt đối tới thư mục gốc, thư mục test, reports, logs).
support/projectProps.ts:
Định nghĩa cấu trúc và giá trị mặc định cho toàn bộ các tham số cấu hình dự án thông qua hàm defaultProjectProps().
Thực thi cơ chế nạp và hòa trộn (lodash.merge) giữa cấu hình mặc định của core framework với cấu hình đặc thù của dự án tiêu thụ nằm trong file test/qe.project.properties.ts.
support/hooksUtil.ts:
Hiện thực hóa chi tiết toàn bộ logic của 11 lifecycle hooks của WebDriverIO:
beforeSession: Thiết lập proxy hệ thống (global-agent) nếu có khai báo.
beforeSuite: Khởi tạo context của suite, nạp dữ liệu môi trường và thiết lập bộ đếm kiểm thử.
beforeTest: Xóa cache bộ nhớ tạm, gắn thẻ phân loại (tags) vào Allure test context, khởi tạo timer đo đạc.
afterTest: Xử lý khi ca kiểm thử kết thúc. Nếu kiểm thử thất bại, tự động kích hoạt chụp màn hình bằng reportUtil.takeScreenshot() và gắn trực tiếp vào Allure Report. Thực hiện cơ chế retry logic nếu biến RETRY được bật. Nếu có lỗi Visual Diff, kiểm tra cờ override để xác định có chấp nhận baseline mới hay không.
afterSuite: Tổng hợp số liệu ca test đạt/không đạt, đóng kết nối cơ sở dữ liệu nếu có mở.
onComplete: Kết thúc toàn bộ phiên chạy test. Kích hoạt lệnh sinh báo cáo HTML của Allure (allure-commandline generate), nén báo cáo thành file zip, và kích hoạt tiến trình gửi số liệu lên Dashboard trung tâm thông qua eqeMetricsDashboardUtil.
support/supportUtil.ts:
Cung cấp các tiện ích hệ thống và nền tảng runtime:
Các hàm kiểm tra điều kiện môi trường: isWin(), isMac(), isLinux(), isBrowser(), isDevice(), isPerfecto(), isAppium(), isTVT().
Tiện ích chuỗi: chuẩn hóa chuỗi Unicode, cắt tỉa khoảng trắng thông minh, trích xuất biểu thức chính quy (Regex).
Tiện ích mã hóa: bọc thuật toán Base64 và hỗ trợ giải mã nhanh các chuỗi nhạy cảm khi chạy test.
2. Nhóm Tương tác UI, Trình duyệt & Thiết bị Di động
support/uiUtil.ts:
Lớp điều khiển giao diện người dùng nền tảng (low-level UI driver):
getObjProp(key: string): Phân giải khóa đối tượng từ Object Repository. Hỗ trợ thay thế biến động thông qua token ~TEMP~ hoặc cú pháp ~value~. Hỗ trợ định vị qua Shadow DOM bằng cú pháp phân tách >>>.
getObject(key: string): Truy xuất phần tử WebDriverIO ($). Tích hợp cơ chế fallback 3 tầng định vị (nếu locator chính lỗi sẽ thử locator phụ dự phòng).
getChildObject(parentKey: string, childKey: string): Định vị phần tử con bên trong context của phần tử cha.
isActive(key: string): Kiểm tra trạng thái sẵn sàng tương tác của phần tử.
click(key: string): Chờ phần tử có thể click (waitForClickable) và thực hiện thao tác click. Tự động chuyển đổi sang JavaScript click (browser.execute("arguments[0].click()")) nếu bị che khuất bởi overlay.
setText(key: string, value: string): Xóa trắng trường nhập liệu và điền văn bản. Tích hợp cơ chế tự động thử lại (retry 1 lần) nếu giá trị nhận vào trong DOM chưa khớp với value.
setTextSecure(key: string, encryptedValue: string): Điền văn bản nhạy cảm (mật khẩu) sau khi đã giải mã qua Jasypt, đảm bảo không ghi log plain-text ra màn hình console.
selectDropdown(key: string, option: string): Thao tác chọn option trong thẻ HTML <select> theo visible text, value hoặc index.
downloadFile(key: string): Kích hoạt click tải tệp và sử dụng giao thức CDP để giám sát tải xuống thư mục tạm định danh.
verify(key: string, condition: string, expectedText?: string): Hàm xác thực đa năng, đối soát trạng thái phần tử với các hằng số định nghĩa trong verify.ts.
support/uiActions.ts:
Cung cấp các thao tác UI bậc cao mang tính nghiệp vụ (keyword-driven UI actions):
openWebsite(url?: string): Điều hướng trình duyệt tới URL. Đồng thời tự động kích hoạt bộ đánh chặn mạng setupInterceptor() để sẵn sàng giám sát API ngầm.
navigateBrowser(action: 'back' | 'forward' | 'refresh'): Điều khiển lịch sử duyệt web.
handleModal(action: 'accept' | 'dismiss'): Xử lý các hộp thoại JavaScript native pop-up (Alert/Confirm/Prompt).
dragElement(sourceKey: string, targetKey: string): Kéo và thả phần tử qua tọa độ chuột W3C Actions.
selectOption(key: string, optionText: string): Xử lý các dropdown tùy biến phức tạp (Custom UI components không dùng thẻ <select> chuẩn).
setInputFieldData(key: string, value: string): Tự động phân tích giá trị nhập vào; nếu phát hiện định dạng mã hóa ENC(...), tiến hành giải mã qua jasypt trước khi đẩy xuống UI.
waitFor(key: string, condition: string): Chờ linh hoạt theo trạng thái nghiệp vụ.
support/uiChecks.ts:
Chứa các hàm kiểm tra assertion cứng, hỗ trợ cờ negativeTest?: boolean (đảo ngược kết quả kiểm tra phục vụ ca test tiêu cực):
checkContainsAnyText(key: string, texts: string[]): Kiểm tra phần tử có chứa bất kỳ đoạn văn bản nào trong mảng cho trước hay không.
checkEqualsTextData(key: string, expectedText: string): Đối soát chính xác 100% nội dung text của phần tử.
checkDimensions(key: string, width: number, height: number): Xác thực kích thước hình học (chiều rộng, chiều cao) của phần tử trên trang.
checkOffset(key: string, x: number, y: number): Xác thực tọa độ hiển thị tương đối của phần tử trên màn hình.
checkFontProperty(key: string, cssProperty: string, expectedValue: string): Kiểm tra thuộc tính kiểu dáng chữ (màu sắc, font-family, font-size, line-height).
checkFocus(key: string): Kiểm tra phần tử hiện tại có đang nhận con trỏ focus của trình duyệt hay không.
checkVisualSnapshot(tag: string): Chụp ảnh màn hình và đối soát trực tiếp với ảnh mẫu baseline.
checkRequest(options: object): Kiểm tra danh sách các HTTP request chạy ngầm (AJAX/Fetch) do trang web phát sinh xem có mã phản hồi hoặc body đúng kỳ vọng hay không.
support/verify.ts:
Tập hợp các hằng số từ vựng (Vocabulary Constants) phục vụ câu lệnh xác thực:
DISPLAY, NOT_DISPLAY: Kiểm tra tính hiển thị trong viewport.
EXIST, NOT_EXIST: Kiểm tra sự tồn tại trong cây DOM.
CLICKABLE: Trạng thái có thể nhận sự kiện click.
EhungtranLED, SELECTED: Trạng thái form controls.
TEXT_MATCH, TEXT_CONTAINS: So khớp nội dung văn bản.
DISPLAY_STRIP_SPACES, TEXT_MATCH_STRIP_SPACES: Các biến thể tự động loại bỏ ký tự ngắt dòng và khoảng trắng thừa trước khi so sánh.
support/waitUtil.ts:
Module chuyên trách quản lý các điều kiện chờ tường minh (explicit wait):
duration(ms: number): Tạm dừng luồng thực thi trong khoảng thời gian xác định (Hard sleep).
forPageLoad(): Chờ trạng thái document.readyState === 'complete'.
forAnotherPageLoad(oldUrl: string): Chờ quá trình chuyển trang hoàn tất và URL thay đổi khác với oldUrl.
forClickable(key: string, timeout?: number): Chờ phần tử chuyển sang trạng thái có thể tương tác.
forDisplayed(key: string, timeout?: number): Chờ phần tử hiển thị lên giao diện người dùng.
forExisting(key: string, timeout?: number): Chờ phần tử xuất hiện trong cấu trúc DOM.
forSpinnerToEnd(spinnerKey: string, timeout?: number): Chờ các biểu tượng tải trang (loading spinners, progress bars) biến mất hoàn toàn.
support/browserUtil.ts:
Quản trị các thao tác ở cấp độ toàn bộ phiên trình duyệt:
setUrl(url: string): Điều hướng trang trực tiếp.
setUrlAndWaitForObjectToDisplay(url: string, key: string): Điều hướng và kết hợp chờ một đối tượng mốc hiển thị mới tiếp tục luồng chạy.
checkTitle(expectedTitle: string) & checkURL(expectedUrl: string): Xác thực tiêu đề và địa chỉ trang web.
setCookie(cookieObj: object) & deleteCookies(): Thao tác trực tiếp với bộ nhớ Cookie của trình duyệt.
executeAsyncScript(script: string, ...args): Tiêm và thực thi mã JavaScript bất đồng bộ vào ngữ cảnh trang web.
Quản lý đa cửa sổ/đa tab: getCurrentActiveWindows(), switchToDesiredWindow(windowHandleOrIndex), setUrlOnNewWindow(url).
support/deviceUtil.ts:
Cung cấp các thao tác cảm ứng chuyên dụng trên thiết bị di động (Mobile native/hybrid):
swipe(fromX, fromY, toX, toY, duration): Triển khai thao tác vuốt màn hình chuẩn hóa dựa trên W3C Actions API.
swipeUp(), swipeDown(), swipeLeft(), swipeRight(): Các hàm vuốt theo hướng mặc định chuẩn hóa theo tỷ lệ màn hình thiết bị.
swipeToElement(elementSelector, direction): Tự động lặp lại thao tác vuốt cho tới khi phần tử mong muốn lọt vào khung nhìn hiển thị.
scrollToElementAndroidUI(uiSelector): Tận dụng cơ chế tìm kiếm và cuộn native cực nhanh của Android UiScrollable.
selectOptionInDropdown(key: string, option: string): Xử lý cuộn và chọn phần tử trong danh sách chọn của di động bằng cách thế token {{opt}} vào locator template.
launchApp(appId) & terminateApp(appId): Điều khiển đóng/mở vòng đời ứng dụng native.
3. Nhóm Kiểm thử Phi chức năng (Accessibility, Visual, Performance, SLA)
support/allyUtil.ts:
Kiểm thử khả năng tiếp cận phần mềm (Accessibility Testing):
Tích hợp bộ máy quét tiêu chuẩn WCAG thông qua thư viện @axe-core/webdriverio.
Quét toàn bộ trang hoặc quét cô lập từng component cụ thể.
Tự động xuất báo cáo vi phạm dạng JSON chi tiết (mức độ nghiêm trọng, mã lỗi WCAG vi phạm, giải pháp khắc phục).
Hỗ trợ tham số knownBug: Tự động lọc và hạ cấp cảnh báo các lỗi tiếp cận đã được ghi nhận trong backlog, ngăn chặn việc làm fail bộ test CI một cách không cần thiết.
support/applitoolsUtil.ts:
Kiểm thử hồi quy giao diện hình ảnh (Visual Regression Testing):
Tích hợp SDK Applitools Eyes, hỗ trợ cả ClassicRunner (chụp trên máy chạy cục bộ) và VisualGridRunner (kết xuất đồ họa song song trên đám mây với hàng chục cấu hình màn hình/trình duyệt).
check(tag: string): Chụp và gửi toàn bộ trang web để so khớp bằng trí tuệ nhân tạo (AI visual comparison).
checkRegion(key: string, tag: string): So khớp trực quan cô lập trên một vùng hoặc một phần tử component nhất định.
collectResults(): Tổng hợp kết quả sai khác hình ảnh sau khi kết thúc suite test.
support/diagnosticsUtil.ts:
Thu thập và đánh giá chỉ số hiệu năng phía Client (Front-end Performance Diagnostics):
Mở kênh kết nối DevTools Protocol thu thập các chỉ số chuẩn: First Contentful Paint (FCP), Largest Contentful Paint (LCP), Cumulative Layout Shift (CLS), Total Blocking Time (TBT).
verifySpeedIndex(threshold): Kiểm tra chỉ số Speed Index có nằm trong giới hạn cho phép hay không.
verifyPerformanceScore(minScore): Đối soát điểm hiệu năng tổng thể.
reportLighthouseMetrics(): Tự động chạy audit Lighthouse và xuất báo cáo kết quả hiệu năng chi tiết định dạng HTML.
support/transactionUtil.ts:
Giám sát thời gian phản hồi giao dịch người dùng và kiểm soát ngưỡng cam kết dịch vụ (SLA Tracking):
initSLA(slaConfigFilePath): Nạp bảng định mức thời gian tối đa cho từng nghiệp vụ từ file cấu hình.
start(transactionName, tempSLA?): Đánh dấu thời điểm bắt đầu một giao dịch nghiệp vụ (ví dụ: TXN_LOGIN, TXN_SUBMIT_PAYMENT). Hỗ trợ ghi đè ngưỡng SLA tạm thời cho ca test đặc thù.
end(transactionName, outcome?: 'test' | 'metric'): Dừng đồng hồ bấm giờ, tính toán thời lượng giao dịch. Tự động ghi một dòng nhật ký vào tệp uxTiming_<timestamp>.csv. Nếu cờ outcome === 'test', framework sẽ thực hiện lệnh assert cứng: nếu thời gian giao dịch thực tế vượt quá ngưỡng SLA đã định nghĩa, ca kiểm thử sẽ bị đánh dấu Failed ngay lập tức.
4. Nhóm Dữ liệu Test & Data Providers (support/dataUtil.ts & support/provider/*)
support/dataUtil.ts:
Trung tâm nạp và xử lý dữ liệu kiểm thử của toàn bộ framework:
Nạp tài nguyên: initEnvProps() (đọc các file cấu hình môi trường .properties), initObjProps() (quét và nạp toàn bộ locator UI từ thư mục _objects/), initQueryProps() (nạp các câu truy vấn từ _queries/).
Cơ chế Data-Driven qua CSV: setAllData(csvFileName) (đọc tệp CSV dữ liệu và lưu vào qe.allData), setTestData(iterationIndex) (nạp dữ liệu của dòng kiểm thử hiện tại vào qe.testData), getIterationRowsCount(csvFileName) (trả về số lượng vòng lặp cần chạy).
get(key: string): Trích xuất giá trị theo khóa. Nếu giá trị trả về chứa các token động (ví dụ [NUM#5], [DATE#+3#YYYY-MM-DD]), hàm sẽ tự động chuyển tiếp chuỗi cho DataProviderFactory để phân giải thành dữ liệu thực tế tại thời điểm chạy.
Tiện ích chuyển đổi dữ liệu: getCSVDataMAP(), getCSVDataJSON(), convertJSONToCSV().
Sinh dữ liệu cá nhân phục vụ form: getName(), getPhone(), getInternationalPhone(), getMobile(), getEmail().
Cấu trúc Hệ thống Data Providers (support/provider/*):
Hệ thống xử lý token động áp dụng mẫu thiết kế Factory Pattern kết hợp Abstract Class:
IDataProvider.ts: Interface chuẩn định nghĩa phương thức resolve(token: string): string.
AbstractDataProvider.ts: Lớp trừu tượng, cung cấp các hàm tiện ích bóc tách tham số phân cách bằng ký tự # và hàm sinh chuỗi ký tự ngẫu nhiên đã loại bỏ nguyên âm (tránh sinh ra các từ nhạy cảm ngẫu nhiên).
DataProviderFactory.ts: Bộ điều phối trung tâm. Phân tích tiền tố của token và chuyển giao cho Data Provider chuyên trách:
NUM $\rightarrow$ NumDataProvider.ts: Sinh số ngẫu nhiên. Cú pháp: [NUM#len] (sinh số có len chữ số) hoặc [NUM#min#max] (sinh số ngẫu nhiên trong khoảng [min, max]).
CASH $\rightarrow$ CashDataProvider.ts: Sinh chuỗi tiền tệ định dạng số thực 2 chữ số thập phân. Cú pháp: [CASH#min#max].
ALPHA $\rightarrow$ AlphaDataProvider.ts: Sinh chuỗi ký tự chữ cái thuần túy. Cú pháp: [ALPHA#len].
STR $\rightarrow$ RandomDataProvider.ts: Sinh chuỗi ký tự hỗn hợp (chữ hoa, chữ thường, số). Cú pháp: [STR#len].
CLEAR $\rightarrow$ ClearDataProvider.ts: Trả về khoảng trắng đặc biệt dùng để xóa sạch nội dung input field: [CLEAR].
NULL, SKIP: Các token đặc biệt đại diện cho giá trị rỗng hoặc lệnh bỏ qua không tương tác với trường hiện tại.
DATE $\rightarrow$ DateDataProvider.ts: Tính toán ngày tháng tương đối so với thời điểm chạy. Cú pháp: [DATE#offset#format] (ví dụ [DATE#+7#DD/MM/YYYY]).
BIZDATE $\rightarrow$ BizDateDataProvider.ts: Tương tự như DATE nhưng tự động bỏ qua các ngày Thứ Bảy và Chủ Nhật (tính toán thuần túy trên ngày làm việc - Business Days). Cả hai kế thừa logic tính toán lịch từ AbstractDateProvider.ts.
2000_random_names.json: Tệp chứa kho từ vựng gồm 2.000 họ và tên giả định chuẩn quốc tế, làm dữ liệu nguồn cho các hàm sinh thông tin cá nhân trong dataUtil.
5. Nhóm File, API, Báo cáo & Tích hợp Ngoài
support/fileUtil.ts:
Quản trị tệp tin và thư mục: exists(path), sanitizePath(path), createDirectory(dirPath), deleteDirectory(dirPath).
Tìm kiếm tệp: getMatchingFilesPath(pattern), getAllFilePaths(directory).
Đọc/ghi cấu trúc dữ liệu: excelToJSON(filePath, sheetName) (chuyển đổi bảng tính Excel sang mảng JSON), JSONToFile(filePath, jsonData).
Xử lý nén: Nén thư mục thành file .zip và giải nén tệp zip sử dụng adm-zip.
Tải tài nguyên: Tải file từ mạng thông qua luồng HTTP stream và ghi xuống ổ đĩa cục bộ.
support/apiUtil.ts:
Tầng giao tiếp REST API xây dựng trên nền tảng thư viện axios:
Tự động quản lý và đính kèm chứng chỉ bảo mật hai chiều (mTLS - Mutual TLS) của doanh nghiệp: hàm getCertPaths() tự động quét và nạp các tệp chứng chỉ .pfx hoặc cặp .pem/.key từ thư mục bảo mật nội bộ.
Cung cấp các phương thức wrapper tiện ích, tự động đính kèm correlation IDs, log thời gian phản hồi và hỗ trợ proxy: returnGet(), returnPost(), returnPut(), returnPatch(), returnDelete().
support/reportUtil.ts:
Trung tâm điều khiển toàn bộ hệ thống ghi nhật ký và báo cáo của framework:
Hệ thống log màu chuẩn ANSI hiển thị trên Terminal: logPass() (màu xanh lá), logFail() (màu đỏ), logResult() (màu vàng nhạt), logDebug() (màu tím), logWarning() (màu vàng cam).
Báo cáo kiểm thử: Gắn snapshot màn hình, ghi video phiên chạy thiết bị di động vào báo cáo.
Điều khiển lệnh CLI tạo báo cáo Allure HTML tĩnh sau khi kết thúc đợt chạy test.
Tích hợp đồng bộ kết quả kiểm thử hai chiều lên hệ thống quản lý test case qTest qua REST API.
Xuất tệp nhật ký tvt.json phục vụ chứng thực chất lượng trong giai đoạn Test Verification Testing.
support/stepReporter.ts:
Cung cấp hai TypeScript Method Decorators chuẩn: @Step và @Hook.
Khi gắn @Step("Mô tả bước") lên trên một hàm nghiệp vụ, framework sẽ tự động:
Bắt các đối số đầu vào của hàm, giải mã chuỗi nếu cần.
Ghi một dòng log đẹp mắt ra console terminal trước khi hàm thực thi.
Tạo một bước con (Step node) chính thức trong Allure Report, ghi nhận thời gian thực thi của riêng bước đó và tự động gắn đính kèm ảnh nếu bước đó ném ra ngoại lệ (exception).
support/eqeMetricsDashboardUtil.ts:
Chịu trách nhiệm tổng hợp các chỉ số chất lượng phần mềm sau khi toàn bộ suite test chạy xong:
Thu thập số lượng tests, tỷ lệ pass/fail, thời lượng chạy, domain/subdomain từ assetTeams.ts.
Đóng gói toàn bộ payload vào định dạng chuẩn và đẩy trực tiếp lên hệ thống lưu trữ tập trung Enterprise QE (EQE) Metrics Dashboard của ngân hàng thông qua giao thức bảo mật mTLS.
support/assetTeams.ts:
Bảng danh mục chuẩn hóa định danh các phòng ban và hệ thống trong ngân hàng:
Định nghĩa bảng mã AssetTeam (phân cấp rõ Business Unit $\rightarrow$ Domain $\rightarrow$ Subdomain).
Giải thích và chuẩn hóa các hằng số đại diện cho các giai đoạn kiểm thử (TestPhase): ST (System Testing), SIT (System Integration Testing), TVT (Test Verification Testing), UAT (User Acceptance Testing), PVP (Production Verification Testing).
support/tagsUtil.ts:
Tiện ích phân tích và xử lý bộ lọc ca kiểm thử dựa trên tag biểu thức của thư viện mocha-tags-ultra.
Hỗ trợ cấu hình lọc linh hoạt theo cú pháp bao gồm (is:@smoke, is:@regression) hoặc loại trừ (not:@wip, not:@slow).
support/chartUtil.ts:
Chuyển đổi dữ liệu thống kê từ các tệp CSV (ví dụ uxTiming.csv) thành mã biểu đồ trực quan.
Nạp template từ assets/chartTemplate/, truyền dữ liệu vào Handlebars context và xuất ra file HTML biểu đồ hoàn chỉnh (đường xu hướng, biểu đồ cột).
support/confluenceUtil.ts:
Tự động hóa tích hợp tài liệu kiểm thử:
Sử dụng REST API của Atlassian Confluence để tìm kiếm trang tài liệu của sprint hiện tại.
Tự động tạo bảng tổng kết kết quả chạy test, nhúng các biểu đồ hiệu năng HTML và cập nhật trực tiếp nội dung vào không gian làm việc của nhóm phát triển.
support/launchDarklyUtil.ts:
Tích hợp với dịch vụ quản lý cờ tính năng LaunchDarkly:
Cho phép script kiểm thử tự động truy vấn trạng thái bật/tắt của một Feature Flag cụ thể đối với User Key định danh trước khi quyết định rẽ nhánh kịch bản kiểm thử trên UI.
support/postgresUtil.ts, support/oracleUtil.ts, support/dynamoUtil.ts:
Bộ ba tiện ích truy vấn cơ sở dữ liệu chuyên biệt:
postgresUtil: Kết nối tới CSDL PostgreSQL, hỗ trợ cơ chế nhảy qua máy chủ trung gian bảo mật (SSH Bastion Tunneling), thực thi các câu lệnh query(sql, params) và tự động giải phóng connection pool.
oracleUtil: Kết nối tới CSDL Oracle truyền thống sử dụng oracledb. Tích hợp logic tự động tải và cấu hình thư viện động Oracle InstantClient trên môi trường CI trước khi mở phiên truy vấn.
dynamoUtil: Kết nối tới Amazon DynamoDB sử dụng @aws-sdk/client-dynamodb. Cung cấp các thao tác CRUD tiện ích (getItem, putItem, updateItem, deleteItem, queryTable) tương thích cả với môi trường AWS thật và container DynamoDB Local.
Phần 5: Cấu trúc Dự án Consumer Mẫu (test/)
Dự án nằm trong thư mục test/ là mô hình tham chiếu chuẩn mô tả cách tích hợp và sử dụng thư viện @hungtran/hungtran-x-qe.

test/
├── package.json, tsconfig.json, index.ts, qe.project.properties.ts
├── config/
│   ├── conf_example.ts, conf_appium.ts, conf_perfecto.ts, conf_tvt.ts, conf_tags.ts
│   └── env/ (local.properties, SIT1.properties, UAT.properties...)
├── support/
│   ├── productLibrary.ts, productUtil.ts, productAuth.ts
│   ├── interceptor.ts, nuitComponentsUtil.ts
└── tests/
    ├── _objects/   (chứa file .properties hoặc .json định nghĩa UI Locators)
    ├── _data/      (chứa các file CSV/XLSX dữ liệu kiểm thử theo vòng lặp)
    ├── _queries/   (chứa các file .properties lưu câu lệnh SQL tham số hóa)
    ├── ui/         (các kịch bản kiểm thử giao diện E2E)
    ├── non-ui/     (các kịch bản kiểm thử API, Database, Batch jobs)
    └── mobile/     (các kịch bản kiểm thử App Android/iOS)
1. Phân tích Các File Cấu hình Gốc của test/
test/package.json:
Định nghĩa các dependencies phục vụ riêng cho dự án kiểm thử, trong đó điểm mấu chốt là khai báo thư viện lõi: "@hungtran/hungtran-x-qe": "file:../packages/hungtran-x-qe/dist/".
Khai báo danh mục script chạy test phong phú, phân tách rõ ràng theo kênh và nền tảng:
yarn test: Chạy mặc định bộ test E2E trên Chrome.
yarn tvt: Kích hoạt chế độ xác thực kiểm định môi trường.
yarn appium:ios / yarn appium:android: Chạy kiểm thử di động qua Appium cục bộ.
yarn perfecto:web / yarn perfecto:ios / yarn perfecto:android: Chạy kiểm thử phân tán trên cloud Perfecto.
Hệ thống script tương đương cho môi trường Windows bắt đầu bằng tiền tố win:*.
test/tsconfig.json:
Thiết lập cấu hình TypeScript riêng cho bộ test. Tham chiếu tới packages/hungtran-x-qe/dist/types và import tệp định kiểu custom.d.ts để IDE tự động gợi ý code (IntelliSense) cho mọi hàm của qe.
test/index.ts:
Re-export đối tượng qe đã được mở rộng và các custom libraries của riêng dự án sản phẩm, giúp các file test spec có thể import toàn bộ tiện ích chỉ từ một dòng mã duy nhất.
test/qe.project.properties.ts:
File cấu hình trung tâm cấp dự án. Ghi đè các thông số mặc định của framework:
assetTeam: Định nghĩa rõ Business Unit (ví dụ Personal Banking), Domain (Lending), Subdomain (Home Loans).
appIDs: Khai báo mã định danh ứng dụng nội bộ trong hệ thống hungtran.
testPhase: Giai đoạn kiểm thử (SIT, TVT...).
Ghi đè các đường dẫn tùy biến chứa dữ liệu: _data, _objects, _queries.
Cấu hình các dịch vụ tích hợp bên ngoài: Khóa API Applitools Eyes, cấu hình đồng bộ tự động lên qTest Manager.
2. Thư mục Cấu hình Kênh & Môi trường (test/config/)
Các file cấu hình chạy tách biệt (conf_*.ts):
Mỗi file đóng vai trò là một điểm vào (entry point) cho WebDriverIO CLI cho từng mục đích cụ thể:
conf_example.ts: Cấu hình chạy mẫu E2E trên trình duyệt Chrome/Edge cục bộ.
conf_appium.ts: Khởi tạo cấu hình kết nối Appium Server, trỏ tới file cài đặt ứng dụng .apk hoặc .ipa.
conf_perfecto.ts: Cấu hình chuyên biệt cho cloud Perfecto, nạp các cờ quản lý bảo mật thiết bị từ xa.
conf_tvt.ts: Cấu hình chạy bộ Test Verification Testing (bật cờ xuất báo cáo tvt.json).
conf_tags.ts: Cấu hình tích hợp bộ lọc tag kiểm thử động thông qua biến dòng lệnh TAGS.
Thư mục Biến môi trường (test/config/env/*.properties):
Chứa các cặp key-value định nghĩa tham số hệ thống theo từng môi trường triển khai thực tế: local.properties, DEV.properties, SIT1.properties, SIT2.properties, UAT.properties.
Chứa các thông tin: Base URL của cổng Web, Gateway URL của API, cấu hình chuỗi kết nối Database, cờ bật tắt mock service. Framework tự động nạp file tương ứng dựa vào đối số truyền vào: TARGET=SIT1.
3. Tầng Mở rộng Nghiệp vụ Dự án (test/support/)
Thư mục này cho thấy cách một nhóm dự án mở rộng framework AutoX mà không cần can thiệp trực tiếp vào mã nguồn của core package:

productLibrary.ts:
Định nghĩa giao diện IProductLibrary kế thừa từ IQELibrary.
Mở rộng đối tượng trung tâm qe bằng cách gắn thêm các tiện ích nghiệp vụ riêng của sản phẩm (ví dụ: qe.product = new ProductUtil(), qe.auth = new ProductAuth()).
productUtil.ts:
Triển khai các luồng nghiệp vụ đặc thù lặp đi lặp lại nhiều lần trong ứng dụng (ví dụ: luồng tạo mới một khoản vay mua nhà qua 5 bước phức tạp).
productAuth.ts:
Xử lý cơ chế xác thực riêng biệt của sản phẩm: Đăng nhập qua OAuth2/OIDC, tự động lấy Access Token từ API xác thực và bơm thẳng vào LocalStorage/Cookie của trình duyệt nhằm bỏ qua màn hình đăng nhập UI, giúp tăng tốc độ chạy test lên gấp nhiều lần.
interceptor.ts:
Thiết lập các bộ lắng nghe và đánh chặn mạng (Network Interceptor) dựa trên CDP hoặc WebdriverIO Service. Cho phép bắt các gói tin HTTP, sửa đổi payload phản hồi (mock response) hoặc xác thực mã phản hồi API chạy ngầm sau khi click một nút trên giao diện.
nuitComponentsUtil.ts:
Chứa các hàm wrapper tương tác chuyên biệt với bộ thư viện giao diện chuẩn Design System của hungtran (NUIT Components: NuitDatePicker, NuitSelect, NuitModal, NuitAccordion). Xử lý chính xác các cấu trúc DOM lồng nhau phức tạp của Design System.
4. Cấu trúc Kho Lưu trữ Kiểm thử (test/tests/)
_objects/ (Object Repository):
Chứa các tệp định vị phần tử giao diện dưới dạng .properties hoặc .json.
Tách biệt hoàn toàn mã kịch bản test khỏi locator:
Ví dụ nội dung tệp loginPage.properties:

btn_submit = //button[@id='login-btn']
txt_username = #txtUsername
lbl_greeting = >>> span.user-greeting

_data/ (Test Data Repository):
Chứa các tệp .csv hoặc .xlsx phục vụ kiểm thử theo hướng dữ liệu (Data-Driven Testing). Hàng đầu tiên chứa tên biến (trùng khớp với các token được gọi trong kịch bản), các hàng tiếp theo chứa dữ liệu thực thi cho từng vòng lặp (Iteration).
_queries/ (Query Repository):
Chứa các câu truy vấn cơ sở dữ liệu đã được tham số hóa viết trong tệp .properties:
Ví dụ: GET_USER_ACCOUNT = SELECT account_no, balance FROM accounts WHERE customer_id = ? AND status = 'ACTIVE'
Các thư mục kịch bản (ui/, non-ui/, mobile/):
Chứa các file kịch bản kiểm thử viết bằng TypeScript, sử dụng cú pháp Mocha (describe, it):
ui/: Các ca test E2E kiểm thử luồng người dùng trên trình duyệt Web.
non-ui/: Các ca test kiểm tra tính toàn vẹn dữ liệu qua API, truy vấn đối soát CSDL hoặc kiểm tra xử lý file trên server.
mobile/: Các ca test chuyên biệt trên ứng dụng di động Android/iOS.
5. Mã Nguồn Minh Họa: Mẫu Viết Test Case Chuẩn trong AutoX Node
Dưới đây là đoạn mã minh họa một kịch bản kiểm thử hoàn chỉnh, thể hiện cách kết hợp toàn bộ các tiện ích của qe:

import { getQELibrary, Step } from "@hungtran/hungtran-x-qe";

describe("hungtran Lending - Luồng Đăng Ký Khoản Vay", function () {
  const qe = getQELibrary();

  before(async function () {
    // 1. Nạp tệp dữ liệu test cho kịch bản
    qe.data.setAllData("LoanApplicationData.csv");
    // Nạp dữ liệu của hàng lặp đầu tiên
    qe.data.setTestData(1);
  });

  it("TC01: Đăng ký thành công khoản vay mua nhà", async function () {
    // 2. Mở ứng dụng và bắt đầu đo thời gian giao dịch (SLA)
    await qe.uiActions.openWebsite();
    qe.transaction.start("TXN_APPLY_LOAN");

    // 3. Tương tác UI bằng các từ khóa bậc cao
    await qe.uiActions.setInputFieldData("txt_username", qe.data.get("USERNAME"));
    await qe.uiActions.setInputFieldData("txt_password", qe.data.get("ENC_PASSWORD"));
    await qe.ui.click("btn_login");

    // Chờ màn hình dashboard sẵn sàng
    await qe.wait.forPageLoad();
    await qe.wait.forDisplayed("txt_loan_amount");

    // 4. Sử dụng dữ liệu sinh động từ Data Provider
    const dynamicAmount = qe.data.get("[NUM#50000#100000]");
    await qe.ui.setText("txt_loan_amount", dynamicAmount);
    await qe.ui.click("btn_submit_loan");

    // 5. Xác thực kết quả UI
    await qe.wait.forDisplayed("lbl_loan_success_msg");
    await qe.uiChecks.checkEqualsTextData("lbl_loan_success_msg", "Đơn vay đã được ghi nhận");

    // 6. Kết thúc đo giao dịch SLA và ghi nhật ký
    qe.transaction.end("TXN_APPLY_LOAN", "test");

    // 7. Xác thực phi chức năng: Quét lỗi Accessibility (WCAG)
    const allyViolations = await qe.ally.runScan("LoanSuccessScreen");
    if (allyViolations.length > 0) {
      qe.report.logWarning(`Phát hiện ${allyViolations.length} cảnh báo tiếp cận phần mềm!`);
    }

    // 8. Xác thực backend: Truy vấn cơ sở dữ liệu xác nhận trạng thái bản ghi
    const query = qe.data.getQuery("GET_LOAN_STATUS", [qe.data.get("USERNAME")]);
    const dbResult = await qe.postgres.query(query);
    qe.report.logPass(`Trạng thái đơn vay trong Database: ${dbResult.rows[0].status}`);
  });
});
Phần 6: Hướng dẫn Tra cứu Nhanh cho Người Mới (Cheat Sheet)
Khi tiếp nhận dự án hoặc xử lý các sự vụ kỹ thuật hàng ngày, kỹ sư QE có thể tra cứu nhanh bảng định hướng thao tác dưới đây:

Nhu cầu Công việc Thực tế
Các File Cần Chỉnh Sửa / Tạo Mới
Các Hàm / Tiện Ích Trọng Tâm Cần Gọi
Thêm môi trường kiểm thử mới (ví dụ: môi trường SIT3)
- test/config/env/SIT3.properties- test/config/conf_example.ts
Khai báo các URL, DB connection string mới. Khi chạy test, truyền cờ: TARGET=SIT3.
Thêm hoặc sửa đổi UI Locators
- test/tests/_objects/*.properties- test/tests/_objects/*.json
qe.ui.getObjProp()qe.ui.getObject()Sử dụng ~TEMP~ nếu là locator động, hoặc >>> nếu đối tượng nằm trong Shadow DOM.
Thêm trường dữ liệu test hoặc token sinh dữ liệu
- test/tests/_data/*.csv- packages/hungtran-x-qe/support/provider/*
qe.data.get("KEY")Sử dụng các token: [NUM#5], [DATE#+3#DD/MM/YYYY], [CASH#100#500], [CLEAR].
Bổ sung tương tác UI / Thao tác người dùng mới
- packages/hungtran-x-qe/support/uiUtil.ts- packages/hungtran-x-qe/support/uiActions.ts
qe.ui.click(), qe.ui.setText(), qe.uiActions.openWebsite(), qe.uiActions.handleModal().
Debug lỗi chạy test bị timeout hoặc phần tử chưa sẵn sàng
- packages/hungtran-x-qe/support/waitUtil.ts- test/tests/ui/*.spec.ts
qe.wait.forDisplayed(), qe.wait.forClickable(), qe.wait.forPageLoad(), qe.wait.forSpinnerToEnd().
Thêm API Endpoint hoặc nghiệp vụ gọi Backend mới
- packages/hungtran-x-qe/support/apiUtil.ts- test/support/productAuth.ts
qe.api.returnGet(), qe.api.returnPost(). Hệ thống tự nạp mTLS certificate qua apiUtil.getCertPaths().
Thêm câu lệnh truy vấn Database mới
- test/tests/_queries/*.properties- packages/hungtran-x-qe/support/*Util.ts
qe.postgres.query(), qe.oracle.execute(), qe.dynamo.getItem().
Tùy biến điều kiện Retry hoặc chụp màn hình lỗi
- packages/hungtran-x-qe/support/hooksUtil.ts- packages/hungtran-x-qe/config/qe.shared.conf.ts
Can thiệp logic hook afterTest. Kiểm tra cờ process.env.RETRY và hàm qe.report.takeScreenshot().
Mở và kiểm tra Báo cáo Allure sau khi test xong
- packages/hungtran-x-qe/assets/allureScripts/- Chạy terminal command
Kích hoạt script openAllureReport.sh (macOS/Linux) hoặc openAllureReport.bat (Windows) để chạy web server cổng 6229.
Cấu hình chạy phân tán trên Perfecto Cloud
- packages/hungtran-x-qe/config/devices/perfecto.conf.ts- test/config/conf_perfecto.ts
Cung cấp biến môi trường PERFECTO_TOKEN, thiết lập RUNTYPE=perfecto, chọn DEVICE=all hoặc ID thiết bị cụ thể.
Cấu hình chạy kiểm thử ứng dụng Appium di động
- packages/hungtran-x-qe/config/devices/appium.conf.ts- test/config/conf_appium.ts
Thiết lập RUNTYPE=appium, kiểm tra cấu hình appium:* capabilities (bundleId, appPackage, appActivity).
Đo đạc hiệu năng và kiểm soát vi phạm ngưỡng SLA
- packages/hungtran-x-qe/support/transactionUtil.ts- packages/hungtran-x-qe/support/diagnosticsUtil.ts
qe.transaction.start("TXN_NAME")qe.transaction.end("TXN_NAME", "test")Đọc file xuất: reports/uxTiming_*.csv.
Cấu hình lọc bộ test chạy trên CI/CD theo tags
- packages/hungtran-x-qe/support/tagsUtil.ts- test/config/conf_tags.ts
Truyền biến khi gọi lệnh: TAGS="is:@smoke and not:@wip".
Mở rộng thêm thư viện nghiệp vụ độc quyền cho dự án
- test/support/productLibrary.ts- test/support/productUtil.ts
Kế thừa giao diện IQELibrary, mở rộng thuộc tính qe.product = new ProductUtil() và nạp trong test/index.ts.


