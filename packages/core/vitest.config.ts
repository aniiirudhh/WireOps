import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/__tests__/setup.ts"],
    coverage: {
      provider: "v8",
      // Ratchet scope: engine logic only (components are covered by E2E).
      // Raise thresholds as coverage grows — never lower (PRD section 6, epic 0.2).
      include: ["src/stores/**", "src/utils/**", "src/schemas/**"],
      exclude: ["src/**/__tests__/**"],
      thresholds: {
        lines: 55,
        functions: 65,
        statements: 55,
        branches: 80
      }
    }
  }
});
