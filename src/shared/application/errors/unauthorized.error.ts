/**
 * Authentication failure returned when a caller cannot be identified.
 */
import { ApplicationError } from "./application-error.js";

export class UnauthorizedError extends ApplicationError {
  constructor(code = "UNAUTHORIZED", message = "Authentication is required.") {
    super(code, message, 401);
  }
}
