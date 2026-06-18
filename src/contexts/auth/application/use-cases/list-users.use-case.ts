/**
 * Admin query returning API users without password hashes.
 */
import type { UserRepositoryPort } from "../../domain/repositories/user.repository.port.js";
import type { UserDto } from "../dto/auth.dto.js";
import { toUserDto } from "../services/user.mapper.js";

export class ListUsersUseCase {
  constructor(private readonly users: UserRepositoryPort) {}

  async execute(): Promise<UserDto[]> {
    const users = await this.users.list();
    return users.map(toUserDto);
  }
}
