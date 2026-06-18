/**
 * Invoice line is an entity child of Invoice and is not persisted alone.
 */
import { Money } from "../../../../shared/domain/value-objects/money.vo.js";
import { InvoiceLineId, ProductId } from "../value-objects/ids.js";
import { Quantity } from "../value-objects/quantity.vo.js";
import { TaxRate } from "../value-objects/tax-rate.vo.js";

export type InvoiceLineProps = {
  id?: InvoiceLineId;
  productId?: ProductId;
  label: string;
  description?: string;
  quantity: Quantity;
  unitPrice: Money;
  taxRate: TaxRate;
};

export type UpdateInvoiceLineProps = Partial<{
  label: string;
  description: string;
  quantity: Quantity;
  unitPrice: Money;
  taxRate: TaxRate;
}>;

export class InvoiceLine {
  private constructor(private props: Required<Omit<InvoiceLineProps, "productId" | "description">> & {
    productId?: ProductId;
    description?: string;
  }) {}

  static create(props: InvoiceLineProps): InvoiceLine {
    return new InvoiceLine({ ...props, id: props.id ?? InvoiceLineId.create() });
  }

  get id(): InvoiceLineId { return this.props.id; }
  get productId(): ProductId | undefined { return this.props.productId; }
  get label(): string { return this.props.label; }
  get description(): string | undefined { return this.props.description; }
  get quantity(): Quantity { return this.props.quantity; }
  get unitPrice(): Money { return this.props.unitPrice; }
  get taxRate(): TaxRate { return this.props.taxRate; }

  update(changes: UpdateInvoiceLineProps): void {
    this.props = { ...this.props, ...changes };
  }

  totalExcludingTax(): Money {
    return Money.create(this.unitPrice.amount * this.quantity.value, this.unitPrice.currency);
  }

  totalTax(): Money {
    const base = this.totalExcludingTax();
    return Money.create((base.amount * this.taxRate.value) / 100, base.currency);
  }

  totalIncludingTax(): Money {
    return this.totalExcludingTax().add(this.totalTax());
  }
}
