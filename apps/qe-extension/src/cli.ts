#!/usr/bin/env node
import { readFileSync } from 'fs';
import path from 'path';
import yargs from 'yargs/yargs';
import { hideBin } from 'yargs/helpers';
import { ConfluenceClient } from './confluenceClient';
import { ConfigurationError, ConfluenceError } from './errors';
import { getAssistantSettings } from './config';
import { error as logError, info as logInfo } from './logger';

interface CreateOptions {
  title?: string;
  parentId?: string;
  spaceKey?: string;
  body?: string;
  markdownFile?: string;
}

yargs(hideBin(process.argv))
  .command(
    'confluence:create [title]',
    'Create a Confluence page with optional Markdown content',
    (command) =>
      command
        .positional('title', {
          describe: 'Title of the Confluence page',
          type: 'string'
        })
        .option('parent-id', {
          alias: 'p',
          describe: 'Parent page ID',
          type: 'string'
        })
        .option('space-key', {
          alias: 's',
          describe: 'Space key for the page',
          type: 'string'
        })
        .option('body', {
          alias: 'b',
          describe: 'Raw storage format body',
          type: 'string'
        })
        .option('markdown-file', {
          alias: 'm',
          describe: 'Path to a Markdown file to upload',
          type: 'string'
        }),
    async (argv) => {
      const options: CreateOptions = {
        title: argv.title as string | undefined,
        parentId: (argv['parent-id'] as string | undefined) ?? undefined,
        spaceKey: (argv['space-key'] as string | undefined) ?? undefined,
        body: argv.body as string | undefined,
        markdownFile: (argv['markdown-file'] as string | undefined) ?? undefined
      };
      await handleCreateCommand(options);
    }
  )
  .command(
    'confluence:migrate <file>',
    'Migrate a Markdown file to Confluence',
    (command) =>
      command.positional('file', {
        describe: 'Path to the Markdown file',
        type: 'string'
      }),
    async (argv) => {
      const filePath = argv.file as string;
      await handleCreateCommand({
        title: path.basename(filePath, path.extname(filePath)),
        markdownFile: filePath
      });
    }
  )
  .demandCommand(1)
  .strict()
  .help()
  .parse();

async function handleCreateCommand(options: CreateOptions): Promise<void> {
  try {
    const settings = getAssistantSettings();
    const client = new ConfluenceClient(settings.confluence);
    const title = options.title ?? new Date().toISOString();
    const parentId = options.parentId ?? settings.confluence.defaultParentId;
    const spaceKey = options.spaceKey ?? settings.confluence.spaceKeys[0];

    if (options.markdownFile && options.body) {
      throw new ConfigurationError('Specify either markdown-file or body, not both.');
    }

    if (options.markdownFile) {
      const markdownPath = path.resolve(options.markdownFile);
      const markdownContent = readFileSync(markdownPath, 'utf8');
      const page = await client.createPageFromMarkdown({
        title,
        markdown: markdownContent,
        parentId: parentId || undefined,
        spaceKey
      });
      logInfo(`Page created: ${page.title} (${page.id})`);
      return;
    }

    const body = options.body ?? '';
    const page = await client.createPage({
      title,
      body,
      parentId: parentId || undefined,
      spaceKey,
      representation: 'storage'
    });
    logInfo(`Page created: ${page.title} (${page.id})`);
  } catch (err) {
    if (err instanceof ConfigurationError || err instanceof ConfluenceError) {
      logError(err.message, err);
      process.exitCode = 1;
      return;
    }
    logError('Unexpected CLI error', err);
    process.exitCode = 1;
  }
}
