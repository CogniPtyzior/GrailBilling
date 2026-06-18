/**
 * Snapshots freeze external data when an invoice is issued.
 */
export type AddressSnapshot = {
  line1: string;
  postalCode: string;
  city: string;
  country: string;
};

export type CustomerSnapshot = {
  customerId: string;
  name: string;
  email?: string;
  billingAddress: AddressSnapshot;
};

export type CompanySnapshot = {
  companyId: string;
  name: string;
  legalName: string;
  vatNumber?: string;
  address: AddressSnapshot;
};

export type LegalSnapshot = {
  mentions: string[];
};
