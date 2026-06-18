/**
 * Zod schemas for Customer HTTP inputs.
 */
import { z } from "zod";

const addressSchema = z.object({
  line1: z.string().min(1),
  postalCode: z.string().min(1),
  city: z.string().min(1),
  country: z.string().min(2).max(2)
});

export const createCustomerSchema = z.object({
  id: z.string().min(1).optional(),
  name: z.string().min(1),
  email: z.string().email().optional(),
  billingAddress: addressSchema
});
