import * as React from "react";

import { cn } from "../../lib/utils";

const badgeVariants = (className?: string) =>
  cn(
    "inline-flex items-center gap-1 rounded-tag border px-2 py-0.5 text-[0.68rem] font-semibold tracking-[0.03em] transition-colors",
    className,
  );

export function Badge(
  props: React.ComponentProps<"span"> & { variant?: "default" | "outline" | "soft" | "gold" | "success" | "danger" },
) {
  const { className, variant = "default", ...rest } = props;
  const palette: Record<NonNullable<typeof variant>, string> = {
    default: "border-binding/40 bg-binding text-bone",
    outline: "border-line-strong bg-parchment text-ink-soft",
    soft: "border-line bg-paper-deep/70 text-ink-soft",
    gold: "border-gold/40 bg-gold/10 text-gold-ink",
    success: "border-success/30 bg-success-soft text-success",
    danger: "border-danger/30 bg-danger-soft text-danger",
  };
  return (
    <span
      data-slot="badge"
      className={cn(badgeVariants(palette[variant]), className)}
      {...rest}
    />
  );
}
