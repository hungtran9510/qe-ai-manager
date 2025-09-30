import fetch, { Response } from 'node-fetch';
import { marked } from 'marked';
import { ConfluenceSettings, getAssistantSettings } from './config';
import { ConfigurationError, ConfluenceError } from './errors';
import { debug } from './logger';

export interface CreateConfluencePageRequest {
  title: string;
  parentId?: string;
  spaceKey?: string;
  body: string;
  representation?: 'storage' | 'wiki';
}

export interface ConfluencePage {
  id: string;
  title: string;
  status?: string;
  _links?: {
    webui?: string;
    tinyui?: string;
    base?: string;
    self?: string;
  };
}

export class ConfluenceClient {
  private readonly settings: ConfluenceSettings;

  constructor(settings?: ConfluenceSettings) {
    this.settings = settings ?? getAssistantSettings().confluence;
  }

  async createPage(request: CreateConfluencePageRequest): Promise<ConfluencePage> {
    const baseUrl = this.ensureBaseUrl();
    const token = this.ensureToken();
    const configuration = getAssistantSettings();
    const spaceKey = request.spaceKey ?? this.settings.spaceKeys[0] ?? configuration.confluence.spaceKeys[0];

    const payload: Record<string, unknown> = {
      type: 'page',
      title: request.title,
      body: {
        storage: {
          value: request.body,
          representation: request.representation ?? 'storage'
        }
      }
    };

    if (request.parentId ?? this.settings.defaultParentId) {
      payload.ancestors = [
        {
          id: (request.parentId ?? this.settings.defaultParentId) as string
        }
      ];
    }

    if (spaceKey) {
      payload.space = { key: spaceKey };
    }

    const url = `${baseUrl}/rest/api/content`;
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Authorization: this.buildAuthHeader(token)
      },
      body: JSON.stringify(payload)
    });

    await this.assertSuccess(response, 'create page');
    const result = (await response.json()) as ConfluencePage;
    debug('Confluence page created', { id: result.id, title: result.title });
    return result;
  }

  async createPageFromMarkdown(request: Omit<CreateConfluencePageRequest, 'body' | 'representation'> & { markdown: string }): Promise<ConfluencePage> {
    const body = this.convertMarkdownToStorage(request.markdown);
    return this.createPage({ ...request, body, representation: 'storage' });
  }

  private ensureBaseUrl(): string {
    const baseUrl = this.settings.baseUrl?.replace(/\/$/, '');
    if (!baseUrl) {
      throw new ConfigurationError('Confluence base URL is not configured.');
    }
    return baseUrl;
  }

  private ensureToken(): string {
    const pat = this.settings.pat;
    if (!pat) {
      throw new ConfigurationError('Confluence personal access token is not configured.');
    }
    return pat;
  }

  private buildAuthHeader(token: string): string {
    if (this.settings.user) {
      const encoded = Buffer.from(`${this.settings.user}:${token}`).toString('base64');
      return `Basic ${encoded}`;
    }
    return `Bearer ${token}`;
  }

  private convertMarkdownToStorage(markdown: string): string {
    return marked.parse(markdown, { async: false }) as string;
  }

  private async assertSuccess(response: Response, operation: string): Promise<void> {
    if (response.ok) {
      return;
    }
    const text = await response.text();
    throw new ConfluenceError(`Failed to ${operation}: ${response.status} ${response.statusText}`, text);
  }
}
