"use client";

import { useState } from "react";

interface AqlViewerProps {
  query: string;
  titulo?: string;
}

export default function AqlViewer({ query, titulo = "Ver query AQL executada" }: AqlViewerProps) {
  const [aberto, setAberto] = useState(false);

  return (
    <div className="rounded-lg border border-border bg-background-elevated">
      <button
        type="button"
        onClick={() => setAberto((v) => !v)}
        className="flex w-full items-center justify-between gap-2 px-4 py-2 text-left text-sm font-medium text-foreground-muted hover:text-foreground"
      >
        <span>
          {aberto ? "▾" : "▸"} {titulo}
        </span>
      </button>
      {aberto && (
        <pre className="overflow-x-auto border-t border-border px-4 py-3 text-xs leading-relaxed text-primary">
          <code>{query}</code>
        </pre>
      )}
    </div>
  );
}
