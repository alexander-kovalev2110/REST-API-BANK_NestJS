import { Customer } from '../../../domain/customer/Customer';

export class DeleteTransactionCommand {
  constructor(
    public readonly customer: Customer,
    public readonly transactionId: number,
  ) {}
}
