"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { ForceGraphMethods, NodeObject } from "react-force-graph-2d";
import AqlViewer from "@/components/AqlViewer";
import GrafoViewer from "@/components/GrafoViewer";
import StatusBadge from "@/components/StatusBadge";
import { EMOJI_POR_CLASSE } from "@/lib/cores";
import type { DadosGrafo, NodeGrafo, TipoGrafoExplorador } from "@/types/fauna";

const MODOS: { tipo: TipoGrafoExplorador; label: string; icone: string }[] = [
  { tipo: "taxonomico", label: "Taxonômico", icone: "🌿" },
  { tipo: "alimentar", label: "Cadeia Alimentar", icone: "🍖" },
  { tipo: "habitat", label: "Habitat Compartilhado", icone: "🏕️" },
];

const LEGENDAS: Record<TipoGrafoExplorador, { cor: string; texto: string }[]> = {
  taxonomico: [
    { cor: "#66bb6a", texto: "Taxon (família, ordem, classe)" },
    { cor: "#90a4ae", texto: "Animal" },
  ],
  alimentar: [
    { cor: "#90a4ae", texto: "Animal" },
    { cor: "#ef5350", texto: "Relação de predação" },
  ],
  habitat: [
    { cor: "#90a4ae", texto: "Animal" },
    { cor: "#2f6f5e", texto: "Bioma compartilhado" },
  ],
};

export default function GrafoExplorerPage() {
  const [tipo, setTipo] = useState<TipoGrafoExplorador>("taxonomico");
  const [dados, setDados] = useState<DadosGrafo>({ nodes: [], links: [] });
  const [query, setQuery] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [nodeSelecionado, setNodeSelecionado] = useState<NodeGrafo | null>(null);

  const grafoRef = useRef<ForceGraphMethods<NodeObject<NodeGrafo>> | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    (async () => {
      setCarregando(true);
      setErro(null);
      setNodeSelecionado(null);
      try {
        const response = await fetch(`/api/grafo?tipo=${tipo}`, { signal: controller.signal });
        if (!response.ok) throw new Error("Falha na requisição");
        const json: DadosGrafo & { query: string } = await response.json();
        setDados({ nodes: json.nodes, links: json.links });
        setQuery(json.query);
      } catch (error) {
        if ((error as Error).name !== "AbortError") {
          setErro("Não foi possível conectar ao banco de dados. Verifique se o ArangoDB está em execução.");
        }
      } finally {
        setCarregando(false);
      }
    })();

    return () => controller.abort();
  }, [tipo]);

  return (
    <main className="flex min-h-[calc(100vh-57px)] flex-col bg-background">
      <header className="flex flex-col gap-4 border-b border-border px-4 py-4 sm:px-6">
        <h1 className="text-xl font-semibold">Explorador de Grafos</h1>
        <div className="flex flex-wrap gap-2">
          {MODOS.map((modo) => (
            <button
              key={modo.tipo}
              type="button"
              onClick={() => setTipo(modo.tipo)}
              className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
                tipo === modo.tipo
                  ? "border-primary bg-primary/20 text-foreground"
                  : "border-border bg-background-card text-foreground-muted hover:text-foreground"
              }`}
            >
              {modo.icone} {modo.label}
            </button>
          ))}
        </div>
      </header>

      <div className="relative flex-1">
        {erro && (
          <div className="absolute left-1/2 top-4 z-20 w-[90%] max-w-xl -translate-x-1/2 rounded-lg border border-status-cr/40 bg-background px-4 py-3 text-center text-sm">
            {erro}
          </div>
        )}

        {carregando ? (
          <div className="flex h-full min-h-[400px] items-center justify-center text-sm text-foreground-muted">
            Carregando grafo...
          </div>
        ) : (
          <GrafoViewer
            ref={grafoRef}
            dados={dados}
            altura={typeof window !== "undefined" ? window.innerHeight - 280 : 500}
            onNodeClick={(node) => {
              if (node.tipo === "animal") setNodeSelecionado(node);
            }}
          />
        )}

        <div className="absolute bottom-4 left-4 z-20 flex flex-col gap-1 rounded-lg border border-border bg-background/90 px-3 py-2 text-xs text-foreground-muted backdrop-blur">
          {LEGENDAS[tipo].map((item) => (
            <span key={item.texto} className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.cor }} />
              {item.texto}
            </span>
          ))}
        </div>

        <div className="absolute bottom-4 right-4 z-20 flex gap-2">
          <button
            type="button"
            onClick={() => grafoRef.current?.zoom((grafoRef.current?.zoom() ?? 1) * 1.4, 300)}
            className="rounded-full border border-border bg-background-card px-3 py-2 text-sm hover:border-primary-soft"
            aria-label="Aumentar zoom"
          >
            ＋
          </button>
          <button
            type="button"
            onClick={() => grafoRef.current?.zoom((grafoRef.current?.zoom() ?? 1) / 1.4, 300)}
            className="rounded-full border border-border bg-background-card px-3 py-2 text-sm hover:border-primary-soft"
            aria-label="Diminuir zoom"
          >
            －
          </button>
          <button
            type="button"
            onClick={() => grafoRef.current?.zoomToFit(400, 40)}
            className="rounded-full border border-border bg-background-card px-3 py-2 text-sm hover:border-primary-soft"
            aria-label="Resetar visualização"
          >
            ⟲
          </button>
        </div>

        {nodeSelecionado && (
          <aside className="absolute right-0 top-0 z-30 flex h-full w-full max-w-xs flex-col gap-4 border-l border-border bg-background-elevated p-5 shadow-2xl">
            <button
              type="button"
              onClick={() => setNodeSelecionado(null)}
              className="self-end text-sm text-foreground-muted hover:text-foreground"
            >
              ✕ Fechar
            </button>
            <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-background-card">
              {nodeSelecionado.img ? (
                <Image src={nodeSelecionado.img} alt={nodeSelecionado.name} fill className="object-cover" />
              ) : (
                <div className="flex h-full items-center justify-center text-5xl">
                  {EMOJI_POR_CLASSE[nodeSelecionado.nivel ?? ""] ?? "🐾"}
                </div>
              )}
            </div>
            <h2 className="text-lg font-semibold">{nodeSelecionado.name}</h2>
            {nodeSelecionado.status && <StatusBadge status={nodeSelecionado.status} />}
            <Link
              href={`/animal/${nodeSelecionado.id}`}
              className="mt-auto rounded-lg bg-primary px-4 py-2 text-center text-sm font-medium text-black/85 hover:bg-primary-soft"
            >
              Ver ficha completa
            </Link>
          </aside>
        )}
      </div>

      <footer className="border-t border-border px-4 py-3 sm:px-6">
        <AqlViewer query={query} titulo="Query AQL do modo atual" />
      </footer>
    </main>
  );
}
