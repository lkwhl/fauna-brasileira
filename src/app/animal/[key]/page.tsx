import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import AqlViewer from "@/components/AqlViewer";
import GrafoViewer from "@/components/GrafoViewer";
import ModelBadge from "@/components/ModelBadge";
import StatusBadge from "@/components/StatusBadge";
import { buscarCadeiaAlimentar, buscarCompartilhaHabitat, buscarFamiliaDoAnimal } from "@/lib/animal-queries";
import { getAnimaisCollection } from "@/lib/arango";
import { QUERY_CADEIA_ALIMENTAR, QUERY_FAMILIA } from "@/lib/aql-queries";
import { BIOMA_COLOR, EMOJI_POR_CLASSE } from "@/lib/cores";
import type { Animal } from "@/types/fauna";

type PageProps = { params: Promise<{ key: string }> };

async function getAnimal(key: string): Promise<Animal | null> {
  const animal = await getAnimaisCollection().document(key, { graceful: true });
  return animal ?? null;
}

export default async function AnimalPage({ params }: PageProps) {
  const { key } = await params;

  let animal: Animal | null;
  try {
    animal = await getAnimal(key);
  } catch (error) {
    console.error("Erro ao buscar animal:", error);
    return (
      <main className="mx-auto max-w-3xl px-4 py-16">
        <div className="rounded-lg border border-status-cr/40 bg-status-cr/10 px-4 py-4 text-sm">
          Não foi possível conectar ao banco de dados. Verifique se o ArangoDB está em execução.
        </div>
      </main>
    );
  }

  if (!animal) {
    notFound();
  }

  const [{ familia, animais: parentes }, cadeiaAlimentar, habitats] = await Promise.all([
    buscarFamiliaDoAnimal(key),
    buscarCadeiaAlimentar(key, animal),
    buscarCompartilhaHabitat(key),
  ]);

  const emoji = EMOJI_POR_CLASSE[animal.caracteristicas.classe] ?? "🐾";

  return (
    <main className="flex flex-col">
      <section className="relative flex h-[420px] w-full items-end overflow-hidden">
        <Image
          src={animal.imagem_url}
          alt={animal.nome_comum}
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-background/10" />
        <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col gap-2 px-4 pb-8 sm:px-6">
          <span className="text-sm text-foreground-muted">{emoji} {animal.caracteristicas.classe}</span>
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">{animal.nome_comum}</h1>
          <div className="flex items-center gap-3">
            <p className="text-lg italic text-foreground-muted">{animal.nome_cientifico}</p>
            <StatusBadge status={animal.status_conservacao} />
          </div>
        </div>
      </section>

      <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 py-10 sm:px-6">
        <section className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-semibold">Sobre</h2>
            <ModelBadge modelo="documento" />
          </div>
          <p className="text-foreground-muted">{animal.descricao}</p>
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="text-xl font-semibold">Características</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            <CaracteristicaCard
              titulo="Peso"
              valor={`${animal.caracteristicas.peso_kg.min}–${animal.caracteristicas.peso_kg.max} kg`}
            />
            <CaracteristicaCard
              titulo="Comprimento"
              valor={`${animal.caracteristicas.comprimento_cm.min}–${animal.caracteristicas.comprimento_cm.max} cm`}
            />
            <CaracteristicaCard titulo="Dieta" valor={animal.caracteristicas.dieta} />
            <CaracteristicaCard titulo="Habitat" valor={animal.caracteristicas.habitat} />
            <CaracteristicaCard titulo="Atividade" valor={animal.caracteristicas.periodo_atividade} />
            <CaracteristicaCard titulo="Longevidade" valor={`${animal.caracteristicas.longevidade_anos} anos`} />
          </div>
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="text-xl font-semibold">Biomas</h2>
          <div className="flex flex-wrap gap-2">
            {animal.biomas.map((bioma) => (
              <span
                key={bioma}
                className="rounded-full px-3 py-1 text-sm font-medium text-white/90"
                style={{ backgroundColor: BIOMA_COLOR[bioma] ?? "#37474f" }}
              >
                {bioma}
              </span>
            ))}
          </div>
        </section>

        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2">
          <section className="flex flex-col gap-3">
            <h2 className="text-xl font-semibold">✨ Curiosidades</h2>
            <ul className="flex flex-col gap-2">
              {animal.curiosidades.map((curiosidade) => (
                <li key={curiosidade} className="rounded-lg border border-border bg-background-card px-3 py-2 text-sm">
                  {curiosidade}
                </li>
              ))}
            </ul>
          </section>

          <section className="flex flex-col gap-3">
            <h2 className="text-xl font-semibold">⚠️ Ameaças</h2>
            <ul className="flex flex-col gap-2">
              {animal.ameacas.map((ameaca) => (
                <li key={ameaca} className="rounded-lg border border-border bg-background-card px-3 py-2 text-sm">
                  {ameaca}
                </li>
              ))}
            </ul>
          </section>
        </div>

        <section className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-semibold">Modelo: Grafo Taxonômico</h2>
            <ModelBadge modelo="grafo" />
          </div>
          {familia && <p className="text-sm text-foreground-muted">Família: {familia.nome_popular} ({familia.nome_cientifico})</p>}
          {parentes.length === 0 ? (
            <p className="text-sm text-foreground-muted">Nenhum outro animal cadastrado nesta família.</p>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {parentes.map((parente) => (
                <Link
                  key={parente._key}
                  href={`/animal/${parente._key}`}
                  className="flex flex-col gap-1 rounded-lg border border-border bg-background-card p-3 transition hover:border-primary-soft"
                >
                  <span className="text-sm font-medium">{parente.nome_comum}</span>
                  <span className="text-xs italic text-foreground-muted">{parente.nome_cientifico}</span>
                </Link>
              ))}
            </div>
          )}
          <AqlViewer query={QUERY_FAMILIA} />
        </section>

        <section className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-semibold">Cadeia Alimentar</h2>
            <ModelBadge modelo="grafo" detalhe="🕸️ Grafo — relacao_alimentar" />
          </div>
          {cadeiaAlimentar.nodes.length <= 1 ? (
            <p className="text-sm text-foreground-muted">Nenhuma relação alimentar cadastrada para este animal.</p>
          ) : (
            <>
              <div className="flex flex-wrap gap-4 text-xs text-foreground-muted">
                <Legenda cor="#fdd835" texto={animal.nome_comum} />
                <Legenda cor="#ef5350" texto="Predador" />
                <Legenda cor="#42a5f5" texto="Presa" />
              </div>
              <GrafoViewer dados={cadeiaAlimentar} altura={360} />
            </>
          )}
          <AqlViewer query={QUERY_CADEIA_ALIMENTAR} />
        </section>

        <section className="flex flex-col gap-3 pb-10">
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-semibold">Compartilha Habitat</h2>
            <ModelBadge modelo="grafo" detalhe="🕸️ Grafo — compartilha_habitat" />
          </div>
          {habitats.length === 0 ? (
            <p className="text-sm text-foreground-muted">Nenhum animal compartilha bioma com este registro.</p>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {habitats.map(({ animal: outro, biomas }) => (
                <Link
                  key={outro._key}
                  href={`/animal/${outro._key}`}
                  className="flex flex-col gap-1 rounded-lg border border-border bg-background-card p-3 transition hover:border-primary-soft"
                >
                  <span className="text-sm font-medium">{outro.nome_comum}</span>
                  <span className="text-xs text-foreground-muted">{biomas.join(", ")}</span>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

function CaracteristicaCard({ titulo, valor }: { titulo: string; valor: string }) {
  return (
    <div className="flex flex-col gap-1 rounded-lg border border-border bg-background-card p-3">
      <span className="text-xs uppercase tracking-wide text-foreground-muted">{titulo}</span>
      <span className="text-sm font-medium">{valor}</span>
    </div>
  );
}

function Legenda({ cor, texto }: { cor: string; texto: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: cor }} />
      {texto}
    </span>
  );
}
