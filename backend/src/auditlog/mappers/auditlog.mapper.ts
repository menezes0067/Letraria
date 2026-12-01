import { AuditLog } from '../auditlog.entity.js';
import { AuditLogResponseDto } from '../dtos/auditlog.response.dto.js';

export class AuditLogMapper {
  static toResponse(log: AuditLog): AuditLogResponseDto {
    return new AuditLogResponseDto({
      id: log.id,
      action: log.action,
      entityType: log.entityType,
      entityId: log.entityId,
      actorId: log.actorId,
      metadata: log.metadata,
      at: log.at,
    });
  }
}
