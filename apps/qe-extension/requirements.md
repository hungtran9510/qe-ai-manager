# CBX QE Assistant - Complete Build Documentation

## Table of Contents
1. [Project Overview](#project-overview)
2. [Architecture](#architecture)
3. [Prerequisites](#prerequisites)
4. [Development Environment Setup](#development-environment-setup)
5. [Project Structure](#project-structure)
6. [Build Process](#build-process)
7. [Testing](#testing)
8. [Packaging](#packaging)
9. [Deployment](#deployment)
10. [Development Workflow](#development-workflow)
11. [Troubleshooting](#troubleshooting)
12. [Release Management](#release-management)
13. [Appendix](#appendix)

## Project Overview
CBX QE Assistant v1.3.0 is a VS Code extension that integrates Confluence and qTest knowledge extraction with the Amazon Q AI assistant. It provides seamless access to enterprise documentation and test case management through HTTP API endpoints and VS Code commands.

### Key Features
- Confluence Knowledge Extraction: Search and format content for Amazon Q.
- qTest Integration: Extract test cases and create new ones from CSV files.
- Amazon Q API Integration: HTTP server with REST endpoints for AI agents.
- CSV to qTest Conversion: Batch test case creation with validation.
- Prompts Management: Clean and organize Amazon Q custom annotations.
- Browser Automation: Launch Chrome/Chromium sessions and capture DOM snapshots for AI-assisted locator generation.

## Architecture
### Core Components
```
CBX QE Assistant
|-- Extension Host (VS Code)
|   |-- Commands Registration
|   |-- Configuration Management
|   `-- UI Integration
|-- HTTP Server (Dynamic Port)
|   |-- Confluence Endpoint
|   |-- qTest Endpoint
|   |-- CSV Creation Endpoint
|   `-- Cleanup Endpoint
|-- CLI Interface
|   |-- Standalone Commands
|   `-- Environment Variables
`-- External Integrations
    |-- Confluence API
    |-- qTest API
    `-- Amazon Q Prompts
```

### Technology Stack
- Language: TypeScript 4.2.4.
- Runtime: Node.js 14+.
- Framework: VS Code Extension API 1.60.0.
- Build Tool: TypeScript Compiler (tsc).
- Package Manager: npm.
- Testing: Mocha 8.4.0.
- Packaging: Custom ZIP-based VSIX creation.

## Prerequisites
### System Requirements
- Operating System: macOS, Windows, or Linux.
- Node.js: Version 14.x or higher.
- npm: Version 6.x or higher.
- VS Code: Version 1.60.0 or higher.
- TypeScript: Version 4.2.4 (installed as a dev dependency).

### External Dependencies
- Confluence: Personal Access Token required.
- qTest: API Token and Project/Module IDs required.
- Amazon Q: AWS account with Amazon Q access.
- Playwright: Bundled dependency used to launch Chromium/Chrome for DOM capture workflows.

### Development Tools
```
# Required global tools
npm install -g typescript
npm install -g @vscode/vsce    # Optional for official packaging
```

## Development Environment Setup
1. Clone and Install Dependencies
   ```
   # Clone the repository
   git clone <repository-url>
   cd cbx-qe-assistant-minimal
   # Install dependencies
   npm install
   # Verify installation
   npm run compile
   ```
2. Configure Environment Variables (Optional for CLI)
   ```
   # Create .env file or set environment variables
   export CONFLUENCE_PAT="your_confluence_token"
   export QTEST_TOKEN="your_qtest_token"
   export QTEST_URL="https://qtest.trs.ext.national.com.au"
   export QTEST_PROJECT_ID="942"
   export QTEST_MODULE_ID="2921577"
   ```
3. VS Code Development Setup
   ```
   # Open in VS Code
   code .
   # Press F5 to launch Extension Development Host
   # Or use debug.sh
   chmod +x debug.sh
   ./debug.sh
   ```

## Project Structure
```
cbx-qe-assistant-minimal/
|-- .amazonq/                     # Amazon Q integration files
|   |-- context/                  # Generated context files
|   |   |-- agent_confluence.md
|   |   `-- agent_qtest.md
|   `-- rules/                    # Agent rules and guides
|-- AMAZON_Q_AGENT_GUIDE.md       #
|-- .vscode-test/                 # VS Code test environment
|-- src/                          # Source code
|   |-- extension.ts              # Main extension entry point
|   |-- browserSession.ts         # Playwright-based browser session management
|   |-- server.ts                 # HTTP server implementation
|   `-- cli.ts                    # Command-line interface
|-- test/                         # Test files
|   |-- suite/                    # Test suite configuration
|   |   |-- extension.test.ts     # Integration tests
|   |   `-- unit.test.ts          # Unit tests
|   `-- runTest.ts                # Test runner
|-- out/                          # Compiled JavaScript (generated)
|-- package.json                  # Extension manifest
|-- tsconfig.json                 # TypeScript configuration
|-- build.sh                      # Build script
|-- debug.sh                      # Debug script
|-- package-extension.js          # Custom packaging script
`-- *.vsix                        # Generated extension packages
```

### Key Files Explained
- `package.json`
  - Extension manifest with metadata, commands, and configuration.
  - Defines activation events, contribution points, and dependencies.
  - Specifies CLI binaries and VS Code integration points.
- `src/extension.ts`
  - Main extension entry point with activation/deactivation logic.
  - Command registration and VS Code API integration.
  - HTTP server management and workspace integration.
  - Core business logic for Confluence and qTest operations.
- `src/server.ts`
  - Standalone HTTP server for Amazon Q integration.
  - REST API endpoints for external agent access.
  - Fixed port (9995) for standalone server mode.
- `src/cli.ts`
  - Command-line interface for standalone usage.
  - Environment variable-based configuration.
  - Shared business logic with the extension.
- `tsconfig.json`
  - TypeScript compilation configuration.
  - ES2020 target with CommonJS modules.
  - Source maps enabled for debugging.

## Build Process
### 1. TypeScript Compilation
```
# Compile TypeScript to JavaScript
npm run compile
# Watch mode for development
npm run watch
# Verify compilation
ls -la out/src/
```

### 2. Code Quality Checks
```
# TypeScript compilation check
npm run compile
# Run all tests
npm test && npm run test-vscode
# Manual testing checklist
# - Test all VS Code commands
# - Test HTTP server endpoints
# - Test CLI functionality
# - Test error handling
```

### 3. Release Preparation
```
# Update version in package.json
# Update RELEASE_NOTES.md
# Update README.md if needed
# Build final package
./build.sh
# Test installation
code --install-extension cbx-qe-assistant-minimal-1.3.0.vsix
# Tag release
git tag v1.3.0
git push origin v1.3.0
```

### 4. Debugging
**VS Code Extension Debugging**
```
# Launch Extension Development Host
./debug.sh
# Or press F5 in VS Code
# Set breakpoints in src/extension.ts
# Use Debug Console for logging
```

**HTTP Server Debugging**
```
# Start standalone server
node out/src/server.js
# Test endpoints
curl "http://localhost:9995/confluence?keyword=test"
curl "http://localhost:9995/qtest?testName=login"
```

**CLI Debugging**
```
# Test CLI commands
node out/src/cli.js confluence "test keyword"
node out/src/cli.js qtest "login test"
node out/src/cli.js clean
```

### 5. Build Script Execution
```
# Run the complete build process
chmod +x build.sh
./build.sh
```

### 6. Build Script Breakdown (`build.sh`)
```
#!/bin/bash
set -e
echo "Building CBX QE Assistant extension..."
# 1. Compile TypeScript
npm run compile
# 2. Create README.md if missing
if [ ! -f README.md ]; then
  cat > README.md <<'DOC'
# CBX QE Assistant
[Content generated automatically]
DOC
fi
# 3. Clean previous builds
rm -rf temp_ext
rm -f cbx-qe-assistant-minimal-1.3.*.vsix
# 4. Create packaging structure
mkdir -p temp_ext/extension
cp -r out temp_ext/extension/
cp package.json temp_ext/extension/
cp README.md temp_ext/extension/
# 5. Create VSIX package
cd temp_ext
zip -r ../cbx-qe-assistant-minimal-1.3.0.vsix extension
cd ..
# 6. Cleanup
rm -rf temp_ext
echo "Extension packaged as cbx-qe-assistant-minimal-1.3.0.vsix"
```

### 7. Alternative Packaging Methods
- Method 1: Custom Node.js Script
  ```
  node package-extension.js
  ```
- Method 2: Official VSCE Tool (if available)
  ```
  npm install -g @vscode/vsce
  vsce package
  ```

## Testing
### Test Structure
- Unit Tests: `test/unit.test.ts` – Pure function testing.
- Integration Tests: `test/extension.test.ts` – VS Code API testing.
- Manual Tests: `test/manual-test-cases.md` – User workflow testing.

### Running Tests
**Unit Tests**
```
# Run unit tests only
npm test
# Run with coverage
npm run test -- --reporter spec
```

**VS Code Integration Tests**
```
# Run full VS Code extension tests
npm run test-vscode
# Manual test runner
node ./out/test/runTest.js
```

### Test Categories
1. Configuration Tests
   - Default settings validation.
   - Environment variable handling.
   - User input sanitization.
2. API Integration Tests
   - Confluence API URL construction.
   - qTest API request formatting.
   - Error handling and retries.
3. File System Tests
   - Amazon Q prompts directory creation.
   - File cleanup operations.
   - CSV parsing and validation.
4. Business Logic Tests
   - Page ID detection.
   - Custom filename formatting.
   - Annotation name generation.

## Packaging
### Test Data Requirements
```
# Create test environment
export CONFLUENCE_PAT="test_token"
export QTEST_TOKEN="test_token"
# Ensure test directories exist
mkdir -p ~/.aws/amazonq/prompts
```

### VSIX Package Structure
```
cbx-qe-assistant-minimal-1.3.0.vsix
`-- extension/
    |-- out/                 # Compiled JavaScript
    |-- src/
    |   |-- extension.js
    |   |-- server.js
    |   `-- cli.js
    |-- package.json         # Extension manifest
    `-- README.md            # Documentation
```

### Package Validation
```
# Extract and inspect package
unzip -l cbx-qe-assistant-minimal-1.3.0.vsix
# Verify file structure
unzip cbx-qe-assistant-minimal-1.3.0.vsix
ls -la extension/
```

### Size Optimization
- Exclude development dependencies.
- Remove source maps in production.
- Minimize README content.
- Exclude test files and documentation.

## Deployment
### VS Code Marketplace (Internal)
```
# Install locally for testing
code --install-extension cbx-qe-assistant-minimal-1.3.0.vsix
# Verify installation
code --list-extensions | grep cbx-qe-assistant
```

### Enterprise Distribution
1. SharePoint Distribution: Upload VSIX to company SharePoint.
2. Internal Registry: Publish to internal VS Code extension registry.
3. Direct Distribution: Email or file share VSIX packages.

### Installation Instructions
```
# Method 1: VS Code UI
# 1. Open VS Code
# 2. Press Cmd+Shift+P
# 3. Type "Extensions: Install from VSIX"
# 4. Select the .vsix file

# Method 2: Command Line
code --install-extension cbx-qe-assistant-minimal-1.3.0.vsix

# Method 3: Drag and Drop
# Drag .vsix file into the VS Code Extensions panel
```

## Development Workflow
1. Feature Development
   ```
   # Create feature branch
   git checkout -b feature/new-functionality
   # Make changes to src/
   # Update tests in test/
   # Update documentation
   # Test changes
   npm run compile
   npm test
   npm run test-vscode
   # Build and test package
   ./build.sh
   code --install-extension cbx-qe-assistant-minimal-1.3.0.vsix
   ```
2. Code Quality Checks
   ```
   # TypeScript compilation check
   npm run compile
   # Run all tests
   npm test && npm run test-vscode
   # Manual testing checklist
   # - Test all VS Code commands
   # - Test HTTP server endpoints
   # - Test CLI functionality
   # - Test error handling
   ```
3. Release Preparation
   ```
   # Update version in package.json
   # Update RELEASE_NOTES.md
   # Update README.md if needed
   # Build final package
   ./build.sh
   # Test installation
   code --install-extension cbx-qe-assistant-minimal-1.3.0.vsix
   # Tag release
   git tag v1.3.0
   git push origin v1.3.0
   ```

## Troubleshooting
### Extension Not Loading
1. Check VS Code version compatibility (>= 1.60.0).
2. Verify extension activation events in `package.json`.
3. Check VS Code Developer Tools console for errors.
4. Reinstall the extension.

### HTTP Server Port Conflicts
```
# Check port usage
lsof -i :9995
# Kill conflicting processes
kill -9 $(lsof -ti:9995)
# Use dynamic port allocation in extension mode
```

### API Authentication Issues
1. Verify Confluence PAT permissions.
2. Check qTest token validity.
3. Validate API endpoints and project IDs.
4. Test API calls with curl.

### Performance Issues
**Large Confluence Pages**
- Implement content truncation.
- Add pagination support.
- Optimize HTML parsing.

**Memory Usage**
- Monitor extension memory consumption.
- Implement proper cleanup in `deactivate()`.
- Avoid memory leaks in the HTTP server.

### Common Build Issues
**TypeScript Compilation Errors**
```
# Clear compiled files
rm -rf out/
# Reinstall dependencies
rm -rf node_modules/
npm install
# Recompile
npm run compile
```

**Missing Dependencies**
```
# Check for missing types
npm install @types/node @types/vscode --save-dev
# Verify package.json dependencies
npm audit
npm audit fix
```

**VSIX Packaging Issues**
```
# Check file permissions
chmod +x build.sh
# Verify directory structure
ls -la temp_ext/extension/
# Manual ZIP creation
cd temp_ext
zip -r ../manual-package.vsix extension/
```

## Release Management
### Version Numbering
- Major: Breaking changes (2.0.0).
- Minor: New features (1.4.0).
- Patch: Bug fixes (1.3.1).

### Release Checklist
- Update version in `package.json`.
- Update `RELEASE_NOTES.md`.
- Run full test suite.
- Build and test VSIX package.
- Update documentation.
- Create git tag.
- Distribute to stakeholders.

### Rollback Procedure
```
# Uninstall current version
code --uninstall-extension cbx-qe-assistant-minimal
# Install previous version
code --install-extension cbx-qe-assistant-minimal-1.2.5.vsix
# Verify rollback
code --list-extensions | grep cbx-qe-assistant
```

### Maintenance Schedule
- Weekly: Dependency updates and security patches.
- Monthly: Feature releases and documentation updates.
- Quarterly: Major version releases and architecture reviews.

### Security Considerations
**Token Management**
- Store tokens in VS Code secure storage.
- Never commit tokens to version control.
- Implement token rotation procedures.
- Use environment variables for CLI mode.

**API Security**
- Validate all user inputs.
- Sanitize file paths and names.
- Implement rate limiting for API calls.
- Use HTTPS for all external communications.

**Extension Security**
- Minimize required permissions.
- Validate file operations.
- Implement proper error handling.
- Perform regular security audits.

## Appendix
### Environment Variables Reference
- `CONFLUENCE_PAT`: Confluence Personal Access Token.
- `QTEST_TOKEN`: qTest API token.
- `QTEST_URL`: qTest instance URL.
- `QTEST_PROJECT_ID`: qTest project identifier.
- `QTEST_MODULE_ID`: qTest module for test case creation.
- `HOME`: User home directory (auto-detected).
- `USERPROFILE`: Windows user profile (auto-detected).

### VS Code Settings Reference
```json
{
  "cbx-qe-assistant.confluencePAT": "",
  "cbx-qe-assistant.qTestToken": "",
  "cbx-qe-assistant.qTestUrl": "https://qtest.trs.ext.national.com.au",
  "cbx-qe-assistant.qTestProjectId": "942",
  "cbx-qe-assistant.qTestModuleId": "2921577",
  "cbx-qe-assistant.saveMultipleFiles": false,
  "cbx-qe-assistant.confluenceSpaceKeys": "CONVO,EWCS",
  "cbx-qe-assistant.confluenceResultLimit": 3
}
```

### API Endpoints Reference
```
GET /confluence?keyword=<search>&spaceKeys=<keys>&limit=<num>
GET /qtest?testName=<name>&customFileName=<name>
GET /create?csvPath=<path>
GET /clean
```

### File Locations
```
~/.aws/amazonq/prompts/       # Amazon Q prompts directory
<workspace>/.amazonq/rules/   # Workspace-specific rules
<workspace>/.amazonq/context/ # Workspace-specific context
```

This documentation provides comprehensive guidance for building, testing, and maintaining the CBX QE Assistant VS Code extension. For additional support, refer to the project's README.md and release notes.
