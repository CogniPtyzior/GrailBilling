/**
 * OpenAPI path definitions for authentication and admin user management.
 */
export const authOpenApiPaths = {
  "/api/auth/token": {
    post: {
      tags: ["Auth"],
      summary: "Issue a bearer token",
      description:
        "Authenticates a registered or admin-created user and returns a short-lived JWT Bearer token.",
      security: [],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: {
              type: "object",
              required: ["username", "password"],
              properties: {
                username: { type: "string", example: "demo" },
                password: { type: "string", example: "<AUTH_DEMO_PASSWORD>" }
              }
            },
            example: {
              username: "demo",
              password: "<AUTH_DEMO_PASSWORD>"
            }
          }
        }
      },
      responses: {
        200: {
          description: "Bearer token issued",
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["accessToken", "tokenType", "expiresIn"],
                properties: {
                  accessToken: { type: "string" },
                  tokenType: { type: "string", example: "Bearer" },
                  expiresIn: { type: "number", example: 14400 }
                }
              },
              example: {
                accessToken: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
                tokenType: "Bearer",
                expiresIn: 14400
              }
            }
          }
        },
        401: { description: "Invalid credentials" },
        429: { description: "Too many token requests" }
      }
    }
  },
  "/api/auth/users": {
    get: {
      tags: ["Auth"],
      summary: "List API users",
      description: "Returns users that can request Bearer tokens. Requires an admin Bearer token.",
      responses: {
        200: {
          description: "User list",
          content: {
            "application/json": {
              example: {
                data: [
                  { id: "user-admin", username: "admin", role: "admin", active: true },
                  { id: "user-demo", username: "demo", role: "demo", active: true }
                ]
              }
            }
          }
        },
        403: { description: "Admin role required" }
      }
    },
    post: {
      tags: ["Auth"],
      summary: "Create an API user",
      description: "Creates a user with a hashed password. Requires an admin Bearer token.",
      requestBody: {
        required: true,
        content: {
          "application/json": {
            example: {
              username: "auditor",
              password: "<new-user-password>",
              role: "demo",
              active: true
            }
          }
        }
      },
      responses: {
        201: { description: "User created" },
        403: { description: "Admin role required" },
        409: { description: "Username already exists" }
      }
    }
  },
  "/api/auth/users/{userId}": {
    patch: {
      tags: ["Auth"],
      summary: "Update an API user",
      description:
        "Updates password, role or active flag for an existing user. Requires an admin Bearer token.",
      parameters: [
        {
          name: "userId",
          in: "path",
          required: true,
          schema: { type: "string" },
          example: "user-auditor"
        }
      ],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            example: {
              active: true
            }
          }
        }
      },
      responses: {
        200: { description: "User updated" },
        403: { description: "Admin role required" },
        404: { description: "User not found" }
      }
    }
  }
};
