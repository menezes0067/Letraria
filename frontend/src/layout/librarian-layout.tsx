import { BookPlus, LogOut, Menu, TriangleAlert } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";

import { Logo } from "../components/brand/logo";
import { ActionArrow } from "../components/feature/action-arrow";
import { Avatar, AvatarFallback } from "../components/ui/avatar";
import { Button } from "../components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "../components/ui/sheet";
import { useLibrary } from "../lib/library";
import { cn } from "../lib/utils";
import { PROFILE_LABEL } from "../types";
import { navFor, type NavItem } from "./nav";
import { PageHeader } from "./page-header";

const SKIP_LINK =
  "sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-control focus:bg-parchment focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-ink focus:shadow-lift focus:outline-none focus:ring-2 focus:ring-focus";

export function LibrarianLayout({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  const { pathname } = useLocation();

  return (
    <div className="paper-texture min-h-dvh">
      <a href="#conteudo" className={SKIP_LINK}>
        Pular para o conteúdo
      </a>

      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[17rem] flex-col border-r border-line-strong/70 bg-parchment lg:flex xl:w-[18rem]">
        <SidebarContent />
      </aside>

      <div className="min-w-0 lg:pl-[17rem] xl:pl-[18rem]">
        <MobileChrome key={pathname} />

        <main
          id="conteudo"
          tabIndex={-1}
          className="mx-auto w-full max-w-6xl px-4 pb-12 pt-6 outline-none sm:px-8 sm:pt-8 xl:max-w-7xl"
        >
          <PageHeader title={title} isLibrarian />
          {children}
        </main>
      </div>
    </div>
  );
}

/** Remontado a cada rota, então o drawer fecha sem efeito colateral. */
function MobileChrome() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { overdueLoans } = useLibrary();
  const late = overdueLoans.length;

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-line-strong/70 bg-parchment/95 backdrop-blur lg:hidden">
        <div className="flex items-center justify-between gap-2 px-3 pb-2 pt-[max(0.5rem,env(safe-area-inset-top))] sm:px-4">
          <Link
            to="/app/inicio"
            className="min-w-0 rounded-control focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
          >
            <span className="min-[380px]:hidden">
              <Logo size="sm" showWordmark={false} />
            </span>
            <span className="hidden min-[380px]:inline-flex">
              <Logo size="sm" />
            </span>
          </Link>
          <div className="flex shrink-0 items-center gap-1.5">
            <Link
              to="/app/emprestimos?status=atrasados"
              aria-label={`${late} ${late === 1 ? "empréstimo em atraso" : "empréstimos em atraso"} — ver fichas`}
              className={cn(
                "inline-flex min-h-11 items-center gap-1.5 rounded-control border px-2.5 text-xs font-bold tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus",
                late > 0
                  ? "border-danger/30 bg-danger-soft text-danger hover:bg-danger/15"
                  : "border-line-strong bg-paper-deep/60 text-sepia hover:text-ink",
              )}
            >
              <TriangleAlert className="size-4" />
              {late}
            </Link>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Abrir menu"
              aria-haspopup="dialog"
              aria-expanded={menuOpen}
              aria-controls="menu-bibliotecario"
              onClick={() => setMenuOpen(true)}
            >
              <Menu />
            </Button>
          </div>
        </div>
      </header>

      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent id="menu-bibliotecario" side="left" className="p-0">
          <SheetTitle className="sr-only">Menu do bibliotecário</SheetTitle>
          <SheetDescription className="sr-only">
            Navegação, resumo do dia e conta do bibliotecário.
          </SheetDescription>
          <SidebarContent onNavigate={() => setMenuOpen(false)} />
        </SheetContent>
      </Sheet>
    </>
  );
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const { currentUser, activeLoans, overdueLoans } = useLibrary();
  const nav = navFor(currentUser?.profile ?? "bibliotecario");

  return (
    <>
      <div className="pb-4 pl-5 pr-14 pt-5 lg:pr-5">
        <Link
          to="/app/inicio"
          onClick={onNavigate}
          className="inline-flex w-fit rounded-control focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
        >
          <Logo size="md" />
        </Link>
        <p className="letterhead mt-3 text-muted">Painel do bibliotecário</p>
        <div className="double-rule mt-3" />
      </div>

      <div className="px-5">
        <TodaySummary
          active={activeLoans.length}
          overdue={overdueLoans.length}
          onNavigate={onNavigate}
        />
      </div>

      <nav
        aria-label="Navegação do bibliotecário"
        className="mt-5 flex-1 overflow-y-auto overscroll-contain px-3 pb-4"
      >
        <ul className="grid gap-1">
          {nav.map((item) => (
            <li key={item.to}>
              <SidebarLink item={item} onNavigate={onNavigate} />
            </li>
          ))}
        </ul>
      </nav>

      <SidebarUser onNavigate={onNavigate} />
    </>
  );
}

