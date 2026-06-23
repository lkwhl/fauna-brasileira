import type { StatusConservacao } from "@/types/fauna";

const STATUS_INFO: Record<StatusConservacao, { label: string; color: string }> = {
  LC: { label: "Pouco preocupante", color: "var(--status-lc)" },
  NT: { label: "Quase ameaçada", color: "var(--status-nt)" },
  VU: { label: "Vulnerável", color: "var(--status-vu)" },
  EN: { label: "Em perigo", color: "var(--status-en)" },
  CR: { label: "Criticamente em perigo", color: "var(--status-cr)" },
  EW: { label: "Extinta na natureza", color: "var(--status-ew)" },
  EX: { label: "Extinta", color: "var(--status-ex)" },
};

interface StatusBadgeProps {
  status: StatusConservacao;
  className?: string;
}

export default function StatusBadge({ status, className = "" }: StatusBadgeProps) {
  const info = STATUS_INFO[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold text-black/85 ${className}`}
      style={{ backgroundColor: info.color }}
      title={info.label}
    >
      {status}
    </span>
  );
}
