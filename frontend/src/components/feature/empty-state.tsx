import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center rounded-card border-2 border-dashed border-line-strong bg-parchment/70 px-5 py-12 text-center sm:py-14">
      <span className="grid size-12 place-items-center rounded-full border border-line-strong bg-paper-deep/60 text-sepia">
        <Icon className="size-6" />
      </span>
      <p className="mt-3 font-display text-xl font-semibold text-ink">{title}</p>
      <p className="mt-1 max-w-sm text-sm leading-relaxed text-sepia">
        {description}
      </p>
      {action && <div className="mt-4 w-full sm:w-auto">{action}</div>}
    </div>
  );
}
