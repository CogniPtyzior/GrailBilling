/**
 * Runs the VS Code REST Client scenarios against the real Express stack.
 *
 * The runner uses a temporary MongoDB database by overriding MONGODB_URI before
 * importing application modules. It validates that the `.http` request flows are
 * executable without writing test data into the developer database.
 */
import { config as loadDotEnv } from "dotenv";
import request from "supertest";
import mongoose from "mongoose";

type TokenPair = {
  adminToken: string;
  demoToken: string;
};

type ScenarioContext = TokenPair & {
  runId: string;
};

const explicitLogLevel = process.env.LOG_LEVEL;
loadDotEnv();

const runId = Date.now().toString();
const temporaryMongoUri = process.env.HTTP_SMOKE_MONGODB_URI ?? buildTemporaryMongoUri(runId);

process.env.MONGODB_URI = temporaryMongoUri;
process.env.NODE_ENV = process.env.NODE_ENV ?? "test";
process.env.LOG_LEVEL = explicitLogLevel ?? "silent";
process.env.RATE_LIMIT_ENABLED = process.env.RATE_LIMIT_ENABLED ?? "false";

const [{ connectMongo, disconnectMongo }, { createExpressApp }] = await Promise.all([
  import("../../src/shared/infrastructure/database/mongoose.connection.js"),
  import("../../src/app/express-app.js")
]);

await import("../db/migrate.js");
await import("../db/seed.js");
await connectMongo();

const app = createExpressApp();
const api = request(app);

try {
  const tokens = await authenticateSeededUsers();
  const context: ScenarioContext = { runId, ...tokens };

  await runAuthScenario(context);
  await runCompaniesScenario(context);
  await runCustomersScenario(context);
  await runReferenceDataScenario(context);
  await runCatalogScenario(context);
  const invoiceId = await runBillingScenario(context);
  const useCaseInvoiceId = await runIssueAndPayInvoiceScenario(context);
  await runAdminUserManagementScenario(context);

  console.info(
    JSON.stringify(
      {
        ok: true,
        mongoUri: temporaryMongoUri,
        runId,
        invoiceId,
        useCaseInvoiceId,
        testedFiles: [
          "http/auth/auth.http",
          "http/companies/companies.http",
          "http/customers/customers.http",
          "http/reference-data/tax-rates.http",
          "http/catalog/products.http",
          "http/billing/invoices.http",
          "http/use-cases/issue-and-pay-invoice.http",
          "http/use-cases/admin-user-management.http"
        ]
      },
      null,
      2
    )
  );
} finally {
  await mongoose.connection.dropDatabase();
  await disconnectMongo();
}

async function authenticateSeededUsers(): Promise<TokenPair> {
  const demoToken = await requestToken(
    requiredEnv("AUTH_DEMO_USERNAME"),
    requiredEnv("AUTH_DEMO_PASSWORD")
  );
  const adminToken = await requestToken(
    requiredEnv("AUTH_ADMIN_USERNAME"),
    requiredEnv("AUTH_ADMIN_PASSWORD")
  );

  return { adminToken, demoToken };
}

async function requestToken(username: string, password: string): Promise<string> {
  const response = await api.post("/api/auth/token").send({ username, password }).expect(200);

  return response.body.accessToken;
}

async function runAuthScenario(context: ScenarioContext): Promise<void> {
  await api.get("/api/auth/users").set(adminAuth(context)).expect(200);

  const createResponse = await api
    .post("/api/auth/users")
    .set(adminAuth(context))
    .send({
      username: `rest-client-demo-${context.runId}`,
      password: "rest-client-demo-password",
      role: "demo",
      active: true
    })
    .expect(201);

  await api
    .patch(`/api/auth/users/${createResponse.body.id}`)
    .set(adminAuth(context))
    .send({ active: false })
    .expect(200);
}

async function runCompaniesScenario(context: ScenarioContext): Promise<void> {
  const companyId = `company-rest-client-${context.runId}`;

  await api.get("/api/companies").set(demoAuth(context)).expect(200);

  await createCompany(context, {
    id: companyId,
    vatNumber: `FRRC${runSuffix(context)}`
  });

  await api.get(`/api/companies/${companyId}`).set(demoAuth(context)).expect(200);
}

async function runCustomersScenario(context: ScenarioContext): Promise<void> {
  const customerId = `customer-rest-client-${context.runId}`;

  await api.get("/api/customers").set(demoAuth(context)).expect(200);

  await createCustomer(context, {
    id: customerId,
    email: `billing-rest-client-${context.runId}@example.test`
  });

  await api.get(`/api/customers/${customerId}`).set(demoAuth(context)).expect(200);
}

