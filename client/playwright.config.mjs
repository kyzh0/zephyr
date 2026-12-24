import { defineConfig } from '@playwright/test';

const baseURL = 'http://127.0.0.1:4175';
const fixtureToken = 'pk.fixture.test';
const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE;

export default defineConfig({
  testDir: './tests',
  workers: 1,
  use: {
    baseURL,
    serviceWorkers: 'block',
    launchOptions: {
      executablePath,
      args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']
    }
  },
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4175 --strictPort',
    url: baseURL,
    env: {
      VITE_API_PREFIX: 'https://zephyr-fixtures.invalid',
      VITE_MAPBOX_GL_KEY: fixtureToken,
      VITE_MAPBOX_GL_KEY_BACKUP: fixtureToken
    }
  }
});
