#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
PID_DIR="${SCRIPT_DIR}/.pids"

stop_service() {
  local name="$1"
  local pid_file="${PID_DIR}/${name}.pid"

  if [[ ! -f "${pid_file}" ]]; then
    echo "No PID file for ${name}; skipping."
    return
  fi

  local pid
  pid=$(cat "${pid_file}")
  if ! kill -0 "${pid}" 2>/dev/null; then
    echo "Process ${pid} for ${name} not running."
    rm -f "${pid_file}"
    return
  fi

  echo "Stopping ${name} (PID ${pid})..."
  kill "${pid}" || true
  wait "${pid}" 2>/dev/null || true
  rm -f "${pid_file}"
  echo "${name} stopped."
}

stop_service "frontend"
stop_service "backend"

echo "All services stopped."
