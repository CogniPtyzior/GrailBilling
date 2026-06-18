/**
 * Builds a concise OpenAPI document consumed by Swagger UI.
 */
import { invoiceOpenApiPaths } from "../../contexts/billing/presentation/http/openapi/invoice.openapi.js";
import { authOpenApiPaths } from "../../contexts/auth/presentation/http/openapi/auth.openapi.js";
import { productOpenApiPaths } from "../../contexts/catalog/presentation/http/openapi/product.openapi.js";
import { companyOpenApiPaths } from "../../contexts/companies/presentation/http/openapi/company.openapi.js";
import { customerOpenApiPaths } from "../../contexts/customers/presentation/http/openapi/customer.openapi.js";
import { taxRateOpenApiPaths } from "../../contexts/reference-data/presentation/http/openapi/tax-rate.openapi.js";
import { observabilityOpenApiPaths } from "./observability.openapi.js";

export function buildOpenApiDocument() {
  return {
    openapi: "3.0.3",
    info: { title: "Grail Billing API", version: "1.0.0" },
    tags: [
      { name: "Auth", description: "Token issuance and admin-only user management." },
      {
        name: "Observability",
        description: "Health, readiness and runtime metrics for operating the API."
      },
      {
        name: "Billing / Invoices",
        description: "Invoice draft, finalization, payment and read-model endpoints."
      },
      { name: "Companies", description: "Issuer companies used by invoice snapshots." },
      { name: "Customers", description: "Bill-to customers used by invoice snapshots." },
      { name: "Catalog / Products", description: "Products selected on invoice lines." },
      {
        name: "Reference Data / Tax Rates",
        description: "Tax rates referenced by products and invoices."
      }
    ],
    security: [{ bearerAuth: [] }],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT"
        }
      }
    },
    paths: {
      ...authOpenApiPaths,
      ...observabilityOpenApiPaths,
      ...invoiceOpenApiPaths,
      ...productOpenApiPaths,
      ...companyOpenApiPaths,
      ...customerOpenApiPaths,
      ...taxRateOpenApiPaths
    }
  };
}
