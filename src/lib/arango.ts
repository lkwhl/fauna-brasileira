import { Database } from "arangojs";
import type { DocumentCollection, EdgeCollection } from "arangojs/collections";
import type { Graph } from "arangojs/graphs";
import type { Animal, Bioma, CompartilhaHabitat, PertenceA, RelacaoAlimentar, Taxonomia } from "@/types/fauna";

declare global {
  var __arangoDb: Database | undefined;
}

export function getDb(): Database {
  if (!global.__arangoDb) {
    global.__arangoDb = new Database({
      url: process.env.ARANGO_URL,
      databaseName: process.env.ARANGO_DB,
      auth: {
        username: process.env.ARANGO_USER ?? "root",
        password: process.env.ARANGO_PASSWORD ?? "",
      },
    });
  }
  return global.__arangoDb;
}

export function getAnimaisCollection(): DocumentCollection<Animal> {
  return getDb().collection<Animal>("animais");
}

export function getTaxonomiaCollection(): DocumentCollection<Taxonomia> {
  return getDb().collection<Taxonomia>("taxonomia");
}

export function getBiomasCollection(): DocumentCollection<Bioma> {
  return getDb().collection<Bioma>("biomas");
}

export function getPertenceACollection(): EdgeCollection<PertenceA> {
  return getDb().collection<PertenceA>("pertence_a");
}

export function getCompartilhaHabitatCollection(): EdgeCollection<CompartilhaHabitat> {
  return getDb().collection<CompartilhaHabitat>("compartilha_habitat");
}

export function getRelacaoAlimentarCollection(): EdgeCollection<RelacaoAlimentar> {
  return getDb().collection<RelacaoAlimentar>("relacao_alimentar");
}

export function getGraph(): Graph {
  return getDb().graph("fauna_brasileira");
}
