import { defineConfig, sharedConfig, PROJECT_CONFIGS } from '@hungtran/autox-playwright';
import ProjectProps from '../autox.playwright.properties';
import merge from 'lodash.merge';

const config = defineConfig(
  merge(
    sharedConfig({
      projectProps: ProjectProps
    }),
    {
      navigationTimeout: 60000,
      timeout: 60000,
      testDir: '../tests',
      testIgnore: ['**/postgresDB_example.ts'],
      testMatch: '**/*.ts',
      projects: [PROJECT_CONFIGS.backend(/@BE/)]
    }
  )
);

export default config;
