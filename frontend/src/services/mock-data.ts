import { addDays, todayISO } from "../lib/dates";
import type { Book, Loan, User } from "../types";
import { computeFine } from "../types";
import type { ActivityEntry } from "./api";

/**
 * Dados de demonstração usados apenas para popular o acervo quando o catálogo
 * do backend estiver vazio. Usuários e empréstimos vêm da API; estes arquivos
 * servem de semente para o catálogo e para referência das regras de negócio.
 */

const today = todayISO();

function hoursAgo(hours: number): string {
  return new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();
}

function daysAgo(days: number): string {
  return hoursAgo(days * 24);
}

/* ── Leitores ─────────────────────────────────────────────── */

export const seedUsers: User[] = [
  {
    id: "USR-0001",
    name: "Marina Costa",
    email: "marina@letraria.com",
    profile: "bibliotecario",
    createdAt: daysAgo(45),
  },
  {
    id: "USR-0002",
    name: "Ana Beatriz Souza",
    email: "ana@letraria.com",
    profile: "aluno",
    createdAt: daysAgo(30),
  },
  {
    id: "USR-0003",
    name: "Lucas Ferreira",
    email: "lucas@letraria.com",
    profile: "aluno",
    createdAt: daysAgo(28),
  },
  {
    id: "USR-0004",
    name: "João Pedro Lima",
    email: "joao@letraria.com",
    profile: "aluno",
    createdAt: daysAgo(25),
  },
];

/* ── Acervo ───────────────────────────────────────────────── */

export const seedBooks: Book[] = [
  {
    id: "LIV-0001",
    title: "Dom Casmurro",
    author: "Machado de Assis",
    year: 1899,
    format: "fisico",
    availableQuantity: 3,
    coverUrl: "https://covers.openlibrary.org/b/id/647501-L.jpg",
    createdAt: daysAgo(60),
  },
  {
    id: "LIV-0002",
    title: "Grande Sertão: Veredas",
    author: "João Guimarães Rosa",
    year: 1956,
    format: "fisico",
    availableQuantity: 2,
    coverUrl: "https://covers.openlibrary.org/b/isbn/9788535914849-L.jpg",
    createdAt: daysAgo(58),
  },
  {
    id: "LIV-0003",
    title: "A Hora da Estrela",
    author: "Clarice Lispector",
    year: 1977,
    format: "fisico",
    availableQuantity: 1,
    coverUrl: "https://covers.openlibrary.org/b/id/650866-L.jpg",
    createdAt: daysAgo(55),
  },
  {
    id: "LIV-0004",
    title: "Cem Anos de Solidão",
    author: "Gabriel García Márquez",
    year: 1967,
    format: "fisico",
    availableQuantity: 4,
    coverUrl: "https://covers.openlibrary.org/b/isbn/9780060883287-L.jpg",
    createdAt: daysAgo(50),
  },
  {
    id: "LIV-0005",
    title: "O Hobbit",
    author: "J. R. R. Tolkien",
    year: 1937,
    format: "fisico",
    availableQuantity: 2,
    coverUrl: "https://covers.openlibrary.org/b/isbn/9780547928227-L.jpg",
    createdAt: daysAgo(48),
  },
  {
    id: "LIV-0006",
    title: "Orgulho e Preconceito",
    author: "Jane Austen",
    year: 1813,
    format: "fisico",
    availableQuantity: 3,
    coverUrl: "https://covers.openlibrary.org/b/isbn/9780141439518-L.jpg",
    createdAt: daysAgo(42),
  },
  {
    id: "LIV-0007",
    title: "1984",
    author: "George Orwell",
    year: 1949,
    format: "fisico",
    availableQuantity: 0,
    coverUrl: "https://covers.openlibrary.org/b/isbn/9780451524935-L.jpg",
    createdAt: daysAgo(38),
  },
  {
    id: "LIV-0008",
    title: "Ficções",
    author: "Jorge Luis Borges",
    year: 1944,
    format: "ebook",
    availableQuantity: 1,
    coverUrl: "https://covers.openlibrary.org/b/id/3344582-L.jpg",
    createdAt: daysAgo(34),
  },
  {
    id: "LIV-0009",
    title: "Sapiens: Uma Breve História da Humanidade",
    author: "Yuval Noah Harari",
    year: 2011,
    format: "audiobook",
    availableQuantity: 1,
    coverUrl: "https://covers.openlibrary.org/b/isbn/9780062316097-L.jpg",
    createdAt: daysAgo(30),
  },
  {
    id: "LIV-0010",
    title: "Torto Arado",
    author: "Itamar Vieira Junior",
    year: 2019,
    format: "fisico",
    availableQuantity: 2,
    coverUrl: "https://covers.openlibrary.org/b/id/12369648-L.jpg",
    createdAt: daysAgo(10),
  },
  {
    id: "LIV-0011",
    title: "O Pequeno Príncipe",
    author: "Antoine de Saint-Exupéry",
    year: 1943,
    format: "ebook",
    availableQuantity: 1,
    coverUrl: "https://covers.openlibrary.org/b/isbn/9780156012195-L.jpg",
    createdAt: daysAgo(22),
  },
  {
    id: "LIV-0012",
    title: "Memórias Póstumas de Brás Cubas",
    author: "Machado de Assis",
    year: 1881,
    format: "fisico",
    availableQuantity: 1,
    coverUrl: "https://covers.openlibrary.org/b/id/123152-L.jpg",
    createdAt: daysAgo(18),
  },
];

/* ── Fichas de empréstimo ─────────────────────────────────── */

