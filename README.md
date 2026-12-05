# Workspace
Purpose:
- Central hub for trading platform apps, docs, and supporting tooling in this machine which can control by A.I
- Organizes projects into clearly separated domains for easy automation and collaboration.

How to run/test:
- See individual subdirectory READMEs for app-specific commands.
- Start with `scripts/bootstrap.sh` (to be created) for environment setup once available.

Node.js Version Requirements:
- n8n requires Node.js v18.17.0 (recommended), v20, or v22.
- The Brewfile has been updated to install node@20 to ensure compatibility.

Next steps:
- Fill in bootstrap/test automation scripts under `scripts/`.
- Connect apps to remote repositories and CI.
- Document architecture decisions in `docs/ADR`.

Installation tracker:
- 2024-09-27: `brew bundle --file Brewfile` (git, wget, gnupg, openjdk@21, maven, gradle, node, pnpm, yarn, python@3.12, docker, colima, postgresql@16, ripgrep, bat, htop, VS Code, IntelliJ CE, Warp, Raycast, Postman, Cursor).
- 2024-09-27: `openjdk@21` installed via Homebrew (`brew install openjdk@21`).
- Add future tooling entries here with date, package, and command.
