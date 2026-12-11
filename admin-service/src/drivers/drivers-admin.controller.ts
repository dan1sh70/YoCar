import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AdminHttpService, DownstreamService } from '../http/admin-http.service';

@Controller('api/v1/admin/drivers')
@UseGuards(AuthGuard('jwt'))
export class DriversAdminController {
  constructor(private readonly adminHttp: AdminHttpService) {}

  @Get()
  async getDrivers(
    @Query('status') status?: string,
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '20',
  ) {
    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 20;

    try {
      const res = await this.adminHttp.get(DownstreamService.DRIVER, '/api/v1/driver/admin/list', {
        params: { status, page: pageNum, limit: limitNum },
      });
      const items = res.data || res.items || (Array.isArray(res) ? res : []);
      const total = res.total ?? items.length;
      return { data: items, total, page: pageNum, limit: limitNum };
    } catch {
      return { data: [], total: 0, page: pageNum, limit: limitNum };
    }
  }

  @Get(':id')
  async getDriverDetail(@Param('id') id: string) {
    let profile: any = null;
    let earnings: any = null;

    try {
      profile = await this.adminHttp.get(DownstreamService.DRIVER, `/api/v1/driver/admin/${id}`);
    } catch {}

    try {
      earnings = await this.adminHttp.get(DownstreamService.DRIVER, `/api/v1/driver/admin/${id}/earnings`);
    } catch {}

    return {
      ...(profile?.data || profile || { id, name: 'Driver' }),
      earnings: earnings?.data || earnings || { total_earnings: 0, net_payout: 0 },
    };
  }
}
