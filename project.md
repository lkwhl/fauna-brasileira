# Projeto: Fauna Brasileira — Sistema com ArangoDB Multi-Model

## Contexto

Trabalho acadêmico para disciplina de Banco de Dados na FURB. O objetivo principal é **demonstrar os 3 modelos do ArangoDB** (documentos, grafos e busca full-text) em um sistema real. O sistema deve deixar claro na UI qual modelo está sendo usado em cada funcionalidade.

Stack:
- Next.js 14 (App Router, TypeScript, Tailwind CSS) — **porta 3003**
- ArangoDB 3.11 rodando no Docker em `localhost:8529` (senha: `senha123`)
- `arangojs` como driver
- `react-force-graph-2d` para o grafo visual
- Next.js Auth com `next-auth` + credentials (login de admin simples)

---

## Arquitetura do banco

### Coleções de documentos (vértices)

**`animais`**
```json
{
  "_key": "onca-pintada",
  "nome_comum": "Onça-pintada",
  "nome_cientifico": "Panthera onca",
  "imagem_url": "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0a/Standing_jaguar.jpg/800px-Standing_jaguar.jpg",
  "imagens_galeria": [],
  "descricao": "Maior felino das Américas...",
  "biomas": ["Amazônia", "Pantanal", "Cerrado"],
  "status_conservacao": "VU",
  "caracteristicas": {
    "classe": "Mammalia",
    "ordem": "Carnivora",
    "familia": "Felidae",
    "peso_kg": { "min": 56, "max": 96 },
    "comprimento_cm": { "min": 112, "max": 185 },
    "dieta": "Carnívoro",
    "habitat": "Florestal e alagado",
    "periodo_atividade": "Noturno e crepuscular",
    "longevidade_anos": 12
  },
  "curiosidades": ["Nada muito bem", "Mordida mais forte entre grandes felinos"],
  "ameacas": ["Desmatamento", "Caça ilegal"]
}
```

**`taxonomia`**
```json
{ "_key": "felidae", "nivel": "familia", "nome_cientifico": "Felidae", "nome_popular": "Felinos", "pai_key": "carnivora" }
```
Níveis: `classe` → `ordem` → `familia`

**`biomas`**
```json
{ "_key": "pantanal", "nome": "Pantanal", "area_km2": 150355, "estados": ["MT", "MS"], "descricao": "..." }
```

### Coleções de arestas

- **`pertence_a`**: `_from` animal/táxon → `_to` táxon pai
- **`compartilha_habitat`**: `_from` animal → `_to` animal, campo `bioma`
- **`relacao_alimentar`**: `_from` predador → `_to` presa, campos `tipo` e `frequencia`

### Grafo nomeado: `fauna_brasileira`
```json
{
  "name": "fauna_brasileira",
  "edgeDefinitions": [
    { "collection": "pertence_a", "from": ["animais","taxonomia"], "to": ["taxonomia"] },
    { "collection": "compartilha_habitat", "from": ["animais"], "to": ["animais"] },
    { "collection": "relacao_alimentar", "from": ["animais"], "to": ["animais"] }
  ]
}
```

---

## O que construir

### 1. `package.json` — scripts

```json
{
  "scripts": {
    "dev": "next dev -p 3003",
    "seed": "npx tsx scripts/seed.ts"
  }
}
```

Instalar: `npm install arangojs react-force-graph-2d next-auth tsx`

---

### 2. `.env.local`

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

---

### 3. `src/lib/arango.ts`

Cliente singleton do ArangoDB. Exportar:
- `getDb()` — retorna a instância do banco
- Coleções: `animais`, `taxonomia`, `biomas`, `pertence_a`, `compartilha_habitat`, `relacao_alimentar`
- `getGraph()` — retorna o grafo `fauna_brasileira`

---

### 4. `src/lib/auth.ts`

NextAuth com CredentialsProvider. Apenas um usuário admin hardcoded via env (`ADMIN_EMAIL` / `ADMIN_PASSWORD`). Session strategy: `jwt`.

---

### 5. `scripts/seed.ts`

Script completo que:

1. Cria o banco `fauna_brasileira` se não existir
2. Cria todas as coleções (document e edge) com `allowUserKeys: true`
3. Cria os índices:
   - `animais`: persistent em `nome_comum`, `status_conservacao`, `biomas[*]`
   - `animais`: ArangoSearch view chamada `animais_view` para full-text em `nome_comum` e `nome_cientifico` e `descricao`
4. Cria o grafo nomeado `fauna_brasileira`
5. Insere táxons:
   ```
   Mammalia → Carnivora → Felidae, Canidae, Mustelidae
   Mammalia → Primates → Cebidae, Callitrichidae
   Mammalia → Rodentia → Hydrochoeridae, Dasypodidae
   Mammalia → Pilosa → Myrmecophagidae
   Aves → Psittaciformes → Psittacidae
   Aves → Accipitriformes → Accipitridae
   Reptilia → Squamata → Boidae, Crocodylidae
   Amphibia → Anura → Dendrobatidae
   ```
