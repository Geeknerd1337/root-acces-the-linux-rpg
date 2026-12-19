import { defineConfig } from '@playwright/test'
const production = process.env.PREVIEW === '1'
export default defineConfig({
  testDir: 'tests/e2e',
  // Each browser page boots a 128 MiB guest and competes for JIT time.
  workers: 3,
  projects: [
    {
      name: 'classic',
      testIgnore: /environment\.spec\.ts/,
      use: { launchOptions: { args: ['--disable-webgl'] } },
    },
    { name: 'room', testMatch: /(?:environment|workstation)\.spec\.ts/ },
  ],
  timeout: 150000,
  expect: { timeout: 12000 },
  use: {
    baseURL: 'http://localhost:5190',
    viewport: { width: 1440, height: 900 },
    channel: process.env.CHROME_CHANNEL || undefined,
    reducedMotion: 'reduce',
  },
  webServer: {
    command: (production ? 'npm run preview' : 'npm run dev') + ' -- --port 5190 --strictPort',
    url: 'http://localhost:5190',
    reuseExistingServer: false,
  },
})
