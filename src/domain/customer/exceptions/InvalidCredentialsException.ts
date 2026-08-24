import { DomainException } from "../../shared/DomainException";

export class InvalidCredentialsException extends DomainException {
  public readonly statusCode = 400;

  constructor() {
    super("Invalid credentials.");
  }
}