6. Insere 6 biomas com descrições reais
7. Insere **12 animais** com dados reais e imagens do Wikimedia Commons:

| _key | nome_comum | familia | biomas | status |
|------|-----------|---------|--------|--------|
| onca-pintada | Onça-pintada | Felidae | Amazônia, Pantanal, Cerrado | VU |
| puma | Puma | Felidae | Cerrado, Mata Atlântica, Pampa | LC |
| capivara | Capivara | Hydrochoeridae | Pantanal, Cerrado, Amazônia | LC |
| arara-azul | Arara-azul-grande | Psittacidae | Pantanal, Cerrado | VU |
| boto-cor-de-rosa | Boto-cor-de-rosa | Iniidae | Amazônia | EN |
| mico-leao-dourado | Mico-leão-dourado | Callitrichidae | Mata Atlântica | EN |
| lobo-guara | Lobo-guará | Canidae | Cerrado | NT |
| tamandua-bandeira | Tamanduá-bandeira | Myrmecophagidae | Cerrado, Pantanal | VU |
| sucuri-verde | Sucuri-verde | Boidae | Amazônia, Pantanal | LC |
| jacare-do-pantanal | Jacaré-do-pantanal | Crocodylidae | Pantanal, Cerrado | LC |
| sapo-dardo | Sapo-dardo-amazônico | Dendrobatidae | Amazônia | LC |
| tatu-gigante | Tatu-gigante | Dasypodidae | Cerrado, Amazônia | VU |

8. Cria arestas `pertence_a` para cada animal → família → ordem → classe
9. Cria arestas `relacao_alimentar`:
   - onca-pintada → capivara (predacao, principal)
   - onca-pintada → jacare-do-pantanal (predacao, ocasional)
   - onca-pintada → sucuri-verde (predacao, oportunista)
   - lobo-guara → sapo-dardo (predacao, oportunista)
   - jacare-do-pantanal → capivara (predacao, principal)
   - jacare-do-pantanal → boto-cor-de-rosa (predacao, ocasional)
10. Cria arestas `compartilha_habitat` para todos os pares de animais que compartilham pelo menos um bioma (bidirecional)

---

### 6. `src/types/fauna.ts`

Todos os tipos TypeScript para Animal, Taxonomia, Bioma, arestas e tipos do grafo visual (NodeGrafo, LinkGrafo).

Status de conservação como union type: `'LC' | 'NT' | 'VU' | 'EN' | 'CR' | 'EW' | 'EX'`

---

### 7. API Routes

#### `GET /api/animais`
Query params: `busca`, `bioma`, `status`
- Se `busca` preenchido: usar **ArangoSearch** (SEARCH com ANALYZER) — modelo de busca
- Senão: AQL simples com FILTER — modelo de documento
- Retornar array resumido: `_key, nome_comum, nome_cientifico, imagem_url, status_conservacao, biomas`

#### `GET /api/animais/[key]`
Retorna documento completo do animal.

#### `GET /api/animais/[key]/familia`
Traversal AQL no grafo — retorna animais da mesma família + nome da família.
```aql
LET familia = FIRST(
  FOR v IN 1..1 OUTBOUND DOCUMENT('animais', @key)
  GRAPH 'fauna_brasileira'
  FILTER STARTS_WITH(v._id, 'taxonomia/')
  RETURN v
)
FOR v IN 1..1 INBOUND familia._id
GRAPH 'fauna_brasileira'
FILTER STARTS_WITH(v._id, 'animais/') AND v._key != @key
RETURN v
```

#### `GET /api/animais/[key]/cadeia-alimentar`
Traversal OUTBOUND na coleção `relacao_alimentar` até 2 níveis.

#### `GET /api/grafo`
Query param: `key` (opcional), `tipo` (`taxonomico` | `alimentar` | `habitat`)
Retorna `{ nodes, links }` para o react-force-graph. Cada nó tem `id, name, tipo, status, img`. Cada link tem `source, target, label`.

#### `POST /api/animais` (protegida com session)
Cadastra novo animal. Valida campos obrigatórios. Cria automaticamente as arestas `pertence_a` e `compartilha_habitat`.

#### `DELETE /api/animais/[key]` (protegida)
Remove animal e todas as suas arestas.

---

### 8. Páginas

#### `src/app/page.tsx` — Home pública

Layout com fundo escuro (verde-floresta `#1a2e1a`). Componentes:

**Hero**: título "Fauna Brasileira", subtítulo sobre ArangoDB, 3 badges animados mostrando os modelos: `📄 Documentos` `🕸️ Grafos` `🔍 Busca Full-Text`

