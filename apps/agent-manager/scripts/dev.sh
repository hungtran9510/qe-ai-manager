#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)

clean_exit() {
  local code=$?
  if [[ -n "${BACKEND_PID:-}" ]]; then
    kill "${BACKEND_PID}" 2>/dev/null || true
  fi
  if [[ -n "${FRONTEND_PID:-}" ]]; then
    kill "${FRONTEND_PID}" 2>/dev/null || true
  fi
  exit "${code}"
}

trap clean_exit INT TERM EXIT

(cd "${ROOT_DIR}" && ./gradlew :server:api:bootRun) &
BACKEND_PID=$!
echo "[dev] Backend running (pid ${BACKEND_PID})"

# Wait a moment so the backend can start before the frontend tries to proxy requests.
sleep 5

(cd "${ROOT_DIR}/web" && npm run dev -- --host) &
FRONTEND_PID=$!
echo "[dev] Frontend running (pid ${FRONTEND_PID})"

echo "[dev] Press Ctrl+C to stop both services."
wait
