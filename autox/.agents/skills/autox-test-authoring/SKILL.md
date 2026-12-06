---
name: autox-test-authoring
description: Author, refactor, and review Playwright/Jest tests in autox-node following hungtran-x-qe framework best practices (no hardcoding, qe.* facade, contract testing, data-driven CSV, a11y, mobile responsive).
---

# autoX-node Test Authoring & Review Skill

Use this skill when creating or updating test suites in `autox-node/tests/`.

## Checklist

1. **Environment & Server Lifecycle**
   - Server lifecycle and `config/env/<TARGET>.properties` loading are handled once in `tests/support/globalSetup.ts` / `globalTeardown.ts` (starts mock server only when `USE_MOCK !== 'false'`).
   - Never hardcode `http://127.0.0.1:<port>` or `PORT = ...` inside spec files.

2. **Shared Test Data & Constants**
   - Reuse `ROUTES`, `TIMEOUTS` (`FrameworkTimeouts` / `qe.timeouts`), `TEST_BRAND`, `SEEDED_DATA`, `TEST_PROMPTS`, and `createTestTokens()` from `tests/support/messagingTestData.ts` (never hardcode `timeout: 5000`).
   - For multi-row scenarios, add a CSV in `tests/_data/` and iterate with `qe.data.setAllData(...)` and `qe.data.setTestData(rowIndex)`.

3. **POM, Service Objects & Given/When/Then**
   - Import `{ test, expect }` from `../../src/core/BaseTest`.
   - Put all UI locators, actions, and assertions inside Page Objects (`ChatMiniAppPage` extending `BasePage`: `launchMiniApp()`, `createNewChat()`, `sendMessage()`, `expectMessageCount()`). Never use `page.locator(...)` in spec files.
   - Put API endpoints inside Service Objects (`MessagingApiClient`) + validate with `ApiResponseValidator.assertStatusCode`, `HttpStatusCodes`, and `ApiResponseValidator.assertJsonSchema`.
   - Structure every test case with `// Given`, `// When`, `// Then` comments.
   - For SLA & Accessibility, wrap critical flows with `qe.transaction.start/end` and `await qe.ally.runScan(...)`.

4. **Verification Before Done**
   - Run `cd autox-node && npm run lint && npm run build && npm run test:demo`.
