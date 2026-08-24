import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { PrismaModule } from './infrastructure/database/prisma.module';
import { CustomerController } from './api/controllers/customer.controller';
import { RegisterCustomerHandler } from './application/customer/command/RegisterCustomerHandler';
import { LoginCustomerHandler } from './application/customer/command/LoginCustomerHandler';
import { PrismaCustomerRepository } from './infrastructure/persistence/PrismaCustomerRepository';
import { BcryptPasswordHasher } from './infrastructure/security/BcryptPasswordHasher';
import { JWTTokenService } from './infrastructure/security/JWTTokenService';

@Module({
  imports: [CqrsModule, PrismaModule],
  controllers: [CustomerController],
  providers: [
    RegisterCustomerHandler,
    LoginCustomerHandler,
    {
      provide: 'CustomerRepository',
      useClass: PrismaCustomerRepository,
    },
    {
      provide: 'PasswordHasher',
      useClass: BcryptPasswordHasher,
    },
    {
      provide: 'TokenService',
      useClass: JWTTokenService,
    },
  ],
  exports: [
    'CustomerRepository',
    'PasswordHasher',
    'TokenService',
  ],
})
export class CustomerModule {}
