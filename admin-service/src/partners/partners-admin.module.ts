import { Module } from '@nestjs/common';
import { PartnersAdminController } from './partners-admin.controller';

@Module({
  controllers: [PartnersAdminController],
})
export class PartnersAdminModule {}
