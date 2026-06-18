/**
 * Zod schemas for Company HTTP inputs.
 *
 * They validate the adapter boundary; application commands remain framework
 * independent and are built by HTTP mappers.
 */
import { z } from "zod";

const addressSchema = z.object({
  line1: z.string().min(1),
  postalCode: z.string().min(1),
  city: z.string().min(1),
  country: z.string().min(2).max(2)
});

export const createCompanySchema = z.object({
  id: z.string().min(1).optional(),
  name: z.string().min(1),
  legalName: z.string().min(1),
  vatNumber: z.string().min(1).optional(),
  address: addressSchema,
  legalMentions: z.array(z.string().min(1)).default([])
});
