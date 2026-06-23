"use client";

import { useState, type FormEvent } from "react";
import type { Animal, NovoAnimalPayload, StatusConservacao } from "@/types/fauna";

const STATUS_OPCOES: StatusConservacao[] = ["LC", "NT", "VU", "EN", "CR", "EW", "EX"];

type FormState = {
  _key: string;
  nome_comum: string;
  nome_cientifico: string;
  imagem_url: string;
  descricao: string;
  biomas: string[];
  status_conservacao: StatusConservacao;
  classe: string;
  ordem: string;
  familia: string;
  peso_min: string;
  peso_max: string;
  comprimento_min: string;
  comprimento_max: string;
  dieta: string;
  habitat: string;
  periodo_atividade: string;
  longevidade_anos: string;
  curiosidades: string;
  ameacas: string;
};

function animalParaFormState(animal: Animal | null): FormState {
  if (!animal) {
    return {
      _key: "",
      nome_comum: "",
      nome_cientifico: "",
      imagem_url: "",
      descricao: "",
      biomas: [],
      status_conservacao: "LC",
      classe: "",
      ordem: "",
      familia: "",
      peso_min: "",
      peso_max: "",
      comprimento_min: "",
      comprimento_max: "",
      dieta: "",
      habitat: "",
      periodo_atividade: "",
      longevidade_anos: "",
      curiosidades: "",
      ameacas: "",
    };
  }

  return {
    _key: animal._key,
    nome_comum: animal.nome_comum,
    nome_cientifico: animal.nome_cientifico,
    imagem_url: animal.imagem_url,
    descricao: animal.descricao,
    biomas: animal.biomas,
    status_conservacao: animal.status_conservacao,
    classe: animal.caracteristicas.classe,
    ordem: animal.caracteristicas.ordem,
    familia: animal.caracteristicas.familia,
    peso_min: String(animal.caracteristicas.peso_kg.min),
    peso_max: String(animal.caracteristicas.peso_kg.max),
    comprimento_min: String(animal.caracteristicas.comprimento_cm.min),
    comprimento_max: String(animal.caracteristicas.comprimento_cm.max),
    dieta: animal.caracteristicas.dieta,
    habitat: animal.caracteristicas.habitat,
    periodo_atividade: animal.caracteristicas.periodo_atividade,
    longevidade_anos: String(animal.caracteristicas.longevidade_anos),
    curiosidades: animal.curiosidades.join("\n"),
    ameacas: animal.ameacas.join("\n"),
  };
}

function formStateParaPayload(form: FormState): NovoAnimalPayload {
  return {
    _key: form._key.trim(),
    nome_comum: form.nome_comum.trim(),
    nome_cientifico: form.nome_cientifico.trim(),
    imagem_url: form.imagem_url.trim(),
    imagens_galeria: [],
    descricao: form.descricao.trim(),
    biomas: form.biomas,
    status_conservacao: form.status_conservacao,
    caracteristicas: {
      classe: form.classe.trim(),
      ordem: form.ordem.trim(),
      familia: form.familia.trim(),
      peso_kg: { min: Number(form.peso_min) || 0, max: Number(form.peso_max) || 0 },
      comprimento_cm: { min: Number(form.comprimento_min) || 0, max: Number(form.comprimento_max) || 0 },
      dieta: form.dieta.trim(),
      habitat: form.habitat.trim(),
      periodo_atividade: form.periodo_atividade.trim(),
      longevidade_anos: Number(form.longevidade_anos) || 0,
    },
    curiosidades: form.curiosidades.split("\n").map((s) => s.trim()).filter(Boolean),
    ameacas: form.ameacas.split("\n").map((s) => s.trim()).filter(Boolean),
  };
}

interface AnimalFormModalProps {
  animal: Animal | null;
  biomasDisponiveis: string[];
  onFechar: () => void;
  onSalvar: (payload: NovoAnimalPayload) => Promise<string | null>;
}

