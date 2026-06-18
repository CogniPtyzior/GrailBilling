/**
 * Command expressing the user intention to create a draft invoice.
 */
export type CreateInvoiceDraftCommand = {
  customerId: string;
  companyId: string;
  description?: string;
  lines: {
    productId?: string;
    label: string;
    description?: string;
    quantity: number;
    unitPrice: number;
    taxRate: number;
  }[];
};
