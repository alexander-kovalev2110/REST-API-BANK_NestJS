import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { PrismaModule } from './infrastructure/database/prisma.module';
import { CustomerModule } from './customer.module';
import { TransactionController } from './api/controllers/transaction.controller';
import { CreateTransactionHandler } from './application/transaction/command/CreateTransactionHandler';
import { UpdateTransactionHandler } from './application/transaction/command/UpdateTransactionHandler';
import { DeleteTransactionHandler } from './application/transaction/command/DeleteTransactionHandler';
import { GetTransactionHandler } from './application/transaction/query/GetTransactionHandler';
import { GetTransactionListHandler } from './application/transaction/query/GetTransactionListHandler';
import { PrismaTransactionRepository } from './infrastructure/persistence/PrismaTransactionRepository';
import { PrismaTransactionQuery } from './infrastructure/persistence/PrismaTransactionQuery';
import { PrismaTransactionListQuery } from './infrastructure/persistence/PrismaTransactionListQuery';

@Module({
  imports: [CqrsModule, PrismaModule, CustomerModule],
  controllers: [TransactionController],
  providers: [
    CreateTransactionHandler,
    UpdateTransactionHandler,
    DeleteTransactionHandler,
    GetTransactionHandler,
    GetTransactionListHandler,
    {
      provide: 'TransactionRepository',
      useClass: PrismaTransactionRepository,
    },
    {
      provide: 'TransactionQuery',
      useClass: PrismaTransactionQuery,
    },
    {
      provide: 'TransactionListQuery',
      useClass: PrismaTransactionListQuery,
    },
  ],
})
export class TransactionModule {}
