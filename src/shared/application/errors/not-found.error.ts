/**
 * Generic not-found error used by use cases.
 */
import { ApplicationError } from "./application-error.js";

export class NotFoundError extends ApplicationError {
  constructor(resource: string, id: string) {
    super("NOT_FOUND", `${resource} '${id}' was not found.`, 404);
  }
}
