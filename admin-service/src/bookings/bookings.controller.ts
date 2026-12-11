import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AdminHttpService, DownstreamService } from '../http/admin-http.service';

@Controller('api/v1/admin/bookings')
@UseGuards(AuthGuard('jwt'))
export class BookingsController {
  constructor(private readonly adminHttp: AdminHttpService) {}

  @Get()
  async getBookings(
    @Query('type') type?: string,
    @Query('status') status?: string,
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '20',
    @Query('search') search?: string,
  ) {
    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 20;

    try {
      let res = await this.adminHttp.get(DownstreamService.BOOKING, '/api/v1/bookings/internal/all');
      let list = res?.data || res || [];
      if (Array.isArray(list)) {
        if (type && type !== 'ALL') {
          list = list.filter((b: any) => (b.booking_type || b.bookingType || '').toUpperCase() === type.toUpperCase());
        }
        if (status && status !== 'ALL') {
          list = list.filter((b: any) => (b.status || '').toUpperCase() === status.toUpperCase());
        }
        if (search) {
          const s = search.toLowerCase();
          list = list.filter((b: any) =>
            (b.booking_reference || b.bookingReference || '').toLowerCase().includes(s) ||
            (b.title || '').toLowerCase().includes(s) ||
            (b.customer_name || '').toLowerCase().includes(s) ||
            (b.from_location || '').toLowerCase().includes(s) ||
            (b.to_location || '').toLowerCase().includes(s)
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
  async getBookingDetail(@Param('id') id: string) {
    try {
      const res = await this.adminHttp.get(DownstreamService.BOOKING, `/api/v1/bookings/${id}`);
      return res.data || res;
    } catch (err: any) {
      return {
        id,
        booking_reference: `BK-${id.slice(0, 8).toUpperCase()}`,
        status: 'CONFIRMED',
        total_amount: 0,
        customer_name: 'Passenger',
        error: err.message,
      };
    }
  }
}
