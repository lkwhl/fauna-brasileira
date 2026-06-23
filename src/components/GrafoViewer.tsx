"use client";

import dynamic from "next/dynamic";
import { forwardRef } from "react";
import type { ForceGraphMethods, NodeObject } from "react-force-graph-2d";
import { STATUS_COLOR } from "@/lib/cores";
import type { DadosGrafo, NodeGrafo } from "@/types/fauna";

const ForceGraph2D = dynamic(() => import("react-force-graph-2d"), { ssr: false });

const imageCache = new Map<string, HTMLImageElement>();

function getImagemCarregada(url: string): HTMLImageElement | null {
  if (typeof window === "undefined") return null;
  let img = imageCache.get(url);
  if (!img) {
    img = new window.Image();
    img.crossOrigin = "anonymous";
    img.src = url;
    imageCache.set(url, img);
  }
  return img.complete && img.naturalWidth > 0 ? img : null;
}

function corDoNode(node: NodeGrafo): string {
  if (node.papel === "predador") return "#ef5350";
  if (node.papel === "presa") return "#42a5f5";
  if (node.papel === "central") return "#fdd835";
  if (node.tipo === "taxon") return "#66bb6a";
  if (node.status) return STATUS_COLOR[node.status];
  return "#90a4ae";
}

interface GrafoViewerProps {
  dados: DadosGrafo;
  altura?: number;
  onNodeClick?: (node: NodeGrafo) => void;
}

const GrafoViewer = forwardRef<ForceGraphMethods<NodeObject<NodeGrafo>>, GrafoViewerProps>(function GrafoViewer(
  { dados, altura = 520, onNodeClick },
  ref
) {
  return (
    <div
      style={{ height: altura }}
      className="w-full overflow-hidden rounded-lg border border-border bg-background-elevated"
    >
      <ForceGraph2D
        ref={ref as never}
        graphData={dados as unknown as { nodes: NodeObject<NodeGrafo>[]; links: NodeObject<NodeGrafo>[] }}
        nodeId="id"
        nodeLabel="name"
        nodeRelSize={6}
        linkLabel="label"
        linkColor={() => "rgba(168, 187, 165, 0.45)"}
        linkDirectionalArrowLength={4}
        linkDirectionalArrowRelPos={1}
        backgroundColor="rgba(0,0,0,0)"
        onNodeClick={(node) => onNodeClick?.(node as unknown as NodeGrafo)}
        nodeCanvasObject={(node, ctx, globalScale) => {
          const n = node as unknown as NodeGrafo & { x: number; y: number };
          const x = n.x ?? 0;
          const y = n.y ?? 0;
          const tamanho = 7;
          const fontSize = 11 / globalScale;

          if (n.tipo === "taxon") {
            ctx.fillStyle = "#66bb6a";
            ctx.fillRect(x - tamanho / 2, y - tamanho / 2, tamanho, tamanho);
          } else {
            const imagem = n.img ? getImagemCarregada(n.img) : null;
            if (imagem) {
              ctx.save();
              ctx.beginPath();
              ctx.arc(x, y, tamanho, 0, 2 * Math.PI);
              ctx.closePath();
              ctx.clip();
              ctx.drawImage(imagem, x - tamanho, y - tamanho, tamanho * 2, tamanho * 2);
              ctx.restore();
            } else {
              ctx.beginPath();
              ctx.arc(x, y, tamanho, 0, 2 * Math.PI);
              ctx.fillStyle = corDoNode(n);
              ctx.fill();
            }
          }

          ctx.font = `${fontSize}px sans-serif`;
          ctx.textAlign = "center";
          ctx.textBaseline = "top";
          ctx.fillStyle = "#eef3ea";
          ctx.fillText(n.name, x, y + tamanho + 2);
        }}
      />
    </div>
  );
});

export default GrafoViewer;
