/**
 * Vitest configuration dedicated to functional tests.
 */
import { mergeConfig, defineConfig } from "vitest/config";
import baseConfig from "./vite.config.js";

process.env.LOG_LEVEL ??= "silent";

export default mergeConfig(
  baseConfig,
  defineConfig({
    test: {
      include: ["tests/functional/**/*.test.ts"],
      fileParallelism: false
    }
  })
);
