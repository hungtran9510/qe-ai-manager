import { promises as fs } from 'fs';
import * as path from 'path';
import type { Browser, LaunchOptions, Page } from 'playwright';
import { getAssistantSettings } from './config';
import { debug, info as logInfo, warn as logWarn } from './logger';
import { DependencyError } from './errors';

type PlaywrightModule = typeof import('playwright');

let playwrightModule: PlaywrightModule | undefined;

function getPlaywright(): PlaywrightModule {
  if (!playwrightModule) {
    try {
      playwrightModule = require('playwright');
    } catch (err) {
      throw new DependencyError(
        'Playwright runtime is not available. Reinstall the extension or run "npm install" in this workspace.',
        err
      );
    }
  }
  return playwrightModule!;
}

export interface DomSnapshot {
  url: string;
  html: string;
  timestamp: string;
}

export class BrowserSessionManager {
  private browser: Browser | undefined;
  private page: Page | undefined;
  private launchPromise: Promise<Page> | undefined;

  async launch(initialUrl?: string): Promise<Page> {
    if (this.page && !this.page.isClosed()) {
      if (initialUrl && this.page.url() === 'about:blank') {
        await this.page.goto(initialUrl, { waitUntil: 'domcontentloaded' });
      }
      return this.page;
    }

    if (!this.launchPromise) {
      this.launchPromise = this.createBrowser(initialUrl);
    }

    try {
      const page = await this.launchPromise;
      return page;
    } finally {
      this.launchPromise = undefined;
    }
  }

  async captureDom(): Promise<DomSnapshot> {
    const page = this.ensurePage();
    await page.waitForLoadState('load');
    const html = await page.content();
    const url = page.url();
    const timestamp = new Date().toISOString();
    return { url, html, timestamp };
  }

  async saveSnapshotToFile(snapshot: DomSnapshot, targetPath: string): Promise<void> {
    const directory = path.dirname(targetPath);
    await fs.mkdir(directory, { recursive: true });
    await fs.writeFile(targetPath, snapshot.html, 'utf8');
    logInfo('Saved DOM snapshot', { path: targetPath, url: snapshot.url });
  }

  getCurrentUrl(): string | undefined {
    return this.page?.url();
  }

  async dispose(): Promise<void> {
    if (this.page && !this.page.isClosed()) {
      await this.page.close({ runBeforeUnload: true });
    }
    if (this.browser) {
      await this.browser.close();
    }
    this.browser = undefined;
    this.page = undefined;
  }

  private ensurePage(): Page {
    if (!this.page || this.page.isClosed()) {
      throw new Error('No active browser page. Launch the browser first.');
    }
    return this.page;
  }

  private async createBrowser(initialUrl?: string): Promise<Page> {
    const settings = getAssistantSettings().browser;
    const options: LaunchOptions = { headless: false, args: ['--start-maximized'] };

    if (settings.executablePath) {
      options.executablePath = settings.executablePath;
      logInfo('Launching browser using custom executable path', { executablePath: settings.executablePath });
    }

    let browser: Browser | undefined;

    const { chromium } = getPlaywright();

    if (!options.executablePath) {
      try {
        browser = await chromium.launch({ ...options, channel: 'chrome' });
        logInfo('Launched Chrome channel via Playwright');
      } catch (err) {
        logWarn('Failed to launch Chrome channel, falling back to bundled Chromium', err);
      }
    }

    if (!browser) {
      browser = await chromium.launch(options);
      logInfo('Launched Chromium browser via Playwright');
    }

    const context = await browser.newContext({ viewport: null });
    const page = await context.newPage();

    page.on('close', () => {
      debug('Browser page closed by user');
      this.page = undefined;
    });

    browser.on('disconnected', () => {
      debug('Browser session disconnected');
      this.browser = undefined;
      this.page = undefined;
    });

    if (initialUrl) {
      try {
        await page.goto(initialUrl, { waitUntil: 'domcontentloaded' });
      } catch (err) {
        logWarn('Failed to navigate to initial URL', { url: initialUrl, error: stringifyError(err) });
      }
    }

    this.browser = browser;
    this.page = page;
    return page;
  }
}

function stringifyError(err: unknown): string {
  if (err instanceof Error) {
    return `${err.name}: ${err.message}`;
  }
  return String(err);
}
