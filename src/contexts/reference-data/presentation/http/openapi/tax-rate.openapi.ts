/**
 * OpenAPI path metadata for Reference Data tax rate endpoints.
 */
export const taxRateOpenApiPaths = {
  "/api/reference-data/tax-rates": {
    get: {
      tags: ["Reference Data / Tax Rates"],
      summary: "List tax rates",
      description: "Returns tax rates, optionally filtered by country and active state.",
      parameters: [
        {
          name: "country",
          in: "query",
          required: false,
          schema: { type: "string" },
          example: "FR"
        },
        {
          name: "active",
          in: "query",
          required: false,
          schema: { type: "boolean" },
          example: true
        }
      ],
      responses: { 200: { description: "Tax rate list" } }
    },
    post: {
      tags: ["Reference Data / Tax Rates"],
      summary: "Create a tax rate",
      description: "Creates a tax rate reference used by products and invoice lines.",
      requestBody: {
        required: true,
        content: {
          "application/json": {
            example: {
              id: "tax-fr-standard-20",
              name: "French standard VAT",
              rate: 20,
              country: "FR",
              active: true
            }
          }
        }
      },
      responses: { 201: { description: "Tax rate created" }, 400: { description: "Invalid body" } }
    }
  },
  "/api/reference-data/tax-rates/{taxRateId}": {
    get: {
      tags: ["Reference Data / Tax Rates"],
      summary: "Get a tax rate",
      description: "Returns one tax rate read model by identifier.",
      parameters: [
        {
          name: "taxRateId",
          in: "path",
          required: true,
          schema: { type: "string" },
          example: "tax-fr-standard-20"
        }
      ],
      responses: { 200: { description: "Tax rate details" }, 404: { description: "Tax rate not found" } }
    }
  }
};