**Barra de busca**: input grande. Quando o usuário digita → chama `/api/animais?busca=...` usando **ArangoSearch**. Mostrar badge `"🔍 ArangoSearch (busca full-text)"` quando busca ativa. Quando vazio → badge `"📄 AQL Document Query"`.

**Filtros**: dropdown Bioma + dropdown Status de Conservação

**Grid de cards**: foto do animal, nome comum em destaque, nome científico em itálico, badge colorido de status (LC=verde, NT=amarelo-lima, VU=laranja, EN=vermelho, CR=vermelho-escuro), chips de bioma. Ao clicar → `/animal/[key]`.

---

#### `src/app/animal/[key]/page.tsx` — Página do animal

**Hero**: imagem em background com overlay escuro, nome grande, nome científico, badge de status.

**Características**: grid de cards (peso, comprimento, dieta, habitat, período de atividade, longevidade).

**Biomas**: chips coloridos por bioma (cada bioma com cor própria).

**Curiosidades e Ameaças**: seções com ícones.

**Seção "Modelo: Grafo Taxonômico"**: título com badge `🕸️ Grafo — traversal AQL`. Mostra os animais da mesma família como cards clicáveis. Embaixo, mostrar a query AQL usada em um bloco `<code>` colapsável.

**Seção "Cadeia Alimentar"**: badge `🕸️ Grafo — relacao_alimentar`. Mini-grafo com react-force-graph-2d mostrando predadores e presas do animal. Nós coloridos: vermelho=predador, azul=presa, amarelo=o próprio animal.

**Seção "Compartilha Habitat"**: badge `🕸️ Grafo — compartilha_habitat`. Lista de animais que habitam o mesmo bioma.

---

#### `src/app/grafo/page.tsx` — Explorador de Grafos

P�gina fullscreen com fundo escuro.

**Header**: título + 3 botões de modo:
- `🌿 Taxonômico` — mostra árvore animal → família → ordem → classe
- `🍖 Cadeia Alimentar` — mostra relacoes_alimentar direcionais
- `🏕️ Habitat Compartilhado` — mostra compartilha_habitat

Grafo interativo com react-force-graph-2d:
- Nós: animais (foto em miniatura se possível, senão círculo colorido), táxons (quadrado verde)
- Arestas com label e cor por tipo
- Ao clicar em nó de animal: painel lateral deslizante com foto, nome, status e botão "Ver ficha completa"
- Controles: zoom, reset, legenda

**Rodapé**: mostrar a query AQL atual em tempo real conforme muda o modo.

---

#### `src/app/login/page.tsx`

Formulário simples de login. Redireciona para `/admin` após sucesso.

---

#### `src/app/admin/page.tsx` (protegida)

Dashboard admin. Verificar sessão com `getServerSession`, redirecionar para `/login` se não autenticado.

**Stats**: total de animais, por status, por bioma (queries AQL de agregação).

**Lista de animais**: tabela com nome, status, biomas, botões Editar e Excluir.

**Botão "Novo Animal"**: abre modal com formulário completo para cadastrar animal (todos os campos do schema). Ao salvar, chama `POST /api/animais`.

---

### 9. Componentes

- `AnimalCard.tsx`: card reutilizável (imagem com fallback emoji por classe do animal)
- `StatusBadge.tsx`: badge colorido por status de conservação
- `ModelBadge.tsx`: badge indicando qual modelo ArangoDB está sendo usado (`documento` | `grafo` | `busca`)
- `GrafoViewer.tsx`: wrapper do react-force-graph-2d com `dynamic import` e `ssr: false`
- `AqlViewer.tsx`: bloco colapsável mostrando a query AQL executada

---

### 10. Configurações

**`next.config.js`**:
```js
images: {
  domains: ['upload.wikimedia.org', 'commons.wikimedia.org']
}
```

**`src/app/layout.tsx`**: metadata, fonte Inter, fundo escuro global.

**`src/app/globals.css`**: variáveis CSS com paleta de cores da natureza. Scrollbar customizada.

---

## Regras importantes

1. `'use client'` apenas onde há hooks ou interatividade (GrafoViewer, formulários)
2. Todas as queries ArangoDB em Server Components ou API Routes — nunca no cliente
3. `react-force-graph-2d` com `dynamic(() => import(...), { ssr: false })`
4. Rotas `/api/animais` POST e DELETE devem checar `getServerSession` e retornar 401 se não autenticado
5. O componente `ModelBadge` deve aparecer em toda seção que usa o banco, deixando explícito o modelo sendo usado — isso é o coração do trabalho acadêmico
6. Mostrar a query AQL executada em cada seção (colapsável) — o professor precisa ver as queries
7. Tratar erros de conexão com o banco com mensagem amigável
8. `npm run seed` deve ser idempotente (não duplicar dados se rodar duas vezes)