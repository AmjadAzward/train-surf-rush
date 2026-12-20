import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "e2e",
  workers: 1,
  timeout: 60000,
  use: {
    baseURL: "http://localhost:4180",
    viewport: { width: 360, height: 740 },
    launchOptions: { args: ["--enable-unsafe-swiftshader"] },
  },
  webServer: {
    command: "npx vite preview --port 4180 --strictPort --bypass-lock",
    url: "http://localhost:4180",
  },
});