async function runReferenceDataScenario(context: ScenarioContext): Promise<void> {
  const taxRateId = `tax-rest-client-${context.runId}`;

  await api.get("/api/reference-data/tax-rates").set(demoAuth(context)).expect(200);

  await api
    .get("/api/reference-data/tax-rates?country=FR&active=true")
    .set(demoAuth(context))
    .expect(200);

  await createTaxRate(context, {
    id: taxRateId,
    rate: taxRate(context, 1)
  });

  await api.get(`/api/reference-data/tax-rates/${taxRateId}`).set(demoAuth(context)).expect(200);
}

async function runCatalogScenario(context: ScenarioContext): Promise<void> {
  const taxRateId = `tax-product-rest-client-${context.runId}`;
  const productId = `product-rest-client-${context.runId}`;

  await createTaxRate(context, {
    id: taxRateId,
    rate: taxRate(context, 2)
  });

  await api.get("/api/catalog/products").set(demoAuth(context)).expect(200);

  await api.get("/api/catalog/products?active=true").set(demoAuth(context)).expect(200);

  await createProduct(context, {
    id: productId,
    taxRateId
  });

  await api.get(`/api/catalog/products/${productId}`).set(demoAuth(context)).expect(200);
}

async function runBillingScenario(context: ScenarioContext): Promise<string> {
  const companyId = `company-billing-http-${context.runId}`;
  const customerId = `customer-billing-http-${context.runId}`;
  const taxRateId = `tax-billing-http-${context.runId}`;
  const productId = `product-billing-http-${context.runId}`;
  const rate = taxRate(context, 3);

  await createCompany(context, {
    id: companyId,
    vatNumber: `FRBI${runSuffix(context)}`
  });
  await createCustomer(context, {
    id: customerId,
    email: `billing-http-${context.runId}@example.test`
  });
  await createTaxRate(context, { id: taxRateId, rate });
  await createProduct(context, { id: productId, taxRateId });

  await api.get("/api/billing/invoices").set(demoAuth(context)).expect(200);

  await api
    .get(`/api/billing/invoices?companyId=${companyId}&limit=20&offset=0`)
    .set(demoAuth(context))
    .expect(200);

  const createResponse = await createInvoice(context, {
    companyId,
    customerId,
    productId,
    taxRate: rate,
    description: "REST Client draft invoice"
  });
  const invoiceId = createResponse.body.id as string;

  await api.get(`/api/billing/invoices/${invoiceId}`).set(demoAuth(context)).expect(200);

  await api.post(`/api/billing/invoices/${invoiceId}/finalize`).set(demoAuth(context)).expect(204);

  await api
    .post(`/api/billing/invoices/${invoiceId}/payments`)
    .set(demoAuth(context))
    .send({
      amount: invoiceTotal(rate),
      currency: "EUR",
      method: "bank_transfer",
      externalReference: `REST-CLIENT-PAYMENT-${invoiceId}`
    })
    .expect(204);

  return invoiceId;
}

async function runIssueAndPayInvoiceScenario(context: ScenarioContext): Promise<string> {
  const companyId = `company-use-case-${context.runId}`;
  const customerId = `customer-use-case-${context.runId}`;
  const taxRateId = `tax-use-case-${context.runId}`;
  const productId = `product-use-case-${context.runId}`;
  const rate = taxRate(context, 4);

  await createCompany(context, {
    id: companyId,
    vatNumber: `FRUC${runSuffix(context)}`
  });
  await createCustomer(context, {
    id: customerId,
    email: `billing-use-case-${context.runId}@example.test`
  });
  await createTaxRate(context, { id: taxRateId, rate });
  await createProduct(context, { id: productId, taxRateId });

  const createResponse = await createInvoice(context, {
    companyId,
    customerId,
    productId,
    taxRate: rate,
    description: "Use case invoice for architecture services"
  });
  const invoiceId = createResponse.body.id as string;

  await api.get(`/api/billing/invoices/${invoiceId}`).set(demoAuth(context)).expect(200);

  await api.post(`/api/billing/invoices/${invoiceId}/finalize`).set(demoAuth(context)).expect(204);

  await api.get(`/api/billing/invoices/${invoiceId}`).set(demoAuth(context)).expect(200);

  await api
    .post(`/api/billing/invoices/${invoiceId}/payments`)
    .set(demoAuth(context))
    .send({
      amount: 500,
      currency: "EUR",
      method: "bank_transfer",
      externalReference: `USE-CASE-PARTIAL-${invoiceId}`
    })
    .expect(204);

  await api
    .post(`/api/billing/invoices/${invoiceId}/payments`)
    .set(demoAuth(context))
    .send({
      amount: roundMoney(invoiceTotal(rate) - 500),
      currency: "EUR",
      method: "bank_transfer",
      externalReference: `USE-CASE-FINAL-${invoiceId}`
    })
    .expect(204);

  await api.get(`/api/billing/invoices/${invoiceId}`).set(demoAuth(context)).expect(200);

  await api
    .get(`/api/billing/invoices?companyId=${companyId}&status=issued&limit=20&offset=0`)
    .set(demoAuth(context))
    .expect(200);

  return invoiceId;
}

