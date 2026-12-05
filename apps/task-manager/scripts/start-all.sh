#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
ROOT_DIR=$(cd "${SCRIPT_DIR}/.." && pwd)
PID_DIR="${SCRIPT_DIR}/.pids"
LOG_DIR="${ROOT_DIR}/logs"

mkdir -p "${PID_DIR}" "${LOG_DIR}"

start_service() {
  local name="$1"
  local command="$2"
  local log_file="$3"
  local pid_file="${PID_DIR}/${name}.pid"

  if [[ -f "${pid_file}" ]]; then
    local pid
    pid=$(cat "${pid_file}")
    if kill -0 "${pid}" 2>/dev/null; then
      echo "${name} already running with PID ${pid}"
      return
    else
      rm -f "${pid_file}"
    fi
  fi

  echo "Starting ${name}..."
  nohup "${command}" >"${log_file}" 2>&1 &
  local pid=$!
  echo "${pid}" >"${pid_file}"
  echo "${name} started with PID ${pid} (logs: ${log_file})"
}

start_service "backend" "${SCRIPT_DIR}/start-backend.sh" "${LOG_DIR}/backend.log"
start_service "frontend" "${SCRIPT_DIR}/start-frontend.sh" "${LOG_DIR}/frontend.log"

cat <<INFO

Agent Manager stack is booting.
- Backend: http://localhost:8099
- Frontend: http://localhost:4174
Logs are stored under ${LOG_DIR}.
Use ${SCRIPT_DIR}/stop-all.sh to stop all services.
INFO
