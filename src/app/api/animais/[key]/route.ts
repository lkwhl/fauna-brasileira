import { aql } from "arangojs";
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getAnimaisCollection, getCompartilhaHabitatCollection, getDb, getPertenceACollection } from "@/lib/arango";
import type { Animal, NovoAnimalPayload } from "@/types/fauna";

type RouteContext = { params: Promise<{ key: string }> };

export async function GET(_request: NextRequest, { params }: RouteContext) {
  const { key } = await params;

  try {
    const animal = await getAnimaisCollection().document(key, { graceful: true });
    if (!animal) {
      return NextResponse.json({ error: "Animal não encontrado." }, { status: 404 });
    }
    return NextResponse.json(animal);
  } catch (error) {
    console.error("Erro ao buscar animal:", error);
    return NextResponse.json(
      { error: "Não foi possível conectar ao banco de dados. Verifique se o ArangoDB está em execução." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest, { params }: RouteContext) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }

  const { key } = await params;
  const db = getDb();
  const animaisCollection = getAnimaisCollection();

  let payload: Omit<NovoAnimalPayload, "_key">;
  try {
    payload = (await request.json()) as Omit<NovoAnimalPayload, "_key">;
  } catch {
    return NextResponse.json({ error: "JSON inválido." }, { status: 400 });
  }

  try {
    const existente = await animaisCollection.document(key, { graceful: true });
    if (!existente) {
      return NextResponse.json({ error: "Animal não encontrado." }, { status: 404 });
    }

    const atualizado: Animal = {
      ...existente,
      nome_comum: payload.nome_comum ?? existente.nome_comum,
      nome_cientifico: payload.nome_cientifico ?? existente.nome_cientifico,
      imagem_url: payload.imagem_url ?? existente.imagem_url,
      imagens_galeria: payload.imagens_galeria ?? existente.imagens_galeria,
      descricao: payload.descricao ?? existente.descricao,
      biomas: payload.biomas ?? existente.biomas,
      status_conservacao: payload.status_conservacao ?? existente.status_conservacao,
      caracteristicas: payload.caracteristicas ?? existente.caracteristicas,
      curiosidades: payload.curiosidades ?? existente.curiosidades,
      ameacas: payload.ameacas ?? existente.ameacas,
    };

    await animaisCollection.save(atualizado, { overwriteMode: "replace" });

    if (atualizado.caracteristicas.familia !== existente.caracteristicas.familia) {
      const animalId = `animais/${key}`;
      await db.query(aql`FOR e IN pertence_a FILTER e._from == ${animalId} REMOVE e IN pertence_a`);

      const familiaCursor = await db.query(aql`
        FOR t IN taxonomia
          FILTER t.nome_cientifico == ${atualizado.caracteristicas.familia}
          LIMIT 1
          RETURN t
      `);
      const familia = await familiaCursor.next();
      if (familia) {
        await getPertenceACollection().save({ _from: animalId, _to: `taxonomia/${familia._key}` });
      }
    }

    if (JSON.stringify(atualizado.biomas) !== JSON.stringify(existente.biomas)) {
      const animalId = `animais/${key}`;
      await db.query(
        aql`FOR e IN compartilha_habitat FILTER e._from == ${animalId} OR e._to == ${animalId} REMOVE e IN compartilha_habitat`
      );

      const outrosCursor = await db.query(aql`
        FOR a IN animais
          FILTER a._key != ${key}
          RETURN a
      `);
      const outros: Animal[] = await outrosCursor.all();
      const habitatCollection = getCompartilhaHabitatCollection();

      for (const outro of outros) {
        const compartilhados = atualizado.biomas.filter((b) => outro.biomas.includes(b));
        for (const bioma of compartilhados) {
          await habitatCollection.save({ _from: animalId, _to: `animais/${outro._key}`, bioma });
          await habitatCollection.save({ _from: `animais/${outro._key}`, _to: animalId, bioma });
        }
      }
    }

    return NextResponse.json(atualizado);
  } catch (error) {
    console.error("Erro ao atualizar animal:", error);
    return NextResponse.json({ error: "Erro ao atualizar animal." }, { status: 500 });
  }
}

export async function DELETE(_request: NextRequest, { params }: RouteContext) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }

  const { key } = await params;
  const db = getDb();
  const animalId = `animais/${key}`;

  try {
    if (!(await getAnimaisCollection().documentExists(key))) {
      return NextResponse.json({ error: "Animal não encontrado." }, { status: 404 });
    }

    await db.query(aql`FOR e IN pertence_a FILTER e._from == ${animalId} REMOVE e IN pertence_a`);
    await db.query(
      aql`FOR e IN compartilha_habitat FILTER e._from == ${animalId} OR e._to == ${animalId} REMOVE e IN compartilha_habitat`
    );
    await db.query(
      aql`FOR e IN relacao_alimentar FILTER e._from == ${animalId} OR e._to == ${animalId} REMOVE e IN relacao_alimentar`
    );
    await getAnimaisCollection().remove(key);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Erro ao remover animal:", error);
    return NextResponse.json({ error: "Erro ao remover animal." }, { status: 500 });
  }
}
