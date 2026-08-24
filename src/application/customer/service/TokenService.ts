import { Customer } from "../../../domain/customer/Customer";

export interface TokenService {
  createToken(customer: Customer): string;
}
