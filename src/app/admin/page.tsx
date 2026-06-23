import { aql } from "arangojs";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import AdminDashboard from "@/components/AdminDashboard";
import { authOptions } from "@/lib/auth";
import { getDb } from "@/lib/arango";
import type { AnimalResumo } from "@/types/fauna";

interface Estatisticas {
  totalAnimais: number;
  porStatus: { status: string; qtd: number }[];
  porBioma: { bioma: string; qtd: number }[];
}

async function getEstatisticas(): Promise<Estatisticas> {
  const cursor = await getDb().query(aql`
    LET totalAnimais = LENGTH(animais)
    LET porStatus = (
      FOR a IN animais
        COLLECT status = a.status_conservacao WITH COUNT INTO qtd
        RETURN { status, qtd }
    )
    LET porBioma = (
      FOR a IN animais
        FOR b IN a.biomas
          COLLECT bioma = b WITH COUNT INTO qtd
          RETURN { bioma, qtd }
    )
    RETURN { totalAnimais, porStatus, porBioma }
  `);
  return cursor.next();
}

async function getAnimais(): Promise<AnimalResumo[]> {
  const cursor = await getDb().query(aql`
    FOR a IN animais
      SORT a.nome_comum
      RETURN MERGE(
        KEEP(a, "_key", "nome_comum", "nome_cientifico", "imagem_url", "status_conservacao", "biomas"),
        { classe: a.caracteristicas.classe }
      )
  `);
  return cursor.all();
}

async function getBiomasDisponiveis(): Promise<string[]> {
  const cursor = await getDb().query(aql`FOR b IN biomas SORT b.nome RETURN b.nome`);
  return cursor.all();
}

export default async function AdminPage() {
  const session = await getServerSession(authOptions);
  if (!session) {
    redirect("/login");
  }

  let estatisticas: Estatisticas | null = null;
  let animais: AnimalResumo[] = [];
  let biomasDisponiveis: string[] = [];
  let erroConexao = false;

  try {
    [estatisticas, animais, biomasDisponiveis] = await Promise.all([
      getEstatisticas(),
      getAnimais(),
      getBiomasDisponiveis(),
    ]);
  } catch (error) {
    console.error("Erro ao carregar dados do admin:", error);
    erroConexao = true;
  }

  if (erroConexao || !estatisticas) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16">
        <div className="rounded-lg border border-status-cr/40 bg-status-cr/10 px-4 py-4 text-sm">
          Não foi possível conectar ao banco de dados. Verifique se o ArangoDB está em execução.
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-10 sm:px-6">
      <h1 className="text-2xl font-semibold">Painel administrativo</h1>
      <AdminDashboard
        animaisIniciais={animais}
        estatisticas={estatisticas}
        biomasDisponiveis={biomasDisponiveis}
      />
    </main>
  );
}


export type { Estatisticas };
