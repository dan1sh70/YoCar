import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AdminHttpService, DownstreamService } from '../http/admin-http.service';

@Controller('api/v1/admin/rides')
@UseGuards(AuthGuard('jwt'))
export class RidesAdminController {
  constructor(private readonly adminHttp: AdminHttpService) {}

  @Get()
  async getRides(
    @Query('status') status?: string,
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '20',
  ) {
    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 20;

    try {
      const res = await this.adminHttp.get(DownstreamService.RIDE, '/api/v1/ride/admin/list', {
        params: { status, page: pageNum, limit: limitNum },
      });
      const items = res.data || res.items || (Array.isArray(res) ? res : []);
      const total = res.total ?? items.length;
      return { data: items, total, page: pageNum, limit: limitNum };
    } catch {
      return { data: [], total: 0, page: pageNum, limit: limitNum };
    }
  }

  @Get('live')
  async getLiveRides() {
    try {
      const res = await this.adminHttp.get(DownstreamService.RIDE, '/api/v1/ride/admin/live');
      const list = res.data || res.items || (Array.isArray(res) ? res : []);
      return { data: list };
    } catch {
      return { data: [] };
    }
  }
}
