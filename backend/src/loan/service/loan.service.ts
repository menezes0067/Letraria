import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';

import { BookFormat } from '../../books/book.entity.js';
import {
  BOOK_STOCK_REPOSITORY,
  type IBookStockRepository,
} from '../../books/repository/ibook.repository.js';
import {
  FINE_CALCULATOR,
  type IFineCalculator,
} from '../../fine/ifine-calculator.js';
import { LoanRequestDto } from '../dtos/loan.request.dto.js';
import { LoanReturnRequestDto } from '../dtos/loan.return-request.dto.js';
import { LoanResponseDto } from '../dtos/loan.response.dto.js';
import type { Loan } from '../loan.entity.js';
import { LoanMapper } from '../mappers/loan.mapper.js';
import {
  LOAN_REPOSITORY,
  type ILoanRepository,
} from '../repository/iloan.repository.js';
import { currentDate, toDateOnly } from '../utils/date.js';

@Injectable()
export class LoanService {
  private readonly logger = new Logger(LoanService.name);

  constructor(
    @Inject(LOAN_REPOSITORY)
    private readonly loanRepository: ILoanRepository,
    @Inject(FINE_CALCULATOR)
    private readonly fineCalculator: IFineCalculator,
    @Inject(BOOK_STOCK_REPOSITORY)
    private readonly bookRepository: IBookStockRepository,
  ) {}

  async open(data: LoanRequestDto): Promise<LoanResponseDto> {
    const book = await this.bookRepository.findById(data.bookId);

    if (!book) {
      throw new NotFoundException(`Book ${data.bookId} not found`);
    }

    const takesCopy = book.format === BookFormat.FISIC;

    if (takesCopy && !(await this.bookRepository.reserveCopy(book.id))) {
      throw new ConflictException(
        `Book ${data.bookId} has no available copies`,
      );
    }

    try {
      const loan = await this.loanRepository.create({
        bookId: data.bookId,
        userId: data.userId,
        loanDate: data.loanDate,
        expectedReturnDate: data.expectedReturnDate,
        actualReturnDate: null,
        fine: 0,
      });

      return LoanMapper.toResponse(loan);
    } catch (error) {
      if (takesCopy) {
        await this.releaseCopy(book.id);
      }
      throw error;
    }
  }

  async returnLoan(
    id: string,
    data: LoanReturnRequestDto = {},
  ): Promise<LoanResponseDto> {
    const loan = await this.getOpenLoan(id);
    const actualReturnDate = this.resolveReturnDate(
      loan,
      data.actualReturnDate,
    );

    const fine = this.fineCalculator.calculate({
      expectedReturnDate: loan.expectedReturnDate,
      actualReturnDate,
      bookFormat: loan.book.format,
    });

    const updatedLoan = await this.loanRepository.update(loan.id, {
      actualReturnDate,
      fine,
    });

    if (!updatedLoan) {
      throw new NotFoundException(`Loan ${id} not found`);
    }

    if (loan.book.format === BookFormat.FISIC) {
      await this.releaseCopy(loan.bookId);
    }

    return LoanMapper.toResponse(updatedLoan);
  }

  async findAll(): Promise<LoanResponseDto[]> {
    const loans = await this.loanRepository.findAll();
    return loans.map((loan) => LoanMapper.toResponse(loan));
  }

  async findById(id: string): Promise<LoanResponseDto> {
    const loan = await this.loanRepository.findById(id);

    if (!loan) {
      throw new NotFoundException(`Loan ${id} not found`);
    }

    return LoanMapper.toResponse(loan);
  }

  async delete(id: string): Promise<void> {
    const loan = await this.loanRepository.findById(id);

    if (!loan) {
      throw new NotFoundException(`Loan ${id} not found`);
    }

    const deleted = await this.loanRepository.delete(id);

    if (!deleted) {
      throw new NotFoundException(`Loan ${id} not found`);
    }

    // An open physical loan still holds a copy; deleting it puts the copy back.
    if (loan.isOpen() && loan.book.format === BookFormat.FISIC) {
      await this.releaseCopy(loan.bookId);
    }
  }

  private async releaseCopy(bookId: string): Promise<void> {
    try {
      await this.bookRepository.releaseCopy(bookId);
    } catch (error) {
      // A stray stock count is not worth failing a request that already succeeded.
      this.logger.warn(
        `Could not release copy of book ${bookId}: ${String(error)}`,
      );
    }
  }

  private async getOpenLoan(id: string): Promise<Loan> {
    const loan = await this.loanRepository.findById(id);

    if (!loan) {
      throw new NotFoundException(`Loan ${id} not found`);
    }

    if (!loan.isOpen()) {
      throw new ConflictException(`Loan ${id} has already been returned`);
    }

    return loan;
  }

  private resolveReturnDate(loan: Loan, requestedDate?: string): string {
    const actualReturnDate = toDateOnly(requestedDate ?? currentDate());

    if (actualReturnDate < loan.loanDate) {
      throw new BadRequestException(
        'actualReturnDate cannot be before loanDate',
      );
    }

    return actualReturnDate;
  }
}
