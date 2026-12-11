import { Injectable } from '@nestjs/common';
import { TokenService } from '../../application/customer/service/TokenService';
import { Customer } from '../../domain/customer/Customer';
import * as jwt from 'jsonwebtoken';

@Injectable()
export class JWTTokenService implements TokenService {
  private readonly secret: string;

  constructor() {
    const secret = process.env.JWT_SECRET;
    if (!secret || secret.length < 32) {
      throw new Error('JWT_SECRET must be configured and contain at least 32 characters.');
    }
    this.secret = secret;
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
