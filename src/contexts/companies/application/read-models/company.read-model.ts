/**
 * Query-side Company shape returned by application use cases.
 *
 * It is stable for consumers but does not expose Mongoose documents.
 */
export type CompanyReadModel = {
  id: string;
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
  createdAt: string;
  updatedAt: string;
};
