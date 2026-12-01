import { addDays, formatBRL, isOverdue, todayISO } from "../lib/dates";
import type { Book, Loan, User } from "../types";
import { FORMAT_SETTINGS, PROFILE_LABEL } from "../types";
import { apiRequest, jsonRequest, normalizeAssetUrl } from "./http";
import { seedBooks } from "./mock-data";

/**
 * Camada de acesso a dados — agora fala com o backend NestJS.
 *
 * As assinaturas seguem as da versão mockada para que as telas não precisem
 * conhecer detalhes de HTTP. Toda leitura/escrita passa pela API; apenas o
 * catálogo é semeado automaticamente quando o banco está vazio.
 */

export interface ActivityEntry {
  id: string;
  action: "cadastro" | "edição" | "exclusão" | "empréstimo" | "devolução";
  detail: string;
  at: string;
}

export interface BookInput {
  title: string;
  author: string;
  year: number;
  availableQuantity: number;
  format: Book["format"];
  coverFile?: File;
  removeCover?: boolean;
}

export interface NewUserInput {
  name: string;
  email: string;
  password: string;
  profile: User["profile"];
}

export interface NewLoanInput {
  bookId: string;
  userId: string;
  loanDate: string;
  expectedReturnDate: string;
}

type AuditAction =
  | "book_created"
  | "book_updated"
  | "book_deleted"
  | "user_created"
  | "loan_created"
  | "loan_returned";

type AuditEntityType = "book" | "user" | "loan";

interface AuditLogResponse {
  id: string;
  action: AuditAction;
  entityType: AuditEntityType;
  entityId: string;
  actorId: string | null;
  metadata: Record<string, unknown> | null;
  at: string;
}

const AUDIT_ACTION_LABEL: Record<AuditAction, ActivityEntry["action"]> = {
  book_created: "cadastro",
  book_updated: "edição",
  book_deleted: "exclusão",
  user_created: "cadastro",
  loan_created: "empréstimo",
  loan_returned: "devolução",
};

function toActivity(log: AuditLogResponse): ActivityEntry {
  const detail = log.metadata?.detail;

  return {
    id: log.id,
    action: AUDIT_ACTION_LABEL[log.action],
    detail:
      typeof detail === "string"
        ? detail
        : `Atividade registrada: ${log.action}.`,
    at: log.at,
  };
}

