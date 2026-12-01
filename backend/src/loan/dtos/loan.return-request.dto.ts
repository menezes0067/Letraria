import { IsDateString, IsOptional } from 'class-validator';

export class LoanReturnRequestDto {
  /** Data efetiva da devolução (ISO 8601). Padrão: a data atual. */
  @IsOptional()
  @IsDateString()
  actualReturnDate?: string;
}
