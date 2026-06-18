/**
 * OpenAPI path metadata for Customers endpoints.
 */
export const customerOpenApiPaths = {
  "/api/customers": {
    get: {
      tags: ["Customers"],
      summary: "List customers",
      description: "Returns bill-to customers available for invoice creation.",
      responses: { 200: { description: "Customer list" } }
    },
    post: {
      tags: ["Customers"],
      summary: "Create a customer",
      description: "Creates or updates a customer billing profile used by invoice snapshots.",
      requestBody: {
        required: true,
        content: {
          "application/json": {
            example: {
              id: "customer-acme",
              name: "ACME Corporation",
              email: "billing@acme.test",
              billingAddress: {
                line1: "10 rue Victor Hugo",
                postalCode: "75001",
                city: "Paris",
                country: "FR"
              }
            }
          }
        }
      },
      responses: { 201: { description: "Customer created" }, 400: { description: "Invalid body" } }
    }
  },
  "/api/customers/{customerId}": {
    get: {
      tags: ["Customers"],
      summary: "Get a customer",
      description: "Returns one customer read model by identifier.",
      parameters: [
        {
          name: "customerId",
          in: "path",
          required: true,
          schema: { type: "string" },
          example: "customer-acme"
        }
      ],
      responses: { 200: { description: "Customer details" }, 404: { description: "Customer not found" } }
    }
  }
};
