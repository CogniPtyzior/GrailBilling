/**
 * Mapper translating TaxRate domain entities to Mongo persistence documents.
 */
import { TaxRate } from "../../../../domain/entities/tax-rate.entity.js";

export class TaxRateMapper {
  /**
   * Serializes tax rate state for persistence.
   */
  static toPersistence(taxRate: TaxRate): Record<string, unknown> {
    return {
      _id: taxRate.id,
      name: taxRate.name,
      rate: taxRate.rate,
      country: taxRate.country,
      active: taxRate.active,
      createdAt: taxRate.createdAt,
      updatedAt: taxRate.updatedAt
    };
  }

  /**
   * Rehydrates TaxRate reference data from Mongo.
   */
  static toDomain(document: any): TaxRate {
    return TaxRate.restore({
      id: document._id,
      name: document.name,
      rate: document.rate,
      country: document.country,
      active: document.active,
      createdAt: document.createdAt,
      updatedAt: document.updatedAt
    });
  }
}
