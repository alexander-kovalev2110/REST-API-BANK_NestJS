import { DomainException } from "../../shared/DomainException";

export class TransactionNotFoundException extends DomainException {
  public readonly statusCode = 404;

  constructor(id: number) {
    super(`Transaction with ID ${id} not found.`);
  }
}
