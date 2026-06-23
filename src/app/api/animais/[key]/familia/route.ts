import { NextRequest, NextResponse } from "next/server";
import { buscarFamiliaDoAnimal } from "@/lib/animal-queries";
import { QUERY_FAMILIA } from "@/lib/aql-queries";

type RouteContext = { params: Promise<{ key: string }> };

export async function GET(_request: NextRequest, { params }: RouteContext) {
  const { key } = await params;

  try {
    const { familia, animais } = await buscarFamiliaDoAnimal(key);
    return NextResponse.json({ familia, animais, query: QUERY_FAMILIA });
  } catch (error) {
    console.error("Erro ao buscar família do animal:", error);
    return NextResponse.json(
      { error: "Não foi possível conectar ao banco de dados. Verifique se o ArangoDB está em execução." },
      { status: 500 }
    );
  }
}
