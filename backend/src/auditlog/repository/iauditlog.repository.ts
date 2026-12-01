import { AuditLog } from '../auditlog.entity.js';

export const AUDIT_LOG_REPOSITORY = Symbol('AUDIT_LOG_REPOSITORY');

export interface IAuditLogRepository {
  create(log: Partial<AuditLog>): Promise<AuditLog>;
  findAll(): Promise<AuditLog[]>;
  findById(id: string): Promise<AuditLog | null>;
}
