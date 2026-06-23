import type { StatusConservacao } from "@/types/fauna";

export const STATUS_COLOR: Record<StatusConservacao, string> = {
  LC: "#4caf50",
  NT: "#cddc39",
  VU: "#ff9800",
  EN: "#f4511e",
  CR: "#c62828",
  EW: "#6a1b9a",
  EX: "#424242",
};

export const STATUS_LABEL: Record<StatusConservacao, string> = {
  LC: "Pouco preocupante",
  NT: "Quase ameaçada",
  VU: "Vulnerável",
  EN: "Em perigo",
  CR: "Criticamente em perigo",
  EW: "Extinta na natureza",
  EX: "Extinta",
};

export const BIOMA_COLOR: Record<string, string> = {
  Amazônia: "#1b5e20",
  Cerrado: "#a1660f",
  "Mata Atlântica": "#2e7d32",
  Caatinga: "#b85c1f",
  Pampa: "#5c8a3a",
  Pantanal: "#2f6f5e",
};

export const EMOJI_POR_CLASSE: Record<string, string> = {
  Mammalia: "🐾",
  Aves: "🦜",
  Reptilia: "🦎",
  Amphibia: "🐸",
};
