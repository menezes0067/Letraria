import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';

import { AuditLogRequestDto } from '../dtos/auditlog.request.dto.js';
import { AuditLogResponseDto } from '../dtos/auditlog.response.dto.js';
import { AuditLogService } from '../service/auditlog.service.js';

@Controller('audit-logs')
export class AuditLogController {
  constructor(private readonly auditLogService: AuditLogService) {}

  /** Registra um evento de auditoria. */
  @Post()
  create(@Body() dto: AuditLogRequestDto): Promise<AuditLogResponseDto> {
    return this.auditLogService.create(dto);
  }

  /** Lista todos os eventos de auditoria. */
  @Get()
  findAll(): Promise<AuditLogResponseDto[]> {
    return this.auditLogService.findAll();
  }

  /** Busca um evento de auditoria pelo id. */
  @Get(':id')
  findById(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<AuditLogResponseDto> {
    return this.auditLogService.findById(id);
  }
}
