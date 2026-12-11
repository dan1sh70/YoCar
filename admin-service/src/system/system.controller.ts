import { Controller, Get, Post, Param, Body, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { SystemService } from './system.service';
import { discoverProject } from '../discovery';
import { listContainers, containerAction } from '../docker';
import { AdminHttpService, DownstreamService } from '../http/admin-http.service';

@Controller('api/v1/admin')
export class SystemController {
  constructor(
    private readonly systemService: SystemService,
    private readonly adminHttp: AdminHttpService,
  ) {}

  @Get('system/health')
  @UseGuards(AuthGuard('jwt'))
  async getSystemHealth() {
    const services = [
      { name: 'auth-service', service: DownstreamService.AUTH, port: 3001 },
      { name: 'user-service', service: DownstreamService.USER, port: 3002 },
      { name: 'bus-service', service: DownstreamService.BUS, port: 3003 },
      { name: 'hotel-service', service: DownstreamService.HOTEL, port: 3004 },
      { name: 'ride-service', service: DownstreamService.RIDE, port: 3005 },
      { name: 'payment-service', service: DownstreamService.PAYMENT, port: 3007 },
      { name: 'notification-service', service: DownstreamService.NOTIFICATION, port: 3009 },
      { name: 'driver-service', service: DownstreamService.DRIVER, port: 3011 },
      { name: 'package-service', service: DownstreamService.PACKAGE, port: 3012 },
      { name: 'adventure-service', service: DownstreamService.ADVENTURE, port: 3013 },
      { name: 'booking-service', service: DownstreamService.BOOKING, port: 3014 },
      { name: 'ai-planner-service', service: DownstreamService.AI_PLANNER, port: 3015 },
    ];

    const results = await Promise.allSettled(
      services.map(async (s) => {
        const pingResult = await this.adminHttp.ping(s.service);
        return {
          service: s.name,
          port: s.port,
          status: pingResult.status,
          latencyMs: pingResult.latencyMs,
        };
      }),
    );

    return results.map((r, index) => {
      if (r.status === 'fulfilled') {
        return r.value;
      }
      return {
        service: services[index].name,
        port: services[index].port,
        status: 'DOWN',
        latencyMs: 0,
      };
    });
  }

  @Get('discovery')
  getDiscovery() {
    return discoverProject();
  }

  @Get('docker/containers')
  async getContainers() {
    return await listContainers();
  }

  @Post('docker/:service/action')
  async performAction(
    @Param('service') service: string,
    @Body('action') action: string,
  ) {
    if (!['start', 'stop', 'restart'].includes(action)) {
      throw new Error('Invalid action. Must be start, stop or restart.');
    }
    const success = await containerAction(service, action as 'start' | 'stop' | 'restart');
    return { success };
  }
}
