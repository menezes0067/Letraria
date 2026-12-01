import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import type { Mock } from 'vitest';

import { Book, BookFormat } from '../../src/books/book.entity.js';
import {
  BOOK_STOCK_REPOSITORY,
  type IBookStockRepository,
} from '../../src/books/repository/ibook.repository.js';
import { LoanResponseDto } from '../../src/loan/dtos/loan.response.dto.js';
import {
  FINE_CALCULATOR,
  type IFineCalculator,
} from '../../src/fine/ifine-calculator.js';
import { Loan } from '../../src/loan/loan.entity.js';
import {
  LOAN_REPOSITORY,
  type ILoanRepository,
} from '../../src/loan/repository/iloan.repository.js';
import { LoanService } from '../../src/loan/service/loan.service.js';

const createdAt = new Date('2026-01-10T10:00:00.000Z');
const updatedAt = new Date('2026-01-10T10:00:00.000Z');

const request = {
  bookId: '11111111-1111-4111-8111-111111111111',
  userId: '22222222-2222-4222-8222-222222222222',
  loanDate: '2026-01-10',
  expectedReturnDate: '2026-02-10',
};

function buildBook(overrides: Partial<Book> = {}): Book {
  return Object.assign(new Book(), {
    id: request.bookId,
    title: 'Dom Casmurro',
    author: 'Machado de Assis',
    year: 1899,
    format: BookFormat.FISIC,
    availableQuantity: 1,
    durationInMinutes: null,
    createdAt,
    loans: [],
    ...overrides,
  });
}

function buildLoan(overrides: Partial<Loan> = {}): Loan {
  return Object.assign(new Loan(), {
    id: 'loan-id',
    bookId: request.bookId,
    userId: request.userId,
    loanDate: request.loanDate,
    expectedReturnDate: request.expectedReturnDate,
    actualReturnDate: null,
    fine: 0,
    createdAt,
    updatedAt,
    book: buildBook(),
    ...overrides,
  });
}

const loanResponse = {
  id: 'loan-id',
  bookId: request.bookId,
  userId: request.userId,
  loanDate: request.loanDate,
  expectedReturnDate: request.expectedReturnDate,
  actualReturnDate: null,
  fine: 0,
  isOpen: true,
  createdAt,
  updatedAt,
};

