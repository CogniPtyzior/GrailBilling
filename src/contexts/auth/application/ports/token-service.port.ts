/**
 * Bearer token port used by HTTP middleware and authentication use cases.
 */
import type { UserRole } from "../../domain/entities/user.entity.js";

export type AuthPrincipal = {
  userId: string;
  username: string;
  role: UserRole;
};

export interface TokenServicePort {
  sign(principal: AuthPrincipal): Promise<string>;
  verify(token: string): Promise<AuthPrincipal>;
}
