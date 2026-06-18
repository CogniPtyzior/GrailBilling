/**
 * Authenticates a username/password pair and issues a short-lived bearer token.
 */
import { UnauthorizedError } from "../../../../shared/application/errors/unauthorized.error.js";
import type { UserRepositoryPort } from "../../domain/repositories/user.repository.port.js";
import type { PasswordHasherPort } from "../ports/password-hasher.port.js";
import type { TokenServicePort } from "../ports/token-service.port.js";
import type { AuthTokenDto } from "../dto/auth.dto.js";

export class AuthenticateUserUseCase {
  constructor(
    private readonly users: UserRepositoryPort,
    private readonly passwords: PasswordHasherPort,
    private readonly tokens: TokenServicePort,
    private readonly tokenTtlSeconds: number
  ) {}

  async execute(input: { username: string; password: string }): Promise<AuthTokenDto> {
    const user = await this.users.findByUsername(input.username);
    if (!user || !user.active) throw invalidCredentials();

    const matches = await this.passwords.verify(input.password, user.passwordHash);
    if (!matches) throw invalidCredentials();

    user.markLogin(new Date());
    await this.users.save(user);

    return {
      accessToken: await this.tokens.sign({ userId: user.id, username: user.username, role: user.role }),
      tokenType: "Bearer",
      expiresIn: this.tokenTtlSeconds
    };
  }
}

function invalidCredentials() {
  return new UnauthorizedError("INVALID_CREDENTIALS", "Invalid username or password.");
}