async function runAdminUserManagementScenario(context: ScenarioContext): Promise<void> {
  await api.get("/api/auth/users").set(adminAuth(context)).expect(200);

  const createResponse = await api
    .post("/api/auth/users")
    .set(adminAuth(context))
    .send({
      username: `scenario-user-${context.runId}`,
      password: "scenario-user-password",
      role: "demo",
      active: true
    })
    .expect(201);

  await api
    .patch(`/api/auth/users/${createResponse.body.id}`)
    .set(adminAuth(context))
    .send({ active: false })
    .expect(200);

  await api.get("/api/auth/users").set(adminAuth(context)).expect(200);
}

async function createCompany(
  context: ScenarioContext,
  input: { id: string; vatNumber: string }
): Promise<void> {
  await api
    .post("/api/companies")
    .set(demoAuth(context))
    .send({
      id: input.id,
      name: `HTTP Company ${input.id}`,
      legalName: "HTTP Company SAS",
      vatNumber: input.vatNumber,
      address: {
        line1: "1 avenue des Tests",
        postalCode: "75002",
        city: "Paris",
        country: "FR"
      },
      legalMentions: ["Payment due within 30 days."]
    })
    .expect(201);
}

async function createCustomer(
  context: ScenarioContext,
  input: { id: string; email: string }
): Promise<void> {
  await api
    .post("/api/customers")
    .set(demoAuth(context))
    .send({
      id: input.id,
      name: `HTTP Customer ${input.id}`,
      email: input.email,
      billingAddress: {
        line1: "10 rue des Tests",
        postalCode: "75001",
        city: "Paris",
        country: "FR"
      }
    })
    .expect(201);
}

async function createTaxRate(
  context: ScenarioContext,
  input: { id: string; rate: number }
): Promise<void> {
  await api
    .post("/api/reference-data/tax-rates")
    .set(demoAuth(context))
    .send({
      id: input.id,
      name: `HTTP VAT ${input.id}`,
      rate: input.rate,
      country: "FR",
      active: false
    })
    .expect(201);
}

async function createProduct(
  context: ScenarioContext,
  input: { id: string; taxRateId: string }
): Promise<void> {
  await api
    .post("/api/catalog/products")
    .set(demoAuth(context))
    .send({
      id: input.id,
      name: `HTTP Product ${input.id}`,
      description: "Architecture workshop created from HTTP runner",
      unitPrice: 750,
      currency: "EUR",
      defaultTaxRateId: input.taxRateId,
      active: true
    })
    .expect(201);
}

async function createInvoice(
  context: ScenarioContext,
  input: {
    companyId: string;
    customerId: string;
    productId: string;
    taxRate: number;
    description: string;
  }
) {
  return api
    .post("/api/billing/invoices")
    .set(demoAuth(context))
    .send({
      customerId: input.customerId,
      companyId: input.companyId,
      description: input.description,
      lines: [
        {
          productId: input.productId,
          label: "Architecture workshop",
          description: "DDD and hexagonal architecture workshop",
          quantity: 2,
          unitPrice: 750,
          taxRate: input.taxRate
        }
      ]
    })
    .expect(201);
}

function adminAuth(context: ScenarioContext): { Authorization: string } {
  return { Authorization: `Bearer ${context.adminToken}` };
}

function demoAuth(context: ScenarioContext): { Authorization: string } {
  return { Authorization: `Bearer ${context.demoToken}` };
}

function requiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} must be configured.`);
  return value;
}

function buildTemporaryMongoUri(id: string): string {
  const sourceUri = process.env.MONGODB_URI ?? "mongodb://localhost:27017/grail-billing";
  const databaseName = `grail-billing-http-smoke-${id}`;
  const queryIndex = sourceUri.indexOf("?");
  const baseUri = queryIndex >= 0 ? sourceUri.slice(0, queryIndex) : sourceUri;
  const query = queryIndex >= 0 ? sourceUri.slice(queryIndex) : "";
  const slashIndex = baseUri.lastIndexOf("/");

  if (slashIndex < "mongodb://".length) {
    return `${baseUri}/${databaseName}${query}`;
  }

  return `${baseUri.slice(0, slashIndex + 1)}${databaseName}${query}`;
}

function runSuffix(context: ScenarioContext): string {
  return context.runId.slice(-9).padStart(9, "0");
}

function taxRate(context: ScenarioContext, offset: number): number {
  return roundMoney(10 + ((Number(context.runId.slice(-4)) + offset) % 9000) / 100);
}

function invoiceTotal(rate: number): number {
  return roundMoney(1500 * (1 + rate / 100));
}

function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}
