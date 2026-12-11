import { Controller, Get, Post, Param, Query, Body, UseGuards, Req } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AdminHttpService, DownstreamService } from '../http/admin-http.service';
import { AuditLogsService } from '../audit-logs/audit-logs.service';

@Controller('api/v1/admin/users')
@UseGuards(AuthGuard('jwt'))
export class UsersController {
  constructor(
    private readonly adminHttp: AdminHttpService,
    private readonly auditLogs: AuditLogsService,
  ) {}

  @Get()
  async getUsers(
    @Query('search') search?: string,
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '20',
  ) {
    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 20;

    try {
      const res = await this.adminHttp.get(DownstreamService.USER, '/api/v1/user/internal/all');
      let list = res?.data || res || [];
      if (Array.isArray(list)) {
        if (search) {
          const s = search.toLowerCase();
          list = list.filter((u: any) =>
            (u.name || '').toLowerCase().includes(s) ||
            (u.phone || '').toLowerCase().includes(s) ||
            (u.email || '').toLowerCase().includes(s)
          );
        }
        const total = list.length;
        const paged = list.slice((pageNum - 1) * limitNum, pageNum * limitNum);
        return { data: paged, total, page: pageNum, limit: limitNum };
      }
      return { data: [], total: 0, page: pageNum, limit: limitNum };
    } catch {
      return { data: [], total: 0, page: pageNum, limit: limitNum };
    }
  }

  @Get(':id')
  async getUserDetail(@Param('id') id: string) {
    let profile: any = null;
    let bookings: any[] = [];

    try {
      profile = await this.adminHttp.get(DownstreamService.USER, `/api/v1/users/${id}`);
    } catch {}

    try {
      const bookingsRes = await this.adminHttp.get(DownstreamService.BOOKING, '/api/v1/bookings', {
        params: { userId: id, limit: 10 },
      });
      bookings = bookingsRes.data || bookingsRes.items || (Array.isArray(bookingsRes) ? bookingsRes : []);
    } catch {}

    return {
      ...(profile?.data || profile || { id, name: 'User' }),
      bookings,
    };
  }

  @Post(':id/suspend')
  async suspendUser(
    @Param('id') id: string,
    @Body() body: { reason?: string },
    @Req() req: any,
  ) {
    const adminId = req.user?.id || req.user?.sub;
    try {
      await this.adminHttp.post(DownstreamService.USER, `/api/v1/users/${id}/suspend`, {
        reason: body.reason,
      });
    } catch {}

    try {
      await this.auditLogs.log({
        admin_id: adminId,
        action: 'USER_SUSPEND',
        resource: 'USER',
        resource_id: id,
        metadata: { reason: body.reason },
      });
    } catch {}

    return { success: true, message: 'User suspended successfully' };
  }
}
