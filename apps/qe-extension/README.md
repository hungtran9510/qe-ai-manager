# CBX QE Assistant

CBX QE Assistant is a Visual Studio Code extension that bridges Confluence and qTest workflows for the CBX QE team. It provides commands, a background HTTP server, and a CLI for common automation tasks such as creating Confluence pages from Markdown files.

## Features
- Create Confluence pages directly from VS Code using the command palette.
- Right-click Markdown files in the explorer to migrate them to Confluence.
- Launch a Chrome/Chromium session for manual exploration and capture full DOM snapshots to HTML files.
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
- `CBX QE Assistant: Launch Automation Browser` – opens a Chrome/Chromium window controlled by Playwright for manual exploration.
- `CBX QE Assistant: Capture DOM Snapshot` – saves the current page DOM to an HTML file. Also available via the status bar button displayed while a browser session is active.
- `CBX QE Assistant: Close Automation Browser` – terminates the managed browser session and hides the capture button.

### Browser Automation
Configure the optional browser settings in VS Code (**CBX QE Assistant** section) or via environment variables:

- `cbx-qe-assistant.browserExecutablePath` / `CBX_QE_BROWSER_EXECUTABLE` – absolute path to Chrome/Chromium. Leave empty to use the Playwright-managed build.
- `cbx-qe-assistant.browserDefaultUrl` / `CBX_QE_BROWSER_DEFAULT_URL` – default URL opened when launching a session.
- `cbx-qe-assistant.browserCaptureDirectory` / `CBX_QE_BROWSER_CAPTURE_DIR` – directory used to pre-fill the save dialog for DOM snapshots. Relative paths resolve against the first workspace folder.

After running `npm install`, the `playwright` dependency downloads a compatible Chromium build automatically. Launch the automation browser through the command palette (`Launch Automation Browser`) and use the status bar `Capture DOM` button (or command palette entry) to persist the current DOM.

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
