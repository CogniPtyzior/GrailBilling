/**
 * Express application factory, isolated from the process bootstrap.
 */
import cors from "cors";
import express from "express";
import helmet from "helmet";
import { resolve } from "node:path";
import { createAuthRoutes } from "../contexts/auth/presentation/http/auth.routes.js";
import { createCatalogRoutes } from "../contexts/catalog/presentation/http/catalog.routes.js";
import { createBillingRoutes } from "../contexts/billing/presentation/http/billing.routes.js";
import { createCompanyRoutes } from "../contexts/companies/presentation/http/company.routes.js";
import { createCustomerRoutes } from "../contexts/customers/presentation/http/customer.routes.js";
import { createReferenceDataRoutes } from "../contexts/reference-data/presentation/http/reference-data.routes.js";
import { config } from "../shared/infrastructure/config/env.js";
import { authenticateBearer, requireRole } from "./middlewares/auth.middleware.js";
import { errorHandler } from "./middlewares/error-handler.middleware.js";
import { observabilityMiddleware } from "./middlewares/observability.middleware.js";
import {
  createApiRateLimiter,
  createSensitiveRateLimiter,
  createTokenRateLimiter
} from "./middlewares/rate-limit.middleware.js";
import { requestIdMiddleware } from "./middlewares/request-id.middleware.js";
import { registerSwagger } from "./openapi/swagger-ui.js";
import { createContainer } from "./container/index.js";
import { createObservabilityRoutes } from "./routes/observability.routes.js";

const apiReferenceRoot = resolve("docs-export", "grail-billing-api");
const apiReferenceContentSecurityPolicy = [
  "default-src 'self'",
  "base-uri 'self'",
  "font-src 'self' https: data:",
  "form-action 'self'",
  "frame-ancestors 'self'",
  "img-src 'self' data: https://cdn.redoc.ly",
  "object-src 'none'",
  "script-src 'self' https://cdn.jsdelivr.net",
  "script-src-attr 'none'",
  "style-src 'self' https: 'unsafe-inline'",
  "connect-src 'self' https://cdn.jsdelivr.net",
  "worker-src 'self' blob:",
  "upgrade-insecure-requests"
].join("; ");

function setApiReferenceSecurityHeaders(
  _req: express.Request,
  res: express.Response,
  next: express.NextFunction
) {
  res.setHeader("Content-Security-Policy", apiReferenceContentSecurityPolicy);
  next();
}

export function createExpressApp(options: { bootstrapCompleted?: boolean } = {}) {
  const app = express();
  const container = createContainer();
  const authenticate = authenticateBearer(
    container.auth.tokenService,
    container.auth.userRepository
  );
  const apiRateLimit = createApiRateLimiter();
  const sensitiveRateLimit = createSensitiveRateLimiter();

  app.set("trust proxy", config.http.trustProxy);
  app.use(helmet());
  app.use(cors({ origin: config.server.corsOrigin === "*" ? true : config.server.corsOrigin }));
  app.use((req, res, next) => {
    req.setTimeout(config.http.requestTimeoutMs);
    res.setTimeout(config.http.requestTimeoutMs);
    next();
  });
  app.use(requestIdMiddleware);
  app.use(observabilityMiddleware);
  app.use(express.json({ limit: config.http.jsonBodyLimit }));
  app.use("/api/reference", setApiReferenceSecurityHeaders);
  app.get(["/api/reference", "/api/reference/"], (_req, res) => {
    res.redirect(302, "/api/reference/fr/");
  });
  app.use("/api/reference", express.static(apiReferenceRoot));
  app.use(
    createObservabilityRoutes({
      bootstrapCompleted: options.bootstrapCompleted ?? false,
      requireAdmin: [authenticate, requireRole("admin"), apiRateLimit]
    })
  );
  app.use(
    "/api/auth",
    createAuthRoutes(
      container.auth.authController,
      authenticate,
      requireRole("admin"),
      createTokenRateLimiter(),
      apiRateLimit
    )
  );
  app.use(
    "/api/billing",
    authenticate,
    apiRateLimit,
    createBillingRoutes(container.billing, sensitiveRateLimit)
  );
  app.use(
    "/api/catalog",
    authenticate,
    apiRateLimit,
    createCatalogRoutes(container.catalog.productController)
  );
  app.use(
    "/api/companies",
    authenticate,
    apiRateLimit,
    createCompanyRoutes(container.companies.companyController)
  );
  app.use(
    "/api/customers",
    authenticate,
    apiRateLimit,
    createCustomerRoutes(container.customers.customerController)
  );
  app.use(
    "/api/reference-data",
    authenticate,
    apiRateLimit,
    createReferenceDataRoutes(container.referenceData.taxRateController)
  );
  registerSwagger(app);
  app.use(errorHandler);
  return app;
}
