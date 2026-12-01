import {
  ArrowRight,
  BookOpen,
  BookText,
  Check,
  ClipboardList,
  Headphones,
  UserRound,
} from "lucide-react";
import { useState, type CSSProperties, type ReactNode } from "react";
import { Link } from "react-router-dom";

import { BrandMark, Wordmark } from "../components/brand/logo";
import { Button } from "../components/ui/button";
import { addDays, formatBRL, formatDateBR, todayISO } from "../lib/dates";
import { cn } from "../lib/utils";
import {
  FINE_SETTINGS,
  FORMAT_LABEL,
  FORMAT_SETTINGS,
  type BookFormat,
} from "../types";

const FORMAT_ORDER: BookFormat[] = ["fisico", "ebook", "audiobook"];

const FORMAT_ICON: Record<BookFormat, ReactNode> = {
  fisico: <BookOpen className="size-4" aria-hidden="true" strokeWidth={1.8} />,
  ebook: <BookText className="size-4" aria-hidden="true" strokeWidth={1.8} />,
  audiobook: <Headphones className="size-4" aria-hidden="true" strokeWidth={1.8} />,
};

const DEMO_BOOK: Record<
  BookFormat,
  { title: string; author: string; reader: string; stock: string; borrowedDaysAgo: number }
> = {
  fisico: {
    title: "Dom Casmurro",
    author: "Machado de Assis",
    reader: "Ana Beatriz Souza",
    stock: "3 exemplares no acervo",
    borrowedDaysAgo: 6,
  },
  ebook: {
    title: "Ficções",
    author: "Jorge Luis Borges",
    reader: "Ana Beatriz Souza",
    stock: "Acesso digital imediato",
    borrowedDaysAgo: 4,
  },
  audiobook: {
    title: "Sapiens: Uma Breve História da Humanidade",
    author: "Yuval Noah Harari",
    reader: "Lucas Ferreira",
    stock: "Escuta liberada sem estoque",
    borrowedDaysAgo: 2,
  },
};

const today = todayISO();

function fineRule(format: BookFormat) {
  const fine = FORMAT_SETTINGS[format].finePerDay;
  return fine > 0
    ? `${formatBRL(fine)}/dia após 3 dias, até ${formatBRL(FINE_SETTINGS.maxFine)}`
    : "Sem multa por atraso";
}

function stockRule(format: BookFormat) {
  return FORMAT_SETTINGS[format].hasStock
    ? "Estoque por exemplar"
    : "Acesso digital direto";
}

