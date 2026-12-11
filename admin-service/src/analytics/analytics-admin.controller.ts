import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AdminHttpService, DownstreamService } from '../http/admin-http.service';
import { Vendor } from '../vendors/entities/vendor.entity';

@Controller('api/v1/admin/analytics')
@UseGuards(AuthGuard('jwt'))
export class AnalyticsAdminController {
  constructor(
    private readonly adminHttp: AdminHttpService,
    @InjectRepository(Vendor)
    private readonly vendorRepo: Repository<Vendor>,
  ) {}

  @Get('overview')
  async getOverview(@Query('period') period: string = '30d') {
    const [bookingsRes, paymentsRes, usersRes, vendorsCount] = await Promise.allSettled([
      this.adminHttp.get(DownstreamService.BOOKING, '/api/v1/bookings/internal/all'),
      this.adminHttp.get(DownstreamService.PAYMENT, '/api/v1/payment/admin/overview', { params: { period } }),
      this.adminHttp.get(DownstreamService.USER, '/api/v1/user/internal/all'),
      Promise.race([
        this.vendorRepo.count(),
        new Promise<number>((resolve) => setTimeout(() => resolve(0), 2000)),
      ]),
    ]);

    let allBookings: any[] = [];
    if (bookingsRes.status === 'fulfilled') {
      const bData = bookingsRes.value?.data || bookingsRes.value;
      if (Array.isArray(bData)) allBookings = bData;
    }

    const totalBookings = allBookings.length;
    let computedRevenue = 0;
    allBookings.forEach((b: any) => {
      const amt = Number(b.total_amount || b.totalAmount || 0);
      if (!isNaN(amt)) computedRevenue += amt;
    });

    const totalRevenue =
      paymentsRes.status === 'fulfilled' && paymentsRes.value?.totalRevenue
        ? Number(paymentsRes.value.totalRevenue)
        : computedRevenue;

    let totalUsers = 0;
    if (usersRes.status === 'fulfilled') {
      const uData = usersRes.value?.data || usersRes.value;
      totalUsers = Array.isArray(uData) ? uData.length : Number(uData?.total || 0);
    }

    const activeVendors =
      vendorsCount.status === 'fulfilled' ? vendorsCount.value : 0;

    // Calculate real dynamic growth by comparing current period vs previous period
    const now = new Date();
    const days = period === '7d' ? 7 : period === '90d' ? 90 : 30;
    const periodStart = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
    const prevPeriodStart = new Date(now.getTime() - days * 2 * 24 * 60 * 60 * 1000);

    let currentPeriodBookings = 0;
    let prevPeriodBookings = 0;
    let currentPeriodRevenue = 0;
    let prevPeriodRevenue = 0;

    allBookings.forEach((b: any) => {
      const bDate = new Date(b.created_at || b.createdAt || b.travel_date || now);
      const amt = Number(b.total_amount || b.totalAmount || 0);
      if (bDate >= periodStart) {
        currentPeriodBookings += 1;
        currentPeriodRevenue += amt;
      } else if (bDate >= prevPeriodStart) {
        prevPeriodBookings += 1;
        prevPeriodRevenue += amt;
      }
    });

    const calcGrowthStr = (curr: number, prev: number) => {
      if (prev === 0) return curr > 0 ? '+100%' : '0%';
      const diff = ((curr - prev) / prev) * 100;
      const sign = diff >= 0 ? '+' : '';
      return `${sign}${diff.toFixed(1)}%`;
    };

    return {
      period,
      totalBookings,
      totalRevenue,
      totalUsers,
      activeVendors,
      growth: {
        bookings: calcGrowthStr(currentPeriodBookings, prevPeriodBookings),
        revenue: calcGrowthStr(currentPeriodRevenue, prevPeriodRevenue),
        users: totalUsers > 0 ? '+100%' : '0%',
        vendors: activeVendors > 0 ? '+100%' : '0%',
      },
    };
  }

