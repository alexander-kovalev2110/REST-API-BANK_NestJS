import {
  CanActivate,
  ExecutionContext,
  Inject,
  Injectable,
  HttpException,
  HttpStatus,
  InternalServerErrorException,
} from '@nestjs/common';
import * as jwt from 'jsonwebtoken';
import type { CustomerRepository } from '../../domain/customer/CustomerRepository';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    @Inject('CustomerRepository')
    private readonly customerRepository: CustomerRepository,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new HttpException(
        { error: 'JWT Token not found' },
        HttpStatus.UNAUTHORIZED,
      );
    }

    const token = authHeader.substring(7);
    const secret = process.env.JWT_SECRET;
    if (!secret || secret.length < 32) {
      throw new InternalServerErrorException('Server authentication is not configured.');
    }
    try {
      const decoded: any = jwt.verify(token, secret);
      const username = decoded.username;

      const customer = await this.customerRepository.findByName(username);
      if (!customer) {
        throw new HttpException(
          { error: 'User not found.' },
          HttpStatus.UNAUTHORIZED,
        );
      }

      request.user = customer;
      return true;
    } catch (err) {
      throw new HttpException(
        { error: 'Invalid JWT Token' },
        HttpStatus.UNAUTHORIZED,
      );
    }
  }
}
