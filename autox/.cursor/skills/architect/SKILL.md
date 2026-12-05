---
name: architect
description: Design types, interfaces, module boundaries, and public signatures before writing implementation code. Use when adding new framework modules, test layers, or integrators.
---

# Architect (`pstack` Design-First Skill)

Sketch the contract before writing implementation details.

## Checklist
1. **Define Types & Contracts First:**
   - Create or update `src/types/*.types.ts` with explicit input/output interfaces.
   - Avoid `any`; use union types, generics, or `unknown` with validation (e.g. AJV `SchemaValidator`).
2. **Establish Module Boundaries:**
   - Keep transport/driver details separated from business logic and test assertions.
   - Export public APIs cleanly from `src/index.ts`.
3. **Plan Verification Alongside Design:**
   - Pair every new module with deterministic unit tests (`tests/unit/*.test.ts`) and, where applicable, integration/E2E specs (`tests/e2e/*.spec.ts`).
4. **Review Against Existing Patterns:**
   - Align with `ConfigManager` (Singleton), `BrowserFactory` (Factory), `ApiRequestBuilder` (Builder), and `BasePage` (POM/Facade).
