/**
 * OpenAPI path metadata for Catalog product endpoints.
 */
export const productOpenApiPaths = {
  "/api/catalog/products": {
    get: {
      tags: ["Catalog / Products"],
      summary: "List products",
      description: "Returns catalog products, optionally filtered by active state for invoice line selection.",
      parameters: [
        {
          name: "active",
          in: "query",
          required: false,
          schema: { type: "boolean" },
          example: true
        }
      ],
      responses: { 200: { description: "Product list" } }
    },
    post: {
      tags: ["Catalog / Products"],
      summary: "Create a product",
      description: "Creates or updates a product available to Billing through product snapshots.",
      requestBody: {
        required: true,
        content: {
          "application/json": {
            example: {
              id: "product-architecture-workshop",
              name: "Architecture workshop",
              description: "DDD and hexagonal architecture workshop",
              unitPrice: 750,
              currency: "EUR",
              defaultTaxRateId: "tax-fr-standard-20",
              active: true
            }
          }
        }
      },
      responses: { 201: { description: "Product created" }, 400: { description: "Invalid body" } }
    }
  },
  "/api/catalog/products/{productId}": {
    get: {
      tags: ["Catalog / Products"],
      summary: "Get a product",
      description: "Returns one product read model by identifier.",
      parameters: [
        {
          name: "productId",
          in: "path",
          required: true,
          schema: { type: "string" },
          example: "product-architecture-workshop"
        }
      ],
      responses: { 200: { description: "Product details" }, 404: { description: "Product not found" } }
    }
  }
};
