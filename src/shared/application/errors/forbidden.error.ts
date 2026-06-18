/**
 * Authorization failure returned when an identified caller lacks privileges.
 */
import { ApplicationError } from "./application-error.js";

export class ForbiddenError extends ApplicationError {
  constructor(code = "FORBIDDEN", message = "The authenticated user is not allowed to perform this action.") {
    super(code, message, 403);
  }
}