const fineHoraDaEstrela = computeFine(
  "fisico",
  addDays(today, -26),
  addDays(today, -20),
);

export const seedLoans: Loan[] = [
  {
    id: "EMP-0001",
    bookId: "LIV-0001",
    userId: "USR-0002",
    loanDate: addDays(today, -6),
    expectedReturnDate: addDays(today, 8),
    actualReturnDate: null,
    fine: 0,
    createdAt: daysAgo(6),
    updatedAt: daysAgo(6),
  },
  {
    id: "EMP-0002",
    bookId: "LIV-0007",
    userId: "USR-0003",
    loanDate: addDays(today, -20),
    expectedReturnDate: addDays(today, -6),
    actualReturnDate: null,
    fine: 0,
    createdAt: daysAgo(20),
    updatedAt: daysAgo(20),
  },
  {
    id: "EMP-0003",
    bookId: "LIV-0008",
    userId: "USR-0002",
    loanDate: addDays(today, -3),
    expectedReturnDate: addDays(today, 18),
    actualReturnDate: null,
    fine: 0,
    createdAt: daysAgo(3),
    updatedAt: daysAgo(3),
  },
  {
    id: "EMP-0004",
    bookId: "LIV-0005",
    userId: "USR-0004",
    loanDate: addDays(today, -30),
    expectedReturnDate: addDays(today, -16),
    actualReturnDate: addDays(today, -18),
    fine: 0,
    createdAt: daysAgo(30),
    updatedAt: daysAgo(18),
  },
  {
    id: "EMP-0005",
    bookId: "LIV-0003",
    userId: "USR-0003",
    loanDate: addDays(today, -40),
    expectedReturnDate: addDays(today, -26),
    actualReturnDate: addDays(today, -20),
    fine: fineHoraDaEstrela,
    createdAt: daysAgo(40),
    updatedAt: daysAgo(20),
  },
  {
    id: "EMP-0006",
    bookId: "LIV-0010",
    userId: "USR-0004",
    loanDate: addDays(today, -2),
    expectedReturnDate: addDays(today, 12),
    actualReturnDate: null,
    fine: 0,
    createdAt: daysAgo(2),
    updatedAt: daysAgo(2),
  },
  {
    id: "EMP-0007",
    bookId: "LIV-0011",
    userId: "USR-0002",
    loanDate: addDays(today, -12),
    expectedReturnDate: addDays(today, 9),
    actualReturnDate: null,
    fine: 0,
    createdAt: daysAgo(12),
    updatedAt: daysAgo(12),
  },
];

/* ── Registro de operações ────────────────────────────────── */

export const seedActivity: ActivityEntry[] = [
  {
    id: "ACT-0015",
    action: "edição",
    detail: "Marina Costa atualizou a ficha de “Grande Sertão: Veredas”.",
    at: hoursAgo(6),
  },
  {
    id: "ACT-0014",
    action: "empréstimo",
    detail: "João Pedro Lima retirou “Torto Arado”.",
    at: hoursAgo(30),
  },
  {
    id: "ACT-0013",
    action: "empréstimo",
    detail: "Ana Beatriz Souza retirou “Ficções”.",
    at: daysAgo(3),
  },
  {
    id: "ACT-0012",
    action: "empréstimo",
    detail: "Ana Beatriz Souza retirou “Dom Casmurro”.",
    at: daysAgo(6),
  },
  {
    id: "ACT-0011",
    action: "empréstimo",
    detail: "Ana Beatriz Souza retirou “O Pequeno Príncipe”.",
    at: daysAgo(12),
  },
  {
    id: "ACT-0010",
    action: "empréstimo",
    detail: "Lucas Ferreira retirou “1984”.",
    at: daysAgo(20),
  },
  {
    id: "ACT-0009",
    action: "devolução",
    detail: "Lucas Ferreira devolveu “A Hora da Estrela” com multa de R$ 9,00.",
    at: daysAgo(20),
  },
  {
    id: "ACT-0008",
    action: "devolução",
    detail: "João Pedro Lima devolveu “O Hobbit”.",
    at: daysAgo(18),
  },
  {
    id: "ACT-0007",
    action: "empréstimo",
    detail: "Lucas Ferreira retirou “A Hora da Estrela”.",
    at: daysAgo(40),
  },
  {
    id: "ACT-0006",
    action: "empréstimo",
    detail: "João Pedro Lima retirou “O Hobbit”.",
    at: daysAgo(30),
  },
  {
    id: "ACT-0005",
    action: "cadastro",
    detail: "João Pedro Lima emitiu a carteirinha de aluno.",
    at: daysAgo(25),
  },
  {
    id: "ACT-0004",
    action: "cadastro",
    detail: "Lucas Ferreira emitiu a carteirinha de aluno.",
    at: daysAgo(28),
  },
  {
    id: "ACT-0003",
    action: "cadastro",
    detail: "Ana Beatriz Souza emitiu a carteirinha de aluno.",
    at: daysAgo(30),
  },
  {
    id: "ACT-0002",
    action: "cadastro",
    detail: "Marina Costa registrou “Torto Arado” no catálogo.",
    at: daysAgo(10),
  },
  {
    id: "ACT-0001",
    action: "cadastro",
    detail: "Marina Costa cadastrou o acervo inicial da Letraria.",
    at: daysAgo(45),
  },
];

/* ── IDs para novos registros ─────────────────────────────── */

let sequence = 1000;

export function nextId(prefix: string): string {
  sequence += 1;
  return `${prefix}-${sequence}`;
}
