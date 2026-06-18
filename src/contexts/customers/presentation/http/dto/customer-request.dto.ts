/**
 * Customer request DTOs inferred from Zod schemas.
 */
import type { z } from "zod";
import type { createCustomerSchema } from "../schemas/customer.schema.js";

export type CreateCustomerRequestDto = z.infer<typeof createCustomerSchema>;