describe('LoanService', () => {
  let service: LoanService;
  let createMock: Mock<ILoanRepository['create']>;
  let updateMock: Mock<ILoanRepository['update']>;
  let findAllMock: Mock<ILoanRepository['findAll']>;
  let findByIdMock: Mock<ILoanRepository['findById']>;
  let deleteMock: Mock<ILoanRepository['delete']>;
  let findBookMock: Mock<IBookStockRepository['findById']>;
  let reserveCopyMock: Mock<IBookStockRepository['reserveCopy']>;
  let releaseCopyMock: Mock<IBookStockRepository['releaseCopy']>;
  let calculateFineMock: Mock<IFineCalculator['calculate']>;

  beforeEach(async () => {
    vi.clearAllMocks();

    createMock = vi.fn<ILoanRepository['create']>();
    updateMock = vi.fn<ILoanRepository['update']>();
    findAllMock = vi.fn<ILoanRepository['findAll']>();
    findByIdMock = vi.fn<ILoanRepository['findById']>();
    deleteMock = vi.fn<ILoanRepository['delete']>();
    findBookMock = vi.fn<IBookStockRepository['findById']>();
    findBookMock.mockResolvedValue(buildBook());
    reserveCopyMock = vi.fn<IBookStockRepository['reserveCopy']>();
    reserveCopyMock.mockResolvedValue(true);
    releaseCopyMock = vi.fn<IBookStockRepository['releaseCopy']>();
    releaseCopyMock.mockResolvedValue(undefined);
    calculateFineMock = vi.fn<IFineCalculator['calculate']>();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LoanService,
        {
          provide: LOAN_REPOSITORY,
          useValue: {
            create: createMock,
            update: updateMock,
            findAll: findAllMock,
            findById: findByIdMock,
            delete: deleteMock,
          },
        },
        {
          provide: BOOK_STOCK_REPOSITORY,
          useValue: {
            findById: findBookMock,
            reserveCopy: reserveCopyMock,
            releaseCopy: releaseCopyMock,
          },
        },
        {
          provide: FINE_CALCULATOR,
          useValue: { calculate: calculateFineMock },
        },
      ],
    }).compile();

    service = module.get(LoanService);
  });

  it('opens the loan with no fine and no return date', async () => {
    createMock.mockResolvedValue(buildLoan());

    const result = await service.open(request);

    expect(createMock).toHaveBeenCalledWith({
      bookId: request.bookId,
      userId: request.userId,
      loanDate: request.loanDate,
      expectedReturnDate: request.expectedReturnDate,
      actualReturnDate: null,
      fine: 0,
    });

    expect(result).toBeInstanceOf(LoanResponseDto);
    expect(result).toEqual(loanResponse);
  });

  it('reserves a copy before creating a physical loan', async () => {
    createMock.mockResolvedValue(buildLoan());

    await service.open(request);

    expect(reserveCopyMock).toHaveBeenCalledWith(request.bookId);
    expect(reserveCopyMock.mock.invocationCallOrder[0]).toBeLessThan(
      createMock.mock.invocationCallOrder[0],
    );
  });

  it('throws ConflictException when no copy is available', async () => {
    reserveCopyMock.mockResolvedValueOnce(false);

    await expect(service.open(request)).rejects.toBeInstanceOf(
      ConflictException,
    );
    expect(createMock).not.toHaveBeenCalled();
    expect(releaseCopyMock).not.toHaveBeenCalled();
  });

  it('does not touch stock for non-physical books', async () => {
    findBookMock.mockResolvedValueOnce(buildBook({ format: BookFormat.EBOOK }));
    createMock.mockResolvedValue(
      buildLoan({ book: buildBook({ format: BookFormat.EBOOK }) }),
    );

    await service.open(request);

    expect(reserveCopyMock).not.toHaveBeenCalled();
    expect(releaseCopyMock).not.toHaveBeenCalled();
  });

  it('releases the reserved copy when creating the loan fails', async () => {
    createMock.mockRejectedValueOnce(new Error('database unavailable'));

    await expect(service.open(request)).rejects.toThrow('database unavailable');
    expect(reserveCopyMock).toHaveBeenCalledWith(request.bookId);
    expect(releaseCopyMock).toHaveBeenCalledWith(request.bookId);
  });

  it('propagates repository errors on open', async () => {
    createMock.mockRejectedValueOnce(new Error('database unavailable'));

    await expect(service.open(request)).rejects.toThrow('database unavailable');
  });

  it('returns all loans mapped to response DTOs', async () => {
    findAllMock.mockResolvedValue([buildLoan()]);

    const result = await service.findAll();

    expect(findAllMock).toHaveBeenCalledTimes(1);
    expect(result).toEqual([loanResponse]);
  });

  it('returns a loan by id', async () => {
    findByIdMock.mockResolvedValue(buildLoan());

    const result = await service.findById('loan-id');

    expect(findByIdMock).toHaveBeenCalledWith('loan-id');
    expect(result).toBeInstanceOf(LoanResponseDto);
    expect(result).toEqual(loanResponse);
  });

  it('throws NotFoundException when the loan does not exist', async () => {
    findByIdMock.mockResolvedValue(null);

    await expect(service.findById('missing-id')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  describe('returnLoan', () => {
    it('calculates the fine, closes the loan and persists the return', async () => {
      findByIdMock.mockResolvedValue(buildLoan());
      calculateFineMock.mockReturnValue(10.5);
      updateMock.mockResolvedValue(
        buildLoan({ actualReturnDate: '2026-02-20', fine: 10.5 }),
      );

      const result = await service.returnLoan('loan-id', {
        actualReturnDate: '2026-02-20',
      });

      expect(calculateFineMock).toHaveBeenCalledWith({
        expectedReturnDate: request.expectedReturnDate,
        actualReturnDate: '2026-02-20',
        bookFormat: BookFormat.FISIC,
      });
      expect(updateMock).toHaveBeenCalledWith('loan-id', {
        actualReturnDate: '2026-02-20',
        fine: 10.5,
      });
      expect(result.actualReturnDate).toBe('2026-02-20');
      expect(result.fine).toBe(10.5);
      expect(result.isOpen).toBe(false);
    });

    it('releases the copy back for physical books', async () => {
      findByIdMock.mockResolvedValue(buildLoan());
      calculateFineMock.mockReturnValue(0);
      updateMock.mockResolvedValue(
        buildLoan({ actualReturnDate: '2026-02-20' }),
      );

      await service.returnLoan('loan-id', {});

      expect(releaseCopyMock).toHaveBeenCalledWith(request.bookId);
    });

    it('does not release a copy for non-physical books', async () => {
      const ebook = buildBook({ format: BookFormat.EBOOK });
      findByIdMock.mockResolvedValue(buildLoan({ book: ebook }));
      calculateFineMock.mockReturnValue(0);
      updateMock.mockResolvedValue(
        buildLoan({ book: ebook, actualReturnDate: '2026-02-20' }),
      );

      await service.returnLoan('loan-id', {});

      expect(releaseCopyMock).not.toHaveBeenCalled();
    });

    it('uses the current date when actualReturnDate is omitted', async () => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date(2026, 1, 20, 12));

      try {
        findByIdMock.mockResolvedValue(buildLoan());
        calculateFineMock.mockReturnValue(0);
        updateMock.mockResolvedValue(
          buildLoan({ actualReturnDate: '2026-02-20' }),
        );

        await service.returnLoan('loan-id', {});

        expect(calculateFineMock).toHaveBeenCalledWith(
          expect.objectContaining({ actualReturnDate: '2026-02-20' }),
        );
        expect(updateMock).toHaveBeenCalledWith('loan-id', {
          actualReturnDate: '2026-02-20',
          fine: 0,
        });
      } finally {
        vi.useRealTimers();
      }
    });

    it('normalizes a full ISO date to a date-only value', async () => {
      findByIdMock.mockResolvedValue(buildLoan());
      calculateFineMock.mockReturnValue(0);
      updateMock.mockResolvedValue(
        buildLoan({ actualReturnDate: '2026-02-20' }),
      );

      await service.returnLoan('loan-id', {
        actualReturnDate: '2026-02-20T15:30:00.000Z',
      });

      expect(calculateFineMock).toHaveBeenCalledWith(
        expect.objectContaining({ actualReturnDate: '2026-02-20' }),
      );
      expect(updateMock).toHaveBeenCalledWith('loan-id', {
        actualReturnDate: '2026-02-20',
        fine: 0,
      });
    });

    it('throws NotFoundException when the update affects no rows', async () => {
      findByIdMock.mockResolvedValue(buildLoan());
      calculateFineMock.mockReturnValue(0);
      updateMock.mockResolvedValue(null);

      await expect(service.returnLoan('loan-id', {})).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });

    it('throws NotFoundException when the loan does not exist', async () => {
      findByIdMock.mockResolvedValue(null);

      await expect(service.returnLoan('missing-id', {})).rejects.toBeInstanceOf(
        NotFoundException,
      );
      expect(calculateFineMock).not.toHaveBeenCalled();
    });

    it('throws ConflictException when the loan is already returned', async () => {
      findByIdMock.mockResolvedValue(
        buildLoan({ actualReturnDate: '2026-02-01', fine: 5 }),
      );

      await expect(
        service.returnLoan('loan-id', { actualReturnDate: '2026-02-20' }),
      ).rejects.toBeInstanceOf(ConflictException);
      expect(calculateFineMock).not.toHaveBeenCalled();
    });

    it('rejects a return date before the loan date', async () => {
      findByIdMock.mockResolvedValue(buildLoan());

      await expect(
        service.returnLoan('loan-id', { actualReturnDate: '2026-01-01' }),
      ).rejects.toBeInstanceOf(BadRequestException);
      expect(calculateFineMock).not.toHaveBeenCalled();
    });
  });

  it('deletes an existing closed loan without touching stock', async () => {
    findByIdMock.mockResolvedValue(
      buildLoan({ actualReturnDate: '2026-02-01' }),
    );
    deleteMock.mockResolvedValue(true);

    await expect(service.delete('loan-id')).resolves.toBeUndefined();
    expect(deleteMock).toHaveBeenCalledWith('loan-id');
    expect(releaseCopyMock).not.toHaveBeenCalled();
  });

  it('releases the copy when deleting an open physical loan', async () => {
    findByIdMock.mockResolvedValue(buildLoan());
    deleteMock.mockResolvedValue(true);

    await service.delete('loan-id');

    expect(releaseCopyMock).toHaveBeenCalledWith(request.bookId);
  });

  it('does not release a copy when deleting an open non-physical loan', async () => {
    const ebook = buildBook({ format: BookFormat.EBOOK });
    findByIdMock.mockResolvedValue(buildLoan({ book: ebook }));
    deleteMock.mockResolvedValue(true);

    await service.delete('loan-id');

    expect(releaseCopyMock).not.toHaveBeenCalled();
  });

  it('throws NotFoundException when deleting a missing loan', async () => {
    findByIdMock.mockResolvedValue(null);

    await expect(service.delete('missing-id')).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(deleteMock).not.toHaveBeenCalled();
  });
});
