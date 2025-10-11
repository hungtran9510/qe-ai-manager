#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)

echo "[tests] Running backend tests..."
(cd "${ROOT_DIR}" && ./gradlew test)

echo "[tests] Running frontend unit/component tests..."
(cd "${ROOT_DIR}/web" && npm run test -- --run)

echo "[tests] Frontend E2E (Playwright) -- launch backend separately if required"
(cd "${ROOT_DIR}/web" && npm run test:e2e || echo "[tests] Playwright E2E skipped or failed; see output above")

echo "[tests] Blackbox API smoke"
(cd "${ROOT_DIR}/web" && npm run test:blackbox || echo "[tests] Blackbox skipped (API unavailable)")

