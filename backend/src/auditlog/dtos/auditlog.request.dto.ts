import { IsEnum, IsObject, IsOptional, IsUUID } from 'class-validator';

import { AuditAction, AuditEntityType } from '../auditlog.entity.js';

export class AuditLogRequestDto {
  @IsEnum(AuditAction)
  action: AuditAction;

  @IsEnum(AuditEntityType)
  entityType: AuditEntityType;

  @IsUUID()
  entityId: string;

  /** Usuário que executou a ação, quando houver. */
  @IsOptional()
  @IsUUID()
  actorId?: string | null;

  /** Dados extras da ação, em JSON livre. */
  @IsOptional()
  @IsObject()
  metadata?: Record<string, unknown> | null;
}
