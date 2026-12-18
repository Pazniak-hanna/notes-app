// <reference types="vitest/config" />
import react from "@vitejs/plugin-react"
import { defineConfig } from "vitest/config"
import tailwindcss from "@tailwindcss/vite"
import path from "node:path"
import { storybookTest } from "@storybook/addon-vitest/vitest-plugin"
import { playwright } from "@vitest/browser-playwright"

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    watch: {
      ignored: ["**/db.json"],
    },
  },
  test: {
    exclude: [
      "**/node_modules/**",
      "**/.git/**",
      "e2e/**",
    ],
    coverage: {
      provider: "v8",
        reporter: ["text", "lcov", "cobertura"],
      include: ["src/**/*.{ts,tsx}"],
      exclude: [
          "src/**/*.test.{ts,tsx}",
          "src/**/*.stories.{ts,tsx}",
          "src/main.tsx",
          "src/main.css",
          "src/types/**",
          ".storybook/**",
          "src/App.tsx",
          "src/components/layout.tsx",
          "src/components/ToastContainer.tsx",
          "src/pages/**", 
          "src/types.ts",
          "src/stores/auth.state.ts",
          "src/stores/theme.state.ts",
      ],
    },
    projects: [
      {
        extends: true,
        test: {
            name: "unit",  
          environment: "jsdom",
          setupFiles: "./setup-test.ts",
        },
      },
      {
        extends: true,
        plugins: [
          // The plugin will run tests for the stories defined in your Storybook config
          // See options at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon#storybooktest
          storybookTest({
            configDir: path.join(
              import.meta.dirname,
              ".storybook"
            ),
          }),
        ],
        test: {
          name: "storybook",
          browser: {
            enabled: true,
            headless: true,
            provider: playwright({}),
            instances: [{ browser: "chromium" }],
          },
        },
      },
    ],
  },
})
