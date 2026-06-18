/**
 * Maps Auth domain users to DTOs exposed by admin endpoints.
 */
import type { User } from "../../domain/entities/user.entity.js";
import type { UserDto } from "../dto/auth.dto.js";

export function toUserDto(user: User): UserDto {
  return {
    id: user.id,
    username: user.username,
    role: user.role,
    active: user.active,
    lastLoginAt: user.lastLoginAt?.toISOString()
  };
}
