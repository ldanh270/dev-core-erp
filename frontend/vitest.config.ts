import path from "node:path"
import { defineConfig } from "vitest/config"

/** Vitest configuration for frontend unit tests (pure logic, hooks, and utilities). */
export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts", "src/**/*.test.ts"],
  },
})
