import { defineConfig } from '@playwright/test';
import config from './playwright.config';
import channelsConfig from './playwright.channels.config';

const ciProjects = ['chrome', 'Mobile Chrome', 'Mobile Safari'];

export default defineConfig({
  ...config,
  projects: [...(channelsConfig.projects ?? []), ...(config.projects ?? [])]
    .filter(({ name }) => name && ciProjects.includes(name)),
});
