#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)
STATE_FILE="${ROOT_DIR}/scripts/.start-all.pids"
SERVER_PORT=${SERVER_PORT:-8099}
PREVIEW_PORT=${PREVIEW_PORT:-4174}
BACKEND_PID=""
FRONTEND_PID=""

cleanup() {
  local code=$?
  if [[ -n "${FRONTEND_PID}" ]]; then
    kill "${FRONTEND_PID}" 2>/dev/null || true
  fi
  if [[ -n "${BACKEND_PID}" ]]; then
    kill "${BACKEND_PID}" 2>/dev/null || true
  fi
  rm -f "${STATE_FILE}"
  exit "$code"
}

trap cleanup INT TERM EXIT

echo "[all] Building server..."
(cd "${ROOT_DIR}" && ./gradlew :server:api:build)

echo "[all] Starting backend on port ${SERVER_PORT}..."
(cd "${ROOT_DIR}" && SERVER_PORT=${SERVER_PORT} ./gradlew :server:api:bootRun) &
BACKEND_PID=$!
echo "[all] Backend running on pid ${BACKEND_PID}"

sleep 5

echo "[all] Ensuring frontend dependencies..."
(cd "${ROOT_DIR}/web" && pnpm install)

echo "[all] Building frontend..."
(cd "${ROOT_DIR}/web" && VITE_API_BASE_URL="http://localhost:${SERVER_PORT}" pnpm build)

echo "[all] Starting frontend preview on port ${PREVIEW_PORT}..."
(cd "${ROOT_DIR}/web" && VITE_API_BASE_URL="http://localhost:${SERVER_PORT}" pnpm preview -- --host --port ${PREVIEW_PORT}) &
FRONTEND_PID=$!
echo "[all] Frontend preview running on pid ${FRONTEND_PID}"

printf "%s\n%s\n" "${BACKEND_PID}" "${FRONTEND_PID}" > "${STATE_FILE}"

sleep 3

URL="http://localhost:${PREVIEW_PORT}"
if command -v open >/dev/null 2>&1; then
  open "${URL}" || true
elif command -v xdg-open >/dev/null 2>&1; then
  xdg-open "${URL}" || true
else
  echo "[all] Open your browser to ${URL}"
fi

echo "[all] Press Ctrl+C to stop both services"

wait
