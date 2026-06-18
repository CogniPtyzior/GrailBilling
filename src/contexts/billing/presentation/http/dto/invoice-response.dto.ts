/**
 * HTTP response DTOs for Billing invoice endpoints.
 */
export type InvoiceLineResponseDto = {
  id: string;
  label: string;
  quantity: number;
  unitPrice: number;
  taxRate: number;
  totalExcludingTax: number;
  totalTax: number;
  totalIncludingTax: number;
};

export type InvoiceResponseDto = {
  id: string;
  reference?: string;
  status: string;
  paymentStatus: string;
  creditStatus: string;
  customerId: string;
  companyId: string;
  customerSnapshot?: {
    customerId: string;
    name: string;
    email?: string;
    billingAddress: {
      line1: string;
      postalCode: string;
      city: string;
      country: string;
    };
  };
  companySnapshot?: {
    companyId: string;
    name: string;
    legalName: string;
    vatNumber?: string;
    address: {
      line1: string;
      postalCode: string;
      city: string;
      country: string;
    };
  };
  legalSnapshot?: { mentions: string[] };
  description?: string;
  lines: InvoiceLineResponseDto[];
  totals: {
    excludingTax: number;
    tax: number;
    includingTax: number;
  };
  issuedAt?: string;
  createdAt: string;
  updatedAt: string;
};

export type ListInvoicesResponseDto = InvoiceResponseDto[];
