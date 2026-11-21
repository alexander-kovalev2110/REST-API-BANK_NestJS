import { Injectable } from '@nestjs/common';
import { TokenService } from '../../application/customer/service/TokenService';
import { Customer } from '../../domain/customer/Customer';
import * as jwt from 'jsonwebtoken';

@Injectable()
export class JWTTokenService implements TokenService {
  private readonly secret: string;

  constructor() {
    this.secret = process.env.JWT_SECRET || 'secret123';
  }

  public createToken(customer: Customer): string {
    return jwt.sign(
      {
        username: customer.getName(),
        roles: ['ROLE_USER'],
      },
      this.secret,
      { expiresIn: '1h' },
    );
  }
}
