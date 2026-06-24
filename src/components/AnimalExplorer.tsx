"use client";

import { useEffect, useMemo, useState } from "react";
import AnimalCard from "./AnimalCard";
import AqlViewer from "./AqlViewer";
import ModelBadge from "./ModelBadge";
import { QUERY_ANIMAIS_BUSCA, QUERY_ANIMAIS_FILTRO } from "@/lib/aql-queries";
import type { AnimalResumo, StatusConservacao } from "@/types/fauna";

const STATUS_OPCOES: { value: StatusConservacao; label: string }[] = [
  { value: "LC", label: "LC — Pouco preocupante" },
  { value: "NT", label: "NT — Quase ameaçada" },
  { value: "VU", label: "VU — Vulnerável" },
  { value: "EN", label: "EN — Em perigo" },
  { value: "CR", label: "CR — Criticamente em perigo" },
  { value: "EW", label: "EW — Extinta na natureza" },
  { value: "EX", label: "EX — Extinta" },
];

interface AnimalExplorerProps {
  animaisIniciais: AnimalResumo[];
  biomas: string[];
}

export default function AnimalExplorer({ animaisIniciais, biomas }: AnimalExplorerProps) {
  const [busca, setBusca] = useState("");
  const [bioma, setBioma] = useState("");
  const [status, setStatus] = useState("");
  const [animais, setAnimais] = useState(animaisIniciais);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [aqlAberto, setAqlAberto] = useState(false);

  const filtrosAtivos = useMemo(() => busca.trim() !== "" || bioma !== "" || status !== "", [busca, bioma, status]);
  const animaisExibidos = filtrosAtivos ? animais : animaisIniciais;

  useEffect(() => {
    if (!filtrosAtivos) {
      return;
    }

    const controller = new AbortController();
    const timeout = setTimeout(async () => {
      setCarregando(true);
      setErro(null);
      try {
        const params = new URLSearchParams();
        if (busca.trim()) params.set("busca", busca.trim());
        if (bioma) params.set("bioma", bioma);
        if (status) params.set("status", status);

        const response = await fetch(`/api/animais?${params.toString()}`, { signal: controller.signal });
        if (!response.ok) throw new Error("Falha na requisição");
        const dados: AnimalResumo[] = await response.json();
        setAnimais(dados);
      } catch (error) {
        if ((error as Error).name !== "AbortError") {
          setErro("Não foi possível buscar os animais. Verifique se o ArangoDB está em execução.");
        }
      } finally {
        setCarregando(false);
      }
    }, 300);

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [busca, bioma, status, filtrosAtivos]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-3">
          <input
            type="text"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar por nome, espécie ou características..."
            className="w-full rounded-lg border border-border bg-background-card px-4 py-3 text-base text-foreground placeholder:text-foreground-muted focus:border-primary focus:outline-none"
          />
          <ModelBadge
            modelo={busca.trim() ? "busca" : "documento"}
            detalhe={busca.trim() ? `ArangoSearch — "${busca.trim()}"` : undefined}
            onClick={filtrosAtivos ? () => setAqlAberto((v) => !v) : undefined}
          />
        </div>

        <div className="flex flex-wrap gap-3">
          <select
            value={bioma}
            onChange={(e) => setBioma(e.target.value)}
            className="rounded-lg border border-border bg-background-card px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
          >
            <option value="">Todos os biomas</option>
            {biomas.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="rounded-lg border border-border bg-background-card px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
          >
            <option value="">Todos os status</option>
            {STATUS_OPCOES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {aqlAberto && filtrosAtivos && (
        <AqlViewer
          query={busca.trim() ? QUERY_ANIMAIS_BUSCA : QUERY_ANIMAIS_FILTRO}
          titulo="Query AQL executada"
        />
      )}

      {erro && (
        <div className="rounded-lg border border-status-cr/40 bg-status-cr/10 px-4 py-3 text-sm text-foreground">
          {erro}
        </div>
      )}

      {carregando ? (
        <p className="text-sm text-foreground-muted">Carregando...</p>
      ) : animaisExibidos.length === 0 ? (
        <p className="text-sm text-foreground-muted">Nenhum animal encontrado com esses filtros.</p>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {animaisExibidos.map((animal) => (
            <AnimalCard key={animal._key} animal={animal} />
          ))}
        </div>
      )}
    </div>
  );
}
