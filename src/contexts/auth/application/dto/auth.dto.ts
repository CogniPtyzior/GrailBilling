/**
 * Auth application DTOs returned to the HTTP layer.
 */
import type { UserRole } from "../../domain/entities/user.entity.js";

export type AuthTokenDto = {
  accessToken: string;
  tokenType: "Bearer";
  expiresIn: number;
};

export type UserDto = {
  id: string;
  username: string;
  role: UserRole;
  active: boolean;
  lastLoginAt?: string;
};
