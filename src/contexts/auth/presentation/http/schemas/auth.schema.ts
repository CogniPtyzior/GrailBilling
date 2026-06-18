/**
 * Zod schemas defining the Auth HTTP input DTOs.
 */
import { z } from "zod";

export const authTokenSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1)
});

export const createUserSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(8),
  role: z.enum(["admin", "demo"]),
  active: z.boolean().optional()
});

export const updateUserSchema = z.object({
  password: z.string().min(8).optional(),
  role: z.enum(["admin", "demo"]).optional(),
  active: z.boolean().optional()
}).refine((value) => value.password !== undefined || value.role !== undefined || value.active !== undefined, {
  message: "At least one user property must be provided."
});

export type AuthTokenRequestDto = z.infer<typeof authTokenSchema>;
export type CreateUserRequestDto = z.infer<typeof createUserSchema>;
export type UpdateUserRequestDto = z.infer<typeof updateUserSchema>;
