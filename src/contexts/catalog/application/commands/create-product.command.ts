/**
 * Application command for creating catalog products used as invoice line input.
 */
export type CreateProductCommand = {
  id?: string;
  name: string;
  description?: string;
  unitPrice: number;
  currency?: "EUR";
  defaultTaxRateId?: string;
  active?: boolean;
};
