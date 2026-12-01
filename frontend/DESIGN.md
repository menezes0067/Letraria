---
name: Letraria
description: Gestão de empréstimos de biblioteca escolar com cara de ficha, carimbo e lombada.
colors:
  paper: "#faf9f5"
  bone: "#fffdf8"
  parchment: "#ffffff"
  paper-deep: "#f3f0e8"
  shelf: "#211c16"
  ink: "#211d18"
  ink-soft: "#433d35"
  sepia: "#6b6257"
  muted: "#70685c"
  line: "#ece7dd"
  line-strong: "#d8d0c2"
  leather: "#8f3a26"
  leather-deep: "#6f2b1b"
  action: "#9e2a20"
  action-deep: "#7c1f17"
  binding: "#43553f"
  gold: "#9a7a2e"
  gold-soft: "#c9a961"
typography:
  display:
    fontFamily: "Newsreader, Georgia, serif"
    fontSize: "4.4rem"
    fontWeight: 600
    lineHeight: 1.02
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "Newsreader, Georgia, serif"
    fontSize: "2.6rem"
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: "-0.04em"
  title:
    fontFamily: "Newsreader, Georgia, serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.2
  body:
    fontFamily: "Instrument Sans, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "Instrument Sans, system-ui, sans-serif"
    fontSize: "0.7rem"
    fontWeight: 700
    letterSpacing: "0.16em"
    textTransform: uppercase
  data:
    fontFamily: "DM Mono, ui-monospace, monospace"
    fontSize: "0.8125rem"
    fontWeight: 400
    fontVariantNumeric: tabular-nums
rounded:
  tag: "3px"
  control: "6px"
  card: "10px"
  panel: "14px"
spacing:
  tight: "0.5rem"
  row: "1rem"
  section: "3.5rem"
components:
  button-primary:
    backgroundColor: "{colors.action}"
    textColor: "{colors.bone}"
    typography: "{typography.body}"
    rounded: "{rounded.control}"
    padding: "0.5rem 1.25rem"
  button-primary-hover:
    backgroundColor: "{colors.action-deep}"
    textColor: "{colors.bone}"
    typography: "{typography.body}"
    rounded: "{rounded.control}"
    padding: "0.5rem 1.25rem"
  button-secondary:
    backgroundColor: "{colors.parchment}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.control}"
    padding: "0.5rem 1.25rem"
  loan-sheet:
    backgroundColor: "{colors.bone}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
  stamp:
    backgroundColor: "transparent"
    textColor: "{colors.leather}"
    typography: "{typography.label}"
    rounded: "{rounded.tag}"
---

# Design System: Letraria

## Overview

**Creative North Star: "O Balcão de Papel"**

A Letraria não se apresenta como painel de gestão genérico: ela parece o balcão de uma biblioteca de bairro transportado para a tela. Papel quente, tinta escura, encadernação em vermelho-couro e detalhes em latão formam um sistema editorial e tátil, sem illustrations decorativas e sem glóbulos de dados. A interface fala a língua da ficha catalográfica: linha ruleada, rótulo em caixa alta, data em monoespaçada e carimbo inclinado.

O sistema é calmo por padrão. Cor e movimento são raros e argumentativos: o vermelho-couro marca a ação principal, o verde aparece em prazos e registros, e o dourado só assina filetes. Nada de cartões iguais em grade, herói de métricas, gradientes ou sombras duras. Onde há informação, ela vem como registro concreto — título, autor, leitor, data — não como resumo abstrato.

**Key Characteristics:**
- Ficha ruleada como superfície estrutural, não cartão genérico.
- Papel quente com textura de fibra e filete duplo de folha de rosto.
- Dados em `DM Mono` com numerais tabulares; títulos em `Newsreader`.
- Ação única em vermelho-couro; carimbo como linguagem de estado.
- Movimento curto, uma vez, a partir de um estado já visível.

## Colors

A paleta é a do papel de arquivo e da encadernação: nenhuma cor pede atenção só por existir.

### Primary
- **Vermelho-couro de lombada** (`#8f3a26`): marca, filete de encadernação e carimbos. É a cor da identidade, não de botões em série.
- **Vermelho de ação** (`#9e2a20`): botão principal e único destaque de clique; escurece para `#7c1f17` no hover.

### Secondary
- **Verde de encadernação** (`#43553f`): prazos, devoluções e registros auditados. Aparece como tinta de confirmação.
- **Latão escovado** (`#c9a961`): filetes, foil e realce de foco; nunca preenche áreas grandes.

### Neutral
- **Papel de arquivo** (`#faf9f5`): fundo das páginas.
- **Papel de ficha** (`#fffdf8`): superfície de fichas, tabelas e painéis.
- **Tinta** (`#211d18`): texto principal.
- **Tinta suave** (`#433d35`) e **Sépia** (`#6b6257`): texto de apoio e metadados legíveis.
- **Filete** (`#ece7dd`) e **Filete forte** (`#d8d0c2`): divisões e bordas.
- **Couro profundo** (`#211c16`): seções escuras de registro.

**The One Red Action Rule.** O vermelho de ação aparece uma vez por viewport como destaque de clique; o vermelho-couro pode aparecer na marca e no carimbo, mas nunca compete com a ação.

## Typography

**Display Font:** Newsreader (com Georgia como fallback)  
**Body Font:** Instrument Sans (com system-ui como fallback)  
**Data Font:** DM Mono (com ui-monospace como fallback)

**Character:** Newsreader traz a voz editorial da ficha; Instrument Sans mantém a leitura utilitária clara; DM Mono faz o papel da máquina de escrever em datas, IDs e valores. A mistura é controlada: serif para títulos e nomes, sans para instruções, mono para medida.

