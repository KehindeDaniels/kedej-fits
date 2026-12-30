import { defineConfig, devices } from "@playwright/test";
import { BASE_URL } from "./tests/e2e/env.mjs";

const ci = Boolean(process.env.CI);
// The browser on this computer, or the one CI installs.
const channel = ci ? undefined : "chrome";

/*
 * Browser tests of the production build against the test database, never
 * against a real one. `pnpm test:stack up` first; serve.mjs does the rest.
 */
export default defineConfig({
  testDir: "tests/e2e",
  forbidOnly: ci,
  retries: 0,
  workers: ci ? 2 : 3,
  fullyParallel: true,
  reporter: ci ? [["list"], ["html", { open: "never" }]] : "list",
  use: { baseURL: BASE_URL, trace: "retain-on-failure" },
  projects: [
    {
      name: "desktop",
      use: { ...devices["Desktop Chrome"], channel },
      testIgnore: /(mobile|state)\.spec/,
    },
    {
      name: "mobile",
      use: { ...devices["Pixel 7"], channel },
      testMatch: /(mobile|accessibility)\.spec/,
    },
    // These change the catalogue or switch the database off, so they run alone, last.
    {
      name: "state",
      use: { ...devices["Desktop Chrome"], channel },
      testMatch: /state\.spec/,
      dependencies: ["desktop", "mobile"],
    },
  ],
  webServer: {
    command: "node tests/e2e/serve.mjs",
    url: `${BASE_URL}/robots.txt`,
    timeout: 240_000,
    reuseExistingServer: !ci,
    stdout: "pipe",
  },
});
