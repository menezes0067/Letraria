import type { ReactNode } from "react";
import { Link } from "react-router-dom";

import { BrandMark, Wordmark } from "../components/brand/logo";

export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="paper-texture flex min-h-dvh flex-col bg-paper text-ink">
      <header className="border-b border-line bg-paper/90 backdrop-blur-sm">
        <div className="mx-auto flex h-[4.5rem] max-w-[1440px] items-center justify-between gap-3 px-5 sm:px-8 lg:px-12">
          <Link
            to="/"
            aria-label="Letraria — página inicial"
            className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-control focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus sm:gap-2.5"
          >
            <BrandMark className="size-8 shrink-0 text-leather sm:size-9" />
            <Wordmark className="text-base tracking-[0.12em] sm:text-xl" />
          </Link>
          <p className="hidden text-xs text-muted sm:block">
            Plataforma de empréstimos da biblioteca
          </p>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-6 sm:px-6 sm:py-10">
        <div className="w-full max-w-md">
          <div className="loan-sheet relative p-5 sm:p-8">
            <div className="double-rule pointer-events-none absolute inset-x-4 top-4 sm:inset-x-7" />
            <div className="relative pt-2">{children}</div>
          </div>

          <p className="mt-5 text-center text-xs text-muted">
            Letraria · plataforma de empréstimos da biblioteca
          </p>
        </div>
      </main>
    </div>
  );
}