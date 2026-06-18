/**
 * Query-side Customer shape returned by application use cases.
 */
export type CustomerReadModel = {
  id: string;
  name: string;
  email?: string;
  billingAddress: {
    line1: string;
    postalCode: string;
    city: string;
    country: string;
  };
  createdAt: string;
  updatedAt: string;
};
