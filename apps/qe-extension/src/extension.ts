import * as vscode from 'vscode';
import { ConfluenceClient } from './confluenceClient';
import { ConfigurationError, ConfluenceError } from './errors';
import { getAssistantSettings } from './config';
import { error as logError, info as logInfo } from './logger';
import { startServer, stopServer, ServerHandle } from './server';

let serverHandle: ServerHandle | undefined;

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

  context.subscriptions.push(createPageCommand, migrateMarkdownCommand);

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
  }
  logError(displayMessage, error);
  vscode.window.showErrorMessage(displayMessage);
}
