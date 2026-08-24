import { DomainException } from "../../shared/DomainException";

export class CustomerAlreadyExistsException extends DomainException {
  public readonly statusCode = 400;

  constructor(username: string) {
    super(`Customer with name "${username}" already exists.`);
  }
}
