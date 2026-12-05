import type { WorkspaceConfiguration } from 'vscode';

let vscodeApi: typeof import('vscode') | undefined;
try {
  vscodeApi = require('vscode');
} catch (error) {
  vscodeApi = undefined;
}

export interface ConfluenceSettings {
  baseUrl: string;
  pat: string;
  user?: string;
  spaceKeys: string[];
  defaultParentId?: string;
  resultLimit: number;
}

export interface QTestSettings {
  token: string;
  url: string;
  projectId: string;
  moduleId: string;
}

export interface AssistantSettings {
  confluence: ConfluenceSettings;
  qtest: QTestSettings;
  saveMultipleFiles: boolean;
  browser: BrowserAutomationSettings;
}

export interface BrowserAutomationSettings {
  executablePath?: string;
  defaultUrl?: string;
  captureDirectory?: string;
}

const ENV_MAP: Record<string, string | undefined> = {
  confluenceBaseUrl: process.env.CONFLUENCE_BASE_URL,
  confluencePAT: process.env.CONFLUENCE_PAT,
  confluenceUser: process.env.CONFLUENCE_USER,
  defaultConfluenceParentId: process.env.CONFLUENCE_PARENT_ID,
  confluenceSpaceKeys: process.env.CONFLUENCE_SPACE_KEYS,
  confluenceResultLimit: process.env.CONFLUENCE_RESULT_LIMIT,
  qTestToken: process.env.QTEST_TOKEN,
  qTestUrl: process.env.QTEST_URL,
  qTestProjectId: process.env.QTEST_PROJECT_ID,
  qTestModuleId: process.env.QTEST_MODULE_ID,
  saveMultipleFiles: process.env.CBX_QE_SAVE_MULTIPLE_FILES,
  browserExecutablePath: process.env.CBX_QE_BROWSER_EXECUTABLE,
  browserDefaultUrl: process.env.CBX_QE_BROWSER_DEFAULT_URL,
  browserCaptureDirectory: process.env.CBX_QE_BROWSER_CAPTURE_DIR
};

function getConfiguration(): WorkspaceConfiguration | undefined {
  return vscodeApi?.workspace.getConfiguration('cbx-qe-assistant');
}

function readStringSetting(key: string, fallback: string): string {
  const envValue = ENV_MAP[key];
  if (envValue && envValue.trim().length > 0) {
    return envValue.trim();
  }

  const configuration = getConfiguration();
  const configValue = configuration?.get<string>(key);
  if (configValue && configValue.trim().length > 0) {
    return configValue.trim();
  }

  return fallback;
}

function readNumberSetting(key: string, fallback: number): number {
  const envValue = ENV_MAP[key];
  if (envValue && envValue.trim().length > 0) {
    const parsed = Number(envValue);
    if (!Number.isNaN(parsed)) {
      return parsed;
    }
  }

  const configuration = getConfiguration();
  const configValue = configuration?.get<number>(key);
  if (typeof configValue === 'number' && !Number.isNaN(configValue)) {
    return configValue;
  }

  return fallback;
}

function readBooleanSetting(key: string, fallback: boolean): boolean {
  const envValue = ENV_MAP[key];
  if (envValue) {
    if (envValue === '1' || envValue.toLowerCase() === 'true') {
      return true;
    }
    if (envValue === '0' || envValue.toLowerCase() === 'false') {
      return false;
    }
  }

  const configuration = getConfiguration();
  const configValue = configuration?.get<boolean>(key);
  if (typeof configValue === 'boolean') {
    return configValue;
  }

  return fallback;
}

export function getAssistantSettings(): AssistantSettings {
  const baseUrl = readStringSetting('confluenceBaseUrl', 'https://example.atlassian.net/wiki');
  const pat = readStringSetting('confluencePAT', '');
  const user = readStringSetting('confluenceUser', '');
  const defaultParentId = readStringSetting('defaultConfluenceParentId', '');
  const spaceKeysRaw = readStringSetting('confluenceSpaceKeys', '');
  const resultLimit = readNumberSetting('confluenceResultLimit', 3);

  const confluenceSpaceKeys = spaceKeysRaw
    .split(',')
    .map((value) => value.trim())
    .filter((value) => value.length > 0);

  return {
    confluence: {
      baseUrl,
      pat,
      user: user || undefined,
      defaultParentId: defaultParentId || undefined,
      spaceKeys: confluenceSpaceKeys,
      resultLimit
    },
    qtest: {
      token: readStringSetting('qTestToken', ''),
      url: readStringSetting('qTestUrl', 'https://qtest.trs.ext.national.com.au'),
      projectId: readStringSetting('qTestProjectId', ''),
      moduleId: readStringSetting('qTestModuleId', '')
    },
    saveMultipleFiles: readBooleanSetting('saveMultipleFiles', false),
    browser: {
      executablePath: resolveOptionalString(readStringSetting('browserExecutablePath', '')),
      defaultUrl: resolveOptionalString(readStringSetting('browserDefaultUrl', 'https://www.google.com')),
      captureDirectory: resolveOptionalString(readStringSetting('browserCaptureDirectory', ''))
    }
  };
}

function resolveOptionalString(value: string): string | undefined {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

export function getPrimarySpaceKey(settings?: AssistantSettings): string | undefined {
  const resolved = settings ?? getAssistantSettings();
  return resolved.confluence.spaceKeys[0];
}
