#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)

echo "[frontend] Installing dependencies (if needed)..."
(cd "${ROOT_DIR}/web" && pnpm install)

echo "[frontend] Building production bundle..."
(cd "${ROOT_DIR}/web" && pnpm build)

echo "[frontend] Starting Vite preview server (Ctrl+C to stop)..."
(cd "${ROOT_DIR}/web" && pnpm preview -- --host)
