import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests",
  timeout: 60000,
  workers: 1,
  use: {
    channel: "chrome",
    baseURL: "http://127.0.0.1:5197",
    actionTimeout: 5000,
  },
  webServer: [
    {
      command:
        "cd ../backend && PYTHONPATH=. .venv/bin/python ../frontend/tests/server.py",
      url: "http://127.0.0.1:5057/api/health",
      stderr: "ignore",
    },
    {
      command: "npm run dev -- --port 5197 --strictPort",
      env: { FLASK_URL: "http://127.0.0.1:5057" },
      url: "http://127.0.0.1:5197",
    },
  ],
});
