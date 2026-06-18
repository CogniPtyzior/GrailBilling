/**
 * User repository port owned by the Auth context.
 */
import type { User } from "../entities/user.entity.js";

export interface UserRepositoryPort {
  save(user: User): Promise<void>;
  findById(id: string): Promise<User | null>;
  findByUsername(username: string): Promise<User | null>;
  countActiveAdmins(): Promise<number>;
  list(): Promise<User[]>;
}
