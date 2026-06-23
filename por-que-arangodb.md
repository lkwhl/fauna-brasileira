# Por que ArangoDB para este projeto

O domínio do projeto — fauna brasileira — não é só "uma lista de animais". Ele tem três naturezas de dado bem diferentes, e o ArangoDB foi escolhido por resolver as três **dentro do mesmo banco**, com a mesma linguagem de consulta (AQL):

## 1. Dados de documento (ficha do animal)

Cada animal tem um schema rico e parcialmente irregular: características numéricas (`peso_kg.min/max`), listas (`curiosidades`, `ameacas`, `biomas`), objetos aninhados (`caracteristicas`). Um banco orientado a documentos lida bem com isso sem exigir várias tabelas normalizadas e joins — basta um `db.animais` com JSON livre. Coleção: `animais`.

## 2. Dados de grafo (relações entre animais)

Boa parte do valor do app está nas *relações*, não nos registros isolados:

- **Taxonomia**: animal → família → ordem → classe (`pertence_a`)
- **Cadeia alimentar**: predador → presa, direcional (`relacao_alimentar`)
- **Habitat compartilhado**: animal ↔ animal por bioma em comum (`compartilha_habitat`)

Em um banco relacional, cada uma dessas consultas viraria uma série de `JOIN`s recursivos (CTEs) — funciona, mas degrada rapidamente em profundidade e legibilidade. Em um banco de grafo dedicado (Neo4j, por exemplo), funcionaria bem para essa parte, mas perderíamos a flexibilidade de documento e teríamos que manter um segundo banco. O ArangoDB resolve com traversals nativos (`FOR v IN 1..N OUTBOUND/INBOUND ... GRAPH 'fauna_brasileira'`), rápidos e expressos em poucas linhas de AQL, ao lado das mesmas coleções de documento.

## 3. Busca full-text

A busca da home (`?busca=...`) usa a view ArangoSearch (`animais_view`) com analyzer `text_pt`, permitindo busca textual relevante em `nome_comum`, `nome_cientifico` e `descricao` — o que normalmente exigiria um Elasticsearch/Algolia à parte.

## O ganho de ser multi-model

Sem o ArangoDB, este projeto provavelmente precisaria de **três sistemas**: um banco de documentos (ou relacional) para a ficha dos animais, um banco de grafo para taxonomia/cadeia alimentar/habitat, e um motor de busca para o full-text — cada um com sua própria API, seu próprio operador e sua própria forma de sincronizar dados entre si.

Com ArangoDB:

- **Uma única fonte de verdade**: os mesmos documentos da coleção `animais` são, ao mesmo tempo, nós do grafo e alvo da view de busca — sem replicar dados entre sistemas.
- **Uma única linguagem de consulta (AQL)** para os três modelos, o que simplifica tanto o código da aplicação (`src/lib/arango.ts`, rotas em `src/app/api/`) quanto o aprendizado para fins didáticos.
- **Schema flexível** nas coleções de documento, sem migrações para adicionar campos a um animal.
- **Traversals de grafo nativos**, mais legíveis que CTEs recursivas e mais simples de operar que manter um banco de grafo separado.
- **Transações multi-coleção**: ao cadastrar um animal (`POST /api/animais`), é possível inserir o documento e suas arestas (`pertence_a`, `compartilha_habitat`) de forma consistente, no mesmo banco.

Para um trabalho acadêmico de Banco de Dados cujo objetivo é justamente **demonstrar os três modelos de dados (documento, grafo, busca) em um sistema real**, o ArangoDB é a escolha natural: evita a complexidade de orquestrar múltiplos bancos e deixa o foco na modelagem e nas queries, não na integração entre sistemas.