  @Get('revenue')
  async getRevenueSeries(
    @Query('period') period: string = '30d',
    @Query('vertical') vertical?: string,
  ) {
    try {
      const res = await this.adminHttp.get(DownstreamService.PAYMENT, '/api/v1/payment/admin/analytics/revenue', {
        params: { period, vertical },
      });
      if (res && (Array.isArray(res) || res.data)) {
        return res.data || res;
      }
    } catch {}

    // Aggregate from real bookings
    try {
      const res = await this.adminHttp.get(DownstreamService.BOOKING, '/api/v1/bookings/internal/all');
      const allBookings: any[] = res?.data || res || [];
      const serviceTotals: Record<string, number> = {
        BUS: 0,
        RIDE: 0,
        HOTEL: 0,
        PACKAGE: 0,
        ADVENTURE: 0,
      };

      if (Array.isArray(allBookings)) {
        for (const b of allBookings) {
          const type = (b.booking_type || b.bookingType || 'BUS').toUpperCase();
          const amt = Number(b.total_amount || b.totalAmount || 0);
          if (serviceTotals[type] !== undefined) {
            serviceTotals[type] += amt;
          } else {
            serviceTotals[type] = amt;
          }
        }
      }

      return [
        { service: 'Buses', amount: Number((serviceTotals.BUS / 100000).toFixed(2)), fill: '#0066FF' },
        { service: 'Cabs', amount: Number((serviceTotals.RIDE / 100000).toFixed(2)), fill: '#10B981' },
        { service: 'Hotels', amount: Number((serviceTotals.HOTEL / 100000).toFixed(2)), fill: '#8B5CF6' },
        { service: 'Packages', amount: Number((serviceTotals.PACKAGE / 100000).toFixed(2)), fill: '#F59E0B' },
        { service: 'Adventures', amount: Number((serviceTotals.ADVENTURE / 100000).toFixed(2)), fill: '#EC4899' },
      ];
    } catch {
      return [
        { service: 'Buses', amount: 0, fill: '#0066FF' },
        { service: 'Cabs', amount: 0, fill: '#10B981' },
        { service: 'Hotels', amount: 0, fill: '#8B5CF6' },
        { service: 'Packages', amount: 0, fill: '#F59E0B' },
        { service: 'Adventures', amount: 0, fill: '#EC4899' },
      ];
    }
  }

  @Get('bookings')
  async getBookingsSeries(@Query('period') period: string = '14d') {
    try {
      const res = await this.adminHttp.get(DownstreamService.BOOKING, '/api/v1/bookings/internal/all');
      const allBookings: any[] = res?.data || res || [];
      const days = period === '7d' ? 7 : period === '30d' ? 30 : 14;

      const seriesMap: Record<string, { date: string; buses: number; cabs: number; hotels: number }> = {};
      const now = new Date();
      for (let i = days - 1; i >= 0; i--) {
        const d = new Date(now);
        d.setDate(d.getDate() - i);
        const key = d.toISOString().split('T')[0];
        const dateStr = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        seriesMap[key] = { date: dateStr, buses: 0, cabs: 0, hotels: 0 };
      }

      if (Array.isArray(allBookings)) {
        for (const b of allBookings) {
          const createdAt = b.created_at || b.createdAt || b.travel_date;
          if (createdAt) {
            const dateKey = new Date(createdAt).toISOString().split('T')[0];
            if (seriesMap[dateKey]) {
              const type = (b.booking_type || b.bookingType || '').toUpperCase();
              if (type === 'BUS') seriesMap[dateKey].buses += 1;
              else if (type === 'RIDE' || type === 'CAB') seriesMap[dateKey].cabs += 1;
              else if (type === 'HOTEL') seriesMap[dateKey].hotels += 1;
            }
          }
        }
      }

      return Object.values(seriesMap);
    } catch {
      return [];
    }
  }

  @Get('top-destinations')
  async getTopDestinations() {
    try {
      const res = await this.adminHttp.get(DownstreamService.BOOKING, '/api/v1/bookings/internal/all');
      const allBookings: any[] = res?.data || res || [];
      const destinationCounts: Record<string, number> = {};

      if (Array.isArray(allBookings)) {
        for (const b of allBookings) {
          const dest = b.to_location || b.toLocation || b.city;
          if (dest && dest !== 'Unknown') {
            destinationCounts[dest] = (destinationCounts[dest] || 0) + 1;
          }
        }
      }

      const sorted = Object.entries(destinationCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5);

      const totalBookings = allBookings.length || 1;
      return sorted.map(([name, count], index) => {
        const percent = Math.round((count / totalBookings) * 100);
        return {
          rank: String(index + 1),
          name,
          bookings: `${count} Bookings`,
          percent: `${percent}%`,
          width: `w-[${Math.max(10, percent)}%]`,
        };
      });
    } catch {
      return [];
    }
  }
}

