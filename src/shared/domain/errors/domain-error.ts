/**
 * Base class for pure business rule errors raised by domain objects.
 */
export abstract class DomainError extends Error {
  protected constructor(public readonly code: string, message: string) {
    super(message);
    this.name = new.target.name;
  }
}
