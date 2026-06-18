/**
 * Admin use case creating a new API user with a hashed password.
 */
import { randomUUID } from "node:crypto";
import { ConflictError } from "../../../../shared/application/errors/conflict.error.js";
import { User, type UserRole } from "../../domain/entities/user.entity.js";
import type { UserRepositoryPort } from "../../domain/repositories/user.repository.port.js";
import type { PasswordHasherPort } from "../ports/password-hasher.port.js";
import type { UserDto } from "../dto/auth.dto.js";
import { toUserDto } from "../services/user.mapper.js";

export class CreateUserUseCase {
  constructor(
    private readonly users: UserRepositoryPort,
    private readonly passwords: PasswordHasherPort
  ) {}

  async execute(input: { username: string; password: string; role: UserRole; active?: boolean }): Promise<UserDto> {
    const existing = await this.users.findByUsername(input.username);
    if (existing) throw new ConflictError("USER_ALREADY_EXISTS", "A user with this username already exists.");

    const user = new User({
      id: randomUUID(),
      username: input.username,
      passwordHash: await this.passwords.hash(input.password),
      role: input.role,
      active: input.active ?? true
    });

    await this.users.save(user);
    return toUserDto(user);
  }
}
