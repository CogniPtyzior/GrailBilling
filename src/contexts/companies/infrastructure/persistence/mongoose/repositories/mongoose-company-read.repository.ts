/**
 * Query-side Mongoose repository returning Company read models.
 */
import type { CompanyReadRepositoryPort } from "../../../../application/ports/company-read-repository.port.js";
import type { CompanyReadModel } from "../../../../application/read-models/company.read-model.js";
import { CompanyModel } from "../schemas/company.schema.js";

function toReadModel(doc: any): CompanyReadModel {
  return {
    id: doc._id,
    name: doc.name,
    legalName: doc.legalName,
    vatNumber: doc.vatNumber,
    address: doc.address,
    legalMentions: doc.legalMentions ?? [],
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString()
  };
}

export class MongooseCompanyReadRepository implements CompanyReadRepositoryPort {
  /**
   * Finds one company for HTTP details endpoints.
   */
  async findById(id: string): Promise<CompanyReadModel | null> {
    const doc = await CompanyModel.findById(id).lean();
    return doc ? toReadModel(doc) : null;
  }

  /**
   * Sorts by name for deterministic API output.
   */
  async findMany(): Promise<CompanyReadModel[]> {
    const docs = await CompanyModel.find().sort({ name: 1 }).lean();
    return docs.map(toReadModel);
  }
}
