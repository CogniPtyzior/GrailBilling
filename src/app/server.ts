/**
 * HTTP process bootstrap for the Grail Billing API.
 */
import "reflect-metadata";
import { createExpressApp } from "./express-app.js";
import { connectMongo } from "../shared/infrastructure/database/mongoose.connection.js";
import { env } from "../shared/infrastructure/config/env.js";
import { logger } from "../shared/infrastructure/logger/logger.js";
import { bootstrapApplication } from "./bootstrap/application-bootstrap.js";

await connectMongo();
await bootstrapApplication();
const app = createExpressApp({ bootstrapCompleted: true });
app.listen(env.PORT, () => {
  logger.info(`grail-billing API listening on http://localhost:${env.PORT}`);
});
