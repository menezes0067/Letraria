import { Loan } from '../loan.entity.js';
import { LoanResponseDto } from '../dtos/loan.response.dto.js';

export class LoanMapper {
  static toResponse(loan: Loan): LoanResponseDto {
    return new LoanResponseDto({
      id: loan.id,
      bookId: loan.bookId,
      userId: loan.userId,
      loanDate: loan.loanDate,
      expectedReturnDate: loan.expectedReturnDate,
      actualReturnDate: loan.actualReturnDate,
      fine: loan.fine,
      isOpen: loan.isOpen(),
      createdAt: loan.createdAt,
      updatedAt: loan.updatedAt,
    });
  }
}
