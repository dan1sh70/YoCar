import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ProxyController } from './proxy/proxy.controller';
import { AdminHttpModule } from './http/admin-http.module';
import { SystemModule } from './system/system.module';
import { VendorsModule } from './vendors/vendors.module';
import { SubscriptionsModule } from './subscriptions/subscriptions.module';
import { PayoutsModule } from './payouts/payouts.module';
import { ApiKeysModule } from './api-keys/api-keys.module';
import { SeoModule } from './seo/seo.module';
import { SalesModule } from './sales/sales.module';
import { AuthModule } from './auth/auth.module';
import { AdminsModule } from './admins/admins.module';
import { RolesModule } from './roles/roles.module';
import { AuditLogsModule } from './audit-logs/audit-logs.module';
import { ApprovalsModule } from './approvals/approvals.module';
import { SchedulesModule } from './schedules/schedules.module';
import { BookingsModule } from './bookings/bookings.module';
import { UsersModule } from './users/users.module';
import { PaymentsModule } from './payments/payments.module';
import { ContentModule } from './content/content.module';
import { DriversAdminModule } from './drivers/drivers-admin.module';
import { PartnersAdminModule } from './partners/partners-admin.module';
import { RidesAdminModule } from './rides/rides-admin.module';
import { TransactionsAdminModule } from './transactions/transactions-admin.module';
import { AnalyticsAdminModule } from './analytics/analytics-admin.module';
import { NotificationsAdminModule } from './notifications/notifications-admin.module';
import { SupportModule } from './support/support.module';
import databaseConfig from './config/database.config';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [databaseConfig],
    }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        ...configService.get('database'),
      }),
    }),
    AdminHttpModule,
    SystemModule,
    VendorsModule,
    SubscriptionsModule,
    PayoutsModule,
    ApiKeysModule,
    SeoModule,
    SalesModule,
    AuthModule,
    AdminsModule,
    RolesModule,
    AuditLogsModule,
    ApprovalsModule,
    SchedulesModule,
    BookingsModule,
    UsersModule,
    PaymentsModule,
    ContentModule,
    DriversAdminModule,
    PartnersAdminModule,
    RidesAdminModule,
    TransactionsAdminModule,
    AnalyticsAdminModule,
    NotificationsAdminModule,
    SupportModule,
  ],
  controllers: [AppController, ProxyController],
  providers: [AppService],
})
export class AppModule {}
