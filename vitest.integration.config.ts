/**
 * Vitest configuration dedicated to integration tests.
 */
import { mergeConfig, defineConfig } from "vitest/config";
import baseConfig from "./vite.config.js";

export default mergeConfig(
  baseConfig,
  defineConfig({
    test: {
      include: ["tests/integration/**/*.test.ts"],
      fileParallelism: false
    }
  })
);
