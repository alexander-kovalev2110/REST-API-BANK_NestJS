import { Module } from '@nestjs/common';
import { PrismaModule } from './infrastructure/database/prisma.module';
import { CustomerModule } from './customer.module';
import { TransactionModule } from './transaction.module';

@Module({
  imports: [PrismaModule, CustomerModule, TransactionModule],
})
export class AppModule {}
