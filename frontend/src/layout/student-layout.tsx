import { LogOut } from "lucide-react";
import type { ReactNode } from "react";
import { Link, NavLink } from "react-router-dom";

import { Logo } from "../components/brand/logo";
import { Avatar, AvatarFallback } from "../components/ui/avatar";
import { Button } from "../components/ui/button";
import { useLibrary } from "../lib/library";
import { cn } from "../lib/utils";
import { PROFILE_LABEL } from "../types";
import { MobileNav } from "./mobile-nav";
import { navFor } from "./nav";
import { PageHeader } from "./page-header";

const SKIP_LINK =
  "sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-control focus:bg-parchment focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-ink focus:shadow-lift focus:outline-none focus:ring-2 focus:ring-focus";

export function StudentLayout({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  const { currentUser, signOut } = useLibrary();
  const nav = navFor("aluno");

  return (
    <div className="paper-texture flex min-h-dvh flex-col">
      <a href="#conteudo" className={SKIP_LINK}>
        Pular para o conteúdo
      </a>

      <header className="sticky top-0 z-30 border-b border-line bg-parchment/85 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))] sm:px-8">
          <Link
            to="/app/inicio"
            className="rounded-control focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
          >
            <Logo size="sm" />
          </Link>

          <nav
            aria-label="Navegação principal"
            className="hidden items-center gap-1 lg:flex"
          >
            {nav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    "relative inline-flex items-center gap-2 rounded-control px-3 py-2 text-[0.72rem] font-bold uppercase tracking-[0.14em] transition-colors",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus",
                    isActive ? "text-ink" : "text-sepia hover:text-ink",
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <item.icon className="size-4" />
                    {item.short}
                    {isActive && (
                      <span className="absolute inset-x-2.5 bottom-0 h-[3px] rounded-t-full bg-gold" />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {currentUser && (
            <>
              <div className="hidden items-center gap-3 lg:flex">
                <Avatar className="size-9 border-line-strong">
                  <AvatarFallback>
                    {currentUser.name.slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 text-right leading-tight">
                  <p className="truncate text-xs font-semibold text-ink">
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
                  onClick={signOut}
                  title="Sair da conta"
                  aria-label="Sair da conta"
                  className="text-sepia hover:bg-leather/10 hover:text-leather"
                >
                  <LogOut />
                </Button>
              </div>

              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={signOut}
                title="Sair da conta"
                aria-label="Sair da conta"
                className="text-sepia hover:bg-leather/10 hover:text-leather lg:hidden"
              >
                <LogOut />
              </Button>
            </>
          )}
        </div>
      </header>

      <main
        id="conteudo"
        tabIndex={-1}
        className="mx-auto w-full max-w-6xl flex-1 px-5 pb-28 pt-6 outline-none sm:px-8 sm:pt-8 lg:pb-14"
      >
        <PageHeader title={title} isLibrarian={false} />
        {children}
      </main>

      <MobileNav
        items={nav.map(({ to, short, icon }) => ({ to, short, icon }))}
      />
    </div>
  );
}
