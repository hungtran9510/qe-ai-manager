import { createServer, IncomingMessage, Server, ServerResponse } from 'http';
import { AddressInfo } from 'net';
import { URL } from 'url';
import { getAssistantSettings } from './config';
import { ConfluenceClient } from './confluenceClient';
import { ConfigurationError, ConfluenceError } from './errors';
import { debug, error as logError, info as logInfo, warn as logWarn } from './logger';

export interface ServerHandle {
  server: Server;
  port: number;
}

export async function startServer(): Promise<ServerHandle> {
  const preferredPort = resolvePort();
  const server = createServer(async (req, res) => {
    try {
      await handleRequest(req, res);
    } catch (err) {
      handleServerError(res, err);
    }
  });

  await new Promise<void>((resolve, reject) => {
    server.once('error', reject);
    server.listen(preferredPort, resolve);
  });

  const address = server.address() as AddressInfo;
  logInfo('CBX QE Assistant server listening', { port: address.port });
  return { server, port: address.port };
}

export async function stopServer(handle: ServerHandle): Promise<void> {
  await new Promise<void>((resolve, reject) => {
    handle.server.close((err) => {
      if (err) {
        reject(err);
      } else {
        resolve();
      }
    });
  });
}

function resolvePort(): number {
  const envPort = process.env.CBX_QE_PORT;
  if (envPort) {
    const parsed = Number(envPort);
    if (!Number.isNaN(parsed) && parsed > 0) {
      return parsed;
    }
  }
  return 9995;
}

async function handleRequest(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const method = req.method ?? 'GET';
  const url = new URL(req.url ?? '/', `http://localhost:${resolvePort()}`);

  if (method === 'GET' && url.pathname === '/health') {
    respondJson(res, 200, { status: 'ok' });
    return;
  }

  if (method === 'POST' && url.pathname === '/confluence/page') {
    const body = await readRequestBody(req);
    await handleCreatePageRequest(body, res);
    return;
  }

  if (method === 'POST' && url.pathname === '/confluence/migrate') {
    const body = await readRequestBody(req);
    await handleMigrateRequest(body, res);
    return;
  }

  respondJson(res, 404, { error: 'Not Found' });
}

async function handleCreatePageRequest(body: string, res: ServerResponse): Promise<void> {
  try {
    const payload = JSON.parse(body) as {
      title?: string;
      parentId?: string;
      spaceKey?: string;
      storageBody?: string;
    };

    if (!payload.title) {
      respondJson(res, 400, { error: 'title is required' });
      return;
    }

    const settings = getAssistantSettings();
    const client = new ConfluenceClient(settings.confluence);

    const page = await client.createPage({
      title: payload.title,
      parentId: payload.parentId || settings.confluence.defaultParentId,
      spaceKey: payload.spaceKey || settings.confluence.spaceKeys[0],
      body: payload.storageBody ?? '',
      representation: 'storage'
    });

    respondJson(res, 201, page);
  } catch (err) {
    if (err instanceof SyntaxError) {
      respondJson(res, 400, { error: 'Invalid JSON payload' });
      return;
    }
    throw err;
  }
}

async function handleMigrateRequest(body: string, res: ServerResponse): Promise<void> {
  try {
    const payload = JSON.parse(body) as {
      title?: string;
      parentId?: string;
      spaceKey?: string;
      markdown?: string;
    };

    if (!payload.title) {
      respondJson(res, 400, { error: 'title is required' });
      return;
    }
    if (!payload.markdown) {
      respondJson(res, 400, { error: 'markdown is required' });
      return;
    }

    const settings = getAssistantSettings();
    const client = new ConfluenceClient(settings.confluence);
    const page = await client.createPageFromMarkdown({
      title: payload.title,
      parentId: payload.parentId || settings.confluence.defaultParentId,
      spaceKey: payload.spaceKey || settings.confluence.spaceKeys[0],
      markdown: payload.markdown
    });

    respondJson(res, 201, page);
  } catch (err) {
    if (err instanceof SyntaxError) {
      respondJson(res, 400, { error: 'Invalid JSON payload' });
      return;
    }
    throw err;
  }
}

function respondJson(res: ServerResponse, status: number, payload: unknown): void {
  const data = JSON.stringify(payload);
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Content-Length', Buffer.byteLength(data));
  res.end(data);
}

async function readRequestBody(req: IncomingMessage): Promise<string> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  return Buffer.concat(chunks).toString('utf8');
}

function handleServerError(res: ServerResponse, err: unknown): void {
  if (err instanceof ConfigurationError || err instanceof ConfluenceError) {
    logWarn('Request failed due to expected configuration error', err);
    respondJson(res, 500, { error: err.message });
    return;
  }
  logError('Unexpected server error', err);
  respondJson(res, 500, { error: 'Internal Server Error' });
}

