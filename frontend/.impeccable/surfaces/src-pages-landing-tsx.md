---
version: 1
slug: "src-pages-landing-tsx"
primary_target: "src/pages/landing.tsx"
related_targets: []
---

# Landing pública — `/`

Scope: rota `/` (landing pública); visitante em modo Persuade. O login existente passa a `/entrar`; `/cadastro` e `/app/*` permanecem.

Público: bibliotecário e aluno, igualmente. O visitante precisa entender em segundos que há uma ficha por volume e que cada formato tem regra própria; a ação principal é "Entrar na estante", com "Criar carteirinha" como saída secundária. Prova: títulos e prazos reais do acervo (Dom Casmurro, Ficções, Sapiens), 14/21/7 dias, multa só no físico; dados rotulados como demonstração quando necessário. Restrição: manter a identidade papel/tinta/couro/dourado/verde do app; não inventar depoimentos, métricas ou promessas.

## Direction contract

THESIS: A landing não vende um "sistema de biblioteca" abstrato; ela encena o balcão de empréstimo numa única folha onde físico, e-book e audiobook convivem com prazos diferentes. Recusa o herói com manchete, três cards iguais e botão genérico.

OWN-WORLD: Papel #FAF9F5 e #FFFDF8 como ground; tinta #211D18; couro #8F3A26/#9E2A20 para ações e carimbos; dourado #C9A961 em filetes; verde #43553F em prazos/registros. Newsreader para manchetes, Instrument Sans para corpo, DM Mono para datas e rótulos. Componentes: ficha ruleada, carimbo inclinado, filete duplo, etiqueta de lombada, seta do botão principal.

STORY: O visitante lê "Um volume, três prazos, uma ficha só", vê as três faixas com títulos, leitores e devoluções, acredita porque os dados são concretos, e entra na estante; quem ainda não tem carteirinha cria uma.

FIRST VIEWPORT: Nav com marca e ações no topo; manchete de ~58px à esquerda e uma frase de apoio à direita; abaixo, uma folha ruleada quase larga da página com três faixas horizontais, cada uma com formato, prazo, título/autor, leitor e data de devolução; botão vermelho "Entrar na estante" no topo à direita; começo de uma segunda seção aparece na base. Interação-assinatura "O carimbo da faixa": ao focar ou passar o mouse sobre uma faixa, o carimbo de prazo inclina e o filete dourado se desloca, sem esconder a ação. Gramática de movimento: as três faixas entram uma vez, em cascata curta, de um estado já visível; nenhuma revelação por seção e nenhum efeito em todo o scroll.

FORM: As três faixas de prazo, 4º de 7 estruturas ordenadas por ressonância; seed: f7058887b76b4682.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance.
