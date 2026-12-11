import { Injectable, Logger, HttpException, HttpStatus } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';

export class AdminApiException extends HttpException {
  constructor(message: string, statusCode: number = HttpStatus.BAD_GATEWAY) {
    super({ success: false, statusCode, message }, statusCode);
  }
}

export enum DownstreamService {
  AUTH = 'AUTH',
  USER = 'USER',
  BUS = 'BUS',
  HOTEL = 'HOTEL',
  RIDE = 'RIDE',
  DRIVER = 'DRIVER',
  PACKAGE = 'PACKAGE',
  ADVENTURE = 'ADVENTURE',
  BOOKING = 'BOOKING',
  PAYMENT = 'PAYMENT',
  NOTIFICATION = 'NOTIFICATION',
  AI_PLANNER = 'AI_PLANNER',
}

@Injectable()
export class AdminHttpService {
  private readonly logger = new Logger(AdminHttpService.name);
  private readonly client: AxiosInstance;
  private readonly baseUrls: Record<DownstreamService, string>;
  private readonly internalSecret: string;

  constructor(private readonly configService: ConfigService) {
    this.internalSecret = this.configService.get<string>('INTERNAL_API_SECRET') || 'super-secret-internal-key';

    this.baseUrls = {
      [DownstreamService.AUTH]: this.configService.get<string>('AUTH_SERVICE_URL') || 'http://auth-service:3001',
      [DownstreamService.USER]: this.configService.get<string>('USER_SERVICE_URL') || 'http://user-service:3002',
      [DownstreamService.BUS]: this.configService.get<string>('BUS_SERVICE_URL') || 'http://bus-service:3003',
      [DownstreamService.HOTEL]: this.configService.get<string>('HOTEL_SERVICE_URL') || 'http://hotel-service:3004',
      [DownstreamService.RIDE]: this.configService.get<string>('RIDE_SERVICE_URL') || 'http://ride-service:3005',
      [DownstreamService.DRIVER]: this.configService.get<string>('DRIVER_SERVICE_URL') || 'http://driver-service:3011',
      [DownstreamService.PACKAGE]: this.configService.get<string>('PACKAGE_SERVICE_URL') || 'http://package-service:3012',
      [DownstreamService.ADVENTURE]: this.configService.get<string>('ADVENTURE_SERVICE_URL') || 'http://adventure-service:3013',
      [DownstreamService.BOOKING]: this.configService.get<string>('BOOKING_SERVICE_URL') || 'http://booking-service:3014',
      [DownstreamService.PAYMENT]: this.configService.get<string>('PAYMENT_SERVICE_URL') || 'http://payment-service:3007',
      [DownstreamService.NOTIFICATION]: this.configService.get<string>('NOTIFICATION_SERVICE_URL') || 'http://notification-service:3009',
      [DownstreamService.AI_PLANNER]: this.configService.get<string>('AI_PLANNER_SERVICE_URL') || 'http://ai-planner-service:3015',
    };

    this.client = axios.create({
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
        'x-internal-secret': this.internalSecret,
      },
    });

    this.client.interceptors.response.use(
      (response: AxiosResponse) => response,
      (error: any) => {
        const status = error.response?.status || HttpStatus.BAD_GATEWAY;
        const msg =
          error.response?.data?.message ||
          error.response?.data?.error ||
          error.message ||
          'Downstream service error';
        const formattedMsg = Array.isArray(msg) ? msg.join(', ') : String(msg);
        return Promise.reject(new AdminApiException(formattedMsg, status));
      },
    );
  }

  getBaseUrl(service: DownstreamService): string {
    return this.baseUrls[service];
  }

  async get<T = any>(service: DownstreamService, path: string, config?: AxiosRequestConfig): Promise<T> {
    const url = `${this.baseUrls[service]}${path}`;
    try {
      const res = await this.client.get<T>(url, config);
      return res.data;
    } catch (err: any) {
      if (err instanceof AdminApiException) throw err;
      throw new AdminApiException(err.message || 'Downstream GET failure', HttpStatus.BAD_GATEWAY);
    }
  }

  async post<T = any>(service: DownstreamService, path: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const url = `${this.baseUrls[service]}${path}`;
    try {
      const res = await this.client.post<T>(url, data, config);
      return res.data;
    } catch (err: any) {
      if (err instanceof AdminApiException) throw err;
      throw new AdminApiException(err.message || 'Downstream POST failure', HttpStatus.BAD_GATEWAY);
    }
  }

  async put<T = any>(service: DownstreamService, path: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const url = `${this.baseUrls[service]}${path}`;
    try {
      const res = await this.client.put<T>(url, data, config);
      return res.data;
    } catch (err: any) {
      if (err instanceof AdminApiException) throw err;
      throw new AdminApiException(err.message || 'Downstream PUT failure', HttpStatus.BAD_GATEWAY);
    }
  }

  async patch<T = any>(service: DownstreamService, path: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const url = `${this.baseUrls[service]}${path}`;
    try {
      const res = await this.client.patch<T>(url, data, config);
      return res.data;
    } catch (err: any) {
      if (err instanceof AdminApiException) throw err;
      throw new AdminApiException(err.message || 'Downstream PATCH failure', HttpStatus.BAD_GATEWAY);
    }
  }

  async delete<T = any>(service: DownstreamService, path: string, config?: AxiosRequestConfig): Promise<T> {
    const url = `${this.baseUrls[service]}${path}`;
    try {
      const res = await this.client.delete<T>(url, config);
      return res.data;
    } catch (err: any) {
      if (err instanceof AdminApiException) throw err;
      throw new AdminApiException(err.message || 'Downstream DELETE failure', HttpStatus.BAD_GATEWAY);
    }
  }

  async ping(service: DownstreamService): Promise<{ status: 'UP' | 'DOWN'; latencyMs: number }> {
    const url = this.baseUrls[service];
    const start = Date.now();
    try {
      await axios.get(url, {
        timeout: 4000,
        headers: { 'x-internal-secret': this.internalSecret },
        validateStatus: () => true, // Any status response means node is reachable
      });
      return { status: 'UP', latencyMs: Date.now() - start };
    } catch {
      return { status: 'DOWN', latencyMs: Date.now() - start };
    }
  }
}
