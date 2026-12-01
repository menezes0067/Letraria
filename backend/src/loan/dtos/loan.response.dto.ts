interface LoanResponseData {
  id: string;
  bookId: string;
  userId: string;
  loanDate: string;
  expectedReturnDate: string;
  actualReturnDate: string | null;
  fine: number;
  isOpen: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export class LoanResponseDto {
  readonly id: string;

  readonly bookId: string;

  readonly userId: string;

  readonly loanDate: string;

  readonly expectedReturnDate: string;

  /** Data da devolução, ou `null` enquanto o empréstimo está aberto. */
  readonly actualReturnDate: string | null;

  /**
   * Multa calculada na devolução, em reais. Zero para e-book e audiobook.
   */
  readonly fine: number;

  /** `true` enquanto o empréstimo não foi devolvido. */
  readonly isOpen: boolean;

  readonly createdAt: Date;

  readonly updatedAt: Date;

  constructor(data: LoanResponseData) {
    this.id = data.id;
    this.bookId = data.bookId;
    this.userId = data.userId;
    this.loanDate = data.loanDate;
    this.expectedReturnDate = data.expectedReturnDate;
    this.actualReturnDate = data.actualReturnDate;
    this.fine = data.fine;
    this.isOpen = data.isOpen;
    this.createdAt = data.createdAt;
    this.updatedAt = data.updatedAt;
  }
}
