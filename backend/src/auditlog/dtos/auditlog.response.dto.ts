import { AuditAction, AuditEntityType } from '../auditlog.entity.js';

interface AuditLogResponseData {
  id: string;
  action: AuditAction;
  entityType: AuditEntityType;
  entityId: string;
  actorId: string | null;
  metadata: Record<string, unknown> | null;
  at: Date;
}

export class AuditLogResponseDto {
  readonly id: string;

  readonly action: AuditAction;

  readonly entityType: AuditEntityType;

  readonly entityId: string;

  /** Usuário que executou a ação, ou `null`. */
  readonly actorId: string | null;

  /** Dados extras da ação, em JSON livre. */
  readonly metadata: Record<string, unknown> | null;

  readonly at: Date;

  constructor(data: AuditLogResponseData) {
    this.id = data.id;
    this.action = data.action;
    this.entityType = data.entityType;
    this.entityId = data.entityId;
    this.actorId = data.actorId;
    this.metadata = data.metadata;
    this.at = data.at;
  }
}
