/**
 * Vitest configuration dedicated to unit tests.
 */
import { mergeConfig, defineConfig } from "vitest/config";
import baseConfig from "./vite.config.js";

export default mergeConfig(
  baseConfig,
  defineConfig({
    test: { include: ["tests/unit/**/*.test.ts"] }
  })
);
