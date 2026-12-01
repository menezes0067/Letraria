import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AuditLog } from './auditlog.entity.js';
import { AuditLogController } from './controllers/auditlog.controller.js';
import { AUDIT_LOG_REPOSITORY } from './repository/iauditlog.repository.js';
import { AuditLogRepository } from './repository/auditlog.repository.js';
import { AuditLogService } from './service/auditlog.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([AuditLog])],
  controllers: [AuditLogController],
  providers: [
    AuditLogService,
    AuditLogRepository,
    {
      provide: AUDIT_LOG_REPOSITORY,
      useExisting: AuditLogRepository,
    },
  ],
  exports: [AuditLogService],
})
export class AuditLogModule {}
