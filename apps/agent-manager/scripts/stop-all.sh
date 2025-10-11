#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)
STATE_FILE="${ROOT_DIR}/scripts/.start-all.pids"
SERVER_PORT=${SERVER_PORT:-8099}

if [[ -f "${STATE_FILE}" ]]; then
  pids=()
  while IFS= read -r pid || [[ -n "${pid}" ]]; do
    [[ -z "${pid}" ]] && continue
    pids+=("${pid}")
  done < "${STATE_FILE}"

  if [[ ${#pids[@]} -eq 0 ]]; then
    echo "[stop-all] PID list in ${STATE_FILE} is empty."
  else
    echo "[stop-all] Terminating recorded processes: ${pids[*]}"
    for pid in "${pids[@]}"; do
      if kill -0 "${pid}" 2>/dev/null; then
        kill "${pid}" 2>/dev/null || true
      fi
    done
  fi

  rm -f "${STATE_FILE}"
else
  echo "[stop-all] No PID file at ${STATE_FILE}; falling back to port lookup."
fi

port_pids=()
port_output=$(lsof -ti tcp:"${SERVER_PORT}" 2>/dev/null || true)
if [[ -n "${port_output}" ]]; then
  while IFS= read -r pid || [[ -n "${pid}" ]]; do
    [[ -z "${pid}" ]] && continue
    port_pids+=("${pid}")
  done <<< "${port_output}"
fi

if [[ ${#port_pids[@]} -gt 0 ]]; then
  echo "[stop-all] Terminating processes on port ${SERVER_PORT}: ${port_pids[*]}"
  for pid in "${port_pids[@]}"; do
    if kill -0 "${pid}" 2>/dev/null; then
      kill "${pid}" 2>/dev/null || true
    fi
  done
fi

echo "[stop-all] Done."
