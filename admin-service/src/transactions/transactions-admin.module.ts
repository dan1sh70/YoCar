import { Module } from '@nestjs/common';
import { TransactionsAdminController } from './transactions-admin.controller';

@Module({
  controllers: [TransactionsAdminController],
})
export class TransactionsAdminModule {}
