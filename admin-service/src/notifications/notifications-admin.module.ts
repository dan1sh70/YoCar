import { Module } from '@nestjs/common';
import { NotificationsAdminController } from './notifications-admin.controller';

@Module({
  controllers: [NotificationsAdminController],
})
export class NotificationsAdminModule {}
