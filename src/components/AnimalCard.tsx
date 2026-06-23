"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import StatusBadge from "./StatusBadge";
import { BIOMA_COLOR, EMOJI_POR_CLASSE } from "@/lib/cores";
import type { AnimalResumo } from "@/types/fauna";

interface AnimalCardProps {
  animal: AnimalResumo;
}

export default function AnimalCard({ animal }: AnimalCardProps) {
  const [imagemFalhou, setImagemFalhou] = useState(false);
  const emoji = EMOJI_POR_CLASSE[animal.classe] ?? "🐾";

  return (
    <Link
      href={`/animal/${animal._key}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-border bg-background-card transition hover:-translate-y-1 hover:border-primary-soft"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-background-elevated">
        {imagemFalhou ? (
          <div className="flex h-full w-full items-center justify-center text-5xl">{emoji}</div>
        ) : (
          <Image
            src={animal.imagem_url}
            alt={animal.nome_comum}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 33vw, 25vw"
            className="object-cover transition duration-300 group-hover:scale-105"
            onError={() => setImagemFalhou(true)}
          />
        )}
        <div className="absolute right-2 top-2">
          <StatusBadge status={animal.status_conservacao} />
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="text-lg font-semibold text-foreground">{animal.nome_comum}</h3>
        <p className="text-sm italic text-foreground-muted">{animal.nome_cientifico}</p>

        <div className="mt-auto flex flex-wrap gap-1.5 pt-2">
          {animal.biomas.map((bioma) => (
            <span
              key={bioma}
              className="rounded-full px-2 py-0.5 text-[11px] font-medium text-white/90"
              style={{ backgroundColor: BIOMA_COLOR[bioma] ?? "#37474f" }}
            >
              {bioma}
            </span>
          ))}
        </div>
      </div>
    </Link>
  );
}
