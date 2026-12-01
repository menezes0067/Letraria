import { Inject, Injectable, NotFoundException } from '@nestjs/common';

import { AuditLogRequestDto } from '../dtos/auditlog.request.dto.js';
import { AuditLogResponseDto } from '../dtos/auditlog.response.dto.js';
import { AuditLogMapper } from '../mappers/auditlog.mapper.js';
import {
  AUDIT_LOG_REPOSITORY,
  type IAuditLogRepository,
} from '../repository/iauditlog.repository.js';

@Injectable()
export class AuditLogService {
  constructor(
    @Inject(AUDIT_LOG_REPOSITORY)
    private readonly auditLogRepository: IAuditLogRepository,
  ) {}

  async create(data: AuditLogRequestDto): Promise<AuditLogResponseDto> {
    const log = await this.auditLogRepository.create({
      action: data.action,
      entityType: data.entityType,
      entityId: data.entityId,
      actorId: data.actorId ?? null,
      metadata: data.metadata ?? null,
    });

    return AuditLogMapper.toResponse(log);
  }

  async findAll(): Promise<AuditLogResponseDto[]> {
    const logs = await this.auditLogRepository.findAll();
    return logs.map((log) => AuditLogMapper.toResponse(log));
  }

  async findById(id: string): Promise<AuditLogResponseDto> {
    const log = await this.auditLogRepository.findById(id);

    if (!log) {
      throw new NotFoundException(`Audit log ${id} not found`);
    }

    return AuditLogMapper.toResponse(log);
  }
}
