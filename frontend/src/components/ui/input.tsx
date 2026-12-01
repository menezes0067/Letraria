import * as React from "react";

import { cn } from "../../lib/utils";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "flex h-11 w-full rounded-control border border-field bg-parchment px-3.5 py-2 text-base text-ink shadow-[inset_0_1px_2px_rgb(33_29_24/0.03)] transition-colors hover:border-field-strong sm:h-10 sm:text-sm",
        "placeholder:text-muted",
        "focus-visible:border-focus focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus/30",
        "aria-invalid:border-danger aria-invalid:ring-2 aria-invalid:ring-danger/20",
        "disabled:cursor-not-allowed disabled:opacity-60",
        className,
      )}
      {...props}
    />
  );
}

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex min-h-20 w-full rounded-control border border-field bg-parchment px-3.5 py-2.5 text-base text-ink shadow-[inset_0_1px_2px_rgb(33_29_24/0.03)] transition-colors hover:border-field-strong sm:text-sm",
        "placeholder:text-muted",
        "focus-visible:border-focus focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus/30",
        "aria-invalid:border-danger aria-invalid:ring-2 aria-invalid:ring-danger/20",
        "disabled:cursor-not-allowed disabled:opacity-60",
        className,
      )}
      {...props}
    />
  );
}

export { Input, Textarea };
