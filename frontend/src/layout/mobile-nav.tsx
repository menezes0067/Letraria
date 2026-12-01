import type { LucideIcon } from "lucide-react";
import { NavLink } from "react-router-dom";

import { cn } from "../lib/utils";

export interface MobileNavItem {
  to: string;
  short: string;
  icon: LucideIcon;
}

export function MobileNav({ items }: { items: MobileNavItem[] }) {
  return (
    <nav
      aria-label="Navegação principal"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-parchment/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
    >
      <div className="mx-auto flex max-w-md items-stretch">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              cn(
                "relative flex min-h-14 flex-1 flex-col items-center gap-1 px-1 py-2 text-center text-[0.6rem] font-bold uppercase leading-tight tracking-[0.06em] transition-colors sm:px-2 sm:text-[0.65rem] sm:tracking-[0.14em]",
                "hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-focus",
                isActive ? "text-leather" : "text-sepia",
              )
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <span
                    aria-hidden
                    className="absolute inset-x-3 top-0 h-0.5 rounded-full bg-gold"
                  />
                )}
                <item.icon className="size-5" />
                <span className="break-words">{item.short}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
