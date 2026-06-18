/**
 * Generic string identifier value object used by domain-specific IDs.
 */
import crypto from "node:crypto";
import { DomainError } from "../errors/domain-error.js";

export class InvalidEntityIdError extends DomainError {
  constructor() {
    super("INVALID_ENTITY_ID", "Entity id must be a non-empty string.");
  }
}

export class EntityId {
  protected constructor(public readonly value: string) {}

  static create(value?: string): EntityId {
    const id = value ?? crypto.randomUUID();
    if (!id || id.trim().length === 0) {
      throw new InvalidEntityIdError();
    }
    return new EntityId(id);
  }

  equals(other: EntityId): boolean {
    return this.value === other.value;
  }
}
