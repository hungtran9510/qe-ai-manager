#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)
PREVIEW_PID=""

clean_exit() {
  local code=$?
  if [[ -n "${PREVIEW_PID}" ]]; then
    kill "${PREVIEW_PID}" 2>/dev/null || true
  fi
  exit "${code}"
}

trap clean_exit INT TERM EXIT

(cd "${ROOT_DIR}" && ./gradlew :server:api:build)
(cd "${ROOT_DIR}/web" && npm run build)

(cd "${ROOT_DIR}/web" && npm run preview -- --host) &
PREVIEW_PID=$!

echo "[build] Preview server running on http://localhost:4173 (pid ${PREVIEW_PID})"
sleep 3

open -a "Google Chrome" "http://localhost:4173" || echo "[build] Could not open Google Chrome automatically; open http://localhost:4173 manually"

wait "${PREVIEW_PID}"
