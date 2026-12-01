import { IsDateString, IsUUID } from 'class-validator';

export class LoanRequestDto {
  /** Livro que está sendo emprestado. */
  @IsUUID()
  bookId: string;

  /** Leitor que está retirando o livro. */
  @IsUUID()
  userId: string;

  /** Data da retirada (ISO 8601, apenas a data). */
  @IsDateString()
  loanDate: string;

  /**
   * Data prevista de devolução. O prazo varia por formato: 14 dias (físico),
   * 21 (e-book) e 7 (audiobook).
   */
  @IsDateString()
  expectedReturnDate: string;
}
