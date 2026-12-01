# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Leitores (alunos) e bibliotecários, atendidos igualmente. O bibliotecário cadastra e acompanha o acervo, os empréstimos e a auditoria; o aluno retira, acompanha prazos e devolve volumes, inclusive por autoatendimento. (Confirmado na entrevista; papéis presentes no código.)

## Product Purpose

Letraria é uma plataforma de gerenciamento de empréstimos de livros físicos, digitais (e-books) e audiobooks. O sucesso é uma estante confiável: cada volume com sua ficha, cada retirada com prazo e devolução registrados, e multa calculada apenas onde a regra existe.

## Positioning

Uma ficha por livro governa formatos diferentes com regras diferentes: físico controla exemplares e gera multa por atraso; e-book e audiobook não têm estoque nem multa, e cada formato tem seu prazo. Toda operação relevante gera registro de atividade para auditoria. [Inferido da documentação e regras implementadas no repositório.]

## Operating Context

Uso em biblioteca escolar ou de bairro: Balcão do bibliotecário e carteirinha do leitor convivem no mesmo sistema, em português do Brasil. O login de demonstração oferece contas de bibliotecário e aluno; o frontend roda com dados simulados em memória enquanto o backend é refatorado. [Inferido do repositório.]

## Capabilities and Constraints

- Três formatos: `fisico` (14 dias, R$ 1,50/dia de atraso, estoque), `ebook` (21 dias, sem multa) e `audiobook` (7 dias, sem multa).
- Dois perfis: `bibliotecario` e `aluno`; rotas atuais `/cadastro`, `/entrar` (login) e `/app/*`.
- Landing pública na raiz `/`, com "Entrar na estante" como ação principal e criação de conta como ação secundária. (Confirmado na entrevista.)
- Dados de demonstração são sintéticos; não inventar números de clientes, preços, depoimentos ou métricas de adoção.
- Projeto acadêmico: a implementação demonstra padrões de projeto (MVC, DAO, Builder, Command, polimorfismo). [Inferido do README.]

## Brand Commitments

Nome Letraria. Identidade existente a preservar: paleta papel/tinta/couro/dourado/verde de encadernação, marca do livro aberto com folha brotando, tipografia Newsreader + Instrument Sans (+ DM Mono para dados), voz em português do Brasil e a expressão "Livraria de bairro — empréstimo de livros". O usuário pediu explicitamente manter a paleta e parte da identidade visual. [Inferido dos tokens e componentes do repositório.]

## Evidence on Hand

`README.md` (regras de negócio e endpoints), `src/services/mock-data.ts` (acervo e empréstimos sintéticos com datas relativas), `src/types/index.ts` (prazos e multas por formato), `src/index.css` (tokens de cor/tipografia), `src/components/brand/logo.tsx` e `public/favicon.svg` (marca). Contas de demonstração: `marina@letraria.com` (bibliotecário) e `ana@letraria.com` (aluno), senha `letraria`.

## Product Principles

- Mostrar o sistema funcionando, com dados concretos e honestamente rotulados como demonstração.
- Respeitar a regra de cada formato em vez de achatar física, digital e áudio numa mesma ficha.
- Dar ao bibliotecário e ao leitor um caminho claro e igualmente importante.
- Preservar a identidade de papel, couro e dourado já estabelecida no produto.
- Não prometer recursos, integrações ou números que o código não sustenta.
