/**
 * Query-side TaxRate shape returned to adapters.
 */
export type TaxRateReadModel = {
  id: string;
  name: string;
  rate: number;
  country: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
};
