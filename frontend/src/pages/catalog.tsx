import { BookPlus, PencilLine, Search, Trash2, Upload } from "lucide-react";
import { useMemo, useState, type ChangeEvent, type FormEvent } from "react";

import {
  BookFace,
  BookFaceBadge,
  BookFormatBadge,
} from "../components/feature/book";
import { EmptyState } from "../components/feature/empty-state";
import { SelfCheckoutDialog } from "../components/feature/self-checkout";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../components/ui/dialog";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { Skeleton } from "../components/ui/skeleton";
import { formatDateBR, shortId } from "../lib/dates";
import { useLibrary } from "../lib/library";
import { cn } from "../lib/utils";
import type { Book, BookFormat } from "../types";
import { FORMAT_LABEL, isBookAvailable } from "../types";

type FormatFilter = "todos" | BookFormat;
type AvailFilter = "todos" | "disponivel" | "emprestado";

const MAX_COVER_BYTES = 5 * 1024 * 1024;
const ALLOWED_COVER_TYPES = ["image/jpeg", "image/png", "image/webp"];

/** Só para preview: o arquivo original é enviado ao backend no campo `cover`. */
function fileToPreview(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Não foi possível ler a imagem."));
    reader.readAsDataURL(file);
  });
}

export function CatalogPage() {
  const { books, loading, currentUser, bookById, addBook, updateBook } =
    useLibrary();
  const [query, setQuery] = useState("");
  const [format, setFormat] = useState<FormatFilter>("todos");
  const [avail, setAvail] = useState<AvailFilter>("todos");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Book | null>(null);

  const isLibrarian = currentUser?.profile === "bibliotecario";

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return books.filter((b) => {
      const matchesFormat = format === "todos" || b.format === format;
      const matchesAvail =
        avail === "todos" ||
        (avail === "disponivel" && isBookAvailable(b)) ||
        (avail === "emprestado" && !isBookAvailable(b));
      const matchesQuery =
        q.length === 0 ||
        b.title.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q);
      return matchesFormat && matchesAvail && matchesQuery;
    });
  }, [books, query, format, avail]);

  const selected: Book | undefined = selectedId ? bookById(selectedId) : undefined;

  function openCreate() {
    setEditing(null);
    setFormOpen(true);
  }

  function openEdit(book: Book) {
    setEditing(book);
    setFormOpen(true);
  }

  return (
    <div className="grid gap-5">
      {/* faixa de busca e filtros */}
      <div className="grid gap-3 rounded-card border border-line-strong/70 bg-parchment/70 p-3 shadow-paper sm:flex sm:flex-wrap sm:items-center">
        <div className="relative w-full sm:min-w-0 sm:flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <Input
            type="search"
            placeholder="Buscar por título ou autor…"
            className="pl-10"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className="grid grid-cols-1 gap-2.5 min-[380px]:grid-cols-2 sm:flex">
          <div className="w-full sm:w-40">
            <Select value={format} onValueChange={(v) => setFormat(v as FormatFilter)}>
              <SelectTrigger aria-label="Filtrar por formato">
                <SelectValue placeholder="Formato" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos os formatos</SelectItem>
                <SelectItem value="fisico">Físico</SelectItem>
                <SelectItem value="ebook">E-book</SelectItem>
                <SelectItem value="audiobook">Audiobook</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="w-full sm:w-40">
            <Select value={avail} onValueChange={(v) => setAvail(v as AvailFilter)}>
              <SelectTrigger aria-label="Filtrar por disponibilidade">
                <SelectValue placeholder="Disponibilidade" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todas</SelectItem>
                <SelectItem value="disponivel">Disponível</SelectItem>
                <SelectItem value="emprestado">Emprestado</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        {isLibrarian && (
          <Button variant="secondary" onClick={openCreate} className="sm:ml-auto">
            <BookPlus />
            Adicionar livro
          </Button>
        )}
      </div>

      <p className="text-sm text-sepia">
        {filtered.length}{" "}
        {filtered.length === 1 ? "volume encontrado" : "volumes encontrados"}
        {format !== "todos" && ` · ${FORMAT_LABEL[format].toLowerCase()}`}
        {avail !== "todos" && ` · ${avail === "disponivel" ? "disponíveis" : "emprestados"}`}
        {query.trim() && ` · “${query.trim()}”`}
      </p>

      {/* prateleira */}
      {loading ? (
        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {Array.from({ length: 10 }).map((_, i) => (
            <Skeleton key={i} className="aspect-[3/4] w-full rounded-card" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Search}
          title="Nenhum volume encontrado."
          description="Tente outra palavra, formato ou disponibilidade na estante."
        />
      ) : (
        <div className="shelf-rail grid grid-cols-2 gap-5 pb-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {filtered.map((book) => (
            <button
              key={book.id}
              type="button"
              onClick={() => setSelectedId(book.id)}
              className="group cursor-pointer rounded-card text-left outline-none focus-visible:ring-2 focus-visible:ring-focus"
              aria-label={`Ver detalhes de ${book.title}`}
            >
              <BookFace book={book} />
              <div className="mt-2.5 flex items-start justify-between gap-2 px-0.5">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-ink">{book.title}</p>
                  <p className="truncate text-xs text-sepia">{book.author}</p>
                </div>
                <Badge variant="outline" className="hidden shrink-0 sm:inline-flex">
                  {book.year}
                </Badge>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* ficha do livro */}
      <Dialog
        open={selected !== undefined}
        onOpenChange={(open) => !open && setSelectedId(null)}
      >
        <DialogContent className="max-w-2xl">
          {selected && (
            <BookDetail
              book={selected}
              isLibrarian={isLibrarian}
              onEdit={() => openEdit(selected)}
              onClose={() => setSelectedId(null)}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* criar/editar */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="max-w-xl">
          <BookFormDialog
            key={editing?.id ?? "novo"}
            mode={editing ? "editar" : "criar"}
            initial={editing ?? undefined}
            onDone={async (input) => {
              if (editing) {
                await updateBook(editing.id, input);
              } else {
                await addBook(input);
              }
              setFormOpen(false);
            }}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}

function BookDetail({
  book,
  isLibrarian,
  onEdit,
  onClose,
}: {
  book: Book;
  isLibrarian: boolean;
  onEdit: () => void;
  onClose: () => void;
}) {
  const { removeBook } = useLibrary();
  const [confirming, setConfirming] = useState(false);
  const [borrowOpen, setBorrowOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const outOfStock = book.format === "fisico" && book.availableQuantity <= 0;

  async function remove() {
    setError(null);
    try {
      await removeBook(book.id);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível excluir.");
      setConfirming(false);
    }
  }

  return (
    <div className="grid gap-5">
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2">
          Ficha do volume
          <span className="font-mono text-xs font-normal text-muted">
            #{shortId(book.id)}
          </span>
        </DialogTitle>
        <DialogDescription>
          Registro catalográfico do exemplar na estante Letraria.
        </DialogDescription>
      </DialogHeader>

      <div className="grid gap-6 sm:grid-cols-[168px_1fr]">
        <BookFace book={book} className="w-32 sm:w-40" />
        <dl className="grid content-start gap-4">
          <div>
            <dt className="letterhead text-muted">Título</dt>
            <dd className="mt-1 font-display text-2xl font-semibold text-ink">
              {book.title}
            </dd>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <dt className="letterhead text-muted">Autor</dt>
              <dd className="mt-1 text-ink-soft">{book.author}</dd>
            </div>
            <div>
              <dt className="letterhead text-muted">Ano</dt>
              <dd className="mt-1 text-ink-soft">{book.year}</dd>
            </div>
          </div>
          <div>
            <dt className="letterhead text-muted">Formato</dt>
            <dd className="mt-1.5">
              <BookFormatBadge format={book.format} />
            </dd>
          </div>
          <div>
            <dt className="letterhead text-muted">Disponibilidade</dt>
            <dd className="mt-1.5">
              <BookFaceBadge book={book} />
            </dd>
          </div>
          <div>
            <dt className="letterhead text-muted">Registrado em</dt>
            <dd className="mt-1 text-sm text-ink-soft">
              {formatDateBR(book.createdAt)}
            </dd>
          </div>
        </dl>
      </div>

      {!isLibrarian && (
        <div className="rounded-card border border-line bg-paper-deep/40 p-4">
          <p className="letterhead text-muted">Retirada</p>
          <p className="mt-1 text-sm text-sepia">
            Retire pelo seu próprio registro — o prazo de devolução é calculado
            conforme o formato do volume.
          </p>
          <Button
            type="button"
            className="mt-3 w-full sm:w-auto"
            disabled={outOfStock}
            onClick={() => setBorrowOpen(true)}
          >
            <BookPlus />
            {outOfStock ? "Sem exemplares agora" : "Pegar emprestado"}
          </Button>
        </div>
      )}

      {error && (
        <p className="rounded-card border border-danger/30 bg-danger-soft px-3 py-2 text-sm font-medium text-danger">
          {error}
        </p>
      )}

      <DialogFooter className="gap-3 sm:justify-between">
        <div
          className={cn(
            "w-full flex-col gap-2 [&>button]:w-full sm:w-auto sm:flex-row sm:items-center sm:[&>button]:w-auto",
            isLibrarian ? "flex" : "hidden",
          )}
        >
          {confirming ? (
            <>
              <Button variant="ghost" onClick={() => setConfirming(false)}>
                Cancelar
              </Button>
              <Button variant="destructive" onClick={remove}>
                <Trash2 />
                Confirmar exclusão
              </Button>
            </>
          ) : (
            <>
              <Button variant="outline" onClick={onEdit}>
                <PencilLine />
                Editar ficha
              </Button>
              <Button
                variant="ghost"
                className="text-danger hover:bg-danger-soft hover:text-danger"
                onClick={() => setConfirming(true)}
              >
                <Trash2 />
                Excluir
              </Button>
            </>
          )}
        </div>
        <Button variant="secondary" onClick={onClose}>
          Fechar ficha
        </Button>
      </DialogFooter>

      {!isLibrarian && (
        <SelfCheckoutDialog
          open={borrowOpen}
          onOpenChange={setBorrowOpen}
          initialBookId={book.id}
        />
      )}
    </div>
  );
}

function BookFormDialog({
  mode,
  initial,
  onDone,
}: {
  mode: "criar" | "editar";
  initial?: Book;
  onDone: (input: import("../services/api").BookInput) => Promise<void>;
}) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [author, setAuthor] = useState(initial?.author ?? "");
  const [year, setYear] = useState(initial?.year.toString() ?? "1900");
  const [format, setFormat] = useState<BookFormat>(initial?.format ?? "fisico");
  const [quantity, setQuantity] = useState(
    initial ? initial.availableQuantity.toString() : "1",
  );
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState(initial?.coverUrl ?? undefined);
  const [removeCover, setRemoveCover] = useState(false);
  const [coverError, setCoverError] = useState<string | null>(null);
  const [coverLoading, setCoverLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const isPhysical = format === "fisico";

  async function onCoverFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setCoverError(null);
    if (!ALLOWED_COVER_TYPES.includes(file.type)) {
      setCoverError("Use uma imagem JPEG, PNG ou WebP.");
      return;
    }
    if (file.size > MAX_COVER_BYTES) {
      setCoverError("A imagem deve ter no máximo 5 MB.");
      return;
    }

    setCoverLoading(true);
    try {
      setPreviewUrl(await fileToPreview(file));
      setCoverFile(file);
      setRemoveCover(false);
    } catch (err) {
      setCoverError(
        err instanceof Error ? err.message : "Não foi possível processar a imagem.",
      );
    } finally {
      setCoverLoading(false);
    }
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setFormError(null);
    setSaving(true);
    try {
      await onDone({
        title: title.trim(),
        author: author.trim(),
        year: Number(year) || new Date().getFullYear(),
        format,
        availableQuantity: isPhysical ? Math.max(0, Number(quantity) || 0) : 1,
        coverFile: coverFile ?? undefined,
        removeCover,
      });
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Não foi possível salvar o livro.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-4">
      <DialogHeader>
        <DialogTitle>{mode === "criar" ? "Adquirir novo volume" : "Editar ficha do livro"}</DialogTitle>
        <DialogDescription>
          {mode === "criar"
            ? "Registre uma nova obra no catálogo da estante."
            : "Atualize os dados catalográficos do exemplar."}
        </DialogDescription>
      </DialogHeader>

      <div className="grid gap-4">
        <div className="grid gap-2">
          <Label htmlFor="bk-title">Título</Label>
          <Input
            id="bk-title"
            required
            placeholder="Grande Sertão: Veredas"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="bk-author">Autor</Label>
          <Input
            id="bk-author"
            required
            placeholder="João Guimarães Rosa"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
          />
        </div>

        <div className="grid gap-2">
          <Label>Capa do livro</Label>
          <div className="flex items-start gap-4">
            <BookFace
              book={{
                id: "preview",
                title: title.trim() || "Título do livro",
                author: author.trim() || "Autor",
                year: Number(year) || new Date().getFullYear(),
                format,
                availableQuantity: Math.max(1, Number(quantity) || 1),
                coverUrl: previewUrl,
                createdAt: "",
              }}
              className="w-20 shrink-0 sm:w-24"
            />
            <div className="grid min-w-0 flex-1 content-start gap-2">
              <label className="inline-flex h-11 w-fit cursor-pointer items-center gap-2 rounded-control border border-field bg-parchment px-3.5 text-sm font-semibold text-ink-soft transition-colors hover:border-field-strong hover:bg-bone focus-within:border-focus focus-within:ring-2 focus-within:ring-focus/30 sm:h-10">
                <Upload className="size-4" />
                {coverLoading ? "Lendo imagem…" : "Enviar imagem"}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="sr-only"
                  disabled={coverLoading}
                  onChange={onCoverFile}
                />
              </label>
              <p className="text-xs text-muted">
                JPEG, PNG ou WebP até 5 MB. Sem imagem, a estante usa uma capa gerada.
              </p>
              {previewUrl && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="w-fit justify-start text-danger hover:bg-danger-soft hover:text-danger"
                  onClick={() => {
                    setCoverFile(null);
                    setPreviewUrl(undefined);
                    setRemoveCover(true);
                    setCoverError(null);
                  }}
                >
                  <Trash2 />
                  Remover capa
                </Button>
              )}
              {coverError && (
                <p className="text-xs font-medium text-danger">{coverError}</p>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="grid gap-2">
            <Label htmlFor="bk-year">Ano</Label>
            <Input
              id="bk-year"
              type="number"
              min="1000"
              max="2100"
              required
              value={year}
              onChange={(e) => setYear(e.target.value)}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="bk-format">Formato</Label>
            <Select value={format} onValueChange={(v) => setFormat(v as BookFormat)}>
              <SelectTrigger id="bk-format">
                <SelectValue placeholder="Formato" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="fisico">{FORMAT_LABEL.fisico}</SelectItem>
                <SelectItem value="ebook">{FORMAT_LABEL.ebook}</SelectItem>
                <SelectItem value="audiobook">{FORMAT_LABEL.audiobook}</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {isPhysical ? (
            <div className="grid gap-2">
              <Label htmlFor="bk-qty">Exemplares</Label>
              <Input
                id="bk-qty"
                type="number"
                min="0"
                required
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
              />
            </div>
          ) : (
            <div className="grid gap-2">
              <Label>Estoque</Label>
              <Input disabled value={`${FORMAT_LABEL[format]} · sempre`} />
            </div>
          )}
        </div>
      </div>

      {formError && (
        <p
          role="alert"
          className="rounded-card border border-danger/30 bg-danger-soft px-3 py-2 text-sm font-medium text-danger"
        >
          {formError}
        </p>
      )}

      <DialogFooter>
        <Button type="submit" disabled={saving}>
          {saving
            ? "Salvando…"
            : mode === "criar"
              ? "Registrar na estante"
              : "Salvar alterações"}
        </Button>
      </DialogFooter>
    </form>
  );
}