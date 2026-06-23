# Relação do banco de dados

Banco `fauna_brasileira` no ArangoDB, modelado como um grafo de propriedades: coleções de **documentos** (vértices) ligadas por coleções de **arestas**, reunidas no grafo nomeado `fauna_brasileira`.

## Coleções de documentos (vértices)

### `animais`

Cada documento é um animal da fauna brasileira.

```json
{
  "_key": "onca-pintada",
  "nome_comum": "Onça-pintada",
  "nome_cientifico": "Panthera onca",
  "imagem_url": "...",
  "imagens_galeria": [],
  "descricao": "...",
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
  "curiosidades": ["..."],
  "ameacas": ["..."]
}
```

12 animais cadastrados: onça-pintada, puma, capivara, arara-azul-grande, boto-cor-de-rosa, mico-leão-dourado, lobo-guará, tamanduá-bandeira, sucuri-verde, jacaré-do-pantanal, sapo-dardo-amazônico e tatu-gigante.

`status_conservacao` segue a escala da IUCN: `LC` (pouco preocupante), `NT` (quase ameaçada), `VU` (vulnerável), `EN` (em perigo), `CR` (criticamente em perigo).

### `taxonomia`

Cada documento é um táxon (classe, ordem ou família).

```json
{ "_key": "felidae", "nivel": "familia", "nome_cientifico": "Felidae", "nome_popular": "Felinos", "pai_key": "carnivora" }
```

`nivel` é `classe`, `ordem` ou `familia`. `pai_key` aponta para a `_key` do táxon pai (ou `null` para classes, que são a raiz). Hierarquia presente no seed:

```
Mammalia → Carnivora → Felidae, Canidae, Mustelidae
Mammalia → Primates → Cebidae, Callitrichidae
Mammalia → Rodentia → Hydrochoeridae, Dasypodidae
Mammalia → Pilosa → Myrmecophagidae
Mammalia → Cetacea → Iniidae
Aves → Psittaciformes → Psittacidae
Aves → Accipitriformes → Accipitridae
Reptilia → Squamata → Boidae, Crocodylidae
Amphibia → Anura → Dendrobatidae
```

### `biomas`

Cada documento é um bioma brasileiro.

```json
{ "_key": "pantanal", "nome": "Pantanal", "area_km2": 150355, "estados": ["MT", "MS"], "descricao": "..." }
```

6 biomas cadastrados: Amazônia, Cerrado, Mata Atlântica, Caatinga, Pampa, Pantanal. Esta coleção é de referência (descritiva) — a ligação animal↔bioma de fato é feita pelo campo `biomas: string[]` em `animais`, não por aresta.

## Coleções de arestas

### `pertence_a`

Liga um animal à sua família, e cada táxon ao seu táxon pai — formando a árvore taxonômica completa.

```
_from: animais/onca-pintada   _to: taxonomia/felidae
_from: taxonomia/felidae      _to: taxonomia/carnivora
_from: taxonomia/carnivora    _to: taxonomia/mammalia
```

`_key` é determinístico (`animais-<key>_taxonomia-<key>` ou `taxonomia-<key>_taxonomia-<pai_key>`), o que torna o seed idempotente.

### `relacao_alimentar`

Liga predador → presa, direcional.

```json
{ "_from": "animais/onca-pintada", "_to": "animais/capivara", "tipo": "predacao", "frequencia": "principal" }
```

`frequencia` é `principal`, `ocasional` ou `oportunista`. Relações cadastradas no seed:

| Predador | Presa | Frequência |
|---|---|---|
| Onça-pintada | Capivara | principal |
| Onça-pintada | Jacaré-do-pantanal | ocasional |
| Onça-pintada | Sucuri-verde | oportunista |
| Lobo-guará | Sapo-dardo-amazônico | oportunista |
| Jacaré-do-pantanal | Capivara | principal |
| Jacaré-do-pantanal | Boto-cor-de-rosa | ocasional |

### `compartilha_habitat`

Liga dois animais que ocorrem no mesmo bioma, uma aresta por par e por bioma compartilhado (gerada automaticamente a partir da interseção dos campos `biomas` de cada par de animais).

```json
{ "_from": "animais/onca-pintada", "_to": "animais/capivara", "bioma": "Pantanal" }
```

## Grafo nomeado: `fauna_brasileira`

```json
{
  "name": "fauna_brasileira",
  "edgeDefinitions": [
    { "collection": "pertence_a", "from": ["animais", "taxonomia"], "to": ["taxonomia"] },
    { "collection": "compartilha_habitat", "from": ["animais"], "to": ["animais"] },
    { "collection": "relacao_alimentar", "from": ["animais"], "to": ["animais"] }
  ]
}
```

Reúne as três coleções de arestas, permitindo traversals (`GRAPH 'fauna_brasileira'`) que percorrem qualquer combinação delas — taxonomia, cadeia alimentar e habitat compartilhado — a partir de um mesmo ponto de entrada.

## Índices e busca full-text

- Índices persistentes em `animais`: `nome_comum`, `status_conservacao`, `biomas[*]`.
- View ArangoSearch `animais_view`, com analyzer `text_pt` sobre `nome_comum`, `nome_cientifico` e `descricao`, usada na busca da home (`GET /api/animais?busca=...`).

## Diagrama (visão geral)

```
                ┌────────────┐
                │ taxonomia  │◄──┐ pertence_a (taxon → taxon pai)
                └─────▲──────┘   │
       pertence_a     │          │
   (animal → família) │          │
                ┌──────┴─────┐
                │  animais   │
                └──┬───┬─────┘
   relacao_alimentar│   │compartilha_habitat
   (predador→presa)│   │(animal↔animal, por bioma)
                ┌───▼───▼───┐        ┌──────────┐
                │  animais  │        │  biomas  │  (referenciado por
                └───────────┘        └──────────┘   animais.biomas[])
```
