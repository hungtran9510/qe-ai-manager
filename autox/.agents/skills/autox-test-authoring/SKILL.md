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

3. **Unified `qe.*` API + POM (`Page` / `Screen` / `Api`) + Given/When/Then**
   - Import `{ test }` from `../../src/core/BaseTest`.
   - Standardize wrapper classes and variable names so the source of every action/assertion is immediately obvious:
     - **Web UI**: `tests/pages/<Name>Page.ts` extending `BasePage` → instance `<name>Page` (e.g., `chatPage`, `loginPage`).
     - **Mobile**: `tests/screens/<Name>Screen.ts` extending `BaseScreen` → instance `<name>Screen` (e.g., `chatScreen`, `launcherScreen`).
     - **API**: `tests/api/<Name>Api.ts` extending `BaseApi` → instance `<name>Api` (e.g., `chatApi`, `conversationApi`, `messageApi`).
   - All basic assertions must go through `qe.*` (`qe.assert.*`, `qe.ui.assert*`, `qe.mobile.assert*`, `qe.apiValidator.*`). Never scatter raw `expect(...)` calls in spec files.
   - Domain/business verification (`expectStatus`, `expectHealthy`, `expectConversationClosed`, `expectMessageVisible`, etc.) lives inside `*Page`, `*Screen`, and `*Api` classes.
   - Structure every test case with `// Given`, `// When`, `// Then` comments.
   - For SLA & Accessibility, wrap critical flows with `qe.transaction.start/end` and `await qe.ally.runScan(...)`.

4. **Verification Before Done**
   - Run `cd autox-node && npm run lint && npm run build && npm run test:demo`.
