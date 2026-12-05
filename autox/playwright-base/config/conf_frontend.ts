import { defineConfig, sharedConfig, PROJECT_CONFIGS } from '@hungtran/autox-playwright';
import merge from 'lodash.merge';
import ProjectProps from '../autox.playwright.properties';

const config = defineConfig(
  merge(
    sharedConfig({
      projectProps: ProjectProps
    }),
    {
      navigationTimeout: 60000,
      timeout: 60000,
      testDir: '../tests',
      testMatch: '**/*.ts',
      projects: [PROJECT_CONFIGS.browser.edge(/@FE/)]
    }
  )
);

export default config;
