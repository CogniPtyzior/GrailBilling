/**
 * Generic conflict error used by use cases.
 */
import { ApplicationError } from "./application-error.js";

export class ConflictError extends ApplicationError {
  constructor(code: string, message: string) {
    super(code, message, 409);
  }
}
