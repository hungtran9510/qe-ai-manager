import * as vscode from 'vscode';
import { ConfluenceClient } from './confluenceClient';
import { ConfigurationError, ConfluenceError } from './errors';
import { getAssistantSettings } from './config';
import { error as logError, info as logInfo } from './logger';
import { startServer, stopServer, ServerHandle } from './server';
import { BrowserSessionManager } from './browserSession';
import type { AssistantSettings } from './config';
import * as path from 'path';

let serverHandle: ServerHandle | undefined;
const browserSession = new BrowserSessionManager();
let captureStatusBarItem: vscode.StatusBarItem | undefined;

export async function activate(context: vscode.ExtensionContext): Promise<void> {
  const clientProvider = () => new ConfluenceClient(getAssistantSettings().confluence);

  const createPageCommand = vscode.commands.registerCommand('cbx-qe-assistant.createConfluencePage', async () => {
    try {
      const settings = getAssistantSettings();
      const client = clientProvider();
      const title = await vscode.window.showInputBox({
        prompt: 'Enter the Confluence page title',
        placeHolder: 'My new Confluence page'
      });
      if (!title) {
        return;
      }

      const defaultParentId = settings.confluence.defaultParentId;
      const parentId = await promptForParentId(defaultParentId);
      if (parentId === undefined) {
        return;
      }

      const spaceKey = await promptForSpaceKey(settings.confluence.spaceKeys);

      const markdownContent = determineMarkdownSource();
      const body = markdownContent ?? (await vscode.window.showInputBox({
        prompt: 'Enter Markdown content for the page (optional)',
        placeHolder: 'Leave empty to create a blank page'
      })) ?? '';

      const page = await client.createPageFromMarkdown({
        title,
        markdown: body,
        parentId: parentId || undefined,
        spaceKey: spaceKey || undefined
      });

      const link = resolveConfluenceLink(page);
      vscode.window.showInformationMessage(`Confluence page created: ${page.title}`, 'Open Page').then((selection) => {
        if (selection === 'Open Page' && link) {
          vscode.env.openExternal(vscode.Uri.parse(link));
        }
      });
    } catch (err) {
      handleError(err, 'Failed to create Confluence page');
    }
  });

  const migrateMarkdownCommand = vscode.commands.registerCommand(
    'cbx-qe-assistant.migrateMarkdownToConfluence',
    async (uri?: vscode.Uri) => {
      try {
        const settings = getAssistantSettings();
        const client = clientProvider();
        const targetUri = await resolveMarkdownUri(uri);
        if (!targetUri) {
          vscode.window.showWarningMessage('No Markdown file selected for migration.');
          return;
        }

        const document = await vscode.workspace.openTextDocument(targetUri);
        const markdown = document.getText();
        const defaultTitle = document.fileName.split('/').pop()?.replace(/\.md$/i, '') ?? 'New Page';

        const title = await vscode.window.showInputBox({
          prompt: 'Enter the Confluence page title',
          value: defaultTitle
        });
        if (!title) {
          return;
        }

        const parentId = await promptForParentId(settings.confluence.defaultParentId);
        if (parentId === undefined) {
          return;
        }

        const spaceKey = await promptForSpaceKey(settings.confluence.spaceKeys);

        const page = await client.createPageFromMarkdown({
          title,
          markdown,
          parentId: parentId || undefined,
          spaceKey: spaceKey || undefined
        });

        const link = resolveConfluenceLink(page);
        vscode.window.showInformationMessage(`Migrated ${document.fileName} to Confluence`, 'Open Page').then((selection) => {
          if (selection === 'Open Page' && link) {
            vscode.env.openExternal(vscode.Uri.parse(link));
          }
        });
      } catch (err) {
        handleError(err, 'Failed to migrate Markdown to Confluence');
      }
    }
  );

  const launchBrowserCommand = vscode.commands.registerCommand('cbx-qe-assistant.launchBrowserSession', async () => {
    try {
      const settings = getAssistantSettings();
      const defaultUrl = settings.browser.defaultUrl ?? 'https://www.google.com';
      const url = await vscode.window.showInputBox({
        prompt: 'Enter the URL to open in the automation browser',
        placeHolder: defaultUrl,
        value: defaultUrl
      });
      if (url === undefined) {
        return;
      }

      const targetUrl = url.trim().length > 0 ? url.trim() : undefined;
      const page = await browserSession.launch(targetUrl);
      const actualUrl = page.url();
      vscode.window.showInformationMessage(`Browser launched${actualUrl ? ` at ${actualUrl}` : ''}.`);
      ensureStatusBarItem().show();
    } catch (err) {
      handleError(err, 'Failed to launch automation browser');
    }
  });

  const captureDomCommand = vscode.commands.registerCommand('cbx-qe-assistant.captureDomSnapshot', async () => {
    try {
      const snapshot = await browserSession.captureDom();
      const settings = getAssistantSettings();
      const defaultFileName = buildSnapshotFileName(snapshot.timestamp, snapshot.url);
      const defaultUri = await resolveDefaultSnapshotUri(settings, defaultFileName);

      const targetUri = await vscode.window.showSaveDialog({
        defaultUri:
          defaultUri ??
          (defaultFileName
            ? vscode.Uri.file(path.join(getWorkspaceFolderPath() ?? process.cwd(), defaultFileName))
            : undefined),
        filters: { HTML: ['html', 'htm'] },
        saveLabel: 'Save DOM Snapshot'
      });

      if (!targetUri) {
        return;
      }

      await browserSession.saveSnapshotToFile(snapshot, targetUri.fsPath);
      vscode.window.showInformationMessage(`DOM snapshot saved to ${targetUri.fsPath}`);
    } catch (err) {
      handleError(err, 'Failed to capture DOM snapshot');
    }
  });

  const closeBrowserCommand = vscode.commands.registerCommand('cbx-qe-assistant.closeBrowserSession', async () => {
    try {
      await browserSession.dispose();
      captureStatusBarItem?.hide();
      vscode.window.showInformationMessage('Automation browser session closed.');
    } catch (err) {
      handleError(err, 'Failed to close automation browser');
    }
  });

  context.subscriptions.push(
    createPageCommand,
    migrateMarkdownCommand,
    launchBrowserCommand,
    captureDomCommand,
    closeBrowserCommand,
    ensureStatusBarItem()
  );

  try {
    serverHandle = await startServer();
    logInfo('CBX QE Assistant background server started', { port: serverHandle.port });
  } catch (err) {
    handleError(err, 'Failed to start CBX QE Assistant background server');
  }
}

