import { Customer } from "../../../domain/customer/Customer";

export class CreateTransactionCommand {
  constructor(
    public readonly customer: Customer,
    public readonly amount: number,
  ) {}
}
