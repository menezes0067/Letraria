/**
 * Paleta das capas geradas.
 *
 * São tons de acento sóbrios: aparecem num filete e no selo de formato,
 * enquanto o fundo permanece neutro. A escolha é estável por título, então
 * um mesmo livro mantém a mesma cor entre sessões.
 */

const COVER_ACCENTS = [
  "#a94b36", // argila
  "#5b6e5a", // sálvia
  "#4c5f73", // ardósia
  "#8c682c", // ocre
  "#7a5a6e", // ameixa
  "#3f6b6b", // petróleo
] as const;

function hashCode(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

export function coverAccentFor(title: string): string {
  return COVER_ACCENTS[hashCode(title.normalize("NFD")) % COVER_ACCENTS.length];
}

export function coverTintFor(title: string): string {
  return `color-mix(in srgb, ${coverAccentFor(title)} 7%, #fffdf8)`;
}
