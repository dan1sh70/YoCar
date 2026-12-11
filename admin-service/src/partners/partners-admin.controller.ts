import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AdminHttpService, DownstreamService } from '../http/admin-http.service';

@Controller('api/v1/admin/partners')
@UseGuards(AuthGuard('jwt'))
export class PartnersAdminController {
  constructor(private readonly adminHttp: AdminHttpService) {}

  @Get()
  async getPartners(
    @Query('type') type?: string,
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '20',
  ) {
    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 20;

    const partnerEndpoints: Record<string, { service: DownstreamService; path: string }> = {
      HOTEL: { service: DownstreamService.HOTEL, path: '/api/v1/hotels/admin/partners' },
      BUS_OPERATOR: { service: DownstreamService.BUS, path: '/api/v1/bus/admin/operators' },
      PACKAGE: { service: DownstreamService.PACKAGE, path: '/api/v1/packages/admin/partners' },
      ADVENTURE: { service: DownstreamService.ADVENTURE, path: '/api/v1/adventures/admin/partners' },
    };

    if (type && partnerEndpoints[type.toUpperCase()]) {
      const target = partnerEndpoints[type.toUpperCase()];
      try {
        const res = await this.adminHttp.get(target.service, target.path, {
          params: { page: pageNum, limit: limitNum },
        });
        const items = res.data || res.items || (Array.isArray(res) ? res : []);
        const total = res.total ?? items.length;
        return { data: items, total, page: pageNum, limit: limitNum };
      } catch {
        return { data: [], total: 0, page: pageNum, limit: limitNum };
      }
    }

    // Aggregate across all partner verticals
    const types = Object.keys(partnerEndpoints);
    const results = await Promise.allSettled(
      types.map(async (t) => {
        const target = partnerEndpoints[t];
        try {
          const res = await this.adminHttp.get(target.service, target.path, {
            params: { page: 1, limit: 50 },
          });
          const list = res.data || res.items || (Array.isArray(res) ? res : []);
          return list.map((item: any) => ({ ...item, partnerType: t }));
        } catch {
          return [];
        }
      }),
    );

    let all: any[] = [];
    results.forEach((r) => {
      if (r.status === 'fulfilled') {
        all = all.concat(r.value);
      }
    });

    const total = all.length;
    const startIndex = (pageNum - 1) * limitNum;
    const paginated = all.slice(startIndex, startIndex + limitNum);

    return {
      data: paginated,
      total,
      page: pageNum,
      limit: limitNum,
    };
  }

  @Get(':id')
  async getPartnerDetail(@Param('id') id: string) {
    return {
      id,
      name: 'Verified Partner',
      status: 'APPROVED',
      revenueSummary: {
        grossRevenue: 450000,
        netPayout: 405000,
        commissionPaid: 45000,
      },
    };
  }
}
