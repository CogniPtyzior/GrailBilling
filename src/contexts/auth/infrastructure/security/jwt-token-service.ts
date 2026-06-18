/**
 * JOSE-based JWT service issuing and validating Bearer tokens for the API.
 */
import { jwtVerify, SignJWT } from "jose";
import { UnauthorizedError } from "../../../../shared/application/errors/unauthorized.error.js";
import type { UserRole } from "../../domain/entities/user.entity.js";
import type {
  AuthPrincipal,
  TokenServicePort
} from "../../application/ports/token-service.port.js";
import type { TokenEpochStorePort } from "../../application/ports/token-epoch-store.port.js";

export type JwtTokenServiceOptions = {
  issuer: string;
  audience: string;
  secret: string;
  ttlSeconds: number;
};

export class JwtTokenService implements TokenServicePort {
  private readonly key: Uint8Array;

  constructor(
    private readonly options: JwtTokenServiceOptions,
    private readonly epochs: TokenEpochStorePort
  ) {
    this.key = new TextEncoder().encode(options.secret);
  }

  async sign(principal: AuthPrincipal): Promise<string> {
    const tokenEpoch = await this.epochs.currentEpoch();
    return new SignJWT({ username: principal.username, role: principal.role, tokenEpoch })
      .setProtectedHeader({ alg: "HS256" })
      .setSubject(principal.userId)
      .setIssuer(this.options.issuer)
      .setAudience(this.options.audience)
      .setIssuedAt()
      .setExpirationTime(`${this.options.ttlSeconds}s`)
      .sign(this.key);
  }

  async verify(token: string): Promise<AuthPrincipal> {
    try {
      const { payload } = await jwtVerify(token, this.key, {
        issuer: this.options.issuer,
        audience: this.options.audience
      });

      if (!payload.sub || !isUserRole(payload.role) || typeof payload.username !== "string") {
        throw new Error("Invalid token claims.");
      }
      if (payload.tokenEpoch !== (await this.epochs.currentEpoch())) {
        throw new Error("Token epoch is obsolete.");
      }

      return { userId: payload.sub, username: payload.username, role: payload.role };
    } catch {
      throw new UnauthorizedError("INVALID_TOKEN", "Bearer token is invalid or expired.");
    }
  }
}

function isUserRole(value: unknown): value is UserRole {
  return value === "admin" || value === "demo";
}
