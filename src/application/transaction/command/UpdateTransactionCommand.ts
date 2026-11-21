import { Customer } from '../../../domain/customer/Customer';

export class UpdateTransactionCommand {
  constructor(
    public readonly customer: Customer,
    public readonly transactionId: number,
    public readonly amount: number,
  ) {}
}
