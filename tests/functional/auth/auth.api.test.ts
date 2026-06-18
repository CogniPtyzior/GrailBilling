/**
 * Functional tests for Auth token issuance and admin-only user management.
 */
import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createExpressApp } from "../../../src/app/express-app.js";
import { config } from "../../../src/shared/infrastructure/config/env.js";
import { resetDemoData } from "../../../src/shared/infrastructure/database/demo-data-reset.js";
import {
  authHeader,
  connectTestMongo,
  disconnectTestMongo,
  resetTestMongo,
  shouldRunMongoTests
} from "../common/mongo-test-helpers.js";

beforeAll(connectTestMongo);
beforeEach(resetTestMongo);
afterAll(disconnectTestMongo);

describe("Auth API", () => {
  // Keeps Swagger usable as the public entry point where callers can discover the token endpoint.
  it("serves Swagger UI without a bearer token", async () => {
    const response = await request(createExpressApp()).get("/api/docs/");

    expect(response.status).toBe(200);
    expect(response.text).toContain("swagger-ui");
  });

  // Keeps the portfolio API reference available from the running API without authentication.
  it("serves the static API reference without a bearer token", async () => {
    const app = createExpressApp();
    const redirectResponse = await request(app).get("/api/reference");
    const referenceResponse = await request(app).get("/api/reference/fr/");
    const redocResponse = await request(app).get("/api/reference/fr/reference.html");
    const openApiResponse = await request(app).get("/api/reference/fr/openapi.json");
    const openApiDocumentScriptResponse = await request(app).get(
      "/api/reference/fr/openapi-document.js"
    );
    const redocClientResponse = await request(app).get(
      "/api/reference/assets/grail-redoc-client.js"
    );

    expect(redirectResponse.status).toBe(302);
    expect(redirectResponse.header.location).toBe("/api/reference/fr/");
    expect(referenceResponse.status).toBe(200);
    expect(referenceResponse.text).toContain("Référence API Grail Billing");
    expect(referenceResponse.text).toContain("./reference.html");
    expect(referenceResponse.text).toContain("Ouvrir la référence en plein écran");
    expect(referenceResponse.text).toContain("https://github.com/CogniPtyzior");
    expect(referenceResponse.text).toContain("https://github.com/CogniPtyzior/GrailBilling");
    expect(redocResponse.status).toBe(200);
    expect(redocResponse.text).toContain("redoc@2.5.0");
    expect(redocResponse.text).toContain("./openapi-document.js");
    expect(redocResponse.text).toContain("../assets/grail-redoc-client.js");
    expect(redocResponse.text).not.toContain("spec-url");
    expect(openApiResponse.status).toBe(200);
    expect(JSON.stringify(openApiResponse.body).toLowerCase()).not.toContain("seed");
    expect(openApiResponse.body.externalDocs).toBeUndefined();
    expect(openApiResponse.body.servers).toEqual([
      { url: "http://localhost:6001", description: "Local demo API server" }
    ]);
    expect(openApiDocumentScriptResponse.status).toBe(200);
    expect(openApiDocumentScriptResponse.text).toContain("window.__GRAIL_OPENAPI_DOCUMENT__");
    expect(redocClientResponse.status).toBe(200);
    expect(redocClientResponse.text).toContain("Redoc.init");
    expect(referenceResponse.text).toContain(
      'href="https://cogniptyzior.github.io/" target="_blank" rel="noopener"'
    );
    expect(referenceResponse.header["content-security-policy"]).toContain(
      "https://cdn.jsdelivr.net"
    );
    expect(referenceResponse.header["content-security-policy"]).toContain(
      "worker-src 'self' blob:"
    );
    expect(referenceResponse.header["content-security-policy"]).toContain("https://cdn.redoc.ly");
    expect(referenceResponse.header["content-security-policy"]).not.toContain("'unsafe-eval'");
    expect(referenceResponse.header["content-security-policy"]).toContain("connect-src 'self'");
  });

  // Confirms protected business routes fail at the infrastructure boundary when no Bearer token is provided.
  it("rejects protected API routes without a bearer token", async () => {
    const response = await request(createExpressApp()).get("/api/billing/invoices");

    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe("UNAUTHORIZED");
    expect(response.header["content-security-policy"]).not.toContain("'unsafe-eval'");
  });

  // Ensures malformed JSON is treated as a client error instead of leaking as an internal server error.
  it("rejects malformed JSON request bodies with a bad request response", async () => {
    const response = await request(createExpressApp())
      .post("/api/auth/token")
      .set("Content-Type", "application/json")
      .send('{"username":"demo","password":"demo-password"} trailing');

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("MALFORMED_JSON");
  });

  // Proves seeded/demo users can obtain the Bearer token required by protected routes.
  it.skipIf(!shouldRunMongoTests)("issues a bearer token for valid credentials", async () => {
    const app = createExpressApp();
    const authorization = await authHeader(app, "demo");

    expect(authorization).toMatch(/^Bearer .+/);
  });

  // Ensures non-admin users can authenticate but cannot manage API users.
  it.skipIf(!shouldRunMongoTests)("rejects user management for demo users", async () => {
    const app = createExpressApp();
    const authorization = await authHeader(app, "demo");

    const response = await request(app).get("/api/auth/users").set("Authorization", authorization);

    expect(response.status).toBe(403);
  });

  // Validates the admin-only user creation workflow with password hashing behind the API.
  it.skipIf(!shouldRunMongoTests)("allows admins to create API users", async () => {
    const app = createExpressApp();
    const authorization = await authHeader(app, "admin");

    const response = await request(app)
      .post("/api/auth/users")
      .set("Authorization", authorization)
      .send({
        username: "auditor",
        password: "auditor-password",
        role: "demo",
        active: true
      });

    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({ username: "auditor", role: "demo", active: true });
    expect(response.body.passwordHash).toBeUndefined();
  });

  // Keeps the shared not-found error contract consistent for admin user updates.
  it.skipIf(!shouldRunMongoTests)(
    "returns not found when admins update an unknown user",
    async () => {
      const app = createExpressApp();
      const authorization = await authHeader(app, "admin");

      const response = await request(app)
        .patch("/api/auth/users/missing-user")
        .set("Authorization", authorization)
        .send({ active: false });

      expect(response.status).toBe(404);
      expect(response.body.error).toMatchObject({
        code: "NOT_FOUND",
        message: "User 'missing-user' was not found."
      });
    }
  );

  // Prevents losing administrative access by blocking self-deactivation.
  it.skipIf(!shouldRunMongoTests)(
    "prevents admins from deactivating their own account",
    async () => {
      const app = createExpressApp();
      const authorization = await authHeader(app, "admin");

      const response = await request(app)
        .patch("/api/auth/users/user-admin")
        .set("Authorization", authorization)
        .send({ active: false });

      expect(response.status).toBe(403);
      expect(response.body.error.code).toBe("CANNOT_DISABLE_SELF");
    }
  );

  // Prevents operational lock-out by ensuring at least one active admin remains.
  it.skipIf(!shouldRunMongoTests)("prevents removing the last active admin role", async () => {
    const app = createExpressApp();
    const authorization = await authHeader(app, "admin");

    const response = await request(app)
      .patch("/api/auth/users/user-admin")
      .set("Authorization", authorization)
      .send({ role: "demo" });

    expect(response.status).toBe(403);
    expect(response.body.error.code).toBe("CANNOT_DEMOTE_SELF");
  });

  // Ensures user deactivation is enforced immediately, even for tokens issued before the update.
  it.skipIf(!shouldRunMongoTests)(
    "rejects an already issued token after its user is deactivated",
    async () => {
      const app = createExpressApp();
      const demoAuthorization = await authHeader(app, "demo");
      const adminAuthorization = await authHeader(app, "admin");

      await request(app)
        .patch("/api/auth/users/user-demo")
        .set("Authorization", adminAuthorization)
        .send({ active: false });

      const response = await request(app)
        .get("/api/billing/invoices")
        .set("Authorization", demoAuthorization);

      expect(response.status).toBe(401);
      expect(response.body.error.code).toBe("INACTIVE_USER");
    }
  );

  // Proves demo reseeding globally invalidates existing Bearer tokens through the persisted token epoch.
  it.skipIf(!shouldRunMongoTests)(
    "rejects an already issued token after demo data is reset",
    async () => {
      const app = createExpressApp();
      const oldAuthorization = await authHeader(app, "demo");

      await resetDemoData();

      const rejectedResponse = await request(app)
        .get("/api/billing/invoices")
        .set("Authorization", oldAuthorization);
      const tokenResponse = await request(app).post("/api/auth/token").send({
        username: config.auth.seededUsers.demo.username,
        password: config.auth.seededUsers.demo.password
      });
      const acceptedResponse = await request(app)
        .get("/api/billing/invoices")
        .set("Authorization", `Bearer ${tokenResponse.body.accessToken}`);

      expect(rejectedResponse.status).toBe(401);
      expect(rejectedResponse.body.error.code).toBe("INVALID_TOKEN");
      expect(tokenResponse.status).toBe(200);
      expect(acceptedResponse.status).toBe(200);
    }
  );
});
