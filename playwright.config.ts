import { defineConfig } from '@playwright/test'

const devPort = 5173
const apiTarget = process.env.E2E_API_URL ?? 'http://127.0.0.1:3000'

export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  reporter: 'list',
  timeout: 60_000,
  use: {
    baseURL: `http://127.0.0.1:${devPort}`,
    viewport: { width: 390, height: 844 },
    userAgent:
      'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
  },
  webServer: {
    command: `pnpm exec vite --host 127.0.0.1 --port ${devPort}`,
    url: `http://127.0.0.1:${devPort}`,
    reuseExistingServer: !process.env.CI,
    env: {
      ...process.env,
      VITE_DEV_API_PROXY: apiTarget,
    },
  },
})
