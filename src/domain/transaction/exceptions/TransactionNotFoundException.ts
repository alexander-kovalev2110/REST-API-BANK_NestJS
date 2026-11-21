import { DomainException } from '../../shared/DomainException';

export class TransactionNotFoundException extends DomainException {
  public readonly statusCode = 404;

  constructor(id?: number | string) {
    super('Transaction not found.');
    void id;
  }
}
