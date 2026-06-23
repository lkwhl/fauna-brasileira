import { NextRequest, NextResponse } from "next/server";
import { getAnimaisCollection } from "@/lib/arango";
import { buscarCadeiaAlimentar } from "@/lib/animal-queries";
import { QUERY_CADEIA_ALIMENTAR } from "@/lib/aql-queries";

type RouteContext = { params: Promise<{ key: string }> };

export async function GET(_request: NextRequest, { params }: RouteContext) {
  const { key } = await params;

  try {
    const central = await getAnimaisCollection().document(key, { graceful: true });
    if (!central) {
      return NextResponse.json({ error: "Animal não encontrado." }, { status: 404 });
    }

    const dados = await buscarCadeiaAlimentar(key, central);
    return NextResponse.json({ ...dados, query: QUERY_CADEIA_ALIMENTAR });
  } catch (error) {
    console.error("Erro ao buscar cadeia alimentar:", error);
    return NextResponse.json(
      { error: "Não foi possível conectar ao banco de dados. Verifique se o ArangoDB está em execução." },
      { status: 500 }
    );
  }
}
