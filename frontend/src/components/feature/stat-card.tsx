import type { ReactNode } from "react";

import { cn } from "../../lib/utils";
import { Card, CardContent } from "../ui/card";

export function StatCard({
  label,
  value,
  hint,
  icon,
  tone = "ink",
  className,
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon?: ReactNode;
  tone?: "ink" | "leather" | "binding" | "gold" | "danger" | "success";
  className?: string;
}) {
  const tones: Record<string, string> = {
    ink: "text-ink bg-paper-deep",
    leather: "text-leather bg-leather/10",
    binding: "text-binding bg-binding/10",
    gold: "text-gold bg-gold/10",
    danger: "text-danger bg-danger/10",
    success: "text-success bg-success/10",
  };
  return (
    <Card className={cn("card-spine transition-shadow hover:shadow-lift", className)}>
      <CardContent className="flex items-center gap-3.5 py-5 sm:gap-4">
        {icon && (
          <span
            className={cn(
              "flex size-11 shrink-0 items-center justify-center rounded-tag border border-line-strong/60 [&_svg]:size-5",
              tones[tone],
            )}
          >
            {icon}
          </span>
        )}
        <div className="min-w-0">
          <p className="letterhead text-[0.62rem] leading-tight tracking-[0.08em] text-muted sm:text-[0.7rem] sm:tracking-[0.16em]">
            {label}
          </p>
          <p className="mt-1 truncate font-display text-2xl font-semibold leading-none text-ink sm:text-3xl">
            {value}
          </p>
          {hint && <p className="mt-1.5 text-xs leading-snug text-sepia">{hint}</p>}
        </div>
      </CardContent>
    </Card>
  );
}
