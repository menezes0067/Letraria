import { BookFormat } from '../../src/books/book.entity.js';
import { createFinePolicy } from '../../src/fine/create-fine-policy.js';
import { DailyFinePolicy } from '../../src/fine/daily-fine.policy.js';
import { GracePeriodDecorator } from '../../src/fine/decorators/grace-period.decorator.js';
import { MaximumFineDecorator } from '../../src/fine/decorators/maximum-fine.decorator.js';
import { PhysicalBookOnlyDecorator } from '../../src/fine/decorators/physical-book-only.decorator.js';
import { FineCalculator } from '../../src/fine/fine-calculator.js';
import {
  calculateOverdueDays,
  createFineContext,
  type FineContext,
} from '../../src/fine/fine-context.js';

const DAILY_RATE = 1.5;

function context(
  overdueDays: number,
  bookFormat = BookFormat.FISIC,
): FineContext {
  return { overdueDays, bookFormat };
}

describe('fine policies', () => {
  describe('DailyFinePolicy', () => {
    const policy = new DailyFinePolicy(DAILY_RATE);

    it('charges nothing when the loan is on time', () => {
      expect(policy.calculate(context(0))).toBe(0);
    });

    it('multiplies overdue days by the daily rate', () => {
      expect(policy.calculate(context(10))).toBe(15);
    });
  });

  describe('GracePeriodDecorator', () => {
    const policy = new GracePeriodDecorator(new DailyFinePolicy(DAILY_RATE), 3);

    it('exempts the grace period', () => {
      expect(policy.calculate(context(3))).toBe(0);
    });

    it('charges only the days beyond the grace period', () => {
      expect(policy.calculate(context(10))).toBe(10.5);
    });
  });

  describe('MaximumFineDecorator', () => {
    const policy = new MaximumFineDecorator(
      new DailyFinePolicy(DAILY_RATE),
      50,
    );

    it('keeps the calculated value below the cap', () => {
      expect(policy.calculate(context(10))).toBe(15);
    });

    it('caps the fine at the maximum value', () => {
      expect(policy.calculate(context(40))).toBe(50);
    });
  });

  describe('PhysicalBookOnlyDecorator', () => {
    const policy = new PhysicalBookOnlyDecorator(
      new DailyFinePolicy(DAILY_RATE),
    );

    it('charges physical books', () => {
      expect(policy.calculate(context(10))).toBe(15);
    });

    it('does not charge ebooks', () => {
      expect(policy.calculate(context(10, BookFormat.EBOOK))).toBe(0);
    });

    it('does not charge audiobooks', () => {
      expect(policy.calculate(context(10, BookFormat.AUDIOBOOK))).toBe(0);
    });
  });

  describe('createFinePolicy', () => {
    const policy = createFinePolicy();

    it('applies grace period and daily rate for physical books', () => {
      expect(policy.calculate(context(10))).toBe(10.5);
    });

    it('applies the maximum fine cap', () => {
      expect(policy.calculate(context(40))).toBe(50);
    });

    it('does not charge non-physical books', () => {
      expect(policy.calculate(context(40, BookFormat.EBOOK))).toBe(0);
    });

    it('does not charge when there is no overdue', () => {
      expect(policy.calculate(context(0))).toBe(0);
    });
  });
});

describe('fine context', () => {
  it('counts whole overdue days', () => {
    expect(calculateOverdueDays('2026-01-10', '2026-01-20')).toBe(10);
  });

  it('ignores the time portion of ISO dates', () => {
    expect(
      calculateOverdueDays(
        '2026-01-10T23:00:00.000Z',
        '2026-01-20T01:00:00.000Z',
      ),
    ).toBe(10);
  });

  it('clamps negative differences to zero', () => {
    expect(calculateOverdueDays('2026-01-20', '2026-01-10')).toBe(0);
  });

  it('builds the policy context with the overdue days and format', () => {
    expect(
      createFineContext({
        expectedReturnDate: '2026-01-10',
        actualReturnDate: '2026-01-15',
        bookFormat: BookFormat.AUDIOBOOK,
      }),
    ).toEqual({ overdueDays: 5, bookFormat: BookFormat.AUDIOBOOK });
  });
});

describe('FineCalculator', () => {
  const input = {
    expectedReturnDate: '2026-01-10',
    actualReturnDate: '2026-01-20',
    bookFormat: BookFormat.FISIC,
  };

  it('delegates the context to the policy', () => {
    const calculate = vi.fn().mockReturnValue(0);
    const calculator = new FineCalculator({ calculate });

    calculator.calculate(input);

    expect(calculate).toHaveBeenCalledWith({
      overdueDays: 10,
      bookFormat: BookFormat.FISIC,
    });
  });

  it('rounds the result to two decimal places', () => {
    const calculator = new FineCalculator({ calculate: () => 10.555 });

    expect(calculator.calculate(input)).toBe(10.56);
  });
});
