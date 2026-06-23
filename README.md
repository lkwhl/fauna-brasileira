# Fauna Brasileira

Trabalho acadêmico para a disciplina de Banco de Dados (FURB). O sistema cataloga animais da fauna brasileira e demonstra, na própria interface, os **três modelos de dados do ArangoDB**: documentos, grafos e busca full-text.

Stack: Next.js (App Router, TypeScript, Tailwind CSS) + ArangoDB 3.11 via `arangojs`, autenticação com NextAuth, grafo visual com `react-force-graph-2d`.

## Pré-requisitos

- Node.js 20+
- Docker (para rodar o ArangoDB)

## Como rodar

### 1. Subir o banco de dados

```bash
docker compose up -d
```

Isso sobe um container `fauna-arangodb` com ArangoDB 3.11 na porta `8529` (usuário `root`, senha `senha123`).

### 2. Instalar as dependências

```bash
npm install
```

### 3. Configurar variáveis de ambiente

Crie um arquivo `.env.local` na raiz do projeto:

```
ARANGO_URL=http://localhost:8529
ARANGO_DB=fauna_brasileira
ARANGO_USER=root
ARANGO_PASSWORD=senha123
NEXTAUTH_SECRET=fauna-secret-key-2024
NEXTAUTH_URL=http://localhost:3003
ADMIN_EMAIL=admin@fauna.br
ADMIN_PASSWORD=admin123
```

### 4. Popular o banco

```bash
npm run seed
```

Cria o banco `fauna_brasileira`, as coleções de documentos e arestas, o grafo nomeado, os índices, a view de busca full-text (`animais_view`) e insere a taxonomia, os biomas e os 12 animais de exemplo com suas relações. O script é idempotente — pode ser rodado de novo sem duplicar dados.

### 5. Rodar a aplicação

```bash
npm run dev
```

Acesse **http://localhost:3003**.

## Navegando no app

- **`/`** — Home pública: busca (full-text via ArangoSearch), filtros por bioma/status de conservação e grid de animais.
- **`/animal/[key]`** — Ficha completa de um animal (ex.: `/animal/onca-pintada`), com características, biomas, curiosidades, ameaças, família taxonômica, cadeia alimentar e animais que compartilham habitat.
- **`/grafo`** — Explorador visual de grafos: alterna entre visão taxonômica, cadeia alimentar e habitat compartilhado.
- **`/login`** — Login do admin (use `ADMIN_EMAIL` / `ADMIN_PASSWORD` do `.env.local`).
- **`/admin`** — Painel protegido para cadastrar, editar e excluir animais.

Cada seção que consulta o banco exibe um selo indicando qual modelo do ArangoDB está sendo usado (documento, grafo ou busca), além da query AQL executada.

## Scripts

| Comando | Descrição |
|---|---|
| `npm run dev` | Sobe o servidor de desenvolvimento na porta 3003 |
| `npm run build` | Build de produção |
| `npm run start` | Roda o build de produção |
| `npm run seed` | Popula/atualiza o banco ArangoDB |
| `npm run lint` | Roda o ESLint |

Veja também [`relacao.md`](./relacao.md) para o modelo de dados e [`por-que-arangodb.md`](./por-que-arangodb.md) para a justificativa de uso do ArangoDB neste projeto.
