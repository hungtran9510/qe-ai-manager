#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

cd "$ROOT_DIR"

if [[ ! -d node_modules ]]; then
  echo "Installing dependencies..."
  npm install
fi

echo "Running unit tests..."
npm test

echo "Running VS Code integration tests..."
npm run test-vscode

echo "Compiling TypeScript..."
npm run compile

echo "Packaging VSIX..."
npm run package

echo "Build completed successfully."
