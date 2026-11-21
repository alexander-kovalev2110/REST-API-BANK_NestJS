import {
  Controller,
  Post,
  Patch,
  Delete,
  Get,
  Body,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
  ParseIntPipe,
} from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { JwtAuthGuard } from '../guards/JwtAuthGuard';
import { CurrentUser } from '../decorators/CurrentUser';
import { Customer } from '../../domain/customer/Customer';
import { AmountTransactionRequest } from '../DTO/AmountTransactionRequest';
import { FilterTransactionRequestDto } from '../DTO/FilterTransactionRequestDto';
import { CreateTransactionCommand } from '../../application/transaction/command/CreateTransactionCommand';
import { UpdateTransactionCommand } from '../../application/transaction/command/UpdateTransactionCommand';
import { DeleteTransactionCommand } from '../../application/transaction/command/DeleteTransactionCommand';
import { GetTransactionQuery } from '../../application/transaction/query/GetTransactionQuery';
import { GetTransactionListQuery } from '../../application/transaction/query/GetTransactionListQuery';
import { TransactionView } from '../../application/transaction/DTO/TransactionView';
import { TransactionListView } from '../../application/transaction/DTO/TransactionListView';

@Controller('transactions')
@UseGuards(JwtAuthGuard)
export class TransactionController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(
    @CurrentUser() customer: Customer,
    @Body() dto: AmountTransactionRequest,
  ): Promise<TransactionView> {
    return this.commandBus.execute<CreateTransactionCommand, TransactionView>(
      new CreateTransactionCommand(customer, dto.amount),
    );
  }

  @Patch(':transactionId')
  @HttpCode(HttpStatus.OK)
  async update(
    @CurrentUser() customer: Customer,
    @Param('transactionId', ParseIntPipe) transactionId: number,
    @Body() dto: AmountTransactionRequest,
  ): Promise<TransactionListView> {
    return this.commandBus.execute<
      UpdateTransactionCommand,
      TransactionListView
    >(new UpdateTransactionCommand(customer, transactionId, dto.amount));
  }

  @Delete(':transactionId')
  @HttpCode(HttpStatus.OK)
  async delete(
    @CurrentUser() customer: Customer,
    @Param('transactionId', ParseIntPipe) transactionId: number,
  ): Promise<TransactionListView> {
    return this.commandBus.execute<
      DeleteTransactionCommand,
      TransactionListView
    >(new DeleteTransactionCommand(customer, transactionId));
  }

  @Get(':transactionId')
  @HttpCode(HttpStatus.OK)
  async getOne(
    @CurrentUser() customer: Customer,
    @Param('transactionId', ParseIntPipe) transactionId: number,
  ): Promise<TransactionListView> {
    return this.queryBus.execute<GetTransactionQuery, TransactionListView>(
      new GetTransactionQuery(customer, transactionId),
    );
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  async getList(
    @CurrentUser() customer: Customer,
    @Query() query: FilterTransactionRequestDto,
  ): Promise<TransactionListView> {
    const parsedDate = query.date ? new Date(query.date) : null;
    return this.queryBus.execute<GetTransactionListQuery, TransactionListView>(
      new GetTransactionListQuery(
        customer,
        query.amount !== undefined && query.amount !== null
          ? query.amount
          : null,
        parsedDate,
        query.page || 1,
        query.limit || 10,
      ),
    );
  }
}
