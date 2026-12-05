import { defineConfig } from "@playwright/test";

// The site is built with CLOUDFLARE_ENV=e2e (see `npm run test:e2e`) and
// served by `astro preview`, which runs workerd.
const SITE_PORT = 4321;

export default defineConfig({
  testDir: "e2e",
  fullyParallel: false,
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  globalTeardown: "./e2e/global-teardown.ts",
  use: {
    baseURL: `http://127.0.0.1:${SITE_PORT}`,
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "desktop",
      testIgnore: /visual\.spec\.ts/,
      use: { browserName: "chromium", viewport: { width: 1280, height: 800 } },
    },
    {
      name: "mobile",
      // Data states do not depend on the viewport, and the fake backend and
      // the snapshot cache are shared: they run once, on desktop.
      testIgnore: [/visual\.spec\.ts/, /data\.spec\.ts/],
      use: {
        browserName: "chromium",
        viewport: { width: 375, height: 812 },
        isMobile: true,
        hasTouch: true,
      },
    },
    {
      // Only through `npm run test:visual`.
      name: "visual",
      testMatch: /visual\.spec\.ts/,
      use: { browserName: "chromium" },
    },
  ],
  webServer: [
    {
      command: `astro preview --host 127.0.0.1 --port ${SITE_PORT}`,
      url: `http://127.0.0.1:${SITE_PORT}/`,
      reuseExistingServer: false,
      timeout: 60_000,
    },
  ],
});
