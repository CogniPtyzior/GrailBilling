/**
 * Admin use case updating user role, status or password.
 */
import { NotFoundError } from "../../../../shared/application/errors/not-found.error.js";
import { ForbiddenError } from "../../../../shared/application/errors/forbidden.error.js";
import type { UserRole } from "../../domain/entities/user.entity.js";
import type { UserRepositoryPort } from "../../domain/repositories/user.repository.port.js";
import type { PasswordHasherPort } from "../ports/password-hasher.port.js";
import type { UserDto } from "../dto/auth.dto.js";
import { toUserDto } from "../services/user.mapper.js";

export class UpdateUserUseCase {
  constructor(
    private readonly users: UserRepositoryPort,
    private readonly passwords: PasswordHasherPort
  ) {}

  async execute(input: { actorUserId: string; userId: string; password?: string; role?: UserRole; active?: boolean }): Promise<UserDto> {
    const user = await this.users.findById(input.userId);
    if (!user) throw new NotFoundError("User", input.userId);

    if (input.actorUserId === input.userId && input.active === false) {
      throw new ForbiddenError("CANNOT_DISABLE_SELF", "An admin user cannot deactivate its own account.");
    }

    if (input.actorUserId === input.userId && input.role && input.role !== "admin") {
      throw new ForbiddenError("CANNOT_DEMOTE_SELF", "An admin user cannot remove its own admin role.");
    }

    if (user.role === "admin" && user.active && (input.active === false || input.role === "demo")) {
      const activeAdmins = await this.users.countActiveAdmins();
      if (activeAdmins <= 1) {
        throw new ForbiddenError("CANNOT_REMOVE_LAST_ADMIN", "At least one active admin user must remain.");
      }
    }

    if (input.password) user.changePasswordHash(await this.passwords.hash(input.password));
    if (input.role) user.changeRole(input.role);
    if (input.active !== undefined) user.setActive(input.active);

    await this.users.save(user);
    return toUserDto(user);
  }
}
