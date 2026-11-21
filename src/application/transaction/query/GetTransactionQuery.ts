import { Customer } from '../../../domain/customer/Customer';

export class GetTransactionQuery {
  constructor(
    public readonly customer: Customer,
    public readonly transactionId: number,
  ) {}
}
