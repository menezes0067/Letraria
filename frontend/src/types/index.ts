import { daysBetween } from "../lib/dates";

export type BookFormat = "fisico" | "ebook" | "audiobook";
export type UserProfile = "aluno" | "bibliotecario";

/** Espelha `BookResponseDto` do backend. */
export interface Book {
  id: string;
  title: string;
  author: string;
  year: number;
  availableQuantity: number;
  format: BookFormat;
  durationInMinutes?: number | null;
  coverUrl?: string | null;
  createdAt: string;
}

/** Espelha `UserResponseDto`: a senha nunca vem da API. */
export interface User {
  id: string;
  name: string;
  email: string;
  profile: UserProfile;
  createdAt: string;
}

/** Espelha `LoanResponseDto` do backend. */
export interface Loan {
  id: string;
  bookId: string;
  userId: string;
  loanDate: string;
  expectedReturnDate: string;
  actualReturnDate: string | null;
  fine: number;
  isOpen?: boolean;
  createdAt: string;
  updatedAt: string;
}

export const FORMAT_LABEL: Record<BookFormat, string> = {
  fisico: "Físico",
  ebook: "E-book",
  audiobook: "Audiobook",
};

/**
 * Regras por tipo (RF09 prazos distintos; RF11 multa apenas para físicos).
 */
export const FORMAT_SETTINGS: Record<
  BookFormat,
  { dueDays: number; finePerDay: number; hasStock: boolean }
> = {
  fisico: { dueDays: 14, finePerDay: 1.5, hasStock: true },
  ebook: { dueDays: 21, finePerDay: 0, hasStock: false },
  audiobook: { dueDays: 7, finePerDay: 0, hasStock: false },
};

/** Espelha `fine.settings.ts` do backend. */
export const FINE_SETTINGS = {
  dailyRate: 1.5,
  graceDays: 3,
  maxFine: 50,
} as const;

export const PROFILE_LABEL: Record<UserProfile, string> = {
  bibliotecario: "Bibliotecário",
  aluno: "Aluno",
};

/** Disponibilidade (RF04/RF12): estoque existe apenas para físicos. */
export function isBookAvailable(book: Book): boolean {
  if (book.format === "fisico") return book.availableQuantity > 0;
  return true;
}

/**
 * Prévia da multa: usa exatamente a política do backend — só físicos,
 * 3 dias de tolerância e teto de R$ 50,00.
 */
export function computeFine(
  format: BookFormat,
  expectedReturnDate: string,
  actualReturnDate: string,
): number {
  if (format !== "fisico") return 0;

  const lateDays = Math.max(
    0,
    daysBetween(expectedReturnDate, actualReturnDate) - FINE_SETTINGS.graceDays,
  );
  if (lateDays === 0) return 0;

  return Math.min(
    FINE_SETTINGS.maxFine,
    Number((lateDays * FINE_SETTINGS.dailyRate).toFixed(2)),
  );
}
