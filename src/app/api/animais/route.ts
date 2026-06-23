import { aql } from "arangojs";
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getAnimaisCollection, getCompartilhaHabitatCollection, getDb, getPertenceACollection } from "@/lib/arango";
import type { Animal, AnimalResumo, NovoAnimalPayload } from "@/types/fauna";

const CAMPOS_OBRIGATORIOS: (keyof NovoAnimalPayload)[] = [
  "_key",
  "nome_comum",
  "nome_cientifico",
  "imagem_url",
  "descricao",
  "biomas",
  "status_conservacao",
  "caracteristicas",
];

export async function GET(request: NextRequest) {
  const busca = request.nextUrl.searchParams.get("busca")?.trim() ?? "";
  const bioma = request.nextUrl.searchParams.get("bioma")?.trim() ?? "";
  const status = request.nextUrl.searchParams.get("status")?.trim() ?? "";

  const db = getDb();

  try {
    const cursor = busca
      ? await db.query(aql`
          FOR a IN animais_view
            SEARCH ANALYZER(
              a.nome_comum IN TOKENS(${busca}, "text_pt") OR
              a.nome_cientifico IN TOKENS(${busca}, "text_pt") OR
              a.descricao IN TOKENS(${busca}, "text_pt"),
              "text_pt"
            )
            FILTER ${bioma} == "" OR ${bioma} IN a.biomas
            FILTER ${status} == "" OR a.status_conservacao == ${status}
            SORT BM25(a) DESC
            RETURN MERGE(
              KEEP(a, "_key", "nome_comum", "nome_cientifico", "imagem_url", "status_conservacao", "biomas"),
              { classe: a.caracteristicas.classe }
            )
        `)
      : await db.query(aql`
          FOR a IN animais
            FILTER ${bioma} == "" OR ${bioma} IN a.biomas
            FILTER ${status} == "" OR a.status_conservacao == ${status}
            SORT a.nome_comum
            RETURN MERGE(
              KEEP(a, "_key", "nome_comum", "nome_cientifico", "imagem_url", "status_conservacao", "biomas"),
              { classe: a.caracteristicas.classe }
            )
        `);

    const animais: AnimalResumo[] = await cursor.all();
    return NextResponse.json(animais);
  } catch (error) {
    console.error("Erro ao buscar animais:", error);
    return NextResponse.json(
      { error: "Não foi possível conectar ao banco de dados. Verifique se o ArangoDB está em execução." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }

  let payload: NovoAnimalPayload;
  try {
    payload = (await request.json()) as NovoAnimalPayload;
  } catch {
    return NextResponse.json({ error: "JSON inválido." }, { status: 400 });
  }

  for (const campo of CAMPOS_OBRIGATORIOS) {
    if (!payload[campo]) {
      return NextResponse.json({ error: `Campo obrigatório ausente: ${campo}` }, { status: 400 });
    }
  }

  const db = getDb();
  const animaisCollection = getAnimaisCollection();

  try {
    if (await animaisCollection.documentExists(payload._key)) {
      return NextResponse.json({ error: "Já existe um animal com essa chave." }, { status: 409 });
    }

    const animal: Animal = {
      _key: payload._key,
      nome_comum: payload.nome_comum,
      nome_cientifico: payload.nome_cientifico,
      imagem_url: payload.imagem_url,
      imagens_galeria: payload.imagens_galeria ?? [],
      descricao: payload.descricao,
      biomas: payload.biomas,
      status_conservacao: payload.status_conservacao,
      caracteristicas: payload.caracteristicas,
      curiosidades: payload.curiosidades ?? [],
      ameacas: payload.ameacas ?? [],
    };

    await animaisCollection.save(animal);

    const familiaCursor = await db.query(aql`
      FOR t IN taxonomia
        FILTER t.nome_cientifico == ${animal.caracteristicas.familia}
        LIMIT 1
        RETURN t
    `);
    const familia = await familiaCursor.next();
    if (familia) {
      await getPertenceACollection().save({
        _from: `animais/${animal._key}`,
        _to: `taxonomia/${familia._key}`,
      });
    }

    const outrosCursor = await db.query(aql`
      FOR a IN animais
        FILTER a._key != ${animal._key}
        RETURN a
    `);
    const outros: Animal[] = await outrosCursor.all();
    const habitatCollection = getCompartilhaHabitatCollection();

    for (const outro of outros) {
      const biomasCompartilhados = animal.biomas.filter((b) => outro.biomas.includes(b));
      for (const bioma of biomasCompartilhados) {
        await habitatCollection.save({ _from: `animais/${animal._key}`, _to: `animais/${outro._key}`, bioma });
        await habitatCollection.save({ _from: `animais/${outro._key}`, _to: `animais/${animal._key}`, bioma });
      }
    }

    return NextResponse.json(animal, { status: 201 });
  } catch (error) {
    console.error("Erro ao cadastrar animal:", error);
    return NextResponse.json({ error: "Erro ao cadastrar animal." }, { status: 500 });
  }
}
