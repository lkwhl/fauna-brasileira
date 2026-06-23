import { aql } from "arangojs";
import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/arango";
import {
  QUERY_GRAFO_ALIMENTAR,
  QUERY_GRAFO_HABITAT,
  QUERY_GRAFO_TAXONOMICO,
} from "@/lib/aql-queries";
import type { Animal, DadosGrafo, NodeGrafo, Taxonomia, TipoGrafoExplorador } from "@/types/fauna";

function animalParaNode(a: Animal): NodeGrafo {
  return { id: a._key, name: a.nome_comum, tipo: "animal", status: a.status_conservacao, img: a.imagem_url };
}

function taxonParaNode(t: Taxonomia): NodeGrafo {
  return { id: t._key, name: t.nome_popular, tipo: "taxon", nivel: t.nivel };
}

async function grafoTaxonomico(key: string | null): Promise<DadosGrafo> {
  const db = getDb();
  const nodes = new Map<string, NodeGrafo>();
  const linksMap = new Map<string, DadosGrafo["links"][number]>();

  if (key) {
    const cursor = await db.query(aql`
      FOR v, e, p IN 0..3 OUTBOUND DOCUMENT('animais', ${key})
        pertence_a
        RETURN { vertex: v, edge: e }
    `);
    const rows: { vertex: Animal | Taxonomia; edge: { _from: string; _to: string } | null }[] = await cursor.all();

    for (const { vertex, edge } of rows) {
      const isAnimal = "nome_comum" in vertex;
      nodes.set(vertex._key!, isAnimal ? animalParaNode(vertex as Animal) : taxonParaNode(vertex as Taxonomia));
      if (edge) {
        const linkKey = `${edge._from}->${edge._to}`;
        linksMap.set(linkKey, {
          source: edge._from.split("/")[1],
          target: edge._to.split("/")[1],
          label: "pertence a",
        });
      }
    }

    const familiaCursor = await db.query(aql`
      FOR v IN 1..1 OUTBOUND DOCUMENT('animais', ${key})
        GRAPH 'fauna_brasileira'
        FILTER STARTS_WITH(v._id, 'taxonomia/')
        RETURN v
    `);
    const familia: Taxonomia | undefined = await familiaCursor.next();
    if (familia) {
      const irmaosCursor = await db.query(aql`
        FOR v, e IN 1..1 INBOUND ${familia._id}
          GRAPH 'fauna_brasileira'
          FILTER STARTS_WITH(v._id, 'animais/')
          RETURN { vertex: v, edge: e }
      `);
      const irmaos: { vertex: Animal; edge: { _from: string; _to: string } }[] = await irmaosCursor.all();
      for (const { vertex, edge } of irmaos) {
        nodes.set(vertex._key, animalParaNode(vertex));
        const linkKey = `${edge._from}->${edge._to}`;
        linksMap.set(linkKey, { source: edge._from.split("/")[1], target: edge._to.split("/")[1], label: "pertence a" });
      }
    }
  } else {
    const cursor = await db.query(aql`
      FOR start IN taxonomia
        FILTER start.nivel == "classe"
        FOR v, e IN 0..3 INBOUND start._id
          GRAPH 'fauna_brasileira'
          RETURN { vertex: v, edge: e }
    `);
    const rows: { vertex: Animal | Taxonomia; edge: { _from: string; _to: string } | null }[] = await cursor.all();

    for (const { vertex, edge } of rows) {
      const isAnimal = "nome_comum" in vertex;
      nodes.set(vertex._key!, isAnimal ? animalParaNode(vertex as Animal) : taxonParaNode(vertex as Taxonomia));
      if (edge) {
        const linkKey = `${edge._from}->${edge._to}`;
        linksMap.set(linkKey, {
          source: edge._from.split("/")[1],
          target: edge._to.split("/")[1],
          label: "pertence a",
        });
      }
    }
  }

  return { nodes: Array.from(nodes.values()), links: Array.from(linksMap.values()) };
}

async function grafoEdgeCollection(
  colecao: "relacao_alimentar" | "compartilha_habitat",
  labelField: string,
  key: string | null
): Promise<DadosGrafo> {
  const db = getDb();
  const nodes = new Map<string, NodeGrafo>();
  const links: DadosGrafo["links"] = [];

  const cursor = key
    ? await db.query(aql`
        FOR v, e IN 1..1 ANY DOCUMENT('animais', ${key}) ${db.collection(colecao)}
          RETURN { de: DOCUMENT(e._from), para: DOCUMENT(e._to), relacao: e }
      `)
    : await db.query(aql`
        FOR e IN ${db.collection(colecao)}
          RETURN { de: DOCUMENT(e._from), para: DOCUMENT(e._to), relacao: e }
      `);

  const rows: { de: Animal; para: Animal; relacao: Record<string, unknown> & { _from: string; _to: string } }[] =
    await cursor.all();

  for (const { de, para, relacao } of rows) {
    nodes.set(de._key, animalParaNode(de));
    nodes.set(para._key, animalParaNode(para));
    links.push({
      source: relacao._from.split("/")[1],
      target: relacao._to.split("/")[1],
      label: String(relacao[labelField] ?? ""),
    });
  }

  return { nodes: Array.from(nodes.values()), links };
}

export async function GET(request: NextRequest) {
  const tipo = (request.nextUrl.searchParams.get("tipo") ?? "taxonomico") as TipoGrafoExplorador;
  const key = request.nextUrl.searchParams.get("key");

  try {
    if (tipo === "alimentar") {
      const dados = await grafoEdgeCollection("relacao_alimentar", "frequencia", key);
      return NextResponse.json({ ...dados, query: QUERY_GRAFO_ALIMENTAR });
    }

    if (tipo === "habitat") {
      const dados = await grafoEdgeCollection("compartilha_habitat", "bioma", key);
      return NextResponse.json({ ...dados, query: QUERY_GRAFO_HABITAT });
    }

    const dados = await grafoTaxonomico(key);
    return NextResponse.json({ ...dados, query: QUERY_GRAFO_TAXONOMICO });
  } catch (error) {
    console.error("Erro ao montar grafo:", error);
    return NextResponse.json(
      { error: "Não foi possível conectar ao banco de dados. Verifique se o ArangoDB está em execução." },
      { status: 500 }
    );
  }
}
