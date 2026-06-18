/**
 * bcryptjs implementation for hashing seeded and admin-created user passwords.
 */
import bcrypt from "bcryptjs";
import type { PasswordHasherPort } from "../../application/ports/password-hasher.port.js";

const PASSWORD_COST = 12;

export class BcryptPasswordHasher implements PasswordHasherPort {
  hash(plainPassword: string): Promise<string> {
    return bcrypt.hash(plainPassword, PASSWORD_COST);
  }

  verify(plainPassword: string, passwordHash: string): Promise<boolean> {
    return bcrypt.compare(plainPassword, passwordHash);
  }
}
