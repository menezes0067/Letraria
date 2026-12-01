import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import type { Mock } from 'vitest';

import {
  AuditAction,
  AuditEntityType,
  AuditLog,
} from '../../src/auditlog/auditlog.entity.js';
import { AuditLogResponseDto } from '../../src/auditlog/dtos/auditlog.response.dto.js';
import {
  AUDIT_LOG_REPOSITORY,
  type IAuditLogRepository,
} from '../../src/auditlog/repository/iauditlog.repository.js';
import { AuditLogService } from '../../src/auditlog/service/auditlog.service.js';

const at = new Date('2026-01-20T09:30:00.000Z');

const request = {
  action: AuditAction.BOOK_CREATED,
  entityType: AuditEntityType.BOOK,
  entityId: '33333333-3333-4333-8333-333333333333',
  actorId: '44444444-4444-4444-8444-444444444444',
  metadata: { title: 'Dom Casmurro' },
};

function buildAuditLog(overrides: Partial<AuditLog> = {}): AuditLog {
  return Object.assign(new AuditLog(), {
    id: 'audit-log-id',
    action: request.action,
    entityType: request.entityType,
    entityId: request.entityId,
    actorId: request.actorId,
    actor: null,
    metadata: request.metadata,
    at,
    ...overrides,
  });
}

const auditLogResponse = {
  id: 'audit-log-id',
  action: request.action,
  entityType: request.entityType,
  entityId: request.entityId,
  actorId: request.actorId,
  metadata: request.metadata,
  at,
};

describe('AuditLogService', () => {
  let service: AuditLogService;
  let createMock: Mock<IAuditLogRepository['create']>;
  let findAllMock: Mock<IAuditLogRepository['findAll']>;
  let findByIdMock: Mock<IAuditLogRepository['findById']>;

  beforeEach(async () => {
    vi.clearAllMocks();

    createMock = vi.fn<IAuditLogRepository['create']>();
    findAllMock = vi.fn<IAuditLogRepository['findAll']>();
    findByIdMock = vi.fn<IAuditLogRepository['findById']>();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuditLogService,
        {
          provide: AUDIT_LOG_REPOSITORY,
          useValue: {
            create: createMock,
            findAll: findAllMock,
            findById: findByIdMock,
          },
        },
      ],
    }).compile();

    service = module.get(AuditLogService);
  });

  it('persists the audit log with all provided fields', async () => {
    createMock.mockResolvedValue(buildAuditLog());

    const result = await service.create(request);

    expect(createMock).toHaveBeenCalledWith({
      action: request.action,
      entityType: request.entityType,
      entityId: request.entityId,
      actorId: request.actorId,
      metadata: request.metadata,
    });

    expect(result).toBeInstanceOf(AuditLogResponseDto);
    expect(result).toEqual(auditLogResponse);
  });

  it('defaults actorId and metadata to null when they are omitted', async () => {
    createMock.mockResolvedValue(
      buildAuditLog({ actorId: null, metadata: null }),
    );

    const result = await service.create({
      action: request.action,
      entityType: request.entityType,
      entityId: request.entityId,
    });

    expect(createMock).toHaveBeenCalledWith(
      expect.objectContaining({ actorId: null, metadata: null }),
    );
    expect(result.actorId).toBeNull();
    expect(result.metadata).toBeNull();
  });

  it('propagates repository errors on save', async () => {
    createMock.mockRejectedValueOnce(new Error('database unavailable'));

    await expect(service.create(request)).rejects.toThrow(
      'database unavailable',
    );
  });

  it('returns all audit logs mapped to response DTOs', async () => {
    findAllMock.mockResolvedValue([buildAuditLog()]);

    const result = await service.findAll();

    expect(findAllMock).toHaveBeenCalledTimes(1);
    expect(result).toEqual([auditLogResponse]);
  });

  it('returns an audit log by id', async () => {
    findByIdMock.mockResolvedValue(buildAuditLog());

    const result = await service.findById('audit-log-id');

    expect(findByIdMock).toHaveBeenCalledWith('audit-log-id');
    expect(result).toBeInstanceOf(AuditLogResponseDto);
    expect(result).toEqual(auditLogResponse);
  });

  it('throws NotFoundException when the audit log does not exist', async () => {
    findByIdMock.mockResolvedValue(null);

    await expect(service.findById('missing-id')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });
});
