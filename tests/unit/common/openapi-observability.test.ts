/**
 * Unit tests for Observability entries in the generated OpenAPI document.
 */
import { describe, expect, it } from "vitest";
import { buildOpenApiDocument } from "../../../src/app/openapi/build-openapi.js";

describe("OpenAPI observability section", () => {
  // Keeps Swagger organized with operational endpoints immediately after authentication.
  it("places Observability after Auth and documents health, readiness and metrics", () => {
    const document = buildOpenApiDocument();

    expect(document.tags[0]?.name).toBe("Auth");
    expect(document.tags[1]?.name).toBe("Observability");
    expect(document.paths).toHaveProperty("/health");
    expect(document.paths).toHaveProperty("/ready");
    expect(document.paths).toHaveProperty("/api/metrics");
    expect(document.paths["/api/metrics"].get.security).toEqual([{ bearerAuth: [] }]);
  });
});
