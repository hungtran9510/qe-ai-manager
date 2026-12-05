#!/usr/bin/env bash
set -e

echo "Java: $(java -version 2>&1 | head -n 1)"
echo "Node: $(node -v 2>/dev/null || echo 'not installed')"
echo "PNPM: $(pnpm -v 2>/dev/null || echo 'not installed')"
echo "Docker: $(docker -v 2>/dev/null || echo 'not installed')"

echo "Postgres (local):"
if command -v nc >/dev/null 2>&1; then
  nc -zv localhost 5432 || true
else
  echo "nc not installed; skip connectivity check"
fi
