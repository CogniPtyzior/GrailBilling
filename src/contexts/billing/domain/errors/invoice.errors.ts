/**
 * Billing-specific domain errors raised by Invoice aggregate rules.
 */
import { DomainError } from "../../../../shared/domain/errors/domain-error.js";

export class CannotEditIssuedInvoiceError extends DomainError {
  constructor() {
    super("CANNOT_EDIT_ISSUED_INVOICE", "Issued invoices cannot be edited.");
  }
}

export class InvoiceMustHaveLinesError extends DomainError {
  constructor() {
    super("INVOICE_MUST_HAVE_LINES", "Invoice must contain at least one line.");
  }
}

export class CannotDeleteNonDraftInvoiceError extends DomainError {
  constructor() {
    super("CANNOT_DELETE_NON_DRAFT_INVOICE", "Only draft invoices can be deleted.");
  }
}

export class MissingInvoiceSnapshotError extends DomainError {
  constructor() {
    super("MISSING_INVOICE_SNAPSHOT", "Issued invoices require customer, company and legal snapshots.");
  }
}
