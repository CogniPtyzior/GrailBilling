/**
 * Password hashing port so use cases do not depend on bcrypt directly.
 */
export interface PasswordHasherPort {
  hash(plainPassword: string): Promise<string>;
  verify(plainPassword: string, passwordHash: string): Promise<boolean>;
}
