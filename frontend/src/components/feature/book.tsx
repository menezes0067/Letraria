import { Headphones, Layers, BookOpen } from "lucide-react";
import { useState, type ReactNode } from "react";

import { cn } from "../../lib/utils";
import { FORMAT_STAMP } from "../../lib/dates";
import { coverAccentFor, coverTintFor } from "../../lib/covers";
import type { Book, BookFormat } from "../../types";
import { Badge } from "../ui/badge";

const FORMAT_ICON: Record<BookFormat, ReactNode> = {
  fisico: <BookOpen className="size-3.5" />,
  ebook: <Layers className="size-3.5" />,
  audiobook: <Headphones className="size-3.5" />,
};

/* ── Capa frontal ────────────────────────────────────────── */

export function BookFace({ book, className }: { book: Book; className?: string }) {
  const soldOut = book.format === "fisico" && book.availableQuantity <= 0;
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const showCover = Boolean(book.coverUrl) && failedUrl !== book.coverUrl;
  const accent = coverAccentFor(book.title);
  const longTitle = book.title.length > 34;

  return (
    <div
      className={cn(
        "@container group relative aspect-[3/4] w-full select-none overflow-hidden rounded-card",
        "shadow-paper ring-1 ring-ink/10 transition-all duration-300",
        "hover:-translate-y-1 hover:shadow-lift",
        className,
      )}
      style={{
        backgroundColor: showCover ? undefined : coverTintFor(book.title),
      }}
    >
      {showCover && book.coverUrl ? (
        <img
          src={book.coverUrl}
          alt={`Capa de ${book.title}`}
          loading="lazy"
          decoding="async"
          onError={() => setFailedUrl(book.coverUrl ?? null)}
          className="absolute inset-0 size-full object-cover"
        />
      ) : (
        <div className="flex size-full flex-col p-[7%]">
          <span
            aria-hidden
            className="absolute inset-x-0 top-0 h-[3px]"
            style={{ backgroundColor: accent }}
          />

          <span
            className="text-[0.55rem] font-bold uppercase tracking-[0.14em]"
            style={{ color: accent }}
          >
            {FORMAT_STAMP[book.format]}
          </span>

          <div className="flex flex-1 flex-col justify-end gap-1.5 pb-[6%]">
            <p className="text-[clamp(0.46rem,3.4cqw,0.62rem)] font-semibold uppercase tracking-[0.14em] text-sepia">
              {book.author}
            </p>
            <h3
              className={cn(
                "font-sans font-bold leading-[1.12] tracking-[-0.01em] text-ink",
                longTitle
                  ? "line-clamp-4 text-[clamp(0.62rem,7.2cqw,1rem)]"
                  : "line-clamp-3 text-[clamp(0.72rem,8.6cqw,1.2rem)]",
              )}
            >
              {book.title}
            </h3>
          </div>

          <div className="flex items-center justify-between gap-2 border-t border-ink/10 pt-[4%] text-[0.5rem] font-semibold uppercase tracking-[0.16em] text-sepia">
            <span>Letraria</span>
            <span>{book.year}</span>
          </div>
        </div>
      )}

      {soldOut && (
        <span className="absolute right-2 top-2 z-10 rounded-full bg-ink/85 px-2 py-0.5 text-[0.55rem] font-semibold uppercase tracking-[0.06em] text-paper backdrop-blur-sm">
          Emprestado
        </span>
      )}
    </div>
  );
}

export function BookFaceBadge({ book }: { book: Book }) {
  if (book.format !== "fisico") {
    return (
      <Badge variant="success" className="normal-case">
        Disponível · {FORMAT_STAMP[book.format]}
      </Badge>
    );
  }
  if (book.availableQuantity <= 0)
    return (
      <Badge variant="danger" className="normal-case">
        Emprestado — sem exemplares
      </Badge>
    );
  if (book.availableQuantity === 1)
    return (
      <Badge variant="gold" className="normal-case">
        Disponível · último exemplar
      </Badge>
    );
  return (
    <Badge variant="success" className="normal-case">
      Disponível · {book.availableQuantity}{" "}
      {book.availableQuantity === 1 ? "exemplar" : "exemplares"}
    </Badge>
  );
}

export function BookFormatBadge({ format }: { format: BookFormat }) {
  return (
    <Badge variant="soft" className="normal-case">
      {FORMAT_ICON[format]}
      {FORMAT_STAMP[format]}
    </Badge>
  );
}
