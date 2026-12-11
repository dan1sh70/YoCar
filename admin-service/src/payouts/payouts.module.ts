import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PayoutsAdminController } from './payouts.controller';
import { PayoutsService } from './payouts.service';
import { Payout } from './entities/payout.entity';
import { AuditLogsModule } from '../audit-logs/audit-logs.module';

@Module({
  imports: [TypeOrmModule.forFeature([Payout]), AuditLogsModule],
  controllers: [PayoutsAdminController],
  providers: [PayoutsService],
  exports: [PayoutsService],
})
export class PayoutsModule {}
