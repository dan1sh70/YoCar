import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AuditLogsService } from './audit-logs.service';

@Controller('api/v1/admin/audit-logs')
@UseGuards(AuthGuard('jwt'))
export class AuditLogsController {
  constructor(private readonly auditLogsService: AuditLogsService) {}

  @Get()
  async getLogs(
    @Query('adminId') adminId?: string,
    @Query('action') action?: string,
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '50',
  ) {
    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 50;
    const skip = (pageNum - 1) * limitNum;

    const [items, total] = await this.auditLogsService.getLogsWithFilters(skip, limitNum, adminId, action);
    return {
      data: items,
      total,
      page: pageNum,
      limit: limitNum,
    };
  }
}
