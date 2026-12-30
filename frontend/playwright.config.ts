import { defineConfig, devices } from '@playwright/test'

// The detailer’s login comes from the same file that the backend reads.
process.loadEnvFile('../.env')

/** The tests use the real backend and database. Start the database first with “docker compose up”. */
export default defineConfig({
  testDir: 'e2e',
  forbidOnly: !!process.env.CI,
  use: { baseURL: 'http://localhost:5173' },
  projects: [
    { name: 'computer', use: { ...devices['Desktop Chrome'] } },
    { name: 'phone', use: { ...devices['Pixel 7'] } },
  ],
  webServer: [
    {
      command: './mvnw --quiet spring-boot:run',
      cwd: '../backend',
      url: 'http://localhost:8080/api/services',
      timeout: 180_000,
      reuseExistingServer: !process.env.CI,
    },
    {
      command: 'npm run dev -- --strictPort',
      url: 'http://localhost:5173',
      reuseExistingServer: !process.env.CI,
    },
  ],
})
