import { existsSync } from "node:fs";
import { defineConfig } from "@playwright/test";

// Test fixtures talk to the same database as the dev server.
if (existsSync(".env.local")) process.loadEnvFile(".env.local");

const outbox = "test-results/email-outbox.jsonl";

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: false,
  workers: 1,
  // Flows log in several times; the dev server compiles pages on first use.
  timeout: 90_000,
  // The dev server compiles each page on first visit, which can take several seconds.
  expect: { timeout: 15_000 },
  use: {
    baseURL: "http://localhost:3000",
    // Uses the Chrome already installed on the laptop; no extra browser download.
    channel: "chrome",
  },
  webServer: {
    command: "npm run dev",
    url: "http://localhost:3000/login",
    reuseExistingServer: true,
    timeout: 120_000,
    env: { E2E_EMAIL_OUTBOX: outbox },
  },
});

export { outbox };
