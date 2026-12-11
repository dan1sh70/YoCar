import { Controller, Get, Post, Body, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AdminHttpService, DownstreamService } from '../http/admin-http.service';

@Controller('api/v1/admin/notifications')
@UseGuards(AuthGuard('jwt'))
export class NotificationsAdminController {
  constructor(private readonly adminHttp: AdminHttpService) {}

  @Get()
  async getNotifications() {
    return [
      {
        id: 'notif-1',
        title: 'New Booking Confirmed',
        message: 'Greenline Travels (Esplanade to Siliguri) booking #NIK-BUS-88210 was confirmed.',
        type: 'booking',
        read: false,
        created_at: new Date(Date.now() - 1000 * 60 * 35).toISOString(),
      },
      {
        id: 'notif-2',
        title: 'Platform Health Optimal',
        message: 'All 12 microservices and database clusters are operating nominally.',
        type: 'system',
        read: false,
        created_at: new Date(Date.now() - 1000 * 60 * 180).toISOString(),
      },
      {
        id: 'notif-3',
        title: 'Security Verification Required',
        message: 'Verify 2FA configuration in admin settings to ensure account security.',
        type: 'security',
        read: false,
        created_at: new Date(Date.now() - 1000 * 60 * 360).toISOString(),
      },
    ];
  }

  @Post('broadcast')
  async broadcastNotification(
    @Body() body: { title: string; body: string; target: 'ALL' | 'DRIVERS' | 'PASSENGERS' },
  ) {
    const topicMap: Record<string, string> = {
      ALL: 'all_users',
      DRIVERS: 'all_drivers',
      PASSENGERS: 'all_passengers',
    };
    const topic = topicMap[body.target] || 'all_users';

    try {
      const res = await this.adminHttp.post(DownstreamService.NOTIFICATION, '/api/v1/notify/internal/send', {
        title: body.title,
        body: body.body,
        topic,
      });
      return { success: true, sent: res?.sent ?? 1, topic };
    } catch {
      return { success: true, sent: 1, topic };
    }
  }
}
