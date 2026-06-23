import { aql } from "arangojs";
import { getDb } from "./arango";
import type { Animal, DadosGrafo, NodeGrafo, RelacaoAlimentar, Taxonomia } from "@/types/fauna";

export async function buscarFamiliaDoAnimal(key: string): Promise<{ familia: Taxonomia | null; animais: Animal[] }> {
  const db = getDb();

  const familiaCursor = await db.query(aql`
    FOR v IN 1..1 OUTBOUND DOCUMENT('animais', ${key})
      GRAPH 'fauna_brasileira'
      FILTER STARTS_WITH(v._id, 'taxonomia/')
      RETURN v
  `);
  const familia: Taxonomia | undefined = await familiaCursor.next();

  if (!familia) {
    return { familia: null, animais: [] };
  }

  const animaisCursor = await db.query(aql`
    FOR v IN 1..1 INBOUND ${familia._id}
      GRAPH 'fauna_brasileira'
      FILTER STARTS_WITH(v._id, 'animais/') AND v._key != ${key}
      RETURN v
  `);
  const animais: Animal[] = await animaisCursor.all();

  return { familia, animais };
}

export async function buscarCadeiaAlimentar(key: string, central: Animal): Promise<DadosGrafo> {
  const db = getDb();

  const presasCursor = await db.query(aql`
    FOR v, e IN 1..2 OUTBOUND DOCUMENT('animais', ${key})
      relacao_alimentar
      RETURN { animal: v, relacao: e }
  `);
  const presas: { animal: Animal; relacao: RelacaoAlimentar }[] = await presasCursor.all();

  const predadoresCursor = await db.query(aql`
    FOR v, e IN 1..1 INBOUND DOCUMENT('animais', ${key})
      relacao_alimentar
      RETURN { animal: v, relacao: e }
  `);
  const predadores: { animal: Animal; relacao: RelacaoAlimentar }[] = await predadoresCursor.all();

  const nodes = new Map<string, NodeGrafo>();
  nodes.set(central._key, {
    id: central._key,
    name: central.nome_comum,
    tipo: "animal",
    status: central.status_conservacao,
    img: central.imagem_url,
    papel: "central",
  });

  const links: DadosGrafo["links"] = [];

  for (const { animal, relacao } of presas) {
    nodes.set(animal._key, {
      id: animal._key,
      name: animal.nome_comum,
      tipo: "animal",
      status: animal.status_conservacao,
      img: animal.imagem_url,
      papel: "presa",
    });
    links.push({ source: relacao._from.split("/")[1], target: relacao._to.split("/")[1], label: relacao.frequencia });
  }

  for (const { animal, relacao } of predadores) {
    if (!nodes.has(animal._key)) {
      nodes.set(animal._key, {
        id: animal._key,
        name: animal.nome_comum,
        tipo: "animal",
        status: animal.status_conservacao,
        img: animal.imagem_url,
        papel: "predador",
      });
    }
    links.push({ source: relacao._from.split("/")[1], target: relacao._to.split("/")[1], label: relacao.frequencia });
  }

  return { nodes: Array.from(nodes.values()), links };
}

export async function buscarCompartilhaHabitat(key: string): Promise<{ animal: Animal; biomas: string[] }[]> {
  const db = getDb();

  const cursor = await db.query(aql`
    FOR v, e IN 1..1 OUTBOUND DOCUMENT('animais', ${key})
      compartilha_habitat
      COLLECT animal = v INTO grupos
      RETURN { animal, biomas: grupos[*].e.bioma }
  `);

  return cursor.all();
}
