import {
  Controller,
  All,
  Req,
  Res,
  Param,
  UseGuards,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import * as express from 'express';
import { AdminHttpService, DownstreamService } from '../http/admin-http.service';

@Controller('api/v1/admin/proxy')
@UseGuards(AuthGuard('jwt'))
export class ProxyController {
  private readonly logger = new Logger(ProxyController.name);

  constructor(private readonly adminHttp: AdminHttpService) {}

  private resolveService(serviceKey: string): DownstreamService | null {
    const key = serviceKey.toUpperCase();
    switch (key) {
      case 'HOTEL':
      case 'HOTELS':
        return DownstreamService.HOTEL;
      case 'PACKAGE':
      case 'PACKAGES':
        return DownstreamService.PACKAGE;
      case 'ADVENTURE':
      case 'ADVENTURES':
        return DownstreamService.ADVENTURE;
      case 'BUS':
      case 'BUSES':
        return DownstreamService.BUS;
      case 'RIDE':
      case 'RIDES':
        return DownstreamService.RIDE;
      case 'DRIVER':
      case 'DRIVERS':
        return DownstreamService.DRIVER;
      case 'USER':
      case 'USERS':
        return DownstreamService.USER;
      case 'PAYMENT':
      case 'PAYMENTS':
        return DownstreamService.PAYMENT;
      case 'BOOKING':
      case 'BOOKINGS':
        return DownstreamService.BOOKING;
      default:
        return null;
    }
  }

  @All([':service', ':service/*path'])
  async proxyAll(
    @Param('service') serviceParam: string,
    @Req() req: express.Request,
    @Res() res: express.Response,
  ) {
    const downstream = this.resolveService(serviceParam);
    if (!downstream) {
      return res.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        message: `Unknown target downstream service: ${serviceParam}`,
      });
    }

    // Extract path after /proxy/:service (strip existing query string from originalUrl to prevent duplicate query params)
    const prefix = `/api/v1/admin/proxy/${serviceParam}`;
    const rawTarget = req.originalUrl.replace(prefix, '') || '/';
    const targetPath = rawTarget.split('?')[0] || '/';

    try {
      let result: any;
      const config = {
        params: req.query,
      };

      const method = req.method.toUpperCase();
      if (method === 'GET') {
        result = await this.adminHttp.get(downstream, targetPath, config);
      } else if (method === 'POST') {
        result = await this.adminHttp.post(downstream, targetPath, req.body, config);
      } else if (method === 'PUT') {
        result = await this.adminHttp.put(downstream, targetPath, req.body, config);
      } else if (method === 'PATCH') {
        result = await this.adminHttp.patch(downstream, targetPath, req.body, config);
      } else if (method === 'DELETE') {
        result = await this.adminHttp.delete(downstream, targetPath, config);
      } else {
        return res.status(HttpStatus.METHOD_NOT_ALLOWED).json({
          success: false,
          message: `Method ${method} not supported by proxy`,
        });
      }

      return res.status(HttpStatus.OK).json(result);
    } catch (err: any) {
      this.logger.error(`Proxy forwarding to [${downstream}] ${targetPath} failed: ${err.message}`);
      const status = err.response?.status || err.status || HttpStatus.BAD_GATEWAY;
      const errorData = err.response?.data || { success: false, message: err.message };
      return res.status(status).json(errorData);
    }
  }
}
