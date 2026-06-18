/**
 * Invoice references are immutable business identifiers visible to customers.
 */
import { DomainError } from "../../../../shared/domain/errors/domain-error.js";

export class InvalidInvoiceReferenceError extends DomainError {
  constructor() {
    super("INVALID_INVOICE_REFERENCE", "Invoice reference format is invalid.");
  }
}

export class InvoiceReference {
  private constructor(public readonly value: string) {}

  static create(value: string): InvoiceReference {
    if (!/^INV-\d{4}-\d{4}$/.test(value)) throw new InvalidInvoiceReferenceError();
    return new InvoiceReference(value);
  }
}

export class CreditNoteReference {
  private constructor(public readonly value: string) {}

  static create(value: string): CreditNoteReference {
    if (!/^CN-\d{4}-\d{4}$/.test(value)) throw new InvalidInvoiceReferenceError();
    return new CreditNoteReference(value);
  }
}
