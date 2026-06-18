/**
 * Company request DTOs inferred from Zod schemas.
 */
import type { z } from "zod";
import type { createCompanySchema } from "../schemas/company.schema.js";

export type CreateCompanyRequestDto = z.infer<typeof createCompanySchema>;
