/**
 * Status enums are intentionally split by business dimension.
 */
export enum InvoiceStatus {
  Draft = "draft",
  Issued = "issued"
}

export enum InvoicePaymentStatus {
  Unpaid = "unpaid",
  PartiallyPaid = "partially_paid",
  Paid = "paid"
}

export enum InvoiceCreditStatus {
  None = "none",
  PartiallyCredited = "partially_credited",
  FullyCredited = "fully_credited"
}

export enum PaymentStatus {
  Pending = "pending",
  Succeeded = "succeeded",
  Failed = "failed",
  Cancelled = "cancelled"
}

export enum PaymentMethod {
  BankTransfer = "bank_transfer",
  Card = "card",
  Cash = "cash",
  Other = "other"
}

export enum CreditNoteStatus {
  Draft = "draft",
  Issued = "issued"
}
