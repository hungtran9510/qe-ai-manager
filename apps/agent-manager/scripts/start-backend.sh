#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)

echo "[backend] Building server artifacts..."
(cd "${ROOT_DIR}" && ./gradlew :server:api:build)

echo "[backend] Starting Spring Boot server (Ctrl+C to stop)..."
(cd "${ROOT_DIR}" && ./gradlew :server:api:bootRun)
