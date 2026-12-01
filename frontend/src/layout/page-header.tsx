export function PageHeader({
  title,
  isLibrarian,
}: {
  title: string;
  isLibrarian: boolean;
}) {
  return (
    <header className="mb-6 flex flex-col gap-2 border-b border-line-strong/70 pb-5 sm:mb-8 sm:flex-row sm:items-end sm:justify-between sm:gap-4">
      <div className="min-w-0">
        <p className="letterhead text-[0.62rem] leading-tight tracking-[0.08em] text-muted sm:text-[0.7rem] sm:tracking-[0.16em]">
          {isLibrarian
            ? "Letraria · Painel do bibliotecário"
            : "Letraria · Livraria de bairro"}
        </p>
        <h1 className="mt-2 font-display text-2xl font-semibold leading-tight text-ink sm:text-4xl">
          {title}
        </h1>
      </div>
      <p className="font-display text-xs italic text-sepia sm:pb-1 sm:text-sm">
        {new Date().toLocaleDateString("pt-BR", {
          weekday: "long",
          day: "numeric",
          month: "long",
        })}
      </p>
    </header>
  );
}
