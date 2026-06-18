/**
 * Application command for creating a customer billing profile.
 */
export type CreateCustomerCommand = {
  id?: string;
  name: string;
  email?: string;
  billingAddress: {
    line1: string;
    postalCode: string;
    city: string;
    country: string;
  };
};
