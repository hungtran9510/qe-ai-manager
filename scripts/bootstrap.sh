#!/usr/bin/env bash
set -euo pipefail

# Bootstrap developer workstation for the workspace layout.

BREWFILE="$HOME/Workspace/Brewfile"

if ! command -v brew >/dev/null 2>&1; then
  echo "Homebrew not installed. Install via https://brew.sh before running bootstrap." >&2
  exit 1
fi

if [ -f "$BREWFILE" ]; then
  echo "Installing Homebrew bundle from $BREWFILE..."
  brew bundle --file "$BREWFILE"
else
  echo "Brewfile not found at $BREWFILE. Skipping brew bundle."
fi

echo "Ensuring scripts are executable..."
chmod +x "$HOME"/Workspace/scripts/*.sh 2>/dev/null || true

echo "Bootstrap complete. Review README files for next steps."
