import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditLog } from './entities/audit-log.entity';

@Injectable()
export class AuditLogsService {
  constructor(
    @InjectRepository(AuditLog)
    private readonly auditLogRepo: Repository<AuditLog>,
  ) {}

  async log(data: Partial<AuditLog>): Promise<void> {
    const logEntry = this.auditLogRepo.create(data);
    await this.auditLogRepo.save(logEntry);
  }

  async getLogs(skip: number = 0, take: number = 20): Promise<AuditLog[]> {
    return this.auditLogRepo.find({
      skip,
      take,
      order: { created_at: 'DESC' },
      relations: { admin: true },
    });
  }

  async getLogsWithFilters(
    skip: number = 0,
    take: number = 50,
    adminId?: string,
    action?: string,
  ): Promise<[AuditLog[], number]> {
    const query = this.auditLogRepo.createQueryBuilder('log')
      .leftJoinAndSelect('log.admin', 'admin')
      .orderBy('log.created_at', 'DESC')
      .skip(skip)
      .take(take);

    if (adminId) {
      query.andWhere('log.admin_id = :adminId', { adminId });
    }
    if (action) {
      query.andWhere('log.action ILIKE :action', { action: `%${action}%` });
    }

    return query.getManyAndCount();
  }
}
