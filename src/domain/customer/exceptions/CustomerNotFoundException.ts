import { DomainException } from '../../shared/DomainException';

export class CustomerNotFoundException extends DomainException {
  public readonly statusCode = 404;

  constructor(message: string = 'Customer not found.') {
    super(message);
  }
}
