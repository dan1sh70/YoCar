import { Module } from '@nestjs/common';
import { DriversAdminController } from './drivers-admin.controller';

@Module({
  controllers: [DriversAdminController],
})
export class DriversAdminModule {}
