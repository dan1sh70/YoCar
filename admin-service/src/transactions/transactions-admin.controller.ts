import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AdminHttpService, DownstreamService } from '../http/admin-http.service';

@Controller('api/v1/admin/transactions')
@UseGuards(AuthGuard('jwt'))
export class TransactionsAdminController {
  constructor(private readonly adminHttp: AdminHttpService) {}

  @Get()
  async getTransactions(
    @Query('type') type?: string,
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '20',
  ) {
    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 20;

    try {
      const res = await this.adminHttp.get(DownstreamService.PAYMENT, '/api/v1/payment/admin/transactions', {
        params: { type, page: pageNum, limit: limitNum },
      });
      const items = res.data || res.items || (Array.isArray(res) ? res : []);
      const total = res.total ?? items.length;
      return { data: items, total, page: pageNum, limit: limitNum };
    } catch {
      return { data: [], total: 0, page: pageNum, limit: limitNum };
    }
  }
}
