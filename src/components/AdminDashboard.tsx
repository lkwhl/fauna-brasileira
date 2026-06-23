"use client";

import { useState } from "react";
import AnimalFormModal from "./AnimalFormModal";
import StatusBadge from "./StatusBadge";
import type { Animal, AnimalResumo, NovoAnimalPayload, StatusConservacao } from "@/types/fauna";

interface Estatisticas {
  totalAnimais: number;
  porStatus: { status: string; qtd: number }[];
  porBioma: { bioma: string; qtd: number }[];
}

interface AdminDashboardProps {
  animaisIniciais: AnimalResumo[];
  estatisticas: Estatisticas;
  biomasDisponiveis: string[];
}

export default function AdminDashboard({ animaisIniciais, estatisticas, biomasDisponiveis }: AdminDashboardProps) {
  const [animais, setAnimais] = useState(animaisIniciais);
  const [modalAberto, setModalAberto] = useState(false);
  const [animalEmEdicao, setAnimalEmEdicao] = useState<Animal | null>(null);
  const [carregandoEdicao, setCarregandoEdicao] = useState<string | null>(null);
  const [excluindo, setExcluindo] = useState<string | null>(null);
  const [erroGeral, setErroGeral] = useState<string | null>(null);

  function abrirNovo() {
    setAnimalEmEdicao(null);
    setModalAberto(true);
  }

  async function abrirEdicao(key: string) {
    setCarregandoEdicao(key);
    setErroGeral(null);
    try {
      const response = await fetch(`/api/animais/${key}`);
      if (!response.ok) throw new Error("Não foi possível carregar o animal.");
      const animal: Animal = await response.json();
      setAnimalEmEdicao(animal);
      setModalAberto(true);
    } catch {
      setErroGeral("Não foi possível carregar os dados do animal para edição.");
    } finally {
      setCarregandoEdicao(null);
    }
  }

  async function excluirAnimal(key: string) {
    if (!window.confirm("Tem certeza que deseja excluir este animal? Essa ação não pode ser desfeita.")) {
      return;
    }
    setExcluindo(key);
    setErroGeral(null);
    try {
      const response = await fetch(`/api/animais/${key}`, { method: "DELETE" });
      if (!response.ok) throw new Error("Falha ao excluir.");
      setAnimais((atual) => atual.filter((a) => a._key !== key));
    } catch {
      setErroGeral("Não foi possível excluir o animal.");
    } finally {
      setExcluindo(null);
    }
  }

  async function salvar(payload: NovoAnimalPayload): Promise<string | null> {
    const editando = animalEmEdicao !== null;
    const url = editando ? `/api/animais/${animalEmEdicao!._key}` : "/api/animais";
    const method = editando ? "PATCH" : "POST";

    try {
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const corpo = await response.json().catch(() => ({}));
        return corpo.error ?? "Não foi possível salvar o animal.";
      }

      const salvo: Animal = await response.json();
      setAnimais((atual) => {
        const resumo: AnimalResumo = {
          _key: salvo._key,
          nome_comum: salvo.nome_comum,
          nome_cientifico: salvo.nome_cientifico,
          imagem_url: salvo.imagem_url,
          status_conservacao: salvo.status_conservacao,
          biomas: salvo.biomas,
          classe: salvo.caracteristicas.classe,
        };
        const semAtual = atual.filter((a) => a._key !== salvo._key);
        return [...semAtual, resumo].sort((a, b) => a.nome_comum.localeCompare(b.nome_comum));
      });

      setModalAberto(false);
      setAnimalEmEdicao(null);
      return null;
    } catch {
      return "Erro de conexão ao salvar o animal.";
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-border bg-background-card p-4">
          <p className="text-xs text-foreground-muted">Total de animais</p>
          <p className="text-3xl font-semibold">{estatisticas.totalAnimais}</p>
        </div>
        <div className="rounded-lg border border-border bg-background-card p-4">
          <p className="mb-2 text-xs text-foreground-muted">Por status de conservação</p>
          <div className="flex flex-wrap gap-2">
            {estatisticas.porStatus.map((item) => (
              <span key={item.status} className="flex items-center gap-1.5 text-sm">
                <StatusBadge status={item.status as StatusConservacao} />
                {item.qtd}
              </span>
            ))}
          </div>
        </div>
        <div className="rounded-lg border border-border bg-background-card p-4">
          <p className="mb-2 text-xs text-foreground-muted">Por bioma</p>
          <div className="flex flex-col gap-1 text-sm">
            {estatisticas.porBioma.map((item) => (
              <span key={item.bioma} className="flex justify-between">
                <span>{item.bioma}</span>
                <span className="text-foreground-muted">{item.qtd}</span>
              </span>
            ))}
          </div>
        </div>
      </section>

      {erroGeral && (
        <div className="rounded-lg border border-status-cr/40 bg-status-cr/10 px-4 py-3 text-sm">{erroGeral}</div>
      )}

      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Animais cadastrados</h2>
          <button
            type="button"
            onClick={abrirNovo}
            className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-black/85 hover:bg-primary-soft"
          >
            + Novo Animal
          </button>
        </div>

        <div className="overflow-x-auto rounded-lg border border-border">
          <table className="w-full text-left text-sm">
            <thead className="bg-background-card text-xs uppercase text-foreground-muted">
              <tr>
                <th className="px-4 py-3">Nome</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Biomas</th>
                <th className="px-4 py-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody>
              {animais.map((animal) => (
                <tr key={animal._key} className="border-t border-border">
                  <td className="px-4 py-3">
                    <div className="font-medium">{animal.nome_comum}</div>
                    <div className="text-xs italic text-foreground-muted">{animal.nome_cientifico}</div>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={animal.status_conservacao} />
                  </td>
                  <td className="px-4 py-3 text-foreground-muted">{animal.biomas.join(", ")}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => abrirEdicao(animal._key)}
                        disabled={carregandoEdicao === animal._key}
                        className="rounded-lg border border-border px-3 py-1.5 text-xs hover:border-primary-soft disabled:opacity-50"
                      >
                        {carregandoEdicao === animal._key ? "Carregando..." : "Editar"}
                      </button>
                      <button
                        type="button"
                        onClick={() => excluirAnimal(animal._key)}
                        disabled={excluindo === animal._key}
                        className="rounded-lg border border-status-cr/50 px-3 py-1.5 text-xs text-status-cr hover:bg-status-cr/10 disabled:opacity-50"
                      >
                        {excluindo === animal._key ? "Excluindo..." : "Excluir"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {modalAberto && (
        <AnimalFormModal
          animal={animalEmEdicao}
          biomasDisponiveis={biomasDisponiveis}
          onFechar={() => {
            setModalAberto(false);
            setAnimalEmEdicao(null);
          }}
          onSalvar={salvar}
        />
      )}
    </div>
  );
}
