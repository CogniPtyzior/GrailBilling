/**
 * Auth user aggregate used to authenticate API callers and authorize admin-only operations.
 */
export type UserRole = "admin" | "demo";

export type UserProps = {
  id: string;
  username: string;
  passwordHash: string;
  role: UserRole;
  active: boolean;
  lastLoginAt?: Date;
};

export class User {
  constructor(private readonly props: UserProps) {}

  get id() {
    return this.props.id;
  }

  get username() {
    return this.props.username;
  }

  get passwordHash() {
    return this.props.passwordHash;
  }

  get role() {
    return this.props.role;
  }

  get active() {
    return this.props.active;
  }

  get lastLoginAt() {
    return this.props.lastLoginAt;
  }

  markLogin(date: Date) {
    this.props.lastLoginAt = date;
  }

  changePasswordHash(passwordHash: string) {
    this.props.passwordHash = passwordHash;
  }

  changeRole(role: UserRole) {
    this.props.role = role;
  }

  setActive(active: boolean) {
    this.props.active = active;
  }

  toPersistence(): UserProps {
    return { ...this.props };
  }
}
