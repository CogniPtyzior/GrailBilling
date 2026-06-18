/**
 * OpenAPI paths for Billing invoice endpoints.
 */
export const invoiceOpenApiPaths = {
  "/api/billing/invoices": {
    get: {
      tags: ["Billing / Invoices"],
      summary: "List invoices",
      description: "Returns the invoice read model with optional filters and paging defaults handled by the HTTP DTO schema.",
      parameters: [
        {
          name: "companyId",
          in: "query",
          required: false,
          schema: { type: "string" },
          example: "company-grail"
        },
        {
          name: "customerId",
          in: "query",
          required: false,
          schema: { type: "string" },
          example: "customer-acme"
        },
        {
          name: "status",
          in: "query",
          required: false,
          schema: {
            type: "string",
            enum: ["draft", "issued"]
          },
          example: "draft"
        },
        {
          name: "paymentStatus",
          in: "query",
          required: false,
          schema: {
            type: "string",
            enum: ["unpaid", "partially_paid", "paid"]
          },
          example: "unpaid"
        },
        {
          name: "limit",
          in: "query",
          required: false,
          schema: { type: "number", default: 50 },
          example: 50
        },
        {
          name: "offset",
          in: "query",
          required: false,
          schema: { type: "number", default: 0 },
          example: 0
        }
      ],
      responses: {
        200: { description: "Invoice list" }
      }
    },

    post: {
      tags: ["Billing / Invoices"],
      summary: "Create a draft invoice",
      description: "Creates a draft invoice from validated customer, company and line DTOs without issuing a legal reference yet.",
      requestBody: {
        required: true,
        content: {
          "application/json": {
            example: {
              customerId: "customer-acme",
              companyId: "company-grail",
              description: "Invoice for API development services",
              lines: [
                {
                  productId: "product-architecture-workshop",
                  label: "API development",
                  description: "Node.js Express billing API development",
                  quantity: 2,
                  unitPrice: 750,
                  taxRate: 20
                }
              ]
            }
          }
        }
      },
      responses: {
        201: { description: "Draft invoice created" },
        400: { description: "Invalid body" }
      }
    }
  },

  "/api/billing/invoices/{invoiceId}": {
    get: {
      tags: ["Billing / Invoices"],
      summary: "Get invoice details",
      description: "Returns one invoice read model, including snapshots once the invoice has been finalized.",
      parameters: [
        {
          name: "invoiceId",
          in: "path",
          required: true,
          schema: { type: "string" },
          example: "invoice-seed-issued"
        }
      ],
      responses: {
        200: { description: "Invoice details" },
        404: { description: "Invoice not found" }
      }
    }
  },

  "/api/billing/invoices/{invoiceId}/finalize": {
    post: {
      tags: ["Billing / Invoices"],
      summary: "Finalize a draft invoice",
      description: "Issues a draft invoice by freezing company/customer/legal snapshots and assigning the next invoice reference.",
      parameters: [
        {
          name: "invoiceId",
          in: "path",
          required: true,
          schema: { type: "string" },
          example: "invoice-seed-draft"
        }
      ],
      responses: {
        204: { description: "Invoice finalized" },
        404: { description: "Invoice not found" },
        422: { description: "Business rule error" }
      }
    }
  },

  "/api/billing/invoices/{invoiceId}/payments": {
    post: {
      tags: ["Billing / Invoices"],
      summary: "Register a payment for an invoice",
      description: "Registers an idempotent payment and recalculates the invoice payment status.",
      parameters: [
        {
          name: "invoiceId",
          in: "path",
          required: true,
          schema: { type: "string" },
          example: "invoice-seed-issued"
        }
      ],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            example: {
              amount: 1800,
              method: "bank_transfer",
              paidAt: "2026-06-15T10:00:00.000Z",
              externalReference: "BANK-TRANSFER-001"
            }
          }
        }
      },
      responses: {
        204: { description: "Payment registered" },
        400: { description: "Invalid body" },
        404: { description: "Invoice not found" },
        422: { description: "Business rule error" }
      }
    }
  }
};
