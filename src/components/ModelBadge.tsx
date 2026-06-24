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
  onClick?: () => void;
}

export default function ModelBadge({ modelo, detalhe, className = "", onClick }: ModelBadgeProps) {
  const info = MODELO_INFO[modelo];
  const baseClass = `inline-flex items-center gap-1.5 rounded-full border border-border bg-background-elevated px-3 py-1 text-xs font-medium text-foreground-muted ${className}`;
  const content = (
    <>
      <span aria-hidden>{info.icon}</span>
      {detalhe ?? info.label}
    </>
  );

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={`${baseClass} cursor-pointer hover:text-foreground`}>
        {content}
      </button>
    );
  }

  return <span className={baseClass}>{content}</span>;
}
