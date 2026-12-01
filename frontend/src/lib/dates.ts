import type { BookFormat } from "../types";

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

function parseDateOnly(isoDate: string): Date | null {
  if (!DATE_ONLY.test(isoDate)) return null;
  const [year, month, day] = isoDate.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return Number.isNaN(date.getTime()) ? null : date;
}

function toISODateLocal(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function formatDateBR(isoDate: string | null): string {
  if (!isoDate) return "—";
  const date = parseDateOnly(isoDate) ?? new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function formatBRL(value: number): string {
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

export function addDays(isoDate: string, days: number): string {
  const base = parseDateOnly(isoDate) ?? new Date(isoDate);
  if (Number.isNaN(base.getTime())) return "";
  base.setDate(base.getDate() + days);
  return toISODateLocal(base);
}

export function todayISO(): string {
  return toISODateLocal(new Date());
}

export function daysBetween(fromIso: string, toIso: string): number {
  const from = parseDateOnly(fromIso) ?? new Date(fromIso);
  const to = parseDateOnly(toIso) ?? new Date(toIso);
  if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime())) return 0;
  const fromDay = Date.UTC(from.getFullYear(), from.getMonth(), from.getDate());
  const toDay = Date.UTC(to.getFullYear(), to.getMonth(), to.getDate());
  return Math.round((toDay - fromDay) / 86_400_000);
}

export function isOverdue(expectedReturnDate: string): boolean {
  return todayISO() > expectedReturnDate.slice(0, 10);
}

export function overdueDays(
  expectedReturnDate: string,
  actualReturnDate = todayISO(),
): number {
  return Math.max(0, daysBetween(expectedReturnDate, actualReturnDate));
}

export const shortId = (id: string): string => id.slice(0, 6).toUpperCase();

export const FORMAT_STAMP: Record<BookFormat, string> = {
  fisico: "Físico",
  ebook: "E-book",
  audiobook: "Áudio",
};
