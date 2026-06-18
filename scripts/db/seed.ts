/**
 * Resets the local demo dataset to its deterministic seed state.
 */
import { resetDemoData } from "../../src/shared/infrastructure/database/demo-data-reset.js";
import {
  connectMongo,
  disconnectMongo
} from "../../src/shared/infrastructure/database/mongoose.connection.js";
import { config } from "../../src/shared/infrastructure/config/env.js";

await connectMongo();
await resetDemoData();

console.info("Demo data reset completed.");
console.info(
  `Seed auth users created: ${config.auth.seededUsers.admin.username}, ${config.auth.seededUsers.demo.username}`
);
await disconnectMongo();