async function logAction(
  action: AuditAction,
  entityType: AuditEntityType,
  entityId: string,
  actorId: string | null,
  detail: string,
): Promise<void> {
  try {
    await jsonRequest("/audit-logs", "POST", {
      action,
      entityType,
      entityId,
      actorId,
      metadata: { detail },
    });
  } catch {
    // Auditoria é importante, mas não pode impedir a operação que já sucedeu.
  }
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function mapBook(book: Book): Book {
  return { ...book, coverUrl: normalizeAssetUrl(book.coverUrl) };
}

function bookForm(input: BookInput): FormData {
  const form = new FormData();
  form.set("title", input.title.trim());
  form.set("author", input.author.trim());
  form.set("year", String(input.year));
  form.set("format", input.format);
  form.set("availableQuantity", String(input.availableQuantity));

  if (input.coverFile) {
    form.set("cover", input.coverFile);
  } else if (input.removeCover) {
    form.set("removeCover", "true");
  }

  return form;
}

/* ── Catálogo de demonstração ─────────────────────────────── */

let seedPromise: Promise<void> | null = null;

/** Popula o acervo apenas quando o backend não tem nenhum livro. */
export function ensureSeedData(): Promise<void> {
  seedPromise ??= (async () => {
    const existing = await apiRequest<Book[]>("/books");
    if (existing.length > 0) return;

    for (const book of seedBooks) {
      await jsonRequest("/books", "POST", {
        title: book.title,
        author: book.author,
        year: book.year,
        format: book.format,
        availableQuantity: book.availableQuantity,
      });
    }
  })().catch((error: unknown) => {
    seedPromise = null;
    throw error;
  });

  return seedPromise;
}

/* ── Leituras ─────────────────────────────────────────────── */

export async function fetchBooks(): Promise<Book[]> {
  const books = await apiRequest<Book[]>("/books");
  return books.map(mapBook);
}

export function fetchUsers(): Promise<User[]> {
  return apiRequest<User[]>("/users");
}

export function fetchLoans(): Promise<Loan[]> {
  return apiRequest<Loan[]>("/loans");
}

export async function fetchActivity(): Promise<ActivityEntry[]> {
  const logs = await apiRequest<AuditLogResponse[]>("/audit-logs");
  return logs
    .map(toActivity)
    .sort((a, b) => b.at.localeCompare(a.at));
}

/* ── Livros ───────────────────────────────────────────────── */

export async function createBook(
  input: BookInput,
  actorId: string | null = null,
): Promise<Book> {
  const created = mapBook(
    await apiRequest<Book>("/books", {
      method: "POST",
      body: bookForm(input),
    }),
  );

  await logAction(
    "book_created",
    "book",
    created.id,
    actorId,
    `“${created.title}” foi registrado no catálogo.`,
  );
  return created;
}

export async function updateBook(
  id: string,
  input: BookInput,
  actorId: string | null = null,
): Promise<Book> {
  const updated = mapBook(
    await apiRequest<Book>(`/books/${id}`, {
      method: "PUT",
      body: bookForm(input),
    }),
  );

  await logAction(
    "book_updated",
    "book",
    id,
    actorId,
    `A ficha de “${updated.title}” foi atualizada.`,
  );
  return updated;
}

export async function removeBook(
  id: string,
  actorId: string | null = null,
): Promise<void> {
  const [rawBook, loans] = await Promise.all([
    apiRequest<Book>(`/books/${id}`),
    fetchLoans(),
  ]);
  const book = mapBook(rawBook);

  if (loans.some((loan) => loan.bookId === id && loan.actualReturnDate === null)) {
    throw new Error("Não é possível excluir um livro com empréstimo em aberto.");
  }

  await jsonRequest<void>(`/books/${id}`, "DELETE");
  await logAction(
    "book_deleted",
    "book",
    id,
    actorId,
    `“${book.title}” foi removido do catálogo.`,
  );
}

/* ── Usuários ─────────────────────────────────────────────── */

export async function createUser(input: NewUserInput): Promise<User> {
  const users = await fetchUsers();
  if (users.some((user) => normalizeEmail(user.email) === normalizeEmail(input.email))) {
    throw new Error("Já existe uma carteirinha com este e-mail.");
  }

  const created = await jsonRequest<User>("/users", "POST", {
    name: input.name.trim(),
    email: input.email.trim(),
    password: input.password,
    profile: input.profile,
  });

  await logAction(
    "user_created",
    "user",
    created.id,
    created.id,
    `${created.name} emitiu a carteirinha de ${PROFILE_LABEL[created.profile].toLowerCase()}.`,
  );
  return created;
}

export function signIn(email: string, password: string): Promise<User> {
  return jsonRequest<User>("/auth/login", "POST", {
    email: email.trim(),
    password,
  });
}

/* ── Empréstimos ──────────────────────────────────────────── */

function assertCanBorrow(user: User, book: Book, loans: Loan[]): void {
  const hasOverdue = loans.some(
    (loan) =>
      loan.userId === user.id &&
      loan.actualReturnDate === null &&
      isOverdue(loan.expectedReturnDate),
  );
  if (hasOverdue) {
    throw new Error(
      "Este leitor está com empréstimo em atraso e não pode retirar novos volumes.",
    );
  }

  const alreadyBorrowed = loans.some(
    (loan) =>
      loan.userId === user.id &&
      loan.bookId === book.id &&
      loan.actualReturnDate === null,
  );
  if (alreadyBorrowed) {
    throw new Error("Este leitor já está com um exemplar deste livro.");
  }

  if (book.format === "fisico" && book.availableQuantity <= 0) {
    throw new Error("Não há exemplares disponíveis deste livro no momento.");
  }
}

export async function createLoan(
  input: NewLoanInput,
  actorId: string | null = null,
): Promise<Loan> {
  const [rawBook, user, loans] = await Promise.all([
    apiRequest<Book>(`/books/${input.bookId}`),
    apiRequest<User>(`/users/${input.userId}`),
    fetchLoans(),
  ]);
  const book = mapBook(rawBook);

  assertCanBorrow(user, book, loans);

  const created = await jsonRequest<Loan>("/loans", "POST", input);
  await logAction(
    "loan_created",
    "loan",
    created.id,
    actorId ?? user.id,
    `${user.name} retirou “${book.title}”.`,
  );
  return created;
}

/** Retirada pelo próprio aluno — o prazo é calculado pelo formato do livro. */
export async function borrowSelf(userId: string, bookId: string): Promise<Loan> {
  const book = mapBook(await apiRequest<Book>(`/books/${bookId}`));
  const loanDate = todayISO();
  const expectedReturnDate = addDays(
    loanDate,
    FORMAT_SETTINGS[book.format].dueDays,
  );

  return createLoan(
    { bookId, userId, loanDate, expectedReturnDate },
    userId,
  );
}

export async function returnLoan(
  loanId: string,
  actualDate: string,
  actorId: string | null = null,
): Promise<Loan> {
  const updated = await jsonRequest<Loan>(
    `/loans/${loanId}/return`,
    "POST",
    { actualReturnDate: actualDate },
  );

  const [bookResult, userResult] = await Promise.allSettled([
    apiRequest<Book>(`/books/${updated.bookId}`),
    apiRequest<User>(`/users/${updated.userId}`),
  ]);
  const book =
    bookResult.status === "fulfilled" ? mapBook(bookResult.value) : undefined;
  const reader = userResult.status === "fulfilled" ? userResult.value : undefined;
  const fineNote = updated.fine > 0 ? ` com multa de ${formatBRL(updated.fine)}` : "";

  await logAction(
    "loan_returned",
    "loan",
    loanId,
    actorId ?? updated.userId,
    `${reader?.name ?? "Leitor"} devolveu “${book?.title ?? "volume"}”${fineNote}.`,
  );
  return updated;
}
