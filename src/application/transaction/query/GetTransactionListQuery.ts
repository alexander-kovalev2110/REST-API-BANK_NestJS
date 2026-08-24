import { Customer } from "../../../domain/customer/Customer";

export class GetTransactionListQuery {
  constructor(
    public readonly customer: Customer,
    public readonly amount: number | null,
    public readonly date: Date | null,
    public readonly page: number = 1,
    public readonly limit: number = 10,
  ) {}
}
