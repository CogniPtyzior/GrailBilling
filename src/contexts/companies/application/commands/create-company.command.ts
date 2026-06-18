/**
 * Application command for creating an issuing company.
 *
 * The command is independent from HTTP DTOs so another adapter could create
 * companies without reusing Express or Zod types.
 */
export type CreateCompanyCommand = {
  id?: string;
  name: string;
  legalName: string;
  vatNumber?: string;
  address: {
    line1: string;
    postalCode: string;
    city: string;
    country: string;
  };
  legalMentions: string[];
};
