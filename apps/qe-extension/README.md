# CBX QE Assistant

CBX QE Assistant is a Visual Studio Code extension that bridges Confluence and qTest workflows for the CBX QE team. It provides commands, a background HTTP server, and a CLI for common automation tasks such as creating Confluence pages from Markdown files.

## Features
- Create Confluence pages directly from VS Code using the command palette.
- Right-click Markdown files in the explorer to migrate them to Confluence.
- Background HTTP server exposing Confluence endpoints for automation.
- CLI utility for scripting Confluence page creation.
- TypeScript codebase with unit tests and integration tests.

## Requirements
- Node.js 16+
- VS Code 1.60.0 or newer
- Confluence personal access token with page creation permissions

## Getting Started
```bash
npm install
npm run compile
```

### Configure Credentials
Set the required configuration values via VS Code settings (`Preferences: Open Settings (UI)` → **CBX QE Assistant**) or environment variables:

- `CONFLUENCE_BASE_URL`
- `CONFLUENCE_PAT`
- `CONFLUENCE_USER`
- `CONFLUENCE_PARENT_ID` (optional)
- `CONFLUENCE_SPACE_KEYS`

### Commands
- `CBX QE Assistant: Create Confluence Page` – create a page using the active editor content or custom Markdown.
- `CBX QE Assistant: Migrate Markdown to Confluence` – appears in the explorer context menu for `.md` files.

### CLI
```bash
npm run compile
node out/cli.js confluence:migrate docs/example.md --parent-id 12345
```

### HTTP Server
The background HTTP server listens on port `9995` by default and exposes:
- `POST /confluence/page`
- `POST /confluence/migrate`
- `GET /health`

### Build and Package
```bash
./build.sh
```
This script runs tests, compiles the TypeScript sources, and produces a `.vsix` file that can be installed into VS Code.

## Testing
```bash
npm test
npm run test-vscode
```

## License
MIT
