# Letraria

Sistema de empréstimo de livros para uma biblioteca escolar ou de bairro. Ele trata três formatos de livro: **físico**, **e-book** e **audiobook**. Cada formato tem prazo, estoque e multa próprios.

O sistema atende dois perfis:

- **Bibliotecário:** cadastra o acervo, empresta e recebe livros, acompanha os leitores e o histórico de atividades.
- **Aluno:** consulta o catálogo, retira livros pelo autoatendimento e acompanha os próprios prazos.

É um projeto acadêmico. Além de funcionar, o código serve para demonstrar padrões de projeto (Repository, DTO/Mapper, Decorator e injeção de dependência) e vem acompanhado de diagramas UML.

| Parte | Tecnologias |
|---|---|
| Backend | Node.js, TypeScript (ESM), NestJS 12, TypeORM 1, PostgreSQL 17, bcrypt, `@nestjs/storage`, Vitest |
| Frontend | React 19, TypeScript, Vite 8, Tailwind CSS 4, Radix UI, React Router 7, lucide-react |
| Ferramentas | pnpm, Docker Compose (PostgreSQL e pgAdmin), oxlint, Prettier |

---

## Sumário

1. [Como rodar](#como-rodar)
2. [Variáveis de ambiente](#variáveis-de-ambiente)
3. [Estrutura do repositório](#estrutura-do-repositório)
4. [Backend](#backend)
5. [Frontend](#frontend)
6. [Regras de negócio](#regras-de-negócio)
7. [API](#api)
8. [Padrões de projeto](#padrões-de-projeto)
9. [Diagramas UML](#diagramas-uml)
10. [Testes e qualidade](#testes-e-qualidade)
11. [Limitações conhecidas](#limitações-conhecidas)

---

## Como rodar

Pré-requisitos: Node.js 22 ou mais recente, pnpm e Docker.

### 1. Banco de dados e API

```bash
cd backend
pnpm install
# crie o .env (veja a próxima seção)
docker compose up -d        # PostgreSQL na porta 5432 e pgAdmin na 5050
pnpm migration:run          # cria as tabelas
pnpm start:dev              # API em http://localhost:3000
```

O pgAdmin fica em `http://localhost:5050`. O login dele é `admin@admin.com` / `admin123`.

### 2. Interface web

```bash
cd frontend
pnpm install
cp .env.example .env
pnpm dev                    # http://localhost:5173
```

Em desenvolvimento, o Vite repassa toda chamada feita a `/api` para o backend e remove o prefixo `/api`, por isso não é preciso configurar CORS.

Na primeira vez que a interface abre com o banco vazio, ela cadastra sozinha um acervo de demonstração (`ensureSeedData`). Os usuários não são criados automaticamente: crie as contas pela tela **Criar conta** (`/cadastro`), escolhendo o perfil Aluno ou Bibliotecário.

---

## Variáveis de ambiente

### `backend/.env`

| Variável | Obrigatória | Padrão | Uso |
|---|---|---|---|
| `DB_HOST` | sim | — | Host do PostgreSQL (`localhost` com o Docker Compose) |
| `DB_PORT` | sim | — | Porta do PostgreSQL (`5432`) |
| `DB_USERNAME` | sim | — | Usuário do banco; o Docker Compose também cria o banco com ele |
| `DB_PASSWORD` | sim | — | Senha do banco |
| `DB_DATABASE` | sim | — | Nome do banco |
| `PORT` | não | `3000` | Porta HTTP da API |
| `APP_URL` | não | `http://localhost:$PORT` | Base da URL pública das capas (`coverUrl`) |
| `STORAGE_ROOT` | não | `storage` | Pasta onde as capas são gravadas (`<root>/covers`) |
| `OBSERVE_APP_KEY` / `OBSERVE_APP_SECRET` | não | — | Envio de traces, logs e métricas ao NestJS Observe (`npx @nestjs/observe link`) |

### `frontend/.env`

| Variável | Padrão | Uso |
|---|---|---|
| `VITE_API_URL` | `/api` | Base das chamadas à API. Em produção, use a URL pública do backend. |
| `VITE_API_PROXY_TARGET` | `http://localhost:3000` | Destino do proxy `/api` do Vite (só em desenvolvimento) |

---

## Estrutura do repositório

```
Letraria/
├── backend/                 API NestJS + PostgreSQL
│   ├── src/                 código-fonte (detalhado abaixo)
│   ├── test/                testes unitários e e2e (Vitest)
│   ├── docs/                diagramas UML (.html, .excalidraw e png/)
│   ├── scripts/             geradores e exportadores dos diagramas
│   ├── storage/covers/      capas enviadas (fora do git)
│   └── docker-compose.yml   PostgreSQL 17 + pgAdmin
└── frontend/                interface React + Vite
    ├── src/                 código-fonte (detalhado abaixo)
    ├── public/              favicon
    ├── PRODUCT.md           público, propósito e princípios do produto
    └── DESIGN.md            identidade visual: cores, tipografia, raios
```

---

## Backend

### Organização

Cada módulo de negócio segue o mesmo formato: `controllers → service → repository (interface + implementação) → entity`. Os módulos também têm `dtos/`, para a entrada e a saída da API, e `mappers/`, para converterentre entidade e DTO.

```
backend/src/
├── main.ts                     bootstrap: ValidationPipe global (whitelist + transform)
├── app.module.ts               Config, Observe, Storage, TypeORM e os módulos abaixo
│
├── users/                      contas e login
│   ├── user.entity.ts          User + enum UserProfile (aluno | bibliotecario)
│   ├── controllers/            UserController (/users), AuthController (/auth)
│   ├── service/                UserService: cadastro, login, consulta, exclusão
│   ├── repository/             IUserRepository + UserRepository (TypeORM)
│   ├── security/               IPasswordHasher + BcryptPasswordHasher
│   └── dtos/ e mappers/        UserRequestDto, LoginRequestDto, UserResponseDto
│
├── books/                      acervo e capas
│   ├── book.entity.ts          Book + enum BookFormat (fisico | ebook | audiobook)
│   ├── controllers/            BookController (/books), BookCoverController (/covers)
│   ├── service/                BookService
│   ├── repository/             IBookRepository / IBookStockRepository + BookRepository
│   ├── covers/                 regras da capa, BookCoversService e o interceptor
│   │                           que apaga o arquivo se a requisição falhar
│   └── dtos/ e mappers/
│
├── loan/                       empréstimos
│   ├── loan.entity.ts          Loan (com isOpen())
│   ├── controllers/            LoanController (/loans)
│   ├── service/                LoanService: abrir, devolver, consultar, cancelar
│   ├── repository/             ILoanRepository + LoanRepository
│   ├── utils/date.ts           datas no formato AAAA-MM-DD
│   └── dtos/ e mappers/
│
├── fine/                       cálculo de multa (padrão Decorator)
│   ├── fine-policy.ts          interface FinePolicy
│   ├── daily-fine.policy.ts    política base: valor × dias de atraso
│   ├── fine-policy.decorator.ts   decorator abstrato
│   ├── decorators/             GracePeriod, MaximumFine, PhysicalBookOnly
│   ├── create-fine-policy.ts   monta a cadeia de decorators
│   ├── fine.settings.ts        R$ 1,50/dia, 3 dias de carência, teto de R$ 50
│   └── fine-calculator.ts      IFineCalculator usado pelo LoanService
│
├── auditlog/                   histórico de atividades
│   ├── auditlog.entity.ts      AuditLog + enums AuditAction e AuditEntityType
│   └── controllers/ service/ repository/ dtos/ mappers/
│
├── storage/storage.config.ts   disco "covers" (LocalDisk; trocar por S3/R2 muda só aqui)
└── infra/db/
    ├── data.source.ts          DataSource usado pela CLI de migrations
    └── migrations/             schema versionado (synchronize desligado)
```

### Modelo de dados

```
users 1 ──── * loans * ──── 1 book
  │
  └── 0..1 ── * audit_logs  (actorId)
```

| Tabela | Campos principais | Observações |
|---|---|---|
| `users` | `id` (uuid), `name`, `email` (único), `password`, `profile`, `createdAt` | A senha é salva como hash bcrypt e não volta nas consultas (`select: false`) |
| `book` | `id`, `title`, `author`, `year`, `format`, `availableQuantity`, `durationInMinutes`, `coverKey`, `createdAt` | `availableQuantity` só é usado para livros físicos |
| `loans` | `id`, `bookId`, `userId`, `loanDate`, `expectedReturnDate`, `actualReturnDate`, `fine`, `createdAt`, `updatedAt` | Apagar um livro apaga os empréstimos dele (`CASCADE`). Um usuário que tem empréstimos não pode ser apagado. |
| `audit_logs` | `id`, `action`, `entityType`, `entityId`, `actorId`, `metadata` (jsonb), `at` | Se o usuário que fez a ação for apagado, `actorId` vira `NULL` |

### Migrations

```bash
pnpm migration:run        # aplica as pendentes
pnpm migration:show       # lista o que já foi aplicado
pnpm migration:generate   # gera uma migration a partir do diff entidades × banco
pnpm migration:revert     # desfaz a última
```

Os comandos compilam o projeto antes de rodar e usam `dist/infra/db/data.source.js`. Para dar outro nome auma migration gerada, troque `Inicial` no script `migration:generate` do `package.json`.

---

## Frontend

### Telas e rotas

| Rota | Tela | Quem acessa |
|---|---|---|
| `/` | Landing pública | todos |
| `/entrar` | Login | todos |
| `/cadastro` | Criar conta (aluno ou bibliotecário) | todos |
| `/app/inicio` | **Sala de leitura**: painel com indicadores e atividades recentes | logado |
| `/app/catalogo` | **Catálogo**: busca, ficha do livro e autoatendimento; o bibliotecário também cadastra, edita e remove livros | logado |
| `/app/emprestimos` | **Empréstimos**: prazos, atrasos, multas e devolução | logado |
| `/app/leitores` | **Leitores**: lista de usuários | só bibliotecário |

`Protected` manda para `/entrar` quem não fez login. `RequireProfile` manda para `/app/inicio` quem tenta abrir uma rota que não é do seu perfil.

### Organização

```
frontend/src/
├── main.tsx, App.tsx        entrada e rotas
├── pages/                   landing, login, register, dashboard, catalog, loans, users
├── layout/                  shell, layouts por perfil, navegação (nav.ts), header, menu mobile
├── components/
│   ├── ui/                  componentes base sobre Radix (button, dialog, select, table, tabs…)
│   ├── feature/             book, self-checkout, stat-card, empty-state, action-arrow
│   └── brand/logo.tsx       marca do livro aberto
├── lib/
│   ├── library.tsx          LibraryProvider: estado global (usuário, livros, empréstimos, atividades)
│   ├── dates.ts             datas, atraso, moeda
│   └── covers.ts, utils.ts
├── services/
│   ├── http.ts              apiRequest/jsonRequest, ApiError, normalizeAssetUrl
│   ├── api.ts               chamadas à API e registro na auditoria
│   └── mock-data.ts         acervo de demonstração usado no seed
└── types/index.ts           tipos que espelham os DTOs, prazos e multas por formato
```

As telas não fazem chamadas HTTP diretamente. Elas usam o `LibraryProvider`, que chama `services/api.ts`. Depois de cada operação que dá certo (livro cadastrado, empréstimo, devolução etc.), `api.ts` registra a atividade em `POST /audit-logs`. Se esse registro falhar, a operação continua valendo.

A identidade visual (paleta papel, couro e dourado; fontes Newsreader, Instrument Sans e DM Mono) está descrita em [`frontend/DESIGN.md`](frontend/DESIGN.md).

---

## Regras de negócio

| Formato | Prazo | Estoque | Multa por atraso |
|---|---|---|---|
| Físico (`fisico`) | 14 dias | sim: cada empréstimo usa 1 exemplar | R$ 1,50/dia após 3 dias de carência,no máximo R$ 50,00 |
| E-book (`ebook`) | 21 dias | não | não tem |
| Audiobook (`audiobook`) | 7 dias | não | não tem |

**Multa** = `min(50, 1,50 × max(0, dias de atraso − 3))`, e só para livros físicos. Ela é calculada pela cadeia `PhysicalBookOnly(MaximumFine(GracePeriod(DailyFinePolicy(1.5), 3), 50))`.

Regras garantidas pelo backend:

- **Empréstimo de livro físico:** só é criado se houver exemplar. A baixa no estoque é atômica: um único `UPDATE … WHERE availableQuantity > 0`. Sem exemplar, a resposta é **409**.
- **Falha ao gravar o empréstimo:** o exemplar reservado é devolvido ao estoque.
- **Devolução:**
  - calcula a multa, grava a data de devolução e devolve o exemplar quando o livro é físico;
  - devolver duas vezes responde **409**;
  - uma data de devolução anterior à data do empréstimo responde **400**.
- **Cancelamento:** cancelar (`DELETE /loans/:id`) um empréstimo aberto de livro físico devolve o exemplar.
- **Contas:**
  - o e-mail é único;
  - a senha tem no mínimo 6 caracteres e é guardada só como hash bcrypt.
- **Capas:**
  - aceitam JPEG, PNG ou WebP de até 5 MiB, e o tipo é conferido pelo conteúdo do arquivo;
  - se a requisição falhar, o arquivo enviado é apagado.

Regras verificadas **só no frontend**:

- leitor com empréstimo em atraso não retira livros novos;
- o mesmo leitor não retira duas vezes o mesmo livro ao mesmo tempo;
- livro com empréstimo aberto não pode ser excluído;
- a tela `/app/leitores` é só para o perfil bibliotecário.

---

## API

Base: `http://localhost:3000`, ou `/api` quando a chamada passa pelo proxy do Vite. Os corpos são JSON, exceto `POST /books`, que é `multipart/form-data` e recebe a capa no campo `cover`.

| Método | Rota | Descrição |
|---|---|---|
| `POST` | `/users` | Cadastrar usuário (`name`, `email`, `password`, `profile`) |
| `GET` | `/users` | Listar usuários |
| `GET` | `/users/:id` | Buscar usuário |
| `DELETE` | `/users/:id` | Remover usuário |
| `POST` | `/auth/login` | Conferir e-mail e senha e devolver o usuário |
| `POST` | `/books` | Cadastrar livro, com capa opcional |
| `GET` | `/books` | Listar livros |
| `GET` | `/books/:id` | Buscar livro |
| `DELETE` | `/books/:id` | Remover livro (e os empréstimos dele) |
| `GET` | `/covers/:file` | Servir a imagem da capa (cache de 1 ano, `immutable`) |
| `POST` | `/loans` | Abrir empréstimo (`bookId`, `userId`, `loanDate`, `expectedReturnDate`) |
| `POST` | `/loans/:id/return` | Devolver (`actualReturnDate` opcional; padrão: hoje) |
| `GET` | `/loans` | Listar empréstimos |
| `GET` | `/loans/:id` | Buscar empréstimo |
| `DELETE` | `/loans/:id` | Cancelar empréstimo |
| `POST` | `/audit-logs` | Registrar atividade (`action`, `entityType`, `entityId`, `actorId?`, `metadata?`) |
| `GET` | `/audit-logs` | Listar atividades |
| `GET` | `/audit-logs/:id` | Buscar atividade |

Erros seguem o padrão do NestJS: `{ statusCode, message, error }`. As respostas usadas pelo sistema são:

- **400:** validação falhou;
- **404:** registro não encontrado;
- **409:** conflito (sem exemplar ou empréstimo já devolvido).

---

## Padrões de projeto

| Padrão | Onde | Como funciona |
|---|---|---|
| **Camadas (Controller → Service → Repository)** | todos os módulos de `backend/src` | O controller cuidasó do HTTP, o service guarda as regras e o repository acessa o banco. |
| **Repository** | `*/repository/i*.repository.ts` + implementações TypeORM | Os services dependem de interfaces injetadas por token (`LOAN_REPOSITORY`, `BOOK_STOCK_REPOSITORY`…). Trocar o banco não muda as regras. |
| **DTO + Mapper** | `*/dtos/`, `*/mappers/` | A entrada é validada com class-validator. A saída nunca expõe a entidade, por exemplo a senha. |
| **Decorator** | `backend/src/fine/` | A multa base é envolvida por carência, teto e "só físico". Cada regra fica numa classe e pode ser ligada ou desligada. |
| **Strategy / injeção de dependência** | `IPasswordHasher` → `BcryptPasswordHasher`; `IFineCalculator` → `FineCalculator` | O algoritmo é trocado sem mexer em quem usa. |
| **Provider (Context)** | `frontend/src/lib/library.tsx` | Um único ponto de estado e de acesso à API para todas as telas. |

---

## Diagramas UML

Os diagramas ficam em [`backend/docs/`](backend/docs/), em três formatos:

- `.html`: para ver no navegador;
- `.excalidraw`: para editar;
- `png/`: imagens em 2×.

**Diagramas de classe:**

| Diagrama | Conteúdo |
|---|---|
| [Pacotes](backend/docs/png/letraria-pacotes.png) | Módulos e as dependências entre eles |
| [Domínio](backend/docs/png/letraria-classes.png) | Entidades, enums e relacionamentos |
| [Usuários](backend/docs/png/letraria-usuarios-classes.png) | Usuários, login e hash de senha |
| [Livros](backend/docs/png/letraria-livros-classes.png) | Livros, capas e estoque |
| [Empréstimos](backend/docs/png/letraria-emprestimo-classes.png) | Módulo de empréstimo |
| [Multas](backend/docs/png/letraria-multas-classes.png) | Cadeia de decorators da multa |
| [Auditoria](backend/docs/png/letraria-auditoria-classes.png) | Histórico de atividades |

**Diagramas de sequência:**

| Diagrama | Conteúdo |
|---|---|
| [Sistema (entidades)](backend/docs/png/letraria-sistema-sequencia.png) | A vida de User, Book, Loan e AuditLog, legível para leigos e programadores |
| [Funcionalidades](backend/docs/letraria-funcionalidades-sequencia.html) | 9 fluxos técnicos com controller, service e repository: conta, login, cadastro de livro, catálogo, empréstimo, devolução, remoção de livro, cancelamento e auditoria |
| [Devolução com multa](backend/docs/png/letraria-devolucao-sequencia.png) | Devolução detalhada, incluindo o cálculo da multa |

Os diagramas são gerados a partir de [`backend/scripts/diagrams/`](backend/scripts/diagrams/). O README dessa pasta explica como regenerá-los e exportá-los.

---

## Testes e qualidade

```bash
cd backend
pnpm test          # unitários: users, books, loan, fine, auditlog
pnpm test:e2e      # upload e leitura de capas
pnpm test:cov      # cobertura
pnpm lint          # oxlint com checagem de tipos
pnpm format        # Prettier

cd frontend
pnpm lint          # oxlint
pnpm build         # checagem de tipos + build de produção
```

---

## Limitações conhecidas

- **Login sem sessão.** `POST /auth/login` devolve o usuário, mas não emite token. A API não confere o perfil em nenhuma rota: o controle por perfil existe só na interface.
- **Edição de livro.** O frontend chama `PUT /books/:id`, mas o backend ainda não tem essa rota, então editar uma ficha falha (404).
- **Auditoria manual.** O backend não grava atividades sozinho. Quem chama `POST /audit-logs` depois de cada operação é o frontend.
- **Capas em disco local.** Para produção, troque o `LocalDisk` em `storage.config.ts` por S3 ou R2.
