import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';

import { LoanRequestDto } from '../dtos/loan.request.dto.js';
import { LoanReturnRequestDto } from '../dtos/loan.return-request.dto.js';
import { LoanResponseDto } from '../dtos/loan.response.dto.js';
import { LoanService } from '../service/loan.service.js';

@Controller('loans')
export class LoanController {
  constructor(private readonly loanService: LoanService) {}

  /** Registra um empréstimo. */
  @Post()
  open(@Body() dto: LoanRequestDto): Promise<LoanResponseDto> {
    return this.loanService.open(dto);
  }

  /**
   * Registra a devolução de um empréstimo. Calcula a multa por atraso (somente
   * livros físicos) e encerra o empréstimo.
   */
  @Post(':id/return')
  @HttpCode(HttpStatus.OK)
  returnLoan(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: LoanReturnRequestDto,
  ): Promise<LoanResponseDto> {
    return this.loanService.returnLoan(id, dto);
  }

  /** Lista todos os empréstimos. */
  @Get()
  findAll(): Promise<LoanResponseDto[]> {
    return this.loanService.findAll();
  }

  /** Busca um empréstimo pelo id. */
  @Get(':id')
  findById(@Param('id', ParseUUIDPipe) id: string): Promise<LoanResponseDto> {
    return this.loanService.findById(id);
  }

  /** Exclui um empréstimo. */
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  delete(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.loanService.delete(id);
  }
}
