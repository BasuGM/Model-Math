import { defineConfig, devices } from "@playwright/test";

const port = process.env.MODELMATH_PORT ?? "8080";
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const baseURL = `http://127.0.0.1:${port}${basePath}/`;

export default defineConfig({
  testDir: "./tests",
  testMatch: "**/*.e2e.ts",
  reporter: "list",
  workers: 2,
  use: {
    ...devices["Desktop Chrome"],
    baseURL,
    trace: "retain-on-failure",
  },
  webServer: {
    command: "npm run serve",
    url: baseURL,
    timeout: 20_000,
  },
});
