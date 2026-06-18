/**
 * Query-side Product shape optimized for API reads.
 */
export type ProductReadModel = {
  id: string;
  name: string;
  description?: string;
  unitPrice: number;
  currency: "EUR";
  defaultTaxRateId?: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
};
