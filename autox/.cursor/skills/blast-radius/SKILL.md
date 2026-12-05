---
name: blast-radius
description: Analyze downstream impact of a proposed change across callers, types, tests, and CI gates before editing. Use before modifying shared core modules, types, or config.
---

# Blast Radius Analysis

Never edit shared infrastructure blindly. Map what can break first.

## Steps
1. **Identify Shared Surface:** Check if the target symbol is exported in `src/index.ts` or imported across `src/`, `samples/`, and `tests/`.
2. **Grep Call Sites:** Run `rg -n "<SymbolName>"` across `autox-node/` to find all references, including Jest unit tests, Playwright E2E specs, and CLI commands.
3. **Check CI & Config Impact:** Verify whether `tsconfig.json`, `jest.config.js`, `playwright.config.ts`, `package.json`, or `.github/workflows/ci.yml` depend on the path or signature.
4. **Gate the Change:** After editing, run `npm run lint && npm run build && npm run test:all` to confirm zero regressions across all layers.
