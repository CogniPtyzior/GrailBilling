/**
 * Composition root for the Reference Data bounded context.
 */
import { MongooseTaxRateReadRepository } from "../../contexts/reference-data/infrastructure/persistence/mongoose/repositories/mongoose-tax-rate-read.repository.js";
import { MongooseTaxRateRepository } from "../../contexts/reference-data/infrastructure/persistence/mongoose/repositories/mongoose-tax-rate.repository.js";
import { TaxRateController } from "../../contexts/reference-data/presentation/http/controllers/tax-rate.controller.js";
import { CreateTaxRateUseCase } from "../../contexts/reference-data/application/use-cases/commands/create-tax-rate.use-case.js";
import { GetTaxRateUseCase } from "../../contexts/reference-data/application/use-cases/queries/get-tax-rate.use-case.js";
import { ListTaxRatesUseCase } from "../../contexts/reference-data/application/use-cases/queries/list-tax-rates.use-case.js";

export function createReferenceDataContainer() {
  const repository = new MongooseTaxRateRepository();
  const readRepository = new MongooseTaxRateReadRepository();
  return {
    taxRateController: new TaxRateController(
      new CreateTaxRateUseCase(repository),
      new GetTaxRateUseCase(readRepository),
      new ListTaxRatesUseCase(readRepository)
    )
  };
}
