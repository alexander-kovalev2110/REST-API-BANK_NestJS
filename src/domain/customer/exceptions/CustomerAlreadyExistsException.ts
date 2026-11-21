import { DomainException } from '../../shared/DomainException';

export class CustomerAlreadyExistsException extends DomainException {
  public readonly statusCode = 409;

  constructor(username?: string) {
    super('Customer already exists.');
    void username;
  }
}
