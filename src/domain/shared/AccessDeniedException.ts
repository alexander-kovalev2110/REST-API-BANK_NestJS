import { DomainException } from './DomainException';

export class AccessDeniedException extends DomainException {
  public readonly statusCode = 403;

  constructor(message: string = 'Access denied.') {
    super(message);
  }
}
