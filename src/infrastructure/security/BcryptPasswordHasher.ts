import { Injectable } from '@nestjs/common';
import { PasswordHasher } from "../../application/customer/service/PasswordHasher";
import { Customer } from "../../domain/customer/Customer";
import * as bcrypt from "bcryptjs";

@Injectable()
export class BcryptPasswordHasher implements PasswordHasher {
  public async hash(password: string): Promise<string> {
    return bcrypt.hash(password, 10);
  }

  public async isValid(customer: Customer, password: string): Promise<boolean> {
    const hash = customer.getPassword();
    if (!hash) return false;

    // Replace PHP's $2y$ blowfish prefix with $2a$ if needed, but bcryptjs supports $2y$ natively as well.
    const normalizedHash = hash.replace(/^\$2y\$/, "$2a$");
    return bcrypt.compare(password, normalizedHash);
  }
}
