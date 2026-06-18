/**
 * Registers Swagger UI on the Express application.
 */
import type { Express } from "express";
import swaggerUi from "swagger-ui-express";
import { buildOpenApiDocument } from "./build-openapi.js";

export function registerSwagger(app: Express): void {
  app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(buildOpenApiDocument()));
}
