import os from 'node:os'
import path from 'node:path'
import { defineConfig } from '@playwright/test'

// The e2e run starts its own backend and frontend on their own ports, with a database of its own.
const API_PORT = 8100
const WEB_PORT = 5180
const E2E_DB = path.join(os.tmpdir(), 'take-ownership-e2e.db')

export default defineConfig({
  testDir: './e2e',
  workers: 1,
  reporter: 'list',
  use: {
    baseURL: `http://127.0.0.1:${WEB_PORT}`,
    channel: 'chrome',
    trace: 'retain-on-failure',
  },
  webServer: [
    {
      command: `uv run uvicorn app.main:create_app --factory --app-dir backend --port ${API_PORT}`,
      url: `http://127.0.0.1:${API_PORT}/api/health`,
      env: { TO_DB_PATH: E2E_DB, TO_RESET_DB: '1' },
      reuseExistingServer: false,
      timeout: 60_000,
    },
    {
      command: 'npm run dev -w frontend -- --bypass-lock',
      url: `http://127.0.0.1:${WEB_PORT}`,
      env: { API_TARGET: `http://127.0.0.1:${API_PORT}`, WEB_PORT: String(WEB_PORT) },
      reuseExistingServer: false,
      timeout: 60_000,
    },
  ],
})
