/**
 * Application bootstrap tasks that must complete before the HTTP server listens.
 */
import { config } from "../../shared/infrastructure/config/env.js";
import { resetDemoData } from "../../shared/infrastructure/database/demo-data-reset.js";
import { syncMongoIndexes } from "../../shared/infrastructure/database/mongo-indexes.js";
import {
  parseDailyTime,
  scheduleDailyTask
} from "../../shared/infrastructure/scheduler/daily-scheduler.js";
import { logger } from "../../shared/infrastructure/logger/logger.js";

export async function bootstrapApplication(): Promise<void> {
  logger.info("Synchronizing MongoDB indexes.");
  await syncMongoIndexes();

  if (!config.demoReset.enabled) return;

  logger.info("Resetting demo data at startup.");
  await resetDemoData();
  startDemoResetScheduler();
}

function startDemoResetScheduler(): void {
  const dailyTime = parseDailyTime(config.demoReset.dailyTime);

  scheduleDailyTask({
    dailyTime,
    task: async () => {
      logger.info("Scheduled demo data reset started.");
      await resetDemoData();
      logger.info("Scheduled demo data reset completed.");
    },
    onError: (error) => logger.error("Scheduled demo data reset failed.", error)
  });

  logger.info(`Scheduled daily demo data reset at ${config.demoReset.dailyTime}.`);
}
