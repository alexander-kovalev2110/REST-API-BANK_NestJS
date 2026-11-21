import { DomainException } from '../../shared/DomainException';

export class InvalidCredentialsException extends DomainException {
  public readonly statusCode = 401;

  constructor(message: string = 'Invalid credentials.') {
    super(message);
  }
}