### Hierarchy
- **Display** (600, `clamp(2.5rem, 4.6vw, 4.4rem)`, 1.02): manchete da landing; `text-wrap: balance` e tracking `-0.04em`.
- **Headline** (600, `clamp(1.8rem, 3vw, 2.6rem)`, 1.1): títulos de seção.
- **Title** (600, `1.125–1.25rem`, 1.2): título do volume dentro da ficha e nomes em registros.
- **Body** (400, `0.875rem`, 1.55): parágrafos e instruções, com medida de 38–54ch.
- **Label** (700, `0.7rem`, `0.16em`, maiúsculas): rótulos de coluna, "ficha de empréstimo", estados.
- **Data** (400, `0.8125rem`, tabular): datas, prazos, multas e identificadores.

**The Measured Data Rule.** Número que pode ser conferido — data, prazo, multa, ID — vai em `DM Mono` com `font-variant-numeric: tabular-nums`. Nunca em sans com tracking decorativo.

## Layout

Container único de `max-width: 1440px`, com calhas de `1.25rem` no mobile, `2rem` em `sm` e `3rem` em `lg`. A primeira dobra da landing reserva a maior parte da largura para uma ficha de três faixas; o texto de apoio fica ao lado da manchete apenas em telas largas. Seções subsequentes usam o mesmo ritmo: cabeçalho à esquerda, explicação à direita quando há espaço.

A ficha ruleada usa três colunas a partir de `40rem` (`0.9fr / 1.7fr / 0.9fr`); abaixo disso, cada faixa empilha rótulo, volume e devolução com micro-rótulo acima de cada célula. A tabela de formatos vira duas colunas no mobile e quatro a partir de `48rem`. O espaçamento interno é curto (`0.5–1rem`), e a separação entre seções, generosa (`3.5rem`).

## Elevation & Depth

Profundidade é ambiental, não teatral: papel sobre papel. Sombras têm offset suave e blur longo; não há sombra dura com offset zero.

### Shadow Vocabulary
- **Ambient paper** (`0 1px 2px rgb(33 29 24 / 0.04), 0 10px 30px -18px rgb(33 29 24 / 0.18)`): fichas e cards em repouso.
- **Lift** (`0 2px 6px rgb(33 29 24 / 0.06), 0 28px 60px -28px rgb(33 29 24 / 0.28)`): a ficha principal da landing.
- **Shelf** (`0 14px 24px -12px rgb(33 29 24 / 0.32)`): elementos sobre fundo escuro.
- **Inset paper** (`inset 0 1px 0 rgb(255 255 255 / 0.8), inset 0 0 0 1px rgb(90 70 40 / 0.04)`): superfícies pressionáveis.

**The Flat-By-Default Rule.** Divisões são filetes; sombra só entra quando o objeto realmente levanta da página.

## Shapes

Cantos são discretos: `3px` em etiquetas, `6px` em controles, `10px` em fichas e `14px` em painéis. O filete duplo (duas linhas a 1px separadas por 1px) é a assinatura de folha de rosto; o filete de latão é um gradiente horizontal usado como risco de encadernação. Carimbos são retângulos de borda dupla, inclinados alguns graus, com `mix-blend-mode: multiply`.

## Components

### Buttons
- **Shape:** cantos de `6px`, altura `2.75rem` (ou `3rem` no tamanho grande).
- **Primary:** fundo `#9e2a20`, texto `#fffdf8`, peso semibold, padding vertical `0.5rem` e horizontal `1.25rem`; seta de 12px desloca 3px no hover.
- **Hover / Focus:** hover escurece para `#7c1f17`; foco usa anel de `2px` em `#6f5a1e` com offset de `2px`.
- **Secondary:** borda `#d8d0c2`, fundo `#ffffff`, texto `#211d18`; no hover a borda tende ao latão.

### Ficha de empréstimo
- **Shape:** superfície de cantos `10px` com filete duplo no topo e linhas divisórias entre faixas.
- **States:** faixa em repouso com fundo `#fffdf8`; selecionada com `#f3f0e8` e contorno interno completo em `#8f3a26` a 28%; hover apenas clareia o fundo.
- **Signature:** cada faixa carrega um carimbo pequeno que se endireita no hover/foco, acompanhado por um risco de latão que se estende.

### Carimbo
- **Style:** borda dupla de `2px` na cor corrente, cantos `3px`, caixa alta com tracking `0.22em`, rotação `-3deg`.
- **Use:** estados e ações com voz de balcão ("ver regra", "auditado", "com multa"); nunca mais de um por faixa.

### Rótulo de biblioteca (letterhead)
- **Style:** Instrument Sans, `700`, `0.7rem`, tracking `0.16em`, caixa alta.
- **Use:** cabeçalhos de coluna e identificação de documento; nunca para parágrafos.

### Navegação
- **Style:** itens de `0.875rem` em tinta suave, com alvo mínimo de `2.75rem`; ações à direita, sendo apenas uma em vermelho de ação.
- **Mobile:** links de seção e "Criar carteirinha" recolhem; marca e ação principal permanecem.

## Do's and Don'ts

### Do:
- **Do** manter a ficha como superfície estrutural quando a informação for um registro.
- **Do** usar datas e valores em `DM Mono` com numerais tabulares.
- **Do** rotular dados de demonstração como "demonstração" ou "dados ilustrativos".
- **Do** dar ao carimbo um único gesto de interação por superfície.

### Don't:
- **Don't** trocar a ficha por três cartões do mesmo tamanho com ícone, título e texto.
- **Don't** usar kicker acima de título: o título já carrega o peso.
- **Don't** pintar barra lateral em caixa arredondada; use contorno completo ou tintura.
- **Don't** aplicar gradiente em texto nem sombra dura com offset zero.
- **Don't** inventar clientes, preços, depoimentos ou métricas para preencher a página.
