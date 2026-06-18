/**
 * Command expressing the user intention to register a successful payment.
 */
export type RegisterPaymentCommand = {
  invoiceId: string;
  amount: number;
  currency?: string;
  method: "bank_transfer" | "card" | "cash" | "other";
  paidAt?: Date;
  externalReference?: string;
};
