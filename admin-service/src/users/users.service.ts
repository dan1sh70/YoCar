import { Injectable } from '@nestjs/common';
import { AdminHttpService, DownstreamService } from '../http/admin-http.service';

@Injectable()
export class UsersService {
  constructor(private adminHttp: AdminHttpService) {}

  async getUsers() {
    return this.adminHttp.get(DownstreamService.USER, '/api/v1/user/internal/all');
  }

  async resetPassword(id: string) {
    return this.adminHttp.post(DownstreamService.USER, `/api/v1/user/internal/${id}/reset-password`, {});
  }

  async banUser(id: string) {
    return this.adminHttp.post(DownstreamService.USER, `/api/v1/user/internal/${id}/ban`, {});
  }
}
