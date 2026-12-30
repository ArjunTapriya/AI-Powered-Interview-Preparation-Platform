import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  outputDir: "./node_modules/.ui-results",
  workers: 2,
  timeout: 20000,
  use: {
    actionTimeout: 6000,
    baseURL: "http://localhost:5173",
    channel: process.env.BROWSER_CHANNEL || "chrome",
    reducedMotion: "reduce",
    screenshot: "only-on-failure",
  },
  projects: [
    { name: "desktop", use: { viewport: { width: 1366, height: 850 } } },
    { name: "mobile", use: { viewport: { width: 390, height: 844 }, hasTouch: true } },
  ],
  webServer: { command: "npm run dev", url: "http://localhost:5173", reuseExistingServer: true },
});
