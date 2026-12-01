import { BookFormat } from '../books/book.entity.js';

export interface FineContext {
  overdueDays: number;
  bookFormat: BookFormat;
}

export interface FineCalculationInput {
  expectedReturnDate: string;
  actualReturnDate: string;
  bookFormat: BookFormat;
}

const MILLISECONDS_PER_DAY = 86_400_000;

function toUtcDay(date: string): number {
  return Date.parse(`${date.slice(0, 10)}T00:00:00.000Z`);
}

export function calculateOverdueDays(
  expectedReturnDate: string,
  actualReturnDate: string,
): number {
  const difference = toUtcDay(actualReturnDate) - toUtcDay(expectedReturnDate);
  return Math.max(0, Math.floor(difference / MILLISECONDS_PER_DAY));
}

export function createFineContext(input: FineCalculationInput): FineContext {
  return {
    overdueDays: calculateOverdueDays(
      input.expectedReturnDate,
      input.actualReturnDate,
    ),
    bookFormat: input.bookFormat,
  };
}
