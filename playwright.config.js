import { defineConfig, devices } from '@playwright/test'

// E2E runs against the production build (`vite preview`) under the real
// GitHub Pages base path. The chatbot and EmailJS are faked at the network
// edge (see e2e/fixtures.js), so these tests never call real services.
const PORT = 4173
const BASE = `http://localhost:${PORT}/PersonalWebsite-V2/`

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: BASE,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'iphone', use: { ...devices['iPhone 15'] } },
    { name: 'pixel', use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    command: `npm run build && npx vite preview --port ${PORT} --strictPort`,
    url: BASE,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
    env: {
      VITE_CHAT_API_URL: 'https://chat.e2e.test/chat',
      VITE_EMAILJS_SERVICE_ID: 'service_e2e',
      VITE_EMAILJS_TEMPLATE_ID: 'template_e2e',
      VITE_EMAILJS_PUBLIC_KEY: 'public_e2e',
    },
  },
})