export default function AnimalFormModal({ animal, biomasDisponiveis, onFechar, onSalvar }: AnimalFormModalProps) {
  const [form, setForm] = useState<FormState>(() => animalParaFormState(animal));
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);

  const editando = animal !== null;

  function alternarBioma(bioma: string) {
    setForm((atual) => ({
      ...atual,
      biomas: atual.biomas.includes(bioma) ? atual.biomas.filter((b) => b !== bioma) : [...atual.biomas, bioma],
    }));
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setErro(null);
    setSalvando(true);

    const erroResultado = await onSalvar(formStateParaPayload(form));

    setSalvando(false);
    if (erroResultado) {
      setErro(erroResultado);
    }
  }

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 px-4 py-8">
      <div className="flex max-h-full w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-border bg-background-elevated">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <h2 className="text-lg font-semibold">{editando ? "Editar animal" : "Novo animal"}</h2>
          <button type="button" onClick={onFechar} className="text-foreground-muted hover:text-foreground">
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-1 flex-col gap-4 overflow-y-auto px-5 py-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Campo label="Chave (slug)">
              <input
                required
                disabled={editando}
                value={form._key}
                onChange={(e) => setForm({ ...form, _key: e.target.value })}
                className="campo-input disabled:opacity-50"
                placeholder="ex: jaguatirica"
              />
            </Campo>
            <Campo label="Nome comum">
              <input
                required
                value={form.nome_comum}
                onChange={(e) => setForm({ ...form, nome_comum: e.target.value })}
                className="campo-input"
              />
            </Campo>
            <Campo label="Nome científico">
              <input
                required
                value={form.nome_cientifico}
                onChange={(e) => setForm({ ...form, nome_cientifico: e.target.value })}
                className="campo-input"
              />
            </Campo>
            <Campo label="Status de conservação">
              <select
                value={form.status_conservacao}
                onChange={(e) => setForm({ ...form, status_conservacao: e.target.value as StatusConservacao })}
                className="campo-input"
              >
                {STATUS_OPCOES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </Campo>
          </div>

          <Campo label="URL da imagem">
            <input
              required
              type="url"
              value={form.imagem_url}
              onChange={(e) => setForm({ ...form, imagem_url: e.target.value })}
              className="campo-input"
            />
          </Campo>

          <Campo label="Descrição">
            <textarea
              required
              rows={3}
              value={form.descricao}
              onChange={(e) => setForm({ ...form, descricao: e.target.value })}
              className="campo-input"
            />
          </Campo>

          <Campo label="Biomas">
            <div className="flex flex-wrap gap-2">
              {biomasDisponiveis.map((bioma) => (
                <button
                  type="button"
                  key={bioma}
                  onClick={() => alternarBioma(bioma)}
                  className={`rounded-full border px-3 py-1 text-xs ${
                    form.biomas.includes(bioma)
                      ? "border-primary bg-primary/20 text-foreground"
                      : "border-border text-foreground-muted"
                  }`}
                >
                  {bioma}
                </button>
              ))}
            </div>
          </Campo>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Campo label="Classe">
              <input
                required
                value={form.classe}
                onChange={(e) => setForm({ ...form, classe: e.target.value })}
                className="campo-input"
              />
            </Campo>
            <Campo label="Ordem">
              <input
                required
                value={form.ordem}
                onChange={(e) => setForm({ ...form, ordem: e.target.value })}
                className="campo-input"
              />
            </Campo>
            <Campo label="Família">
              <input
                required
                value={form.familia}
                onChange={(e) => setForm({ ...form, familia: e.target.value })}
                className="campo-input"
              />
            </Campo>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Campo label="Peso mín. (kg)">
              <input
                type="number"
                step="any"
                value={form.peso_min}
                onChange={(e) => setForm({ ...form, peso_min: e.target.value })}
                className="campo-input"
              />
            </Campo>
            <Campo label="Peso máx. (kg)">
              <input
                type="number"
                step="any"
                value={form.peso_max}
                onChange={(e) => setForm({ ...form, peso_max: e.target.value })}
                className="campo-input"
              />
            </Campo>
            <Campo label="Compr. mín. (cm)">
              <input
                type="number"
                step="any"
                value={form.comprimento_min}
                onChange={(e) => setForm({ ...form, comprimento_min: e.target.value })}
                className="campo-input"
              />
            </Campo>
            <Campo label="Compr. máx. (cm)">
              <input
                type="number"
                step="any"
                value={form.comprimento_max}
                onChange={(e) => setForm({ ...form, comprimento_max: e.target.value })}
                className="campo-input"
              />
            </Campo>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Campo label="Dieta">
              <input
                value={form.dieta}
                onChange={(e) => setForm({ ...form, dieta: e.target.value })}
                className="campo-input"
              />
            </Campo>
            <Campo label="Habitat">
              <input
                value={form.habitat}
                onChange={(e) => setForm({ ...form, habitat: e.target.value })}
                className="campo-input"
              />
            </Campo>
            <Campo label="Período de atividade">
              <input
                value={form.periodo_atividade}
                onChange={(e) => setForm({ ...form, periodo_atividade: e.target.value })}
                className="campo-input"
              />
            </Campo>
            <Campo label="Longevidade (anos)">
              <input
                type="number"
                value={form.longevidade_anos}
                onChange={(e) => setForm({ ...form, longevidade_anos: e.target.value })}
                className="campo-input"
              />
            </Campo>
          </div>

          <Campo label="Curiosidades (uma por linha)">
            <textarea
              rows={3}
              value={form.curiosidades}
              onChange={(e) => setForm({ ...form, curiosidades: e.target.value })}
              className="campo-input"
            />
          </Campo>

          <Campo label="Ameaças (uma por linha)">
            <textarea
              rows={3}
              value={form.ameacas}
              onChange={(e) => setForm({ ...form, ameacas: e.target.value })}
              className="campo-input"
            />
          </Campo>

          {erro && <p className="text-sm text-status-cr">{erro}</p>}

          <div className="mt-2 flex justify-end gap-3 border-t border-border pt-4">
            <button type="button" onClick={onFechar} className="rounded-lg px-4 py-2 text-sm text-foreground-muted">
              Cancelar
            </button>
            <button
              type="submit"
              disabled={salvando}
              className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-black/85 hover:bg-primary-soft disabled:opacity-60"
            >
              {salvando ? "Salvando..." : "Salvar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Campo({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1 text-sm">
      <span className="text-xs text-foreground-muted">{label}</span>
      {children}
    </label>
  );
}
