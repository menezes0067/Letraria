import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { AuditLog } from '../auditlog.entity.js';
import { IAuditLogRepository } from './iauditlog.repository.js';

@Injectable()
export class AuditLogRepository implements IAuditLogRepository {
  constructor(
    @InjectRepository(AuditLog)
    private readonly repository: Repository<AuditLog>,
  ) {}

  async create(log: Partial<AuditLog>): Promise<AuditLog> {
    const newLog = this.repository.create(log);
    return this.repository.save(newLog);
  }

  findAll(): Promise<AuditLog[]> {
    return this.repository.find({ order: { at: 'DESC' } });
  }

  findById(id: string): Promise<AuditLog | null> {
    return this.repository.findOneBy({ id });
  }
}
