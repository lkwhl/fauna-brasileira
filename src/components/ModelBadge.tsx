import type { ModeloArangoDB } from "@/types/fauna";

const MODELO_INFO: Record<ModeloArangoDB, { icon: string; label: string }> = {
  documento: { icon: "📄", label: "Documento — AQL" },
  grafo: { icon: "🕸️", label: "Grafo — traversal AQL" },
  busca: { icon: "🔍", label: "ArangoSearch — busca full-text" },
};

interface ModelBadgeProps {
  modelo: ModeloArangoDB;
  detalhe?: string;
  className?: string;
}

export default function ModelBadge({ modelo, detalhe, className = "" }: ModelBadgeProps) {
  const info = MODELO_INFO[modelo];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border border-border bg-background-elevated px-3 py-1 text-xs font-medium text-foreground-muted ${className}`}
    >
      <span aria-hidden>{info.icon}</span>
      {detalhe ?? info.label}
    </span>
  );
}
