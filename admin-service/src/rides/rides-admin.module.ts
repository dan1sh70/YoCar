import { Module } from '@nestjs/common';
import { RidesAdminController } from './rides-admin.controller';

@Module({
  controllers: [RidesAdminController],
})
export class RidesAdminModule {}
