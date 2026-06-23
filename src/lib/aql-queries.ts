export const QUERY_ANIMAIS_BUSCA = `FOR a IN animais_view
  SEARCH ANALYZER(
    a.nome_comum IN TOKENS(@busca, "text_pt") OR
    a.nome_cientifico IN TOKENS(@busca, "text_pt") OR
    a.descricao IN TOKENS(@busca, "text_pt"),
    "text_pt"
  )
  SORT BM25(a) DESC
  RETURN a`;

export const QUERY_ANIMAIS_FILTRO = `FOR a IN animais
  FILTER @bioma == "" OR @bioma IN a.biomas
  FILTER @status == "" OR a.status_conservacao == @status
  SORT a.nome_comum
  RETURN a`;

export const QUERY_FAMILIA = `LET familia = FIRST(
  FOR v IN 1..1 OUTBOUND DOCUMENT('animais', @key)
  GRAPH 'fauna_brasileira'
  FILTER STARTS_WITH(v._id, 'taxonomia/')
  RETURN v
)
FOR v IN 1..1 INBOUND familia._id
GRAPH 'fauna_brasileira'
FILTER STARTS_WITH(v._id, 'animais/') AND v._key != @key
RETURN v`;

export const QUERY_CADEIA_ALIMENTAR = `FOR v, e, p IN 1..2 OUTBOUND DOCUMENT('animais', @key)
  relacao_alimentar
  RETURN { animal: v, relacao: e, profundidade: LENGTH(p.edges) }`;

export const QUERY_GRAFO_TAXONOMICO = `FOR v, e IN 1..3 OUTBOUND DOCUMENT('animais', @key)
  GRAPH 'fauna_brasileira'
  FILTER IS_SAME_COLLECTION('taxonomia', v) OR IS_SAME_COLLECTION('pertence_a', e)
  RETURN { node: v, edge: e }`;

export const QUERY_GRAFO_ALIMENTAR = `FOR a IN animais
  FOR v, e IN 1..1 ANY a relacao_alimentar
    RETURN { de: a, para: v, relacao: e }`;

export const QUERY_GRAFO_HABITAT = `FOR a IN animais
  FOR v, e IN 1..1 ANY a compartilha_habitat
    RETURN { de: a, para: v, relacao: e }`;
