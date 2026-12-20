import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  workers: 1,                          // tests run one by one (easier to follow in the video)
  reporter: [
    ['list'],
    ['html', { open: 'never' }],
    ['json', { outputFile: 'test-results/results.json' }],
  ],
  use: {
    baseURL: 'http://localhost:5173',  // or your Netlify URL
    screenshot: 'on',
    video: 'on',
    trace: 'on',
    permissions: ['camera'],           // lets the scanner page open without a popup
    launchOptions: {
      slowMo: 400,                     // slows actions so the video is readable
      args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'],
    },
  },
});
