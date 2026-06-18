/**
 * Application command for creating tax rate reference data.
 */
export type CreateTaxRateCommand = {
  id?: string;
  name: string;
  rate: number;
  country: string;
  active?: boolean;
};
