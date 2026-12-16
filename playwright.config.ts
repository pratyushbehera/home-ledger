import { defineConfig, devices } from "@playwright/test";

const baseURL = "http://127.0.0.1:3100";
export default defineConfig({
  testDir: "tests/e2e",
  use: { baseURL },
  webServer: {
    env: { APP_ORIGIN: baseURL },
    command: "npm start -- --hostname 127.0.0.1 --port 3100",
    url: baseURL,
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    {
      name: "mobile",
      use: { ...devices["iPhone 13"], viewport: { width: 360, height: 780 } },
    },
    {
      name: "compact",
      use: { browserName: "chromium", viewport: { width: 320, height: 640 } },
    },
  ],
});
