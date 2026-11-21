import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  Inject,
} from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { RegisterRequest } from '../DTO/RegisterRequest';
import { LoginRequest } from '../DTO/LoginRequest';
import { RegisterCustomerCommand } from '../../application/customer/command/RegisterCustomerCommand';
import { LoginCustomerCommand } from '../../application/customer/command/LoginCustomerCommand';
import type { TokenService } from '../../application/customer/service/TokenService';
import { AuthView } from '../../application/customer/DTO/AuthView';
import { Customer } from '../../domain/customer/Customer';

@Controller('customers')
export class CustomerController {
  constructor(
    private readonly commandBus: CommandBus,
    @Inject('TokenService')
    private readonly tokenService: TokenService,
  ) {}

  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  async register(@Body() dto: RegisterRequest): Promise<AuthView> {
    const customer = await this.commandBus.execute<
      RegisterCustomerCommand,
      Customer
    >(new RegisterCustomerCommand(dto.name, dto.password));
    const token = this.tokenService.createToken(customer);
    return new AuthView(token);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() dto: LoginRequest): Promise<AuthView> {
    const customer = await this.commandBus.execute<
      LoginCustomerCommand,
      Customer
    >(new LoginCustomerCommand(dto.name, dto.password));
    const token = this.tokenService.createToken(customer);
    return new AuthView(token);
  }
}
