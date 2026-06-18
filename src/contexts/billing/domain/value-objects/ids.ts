/**
 * Billing identifier value objects wrap raw strings with domain semantics.
 */
import { EntityId } from "../../../../shared/domain/value-objects/entity-id.vo.js";

export class InvoiceId extends EntityId {
  static create(value?: string): InvoiceId {
    return new InvoiceId(EntityId.create(value).value);
  }
}

export class InvoiceLineId extends EntityId {
  static create(value?: string): InvoiceLineId {
    return new InvoiceLineId(EntityId.create(value).value);
  }
}

export class PaymentId extends EntityId {
  static create(value?: string): PaymentId {
    return new PaymentId(EntityId.create(value).value);
  }
}

export class CreditNoteId extends EntityId {
  static create(value?: string): CreditNoteId {
    return new CreditNoteId(EntityId.create(value).value);
  }
}

export class CustomerId extends EntityId {
  static create(value?: string): CustomerId {
    return new CustomerId(EntityId.create(value).value);
  }
}

export class CompanyId extends EntityId {
  static create(value?: string): CompanyId {
    return new CompanyId(EntityId.create(value).value);
  }
}

export class ProductId extends EntityId {
  static create(value?: string): ProductId {
    return new ProductId(EntityId.create(value).value);
  }
}
