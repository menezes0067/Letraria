import type { ComponentProps } from "react";

import { cn } from "../../lib/utils";

/**
 * Marca da Letraria: livro aberto com uma folha brotando da lombada.
 * O traço usa `currentColor`; a folha usa o verde de encadernação.
 */
export function BrandMark({ className, ...props }: ComponentProps<"svg">) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <circle
        cx="24"
        cy="24"
        r="21.5"
        stroke="currentColor"
        strokeOpacity="0.35"
      />
      <path
        d="M12 19c3.8-1.5 8-1.5 12 0 4-1.5 8.2-1.5 12 0v14.5c-3.8-1.5-8-1.5-12 0-4-1.5-8.2-1.5-12 0V19Z"
        fill="currentColor"
        fillOpacity="0.06"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M24 19v14.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M24 19V9"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M24 13c-3 0-5-2-5-5 3 0 5 2 5 5Z"
        className="fill-binding"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      <path
        d="M24 11c3 0 5-2 5-5-3 0-5 2-5 5Z"
        className="fill-binding"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Wordmark({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      className={cn(
        "font-display font-semibold tracking-[0.14em] text-ink",
        className,
      )}
      {...props}
    >
      LETRARIA
    </span>
  );
}

const LOGO_SIZES = {
  sm: { mark: "size-9", word: "text-xl", gap: "gap-2.5" },
  md: { mark: "size-11", word: "text-2xl", gap: "gap-3" },
  lg: { mark: "size-14", word: "text-4xl", gap: "gap-4" },
} as const;

export function Logo({
  size = "sm",
  showWordmark = true,
  className,
}: {
  size?: keyof typeof LOGO_SIZES;
  showWordmark?: boolean;
  className?: string;
}) {
  const tokens = LOGO_SIZES[size];
  return (
    <span className={cn("inline-flex items-center", tokens.gap, className)}>
      <BrandMark className={cn(tokens.mark, "shrink-0 text-leather")} />
      {showWordmark && <Wordmark className={tokens.word} />}
    </span>
  );
}
