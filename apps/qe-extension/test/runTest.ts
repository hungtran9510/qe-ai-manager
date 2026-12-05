import * as path from 'path';
import * as os from 'os';
import { runTests } from 'vscode-test';

async function main(): Promise<void> {
  try {
    const extensionDevelopmentPath = path.resolve(__dirname, '..', '..');
    const extensionTestsPath = path.resolve(__dirname, './suite/index');
    const platform = resolveVsCodePlatform();
    const userDataDir = path.join(os.tmpdir(), 'cbx-qe-assistant-test-user-data');
    const extensionsDir = path.join(os.tmpdir(), 'cbx-qe-assistant-test-extensions');
    prepareEnvironment();
    await runTests({
      extensionDevelopmentPath,
      extensionTestsPath,
      platform,
      launchArgs: ['--user-data-dir', userDataDir, '--extensions-dir', extensionsDir]
    });
  } catch (err) {
    console.error('Failed to run tests');
    if (err instanceof Error) {
      console.error(err.message);
    }
    process.exit(1);
  }
}

main();

function resolveVsCodePlatform(): string | undefined {
  if (process.platform === 'darwin' && process.arch === 'arm64') {
    return 'darwin-arm64';
  }
  return undefined;
}

function prepareEnvironment(): void {
  if (process.env.ELECTRON_RUN_AS_NODE) {
    delete process.env.ELECTRON_RUN_AS_NODE;
  }
}
