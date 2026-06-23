import { aql } from "arangojs";
import AnimalExplorer from "@/components/AnimalExplorer";
import ModelBadge from "@/components/ModelBadge";
import { getDb } from "@/lib/arango";
import type { AnimalResumo, Bioma } from "@/types/fauna";

async function getAnimaisIniciais(): Promise<AnimalResumo[]> {
  const db = getDb();
  const cursor = await db.query(aql`
    FOR a IN animais
      SORT a.nome_comum
      RETURN MERGE(
        KEEP(a, "_key", "nome_comum", "nome_cientifico", "imagem_url", "status_conservacao", "biomas"),
        { classe: a.caracteristicas.classe }
      )
  `);
  return cursor.all();
}

async function getBiomas(): Promise<Bioma[]> {
  const cursor = await getDb().query(aql`FOR b IN biomas SORT b.nome RETURN b`);
  return cursor.all();
}

export default async function HomePage() {
  let animaisIniciais: AnimalResumo[] = [];
  let biomas: Bioma[] = [];
  let erroConexao = false;

  try {
    [animaisIniciais, biomas] = await Promise.all([getAnimaisIniciais(), getBiomas()]);
  } catch (error) {
    console.error("Erro ao carregar dados iniciais:", error);
    erroConexao = true;
  }

  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-10 sm:px-6">
      <section className="flex flex-col items-center gap-4 py-10 text-center">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">Fauna Brasileira</h1>
        <p className="max-w-2xl text-balance text-foreground-muted">
          Um catálogo da biodiversidade brasileira construído sobre o ArangoDB para demonstrar, na prática, seus
          três modelos de dados em um único banco: documentos, grafos e busca full-text.
        </p>
        <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
          <ModelBadge modelo="documento" detalhe="📄 Documentos" />
          <ModelBadge modelo="grafo" detalhe="🕸️ Grafos" />
          <ModelBadge modelo="busca" detalhe="🔍 Busca Full-Text" />
        </div>
      </section>

      {erroConexao ? (
        <div className="rounded-lg border border-status-cr/40 bg-status-cr/10 px-4 py-4 text-sm text-foreground">
          Não foi possível conectar ao banco de dados. Verifique se o ArangoDB está em execução (
          <code>docker compose up -d</code>) e se a seed foi executada (<code>npm run seed</code>).
        </div>
      ) : (
        <AnimalExplorer animaisIniciais={animaisIniciais} biomas={biomas.map((b) => b.nome)} />
      )}
    </main>
  );
}