export function Landing() {
  const [selected, setSelected] = useState<BookFormat>("fisico");
  const settings = FORMAT_SETTINGS[selected];
  const selectedBook = DEMO_BOOK[selected];

  return (
    <div className="paper-texture flex min-h-dvh flex-col bg-paper text-ink">
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-control focus:bg-parchment focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-ink focus:shadow-lift focus:outline-none focus:ring-2 focus:ring-focus"
      >
        Pular para o conteúdo
      </a>
      <header className="border-b border-line bg-paper">
        <div className="mx-auto flex h-[4.5rem] max-w-[1440px] items-center justify-between gap-3 px-5 sm:px-8 lg:px-12">
          <Link
            to="/"
            aria-label="Letraria — página inicial"
            className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-control focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus sm:gap-2.5"
          >
            <BrandMark className="size-8 shrink-0 text-leather sm:size-9" />
            <Wordmark className="text-base tracking-[0.12em] sm:text-xl" />
          </Link>

          <nav aria-label="Navegação principal" className="flex items-center gap-1 sm:gap-3">
            <a
              href="#plataforma"
              className="hidden min-h-11 items-center rounded-control px-3 text-sm font-medium text-ink-soft transition-colors hover:bg-paper-deep hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus lg:inline-flex"
            >
              A plataforma
            </a>
            <a
              href="#formatos"
              className="hidden min-h-11 items-center rounded-control px-3 text-sm font-medium text-ink-soft transition-colors hover:bg-paper-deep hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus lg:inline-flex"
            >
              Formatos
            </a>
            <a
              href="#rotina"
              className="hidden min-h-11 items-center rounded-control px-3 text-sm font-medium text-ink-soft transition-colors hover:bg-paper-deep hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus lg:inline-flex"
            >
              Rotina
            </a>
            <Link
              to="/cadastro"
              className="hidden min-h-11 items-center rounded-control px-3 text-sm font-semibold text-binding transition-colors hover:text-leather focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus sm:inline-flex"
            >
              Criar carteirinha
            </Link>
            <Button asChild size="sm" className="px-3 sm:px-5 sm:text-sm">
              <Link to="/entrar" aria-label="Entrar na estante">
                <span className="sm:hidden">Entrar</span>
                <span className="hidden sm:inline">Entrar na estante</span>
                <ArrowRight className="action-arrow" aria-hidden="true" />
              </Link>
            </Button>
          </nav>
        </div>
      </header>

      <main id="conteudo" tabIndex={-1} className="flex-1 outline-none">
        <section aria-labelledby="landing-title" className="mx-auto max-w-[1440px] px-5 pt-8 pb-10 sm:px-8 sm:pb-12 lg:px-12 lg:pt-10">
          <div className="grid items-end gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(18rem,24rem)] lg:gap-16">
            <h1
              id="landing-title"
              className="display-heading max-w-[12ch] font-display text-[clamp(2.5rem,4.8vw,4.5rem)] leading-[1.02] font-semibold tracking-[-0.04em] text-balance text-ink sm:max-w-[14ch]"
            >
              Um volume, três prazos, <span className="text-leather">uma ficha só.</span>
            </h1>
            <p className="max-w-[42ch] text-base leading-relaxed text-pretty text-sepia lg:pb-2">
              A Letraria é a plataforma de empréstimos da biblioteca: físico, e-book
              e audiobook na mesma estante, cada formato com a sua regra. A retirada
              vira registro, não conversa.
            </p>
          </div>

          <div className="loan-sheet landing-ledger mt-8 lg:mt-10">
            <div className="double-rule pointer-events-none absolute inset-x-4 top-4" />
            <div className="landing-ledger-head relative flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-line-strong bg-paper-deep/60 px-5 py-3 sm:px-7">
              <p className="letterhead text-leather">Ficha de empréstimo · demonstração</p>
              <p className="tabular-nums font-mono text-xs text-sepia">
                Emitida em {formatDateBR(today)}
              </p>
            </div>

            <div
              role="group"
              aria-label="Empréstimos ilustrativos por formato; escolha uma faixa para ver a regra aplicada"
              className="relative"
            >
              <div className="hidden border-b border-line px-5 py-2.5 sm:grid sm:grid-cols-[minmax(9rem,0.9fr)_minmax(0,1.7fr)_minmax(10rem,0.9fr)] sm:gap-4 sm:px-7" aria-hidden="true">
                <span className="letterhead text-[0.6rem] text-muted">Formato</span>
                <span className="letterhead text-[0.6rem] text-muted">Volume e leitor</span>
                <span className="letterhead text-right text-[0.6rem] text-muted">
                  Devolução prevista
                </span>
              </div>

              {FORMAT_ORDER.map((format, index) => {
                const book = DEMO_BOOK[format];
                const due = addDays(today, FORMAT_SETTINGS[format].dueDays);
                const active = selected === format;
                return (
                  <button
                    key={format}
                    type="button"
                    aria-pressed={active}
                    aria-label={`${FORMAT_LABEL[format]}: ${book.title}, devolução prevista para ${formatDateBR(due)}`}
                    onClick={() => setSelected(format)}
                    style={{ "--lane-index": index } as CSSProperties}
                    className={cn(
                      "landing-lane landing-ledger-columns w-full border-b border-line px-5 py-4 text-left last:border-b-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-inset sm:px-7",
                      active && "landing-lane-active",
                    )}
                  >
                    <span className="landing-cell flex min-w-0 items-center gap-3" data-label="Formato">
                      <span className="landing-lane-icon">{FORMAT_ICON[format]}</span>
                      <span className="min-w-0">
                        <span className="block text-sm font-bold text-ink">
                          {FORMAT_LABEL[format]}
                        </span>
                        <span className="tabular-nums block font-mono text-xs text-sepia">
                          {FORMAT_SETTINGS[format].dueDays} dias · {fineRule(format).split(" após")[0]}
                        </span>
                      </span>
                    </span>

                    <span className="landing-cell min-w-0" data-label="Volume e leitor">
                      <span className="block font-display text-lg leading-snug font-semibold text-balance text-ink sm:truncate">
                        {book.title}
                      </span>
                      <span className="mt-0.5 block font-display text-xs leading-relaxed text-pretty text-sepia">
                        {book.author} · {book.reader} · registrado em{" "}
                        {formatDateBR(addDays(today, -book.borrowedDaysAgo))}
                      </span>
                    </span>

                    <span className="landing-cell landing-due text-left sm:text-right" data-label="Devolução prevista">
                      <span className="tabular-nums block font-mono text-sm font-medium text-binding">
                        {formatDateBR(due)}
                      </span>
                      <span className="mt-0.5 block text-[0.7rem] text-sepia">{book.stock}</span>
                      <span className="landing-stamp rubber-stamp mt-2 inline-block text-leather">
                        ver regra
                      </span>
                    </span>
                    <span className="landing-foil" aria-hidden="true" />
                  </button>
                );
              })}
            </div>

            <div className="landing-detail relative border-t border-line-strong bg-paper-deep/40 px-5 py-4 sm:px-7" aria-live="polite">
              <div key={selected} className="animate-stamp flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
                <div className="min-w-0">
                  <p className="letterhead text-muted">Regra aplicada</p>
                  <p className="mt-0.5 font-display text-lg leading-tight text-balance text-ink">
                    {FORMAT_LABEL[selected]} · {settings.dueDays} dias · {selectedBook.title}
                  </p>
                </div>
                <div className="min-w-0 text-left sm:text-right">
                  <p className="tabular-nums font-mono text-xs text-ink-soft">
                    Devolução em {formatDateBR(addDays(today, settings.dueDays))}
                  </p>
                  <p className="mt-0.5 text-xs text-pretty text-sepia">
                    {fineRule(selected)} · {stockRule(selected)}
                  </p>
                </div>
                <span className="rubber-stamp shrink-0 text-binding sm:ml-auto">
                  {settings.finePerDay > 0 ? "com multa" : "sem multa"}
                </span>
              </div>
            </div>
          </div>

          <p className="mt-3 text-xs text-sepia">
            Dados ilustrativos do acervo de demonstração; prazos e multas seguem as regras do sistema.
          </p>
        </section>

        <section id="plataforma" className="border-t border-line bg-bone/70">
          <div className="mx-auto max-w-[1440px] px-5 py-10 sm:px-8 sm:py-12 lg:px-12 lg:py-14">
            <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-16">
              <div className="min-w-0">
                <p className="letterhead text-muted">A plataforma</p>
                <h2 className="display-heading mt-3 max-w-[20ch] font-display text-[clamp(1.8rem,3vw,2.6rem)] leading-tight font-semibold tracking-[-0.04em] text-balance text-ink">
                  A estante da biblioteca, organizada em uma plataforma.
                </h2>
                <p className="mt-4 max-w-[52ch] text-sm leading-relaxed text-pretty text-sepia">
                  A Letraria reúne catálogo, carteirinha de leitor e controle de
                  empréstimos em um só lugar. O bibliotecário cuida do acervo e das
                  retiradas; o leitor acompanha seus volumes com clareza.
                </p>
              </div>

              <dl className="grid gap-x-6 gap-y-6 sm:grid-cols-3">
                {[
                  {
                    icon: <BookOpen className="size-4 text-leather" aria-hidden="true" strokeWidth={1.8} />,
                    title: "Catálogo vivo",
                    text: "Acervo físico e digital com disponibilidade e regras por formato.",
                  },
                  {
                    icon: <ClipboardList className="size-4 text-leather" aria-hidden="true" strokeWidth={1.8} />,
                    title: "Empréstimos claros",
                    text: "Prazo, devolução e multa calculados no ato da retirada.",
                  },
                  {
                    icon: <UserRound className="size-4 text-leather" aria-hidden="true" strokeWidth={1.8} />,
                    title: "Carteirinha do leitor",
                    text: "Cada leitor vê seus empréstimos, prazos e histórico em um só lugar.",
                  },
                ].map((item) => (
                  <div key={item.title} className="min-w-0 border-t border-line-strong pt-4">
                    <dt className="flex items-center gap-2 font-display text-base font-semibold text-ink">
                      <span className="shrink-0">{item.icon}</span>
                      <span className="min-w-0">{item.title}</span>
                    </dt>
                    <dd className="mt-2 text-sm leading-relaxed text-pretty text-sepia">
                      {item.text}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        <section id="formatos" className="border-t border-line bg-paper">
          <div className="mx-auto max-w-[1440px] px-5 py-10 sm:px-8 sm:py-12 lg:px-12 lg:py-14">
            <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
              <h2 className="display-heading max-w-[26ch] font-display text-[clamp(1.8rem,3vw,2.6rem)] leading-tight font-semibold tracking-[-0.04em] text-balance text-ink">
                A regra muda com o formato — não com o bibliotecário.
              </h2>
              <p className="max-w-[42ch] text-sm leading-relaxed text-pretty text-sepia">
                Cada ficha sai com prazo, estoque e multa próprios. Nada de tratar
                e-book e audiobook como livro físico.
              </p>
            </div>

            <dl className="mt-6 border-t border-line-strong">
              {FORMAT_ORDER.map((format) => {
                const settings = FORMAT_SETTINGS[format];
                return (
                  <div className="ledger-row" key={format}>
                    <dt className="flex items-center gap-2 font-display text-base font-semibold text-ink">
                      {FORMAT_ICON[format]}
                      {FORMAT_LABEL[format]}
                    </dt>
                    <dd className="text-sm text-ink-soft">
                      <span className="letterhead mr-2 text-[0.6rem] text-muted">Prazo</span>
                      <span className="tabular-nums font-mono">{settings.dueDays} dias</span>
                    </dd>
                    <dd className="text-sm text-ink-soft">{stockRule(format)}</dd>
                    <dd className="text-sm text-ink-soft">{fineRule(format)}</dd>
                  </div>
                );
              })}
            </dl>
          </div>
        </section>

        <section id="rotina" className="border-t border-line bg-bone/70">
          <div className="mx-auto max-w-[1440px] px-5 py-10 sm:px-8 sm:py-12 lg:px-12 lg:py-14">
            <h2 className="display-heading max-w-[26ch] font-display text-[clamp(1.8rem,3vw,2.6rem)] leading-tight font-semibold tracking-[-0.04em] text-balance text-ink">
              Uma estante, duas mãos.
            </h2>

            <div className="mt-6 grid gap-5 md:grid-cols-2 md:gap-8 lg:gap-12">
              <article className="workflow-lane min-w-0">
                <h3 className="flex items-center gap-2 font-display text-lg font-semibold text-ink">
                  <ClipboardList className="size-5 shrink-0 text-leather" aria-hidden="true" strokeWidth={1.8} />
                  No balcão
                </h3>
                <p className="mt-2 max-w-[48ch] text-sm leading-relaxed text-pretty text-sepia">
                  O bibliotecário cadastra o volume, registra a retirada e confere
                  a devolução com multa apenas quando a regra pede.
                </p>
                <ul className="mt-4 space-y-2 text-sm leading-relaxed text-ink-soft">
                  <li className="flex gap-2">
                    <Check className="mt-0.5 size-4 shrink-0 text-binding" aria-hidden="true" />
                    <span>Ficha por livro, com formato e exemplares.</span>
                  </li>
                  <li className="flex gap-2">
                    <Check className="mt-0.5 size-4 shrink-0 text-binding" aria-hidden="true" />
                    <span>Histórico de empréstimos e atividade registrado.</span>
                  </li>
                </ul>
              </article>

              <article className="workflow-lane min-w-0">
                <h3 className="flex items-center gap-2 font-display text-lg font-semibold text-ink">
                  <UserRound className="size-5 shrink-0 text-binding" aria-hidden="true" strokeWidth={1.8} />
                  Na carteirinha
                </h3>
                <p className="mt-2 max-w-[48ch] text-sm leading-relaxed text-pretty text-sepia">
                  O leitor consulta o catálogo, acompanha os prazos e devolve o
                  volume — inclusive por autoatendimento.
                </p>
                <ul className="mt-4 space-y-2 text-sm leading-relaxed text-ink-soft">
                  <li className="flex gap-2">
                    <Check className="mt-0.5 size-4 shrink-0 text-binding" aria-hidden="true" />
                    <span>Retiradas visíveis em um só lugar.</span>
                  </li>
                  <li className="flex gap-2">
                    <Check className="mt-0.5 size-4 shrink-0 text-binding" aria-hidden="true" />
                    <span>Devolução com prazo e valor de multa claros.</span>
                  </li>
                </ul>
              </article>
            </div>
          </div>
        </section>

        <section id="registros" className="border-y border-leather-deep bg-shelf text-bone">
          <div className="mx-auto grid max-w-[1440px] gap-6 px-5 py-9 sm:px-8 sm:py-11 lg:grid-cols-[minmax(18rem,26rem)_1fr] lg:gap-16 lg:px-12 lg:py-12">
            <div>
              <h2 className="display-heading max-w-[22ch] font-display text-[clamp(1.8rem,3vw,2.6rem)] leading-tight font-semibold tracking-[-0.04em]">
                Cada gesto deixa registro.
              </h2>
              <p className="mt-3 max-w-[52ch] text-sm leading-relaxed text-bone/80">
                Retirada, devolução e cadastro viram linha com data e responsável.
                A auditoria acompanha.
              </p>
              <div className="foil-rule mt-6 max-w-40" />
            </div>
            <ol className="divide-y divide-bone/20 border-y border-bone/20">
              {[
                { id: "a1", time: "09:12", actor: "Marina Costa", action: "cadastrou Torto Arado no acervo" },
                { id: "a2", time: "09:26", actor: "Marina Costa", action: "atualizou a ficha de Torto Arado" },
                { id: "a3", time: "10:38", actor: "Ana Beatriz Souza", action: "retirou Dom Casmurro · devolução em 14 dias" },
                { id: "a4", time: "15:04", actor: "Lucas Ferreira", action: "carimbou a retirada de Sapiens · 7 dias" },
              ].map((entry) => (
                <li key={entry.id} className="grid gap-1 py-4 sm:grid-cols-[4.5rem_1fr] sm:gap-4">
                  <span className="tabular-nums font-mono text-xs text-gold-soft">{entry.time}</span>
                  <span className="font-display text-sm leading-relaxed text-pretty text-bone/90">
                    <strong className="font-semibold text-bone">{entry.actor}</strong> {entry.action}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="border-t border-line bg-paper">
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-x-10 gap-y-6 px-5 py-10 sm:px-8 sm:py-12 lg:px-12 lg:py-14">
            <div className="min-w-0">
              <h2 className="display-heading font-display text-[clamp(1.8rem,3vw,2.6rem)] leading-tight font-semibold tracking-[-0.04em] text-balance text-ink">
                Abra a ficha. A estante faz o resto.
              </h2>
              <p className="mt-2 max-w-[54ch] text-sm leading-relaxed text-pretty text-sepia">
                Entre com sua carteirinha ou crie uma nova para usar a plataforma.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
              <Button asChild size="lg">
                <Link to="/entrar">
                  Entrar na estante <ArrowRight className="action-arrow" aria-hidden="true" />
                </Link>
              </Button>
              <Link
                to="/cadastro"
                className="inline-flex min-h-11 items-center rounded-control px-1 text-sm font-semibold text-binding underline decoration-line-strong underline-offset-4 transition-colors hover:text-leather focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
              >
                Criar carteirinha
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-line bg-paper">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-x-8 gap-y-3 px-5 py-5 text-xs text-muted sm:px-8 lg:px-12">
          <div className="flex items-center gap-2">
            <BrandMark className="size-7 shrink-0 text-leather" />
            <Wordmark className="text-xs tracking-[0.12em]" />
            <span className="hidden sm:inline">· Livraria de bairro — empréstimo de livros</span>
          </div>
          <nav aria-label="Rodapé" className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <a href="#plataforma" className="inline-flex min-h-8 items-center hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus">
              A plataforma
            </a>
            <a href="#formatos" className="inline-flex min-h-8 items-center hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus">
              Formatos
            </a>
            <a href="#rotina" className="inline-flex min-h-8 items-center hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus">
              Rotina
            </a>
            <Link to="/entrar" className="inline-flex min-h-8 items-center hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus">
              Entrar
            </Link>
          </nav>
          <p>Projeto acadêmico · dados sintéticos</p>
        </div>
      </footer>
    </div>
  );
}