function TodaySummary({
  active,
  overdue,
  onNavigate,
}: {
  active: number;
  overdue: number;
  onNavigate?: () => void;
}) {
  return (
    <section aria-label="Resumo de hoje" className="px-1">
      <div className="flex min-h-11 items-center justify-between gap-2">
        <p className="letterhead text-muted">Hoje</p>
        <Link
          to={overdue > 0 ? "/app/emprestimos?status=atrasados" : "/app/emprestimos"}
          onClick={onNavigate}
          className="inline-flex min-h-11 items-center text-xs font-semibold text-binding transition-colors hover:text-leather focus-visible:rounded-control focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
        >
          {overdue > 0 ? "Ver atrasados" : "Ver fichas"}
        </Link>
      </div>

      <dl
        className="grid grid-cols-2 divide-x divide-line-strong/70 border-y border-line-strong/70 py-3"
        aria-live="polite"
      >
        <div className="pr-3">
          <dt className="text-[0.7rem] font-semibold text-muted">Ativos</dt>
          <dd className="mt-1 font-display text-2xl font-semibold leading-none tabular-nums text-ink">
            {active}
          </dd>
        </div>
        <div className="pl-3">
          <dt className="text-[0.7rem] font-semibold text-muted">Em atraso</dt>
          <dd
            className={cn(
              "mt-1 font-display text-2xl font-semibold leading-none tabular-nums",
              overdue > 0 ? "text-danger" : "text-ink",
            )}
          >
            {overdue}
          </dd>
        </div>
      </dl>

      <Button
        asChild
        className="mt-3 min-h-11 w-full whitespace-normal px-3 text-center text-[0.8rem] leading-tight sm:px-5 sm:text-sm"
      >
        <Link to="/app/emprestimos?novo=1" onClick={onNavigate}>
          <BookPlus />
          Registrar empréstimo
          <ActionArrow />
        </Link>
      </Button>
    </section>
  );
}

function SidebarLink({
  item,
  onNavigate,
}: {
  item: NavItem;
  onNavigate?: () => void;
}) {
  return (
    <NavLink
      to={item.to}
      onClick={onNavigate}
      className={({ isActive }) =>
        cn(
          "group relative flex min-h-11 items-center gap-3 rounded-control px-3 text-sm font-semibold transition-colors",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-focus",
          isActive
            ? "bg-paper-deep text-ink"
            : "text-sepia hover:bg-paper-deep/60 hover:text-ink",
        )
      }
    >
      {({ isActive }) => (
        <>
          {isActive && (
            <span
              aria-hidden
              className="absolute inset-y-2 left-0 w-[3px] rounded-full bg-leather"
            />
          )}
          <item.icon
            className={cn(
              "size-4.5 shrink-0",
              isActive ? "text-leather" : "text-sepia group-hover:text-ink",
            )}
          />
          <span className="truncate">{item.title}</span>
        </>
      )}
    </NavLink>
  );
}

function SidebarUser({ onNavigate }: { onNavigate?: () => void }) {
  const { currentUser, signOut } = useLibrary();
  if (!currentUser) return null;

  return (
    <div className="border-t border-line px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
      <div className="flex items-center gap-3 rounded-card border border-line bg-paper-deep/50 p-2.5">
        <Avatar className="size-9 border-line-strong">
          <AvatarFallback>
            {currentUser.name.slice(0, 2).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1 leading-tight">
          <p className="truncate text-sm font-semibold text-ink">
            {currentUser.name}
          </p>
          <p className="letterhead text-[0.6rem] text-muted">
            {PROFILE_LABEL[currentUser.profile]}
          </p>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => {
            signOut();
            onNavigate?.();
          }}
          title="Sair da conta"
          aria-label="Sair da conta"
          className="shrink-0 text-sepia hover:bg-leather/10 hover:text-leather"
        >
          <LogOut />
        </Button>
      </div>
    </div>
  );
}