export async function deactivate(): Promise<void> {
  if (serverHandle) {
    await stopServer(serverHandle);
    serverHandle = undefined;
  }
  await browserSession.dispose();
}

function determineMarkdownSource(): string | undefined {
  const editor = vscode.window.activeTextEditor;
  if (!editor) {
    return undefined;
  }

  const selection = editor.selection;
  if (!selection || selection.isEmpty) {
    return editor.document.getText();
  }

  return editor.document.getText(selection);
}

async function resolveMarkdownUri(uri?: vscode.Uri): Promise<vscode.Uri | undefined> {
  if (uri) {
    return uri;
  }

  const editor = vscode.window.activeTextEditor;
  if (editor && editor.document.languageId === 'markdown') {
    return editor.document.uri;
  }

  return undefined;
}

async function promptForParentId(defaultParentId?: string): Promise<string | undefined | null> {
  const value = await vscode.window.showInputBox({
    prompt: 'Enter the parent page ID (leave blank for none)',
    value: defaultParentId ?? ''
  });
  if (value === undefined) {
    return undefined;
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : ''; // empty string indicates root
}

async function promptForSpaceKey(spaceKeys: string[]): Promise<string | undefined> {
  if (spaceKeys.length === 0) {
    return undefined;
  }
  if (spaceKeys.length === 1) {
    return spaceKeys[0];
  }
  const pick = await vscode.window.showQuickPick(spaceKeys, {
    placeHolder: 'Select the Confluence space key'
  });
  return pick ?? spaceKeys[0];
}

function resolveConfluenceLink(page: { _links?: { webui?: string; base?: string } }): string | undefined {
  const base = page._links?.base;
  const webui = page._links?.webui;
  if (base && webui) {
    return `${base}${webui}`;
  }
  if (webui) {
    const settings = getAssistantSettings();
    return `${settings.confluence.baseUrl}${webui}`;
  }
  return undefined;
}

function handleError(error: unknown, message: string): void {
  let displayMessage = message;
  if (error instanceof ConfigurationError || error instanceof ConfluenceError) {
    displayMessage = `${message}: ${error.message}`;
  } else if (error instanceof Error) {
    displayMessage = `${message}: ${error.message}`;
  }
  logError(displayMessage, error);
  vscode.window.showErrorMessage(displayMessage);
}

function ensureStatusBarItem(): vscode.StatusBarItem {
  if (!captureStatusBarItem) {
    captureStatusBarItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 100);
    captureStatusBarItem.text = '$(file-code) Capture DOM';
    captureStatusBarItem.tooltip = 'Capture the current DOM from the automation browser';
    captureStatusBarItem.command = 'cbx-qe-assistant.captureDomSnapshot';
    captureStatusBarItem.hide();
  }
  return captureStatusBarItem;
}

function buildSnapshotFileName(timestamp: string, url: string): string {
  const safeHost = (() => {
    try {
      const { hostname } = new URL(url);
      return hostname.replace(/[^a-z0-9.-]/gi, '_');
    } catch (err) {
      return 'page';
    }
  })();

  const compactTimestamp = timestamp.replace(/[:-]/g, '').replace(/\.\d+Z$/, 'Z');
  return `${safeHost}-${compactTimestamp}.html`;
}

async function resolveDefaultSnapshotUri(
  settings: AssistantSettings,
  fileName: string
): Promise<vscode.Uri | undefined> {
  const captureDir = settings.browser.captureDirectory;
  if (!captureDir) {
    return undefined;
  }

  const folderPath = await resolveCaptureDirectory(captureDir);
  if (!folderPath) {
    return undefined;
  }

  return vscode.Uri.file(path.join(folderPath, fileName));
}

async function resolveCaptureDirectory(directory: string): Promise<string | undefined> {
  const resolvedDirectory = path.isAbsolute(directory)
    ? directory
    : path.join(getWorkspaceFolderPath() ?? process.cwd(), directory);

  try {
    await vscode.workspace.fs.createDirectory(vscode.Uri.file(resolvedDirectory));
    return resolvedDirectory;
  } catch (err) {
    logError('Unable to prepare capture directory', err);
    vscode.window.showWarningMessage(
      `Failed to create capture directory at ${resolvedDirectory}. Choose a path manually when saving.`
    );
    return undefined;
  }
}

function getWorkspaceFolderPath(): string | undefined {
  const folder = vscode.workspace.workspaceFolders?.[0];
  return folder?.uri.fsPath;
}
