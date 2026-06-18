/**
 * OpenAPI path metadata for Companies endpoints.
 *
 * The examples match deterministic seed data so Swagger can be used directly
 * after running db:seed.
 */
export const companyOpenApiPaths = {
  "/api/companies": {
    get: {
      tags: ["Companies"],
      summary: "List issuing companies",
      description: "Returns companies that can issue invoices and provide legal snapshot data.",
      responses: { 200: { description: "Company list" } }
    },
    post: {
      tags: ["Companies"],
      summary: "Create an issuing company",
      description: "Creates or updates an invoice issuer with legal identity and legal mentions.",
      requestBody: {
        required: true,
        content: {
          "application/json": {
            example: {
              id: "company-grail",
              name: "Grail Billing",
              legalName: "Grail Billing SAS",
              vatNumber: "FR12345678901",
              address: {
                line1: "1 avenue de l'Architecture",
                postalCode: "75002",
                city: "Paris",
                country: "FR"
              },
              legalMentions: ["Payment due within 30 days."]
            }
          }
        }
      },
      responses: { 201: { description: "Company created" }, 400: { description: "Invalid body" } }
    }
  },
  "/api/companies/{companyId}": {
    get: {
      tags: ["Companies"],
      summary: "Get an issuing company",
      description: "Returns one issuing company read model by identifier.",
      parameters: [
        {
          name: "companyId",
          in: "path",
          required: true,
          schema: { type: "string" },
          example: "company-grail"
        }
      ],
      responses: { 200: { description: "Company details" }, 404: { description: "Company not found" } }
    }
  }
};
