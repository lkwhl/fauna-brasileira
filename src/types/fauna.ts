export type StatusConservacao = "LC" | "NT" | "VU" | "EN" | "CR" | "EW" | "EX";

export interface FaixaNumerica {
  min: number;
  max: number;
}

export interface CaracteristicasAnimal {
  classe: string;
  ordem: string;
  familia: string;
  peso_kg: FaixaNumerica;
  comprimento_cm: FaixaNumerica;
  dieta: string;
  habitat: string;
  periodo_atividade: string;
  longevidade_anos: number;
}

export interface Animal {
  _key: string;
  _id?: string;
  nome_comum: string;
  nome_cientifico: string;
  imagem_url: string;
  imagens_galeria: string[];
  descricao: string;
  biomas: string[];
  status_conservacao: StatusConservacao;
  caracteristicas: CaracteristicasAnimal;
  curiosidades: string[];
  ameacas: string[];
}

export type AnimalResumo = Pick<
  Animal,
  "_key" | "nome_comum" | "nome_cientifico" | "imagem_url" | "status_conservacao" | "biomas"
> & {
  classe: string;
};

export type NivelTaxonomico = "classe" | "ordem" | "familia";

export interface Taxonomia {
  _key: string;
  _id?: string;
  nivel: NivelTaxonomico;
  nome_cientifico: string;
  nome_popular: string;
  pai_key: string | null;
}

export interface Bioma {
  _key: string;
  _id?: string;
  nome: string;
  area_km2: number;
  estados: string[];
  descricao: string;
}

export interface PertenceA {
  _key?: string;
  _id?: string;
  _from: string;
  _to: string;
}

export interface CompartilhaHabitat {
  _key?: string;
  _id?: string;
  _from: string;
  _to: string;
  bioma: string;
}

export type TipoRelacaoAlimentar = "predacao";
export type FrequenciaRelacaoAlimentar = "principal" | "ocasional" | "oportunista";

export interface RelacaoAlimentar {
  _key?: string;
  _id?: string;
  _from: string;
  _to: string;
  tipo: TipoRelacaoAlimentar;
  frequencia: FrequenciaRelacaoAlimentar;
}

export type TipoNoGrafo = "animal" | "taxon";
export type TipoGrafoExplorador = "taxonomico" | "alimentar" | "habitat";
export type ModeloArangoDB = "documento" | "grafo" | "busca";

export interface NodeGrafo {
  id: string;
  name: string;
  tipo: TipoNoGrafo;
  status?: StatusConservacao;
  img?: string;
  nivel?: NivelTaxonomico;
  papel?: "predador" | "presa" | "central";
}

export interface LinkGrafo {
  source: string;
  target: string;
  label: string;
}

export interface DadosGrafo {
  nodes: NodeGrafo[];
  links: LinkGrafo[];
}

export interface NovoAnimalPayload {
  _key: string;
  nome_comum: string;
  nome_cientifico: string;
  imagem_url: string;
  imagens_galeria?: string[];
  descricao: string;
  biomas: string[];
  status_conservacao: StatusConservacao;
  caracteristicas: CaracteristicasAnimal;
  curiosidades?: string[];
  ameacas?: string[];
}
