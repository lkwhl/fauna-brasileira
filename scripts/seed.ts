import { Database } from "arangojs";
import type { Animal, Bioma, Taxonomia } from "../src/types/fauna";

const ARANGO_URL = process.env.ARANGO_URL ?? "http://localhost:8529";
const ARANGO_DB = process.env.ARANGO_DB ?? "fauna_brasileira";
const ARANGO_USER = process.env.ARANGO_USER ?? "root";
const ARANGO_PASSWORD = process.env.ARANGO_PASSWORD ?? "";

const DOCUMENT_COLLECTIONS = ["animais", "taxonomia", "biomas"] as const;
const EDGE_COLLECTIONS = ["pertence_a", "compartilha_habitat", "relacao_alimentar"] as const;

const TAXONOMIA: Taxonomia[] = [
  { _key: "mammalia", nivel: "classe", nome_cientifico: "Mammalia", nome_popular: "Mamíferos", pai_key: null },
  { _key: "aves", nivel: "classe", nome_cientifico: "Aves", nome_popular: "Aves", pai_key: null },
  { _key: "reptilia", nivel: "classe", nome_cientifico: "Reptilia", nome_popular: "Répteis", pai_key: null },
  { _key: "amphibia", nivel: "classe", nome_cientifico: "Amphibia", nome_popular: "Anfíbios", pai_key: null },

  { _key: "carnivora", nivel: "ordem", nome_cientifico: "Carnivora", nome_popular: "Carnívoros", pai_key: "mammalia" },
  { _key: "primates", nivel: "ordem", nome_cientifico: "Primates", nome_popular: "Primatas", pai_key: "mammalia" },
  { _key: "rodentia", nivel: "ordem", nome_cientifico: "Rodentia", nome_popular: "Roedores", pai_key: "mammalia" },
  { _key: "pilosa", nivel: "ordem", nome_cientifico: "Pilosa", nome_popular: "Tamanduás e preguiças", pai_key: "mammalia" },
  { _key: "cetacea", nivel: "ordem", nome_cientifico: "Cetacea", nome_popular: "Cetáceos", pai_key: "mammalia" },
  { _key: "psittaciformes", nivel: "ordem", nome_cientifico: "Psittaciformes", nome_popular: "Papagaios e araras", pai_key: "aves" },
  { _key: "accipitriformes", nivel: "ordem", nome_cientifico: "Accipitriformes", nome_popular: "Aves de rapina", pai_key: "aves" },
  { _key: "squamata", nivel: "ordem", nome_cientifico: "Squamata", nome_popular: "Lagartos e serpentes", pai_key: "reptilia" },
  { _key: "anura", nivel: "ordem", nome_cientifico: "Anura", nome_popular: "Sapos, rãs e pererecas", pai_key: "amphibia" },

  { _key: "felidae", nivel: "familia", nome_cientifico: "Felidae", nome_popular: "Felinos", pai_key: "carnivora" },
  { _key: "canidae", nivel: "familia", nome_cientifico: "Canidae", nome_popular: "Canídeos", pai_key: "carnivora" },
  { _key: "mustelidae", nivel: "familia", nome_cientifico: "Mustelidae", nome_popular: "Mustelídeos", pai_key: "carnivora" },
  { _key: "cebidae", nivel: "familia", nome_cientifico: "Cebidae", nome_popular: "Macacos-pregos e símios", pai_key: "primates" },
  { _key: "callitrichidae", nivel: "familia", nome_cientifico: "Callitrichidae", nome_popular: "Micos e saguis", pai_key: "primates" },
  { _key: "hydrochoeridae", nivel: "familia", nome_cientifico: "Hydrochoeridae", nome_popular: "Capivaras", pai_key: "rodentia" },
  { _key: "dasypodidae", nivel: "familia", nome_cientifico: "Dasypodidae", nome_popular: "Tatus", pai_key: "rodentia" },
  { _key: "myrmecophagidae", nivel: "familia", nome_cientifico: "Myrmecophagidae", nome_popular: "Tamanduás", pai_key: "pilosa" },
  { _key: "iniidae", nivel: "familia", nome_cientifico: "Iniidae", nome_popular: "Botos de rio", pai_key: "cetacea" },
  { _key: "psittacidae", nivel: "familia", nome_cientifico: "Psittacidae", nome_popular: "Araras e papagaios verdadeiros", pai_key: "psittaciformes" },
  { _key: "accipitridae", nivel: "familia", nome_cientifico: "Accipitridae", nome_popular: "Gaviões e águias", pai_key: "accipitriformes" },
  { _key: "boidae", nivel: "familia", nome_cientifico: "Boidae", nome_popular: "Jiboias e sucuris", pai_key: "squamata" },
  { _key: "crocodylidae", nivel: "familia", nome_cientifico: "Crocodylidae", nome_popular: "Crocodilos e jacarés", pai_key: "squamata" },
  { _key: "dendrobatidae", nivel: "familia", nome_cientifico: "Dendrobatidae", nome_popular: "Sapos-dardo", pai_key: "anura" },
];

const BIOMAS: Bioma[] = [
  {
    _key: "amazonia",
    nome: "Amazônia",
    area_km2: 4196943,
    estados: ["AM", "PA", "AC", "RO", "RR", "AP", "MT", "MA"],
    descricao:
      "Maior floresta tropical do mundo, abriga a maior biodiversidade do planeta e desempenha papel fundamental na regulação do clima global.",
  },
  {
    _key: "cerrado",
    nome: "Cerrado",
    area_km2: 2036448,
    estados: ["GO", "MT", "MS", "MG", "BA", "TO", "MA", "PI", "SP", "PR", "DF"],
    descricao:
      "Savana tropical mais biodiversa do mundo, considerada o 'berço das águas' do Brasil por abrigar nascentes de importantes bacias hidrográficas.",
  },
  {
    _key: "mata-atlantica",
    nome: "Mata Atlântica",
    area_km2: 1110182,
    estados: ["RS", "SC", "PR", "SP", "RJ", "ES", "MG", "BA", "PE", "AL", "SE", "PB", "RN", "CE", "PI", "GO", "MS"],
    descricao:
      "Um dos biomas mais ameaçados do planeta, com menos de 15% de cobertura original, abriga altíssimo grau de endemismo de espécies.",
  },
  {
    _key: "caatinga",
    nome: "Caatinga",
    area_km2: 844453,
    estados: ["PI", "CE", "RN", "PB", "PE", "AL", "SE", "BA", "MG"],
    descricao:
      "Único bioma exclusivamente brasileiro, adaptado ao clima semiárido do Nordeste, com vegetação xerófila resistente à seca.",
  },
  {
    _key: "pampa",
    nome: "Pampa",
    area_km2: 176496,
    estados: ["RS"],
    descricao:
      "Bioma de campos e planícies subtropicais, caracterizado por vegetação campestre e clima mais ameno que o restante do país.",
  },
  {
    _key: "pantanal",
    nome: "Pantanal",
    area_km2: 150355,
    estados: ["MT", "MS"],
    descricao:
      "Maior planície alagável do mundo, com ciclo anual de cheias e vazantes que sustenta uma rica fauna aquática e terrestre.",
  },
];

const ANIMAIS: Animal[] = [
  {
    _key: "onca-pintada",
    nome_comum: "Onça-pintada",
    nome_cientifico: "Panthera onca",
    imagem_url: "https://upload.wikimedia.org/wikipedia/commons/0/0a/Standing_jaguar.jpg",
    imagens_galeria: [],
    descricao:
      "Maior felino das Américas e o terceiro maior do mundo, atrás apenas do leão e do tigre. Possui a mordida mais forte entre os grandes felinos, capaz de perfurar carapaças de jacarés e cascos de tartarugas.",
    biomas: ["Amazônia", "Pantanal", "Cerrado"],
    status_conservacao: "VU",
    caracteristicas: {
      classe: "Mammalia",
      ordem: "Carnivora",
      familia: "Felidae",
      peso_kg: { min: 56, max: 96 },
      comprimento_cm: { min: 112, max: 185 },
      dieta: "Carnívoro",
      habitat: "Florestal e alagado",
      periodo_atividade: "Noturno e crepuscular",
      longevidade_anos: 12,
    },
    curiosidades: [
      "Nada muito bem e gosta de água",
      "Mordida mais forte entre os grandes felinos",
      "Caça por emboscada, mordendo o crânio da presa",
    ],
    ameacas: ["Desmatamento", "Caça ilegal", "Conflito com pecuaristas"],
  },
  {
    _key: "puma",
    nome_comum: "Puma",
    nome_cientifico: "Puma concolor",
    imagem_url: "https://upload.wikimedia.org/wikipedia/commons/d/d3/Mountain_Lion%2C_Los_Angeles%2C_CA.jpg",
    imagens_galeria: [],
    descricao:
      "Também conhecido como onça-parda ou suçuarana, é o felino com maior distribuição geográfica das Américas, presente desde o Canadá até a Patagônia.",
    biomas: ["Cerrado", "Mata Atlântica", "Pampa"],
    status_conservacao: "LC",
    caracteristicas: {
      classe: "Mammalia",
      ordem: "Carnivora",
      familia: "Felidae",
      peso_kg: { min: 34, max: 72 },
      comprimento_cm: { min: 150, max: 275 },
      dieta: "Carnívoro",
      habitat: "Florestas, campos abertos e montanhas",
      periodo_atividade: "Crepuscular e noturno",
      longevidade_anos: 13,
    },
    curiosidades: [
      "É o felino com maior distribuição geográfica das Américas",
      "Não ruge: apenas mia, ronrona e assobia",
      "Pode saltar mais de 5 metros de distância",
    ],
    ameacas: ["Perda de habitat", "Atropelamentos", "Conflito com criação de gado"],
  },
  {
    _key: "capivara",
    nome_comum: "Capivara",
    nome_cientifico: "Hydrochoerus hydrochaeris",
    imagem_url:
      "https://upload.wikimedia.org/wikipedia/commons/9/90/028_Capybara_and_Pink_Ip%C3%AA_trees_in_Encontro_das_%C3%81guas_State_Park_Photo_by_Giles_Laurent.jpg",
    imagens_galeria: [],
    descricao:
      "O maior roedor do mundo, vive sempre próxima a corpos d'água em grupos sociais bem organizados, sendo um símbolo da fauna brasileira.",
    biomas: ["Pantanal", "Cerrado", "Amazônia"],
    status_conservacao: "LC",
    caracteristicas: {
      classe: "Mammalia",
      ordem: "Rodentia",
      familia: "Hydrochoeridae",
      peso_kg: { min: 35, max: 65 },
      comprimento_cm: { min: 100, max: 134 },
      dieta: "Herbívoro",
      habitat: "Áreas alagadas próximas a rios e lagos",
      periodo_atividade: "Diurno e crepuscular",
      longevidade_anos: 10,
    },
    curiosidades: [
      "É o maior roedor do mundo",
      "Vive em grupos sociais de até 20 indivíduos",
      "Excelente nadadora, com membranas interdigitais",
    ],
    ameacas: ["Caça para consumo de carne", "Perda de habitats alagados", "Atropelamentos"],
  },
  {
    _key: "arara-azul",
    nome_comum: "Arara-azul-grande",
    nome_cientifico: "Anodorhynchus hyacinthinus",
    imagem_url:
      "https://upload.wikimedia.org/wikipedia/commons/3/3d/007_Hyacinth_macaw_couple_under_Pink_Ip%C3%AA_tree_in_Encontro_das_%C3%81guas_State_Park_Photo_by_Giles_Laurent.jpg",
    imagens_galeria: [],
    descricao:
      "A maior espécie de papagaio do mundo em comprimento, com plumagem azul-cobalto vibrante e forte ligação com os palmeirais do Pantanal e Cerrado.",
    biomas: ["Pantanal", "Cerrado"],
    status_conservacao: "VU",
    caracteristicas: {
      classe: "Aves",
      ordem: "Psittaciformes",
      familia: "Psittacidae",
      peso_kg: { min: 1.2, max: 1.7 },
      comprimento_cm: { min: 95, max: 100 },
      dieta: "Frugívoro (especialista em palmeiras)",
      habitat: "Palmeirais e matas ciliares",
      periodo_atividade: "Diurno",
      longevidade_anos: 50,
    },
    curiosidades: [
      "É a maior espécie de papagaio do mundo em comprimento",
      "Alimenta-se principalmente de frutos de palmeiras como acuri e bocaiuva",
      "Forma pares monogâmicos para a vida toda",
    ],
    ameacas: ["Tráfico de animais silvestres", "Desmatamento de palmeirais", "Perda de árvores para nidificação"],
  },
  {
    _key: "boto-cor-de-rosa",
    nome_comum: "Boto-cor-de-rosa",
    nome_cientifico: "Inia geoffrensis",
    imagem_url:
      "https://upload.wikimedia.org/wikipedia/commons/b/b7/Boto_cor-de-rosa_-_Pink_dolphin_%2846314897644%29.jpg",
    imagens_galeria: [],
    descricao:
      "O maior golfinho de água doce do mundo, habita os rios da Amazônia e está presente em diversas lendas folclóricas da região.",
    biomas: ["Amazônia"],
    status_conservacao: "EN",
    caracteristicas: {
      classe: "Mammalia",
      ordem: "Cetacea",
      familia: "Iniidae",
      peso_kg: { min: 100, max: 185 },
      comprimento_cm: { min: 200, max: 280 },
      dieta: "Carnívoro (ictiófago)",
      habitat: "Rios e lagos de água doce",
      periodo_atividade: "Diurno e crepuscular",
      longevidade_anos: 30,
    },
    curiosidades: [
      "É o maior golfinho de água doce do mundo",
      "Pode girar o pescoço em até 90 graus, diferente dos golfinhos marinhos",
      "Presente em diversas lendas folclóricas amazônicas",
    ],
    ameacas: ["Pesca predatória e capturas acidentais", "Poluição dos rios por mercúrio", "Construção de hidrelétricas"],
  },
  {
    _key: "mico-leao-dourado",
    nome_comum: "Mico-leão-dourado",
    nome_cientifico: "Leontopithecus rosalia",
    imagem_url: "https://upload.wikimedia.org/wikipedia/commons/0/0c/0120_Goldenes_L%C3%B6wen%C3%A4ffchen.jpg",
    imagens_galeria: [],
    descricao:
      "Pequeno primata de pelagem dourada brilhante, símbolo da conservação da Mata Atlântica e de um dos maiores sucessos de reintrodução de espécies do Brasil.",
    biomas: ["Mata Atlântica"],
    status_conservacao: "EN",
    caracteristicas: {
      classe: "Mammalia",
      ordem: "Primates",
      familia: "Callitrichidae",
      peso_kg: { min: 0.3, max: 0.7 },
      comprimento_cm: { min: 20, max: 34 },
      dieta: "Onívoro",
      habitat: "Floresta Atlântica de baixada",
      periodo_atividade: "Diurno",
      longevidade_anos: 15,
    },
    curiosidades: [
      "Símbolo da conservação da Mata Atlântica",
      "Vive em pequenos grupos familiares",
      "Possui pelagem dourada brilhante característica",
    ],
    ameacas: ["Fragmentação da Mata Atlântica", "Tráfico de animais", "Doenças transmitidas por primatas domesticados"],
  },
  {
    _key: "lobo-guara",
    nome_comum: "Lobo-guará",
    nome_cientifico: "Chrysocyon brachyurus",
    imagem_url:
      "https://upload.wikimedia.org/wikipedia/commons/3/33/No_caminho_do_lobo_%28Chrysocyon_brachyurus%29.jpg",
    imagens_galeria: [],
    descricao:
      "O maior canídeo da América do Sul, com pernas longas adaptadas para enxergar sobre a vegetação alta do Cerrado, onde é considerado espécie-bandeira.",
    biomas: ["Cerrado"],
    status_conservacao: "NT",
    caracteristicas: {
      classe: "Mammalia",
      ordem: "Carnivora",
      familia: "Canidae",
      peso_kg: { min: 20, max: 30 },
      comprimento_cm: { min: 95, max: 110 },
      dieta: "Onívoro",
      habitat: "Campos abertos e cerrado",
      periodo_atividade: "Noturno e crepuscular",
      longevidade_anos: 13,
    },
    curiosidades: [
      "É o maior canídeo da América do Sul",
      "Tem pernas longas adaptadas para enxergar sobre a vegetação alta do cerrado",
      "Cerca de metade de sua dieta é vegetal, incluindo a fruta lobeira",
    ],
    ameacas: ["Atropelamentos em rodovias", "Perda de habitat do cerrado", "Transmissão de doenças por cães domésticos"],
  },
  {
    _key: "tamandua-bandeira",
    nome_comum: "Tamanduá-bandeira",
    nome_cientifico: "Myrmecophaga tridactyla",
    imagem_url:
      "https://upload.wikimedia.org/wikipedia/commons/b/b0/037_Giant_anteater_in_Encontro_das_%C3%81guas_State_Park_Photo_by_Giles_Laurent.jpg",
    imagens_galeria: [],
    descricao:
      "Maior das espécies de tamanduás, reconhecível por sua cauda volumosa e focinho alongado, especializado em se alimentar de formigas e cupins.",
    biomas: ["Cerrado", "Pantanal"],
    status_conservacao: "VU",
    caracteristicas: {
      classe: "Mammalia",
      ordem: "Pilosa",
      familia: "Myrmecophagidae",
      peso_kg: { min: 18, max: 39 },
      comprimento_cm: { min: 180, max: 220 },
      dieta: "Insetívoro (formigas e cupins)",
      habitat: "Cerrado, campos e áreas florestais abertas",
      periodo_atividade: "Diurno e noturno (variável)",
      longevidade_anos: 16,
    },
    curiosidades: [
      "Pode comer até 35 mil formigas e cupins por dia",
      "Não possui dentes; usa a língua pegajosa de até 60 cm",
      "Filhotes ficam até um ano no dorso da mãe",
    ],
    ameacas: ["Atropelamentos", "Queimadas no cerrado", "Ataques de cães domésticos"],
  },
  {
    _key: "sucuri-verde",
    nome_comum: "Sucuri-verde",
    nome_cientifico: "Eunectes murinus",
    imagem_url: "https://upload.wikimedia.org/wikipedia/commons/9/93/01-COBRA-SUCURI-3M-WAGNER-MEIER_MG_2458.JPG",
    imagens_galeria: [],
    descricao:
      "Uma das maiores cobras do mundo em peso e diâmetro, vive submersa em rios e áreas alagadas, onde mata suas presas por constrição.",
    biomas: ["Amazônia", "Pantanal"],
    status_conservacao: "LC",
    caracteristicas: {
      classe: "Reptilia",
      ordem: "Squamata",
      familia: "Boidae",
      peso_kg: { min: 30, max: 97 },
      comprimento_cm: { min: 300, max: 600 },
      dieta: "Carnívoro",
      habitat: "Rios, igarapés e áreas alagadas",
      periodo_atividade: "Noturno e diurno (à espreita)",
      longevidade_anos: 30,
    },
    curiosidades: [
      "É uma das maiores cobras do mundo em peso e diâmetro",
      "Mata suas presas por constrição",
      "Passa a maior parte do tempo submersa, com olhos e narinas no topo da cabeça",
    ],
    ameacas: ["Caça e perseguição por medo infundado", "Perda de habitats alagados", "Tráfico de couro"],
  },
  {
    _key: "jacare-do-pantanal",
    nome_comum: "Jacaré-do-pantanal",
    nome_cientifico: "Caiman yacare",
    imagem_url:
      "https://upload.wikimedia.org/wikipedia/commons/7/7e/023_Yacare_caiman_sunbathing_in_Encontro_das_%C3%81guas_State_Park_Photo_by_Giles_Laurent.jpg",
    imagens_galeria: [],
    descricao:
      "Espécie de jacaré abundante no Pantanal, onde forma uma das maiores populações de crocodilianos do mundo, estimada em milhões de indivíduos.",
    biomas: ["Pantanal", "Cerrado"],
    status_conservacao: "LC",
    caracteristicas: {
      classe: "Reptilia",
      ordem: "Squamata",
      familia: "Crocodylidae",
      peso_kg: { min: 18, max: 58 },
      comprimento_cm: { min: 150, max: 280 },
      dieta: "Carnívoro",
      habitat: "Rios, lagoas e áreas alagadas do Pantanal",
      periodo_atividade: "Diurno e noturno",
      longevidade_anos: 35,
    },
    curiosidades: [
      "O Pantanal abriga a maior população de jacarés do mundo, estimada em milhões de indivíduos",
      "Regula a temperatura corporal tomando sol nas margens dos rios",
      "Foi alvo de caça intensa para o comércio de couro nos anos 1980",
    ],
    ameacas: ["Caça ilegal para comércio de couro (histórica)", "Poluição e degradação de corpos d'água", "Mudanças no regime de cheias do Pantanal"],
  },
  {
    _key: "sapo-dardo",
    nome_comum: "Sapo-dardo-amazônico",
    nome_cientifico: "Dendrobates tinctorius",
    imagem_url: "https://upload.wikimedia.org/wikipedia/commons/e/ec/Dendrobates_tinctorius_01.JPG",
    imagens_galeria: [],
    descricao:
      "Pequeno anfíbio de coloração vibrante encontrado na Amazônia, conhecido pela toxina presente em sua pele como defesa contra predadores.",
    biomas: ["Amazônia"],
    status_conservacao: "LC",
    caracteristicas: {
      classe: "Amphibia",
      ordem: "Anura",
      familia: "Dendrobatidae",
      peso_kg: { min: 0.003, max: 0.005 },
      comprimento_cm: { min: 4, max: 5 },
      dieta: "Insetívoro",
      habitat: "Solo de florestas tropicais úmidas",
      periodo_atividade: "Diurno",
      longevidade_anos: 10,
    },
    curiosidades: [
      "Possui coloração vibrante como aviso de toxicidade aos predadores (aposematismo)",
      "A toxina da pele vem da dieta de formigas e ácaros, não é produzida pelo próprio corpo",
      "Machos costumam cuidar e transportar os girinos nas costas",
    ],
    ameacas: ["Desmatamento da Amazônia", "Tráfico para o comércio de animais exóticos", "Mudanças climáticas que afetam a umidade do solo"],
  },
  {
    _key: "tatu-gigante",
    nome_comum: "Tatu-gigante",
    nome_cientifico: "Priodontes maximus",
    imagem_url: "https://upload.wikimedia.org/wikipedia/commons/0/0a/Em_-_Priodontes_maximus_-_1.jpg",
    imagens_galeria: [],
    descricao:
      "O maior tatu do mundo, possui hábitos noturnos e fossoriais, escavando grandes tocas que depois servem de abrigo para dezenas de outras espécies.",
    biomas: ["Cerrado", "Amazônia"],
    status_conservacao: "VU",
    caracteristicas: {
      classe: "Mammalia",
      ordem: "Rodentia",
      familia: "Dasypodidae",
      peso_kg: { min: 18.7, max: 32 },
      comprimento_cm: { min: 75, max: 100 },
      dieta: "Insetívoro (formigas e cupins)",
      habitat: "Florestas, cerrados e áreas abertas com solo macio para escavação",
      periodo_atividade: "Noturno",
      longevidade_anos: 18,
    },
    curiosidades: [
      "É o maior tatu do mundo, podendo pesar mais de 30 kg",
      "Possui até 100 dentes, mais que qualquer outro mamífero terrestre",
      "Suas tocas são usadas por dezenas de outras espécies após abandonadas",
    ],
    ameacas: ["Perda de habitat", "Caça para consumo", "Espécie rara e pouco estudada, dificultando ações de conservação"],
  },
];

const RELACOES_ALIMENTARES: { de: string; para: string; frequencia: "principal" | "ocasional" | "oportunista" }[] = [
  { de: "onca-pintada", para: "capivara", frequencia: "principal" },
  { de: "onca-pintada", para: "jacare-do-pantanal", frequencia: "ocasional" },
  { de: "onca-pintada", para: "sucuri-verde", frequencia: "oportunista" },
  { de: "lobo-guara", para: "sapo-dardo", frequencia: "oportunista" },
  { de: "jacare-do-pantanal", para: "capivara", frequencia: "principal" },
  { de: "jacare-do-pantanal", para: "boto-cor-de-rosa", frequencia: "ocasional" },
];

async function ensureDatabase(): Promise<Database> {
  const systemDb = new Database({
    url: ARANGO_URL,
    databaseName: "_system",
    auth: { username: ARANGO_USER, password: ARANGO_PASSWORD },
  });

  const databases = await systemDb.listDatabases();
  if (!databases.includes(ARANGO_DB)) {
    console.log(`Criando banco de dados "${ARANGO_DB}"...`);
    await systemDb.createDatabase(ARANGO_DB);
  } else {
    console.log(`Banco de dados "${ARANGO_DB}" já existe.`);
  }

  return new Database({
    url: ARANGO_URL,
    databaseName: ARANGO_DB,
    auth: { username: ARANGO_USER, password: ARANGO_PASSWORD },
  });
}

async function ensureCollections(db: Database) {
  for (const name of DOCUMENT_COLLECTIONS) {
    const collection = db.collection(name);
    if (!(await collection.exists())) {
      console.log(`Criando coleção de documentos "${name}"...`);
      await db.createCollection(name, { keyOptions: { allowUserKeys: true } });
    } else {
      console.log(`Coleção "${name}" já existe.`);
    }
  }

  for (const name of EDGE_COLLECTIONS) {
    const collection = db.collection(name);
    if (!(await collection.exists())) {
      console.log(`Criando coleção de arestas "${name}"...`);
      await db.createEdgeCollection(name, { keyOptions: { allowUserKeys: true } });
    } else {
      console.log(`Coleção "${name}" já existe.`);
    }
  }
}

async function ensureIndexes(db: Database) {
  const animais = db.collection("animais");

  await animais.ensureIndex({ type: "persistent", fields: ["nome_comum"], name: "idx_nome_comum" });
  await animais.ensureIndex({ type: "persistent", fields: ["status_conservacao"], name: "idx_status_conservacao" });
  await animais.ensureIndex({ type: "persistent", fields: ["biomas[*]"], name: "idx_biomas" });

  console.log("Índices persistentes garantidos em animais.");

  const viewName = "animais_view";
  const view = db.view(viewName);
  const viewExists = await view.exists();

  const linkFields = {
    nome_comum: { analyzers: ["text_pt"] },
    nome_cientifico: { analyzers: ["text_pt"] },
    descricao: { analyzers: ["text_pt"] },
  };

  if (!viewExists) {
    console.log(`Criando ArangoSearch view "${viewName}"...`);
    await db.createView(viewName, {
      type: "arangosearch",
      links: {
        animais: {
          fields: linkFields,
          includeAllFields: false,
        },
      },
    });
  } else {
    console.log(`View "${viewName}" já existe, atualizando propriedades...`);
    await view.updateProperties({
      links: {
        animais: {
          fields: linkFields,
          includeAllFields: false,
        },
      },
    });
  }
}

async function ensureGraph(db: Database) {
  const graphName = "fauna_brasileira";
  const graph = db.graph(graphName);

  if (await graph.exists()) {
    console.log(`Grafo "${graphName}" já existe.`);
    return;
  }

  console.log(`Criando grafo "${graphName}"...`);
  await db.createGraph(graphName, [
    { collection: "pertence_a", from: ["animais", "taxonomia"], to: ["taxonomia"] },
    { collection: "compartilha_habitat", from: ["animais"], to: ["animais"] },
    { collection: "relacao_alimentar", from: ["animais"], to: ["animais"] },
  ]);
}

async function upsertDocuments<T extends { _key: string }>(db: Database, collectionName: string, docs: T[]) {
  const collection = db.collection(collectionName);
  for (const doc of docs) {
    await collection.save(doc, { overwriteMode: "replace" });
  }
  console.log(`${docs.length} documentos inseridos/atualizados em "${collectionName}".`);
}

async function seedPertenceA(db: Database) {
  const collection = db.collection("pertence_a");
  const familiaPorAnimal = new Map(ANIMAIS.map((a) => [a._key, a.caracteristicas.familia]));
  const taxonPorNomeCientifico = new Map(TAXONOMIA.map((t) => [t.nome_cientifico, t]));

  let count = 0;

  for (const animal of ANIMAIS) {
    const familiaNome = familiaPorAnimal.get(animal._key)!;
    const familia = taxonPorNomeCientifico.get(familiaNome);
    if (!familia) continue;

    const _key = `animais-${animal._key}_taxonomia-${familia._key}`;
    await collection.save(
      { _key, _from: `animais/${animal._key}`, _to: `taxonomia/${familia._key}` },
      { overwriteMode: "replace" }
    );
    count++;
  }

  for (const taxon of TAXONOMIA) {
    if (!taxon.pai_key) continue;
    const _key = `taxonomia-${taxon._key}_taxonomia-${taxon.pai_key}`;
    await collection.save(
      { _key, _from: `taxonomia/${taxon._key}`, _to: `taxonomia/${taxon.pai_key}` },
      { overwriteMode: "replace" }
    );
    count++;
  }

  console.log(`${count} arestas "pertence_a" inseridas/atualizadas.`);
}

async function seedRelacaoAlimentar(db: Database) {
  const collection = db.collection("relacao_alimentar");

  for (const relacao of RELACOES_ALIMENTARES) {
    const _key = `${relacao.de}_${relacao.para}`;
    await collection.save(
      {
        _key,
        _from: `animais/${relacao.de}`,
        _to: `animais/${relacao.para}`,
        tipo: "predacao",
        frequencia: relacao.frequencia,
      },
      { overwriteMode: "replace" }
    );
  }

  console.log(`${RELACOES_ALIMENTARES.length} arestas "relacao_alimentar" inseridas/atualizadas.`);
}

async function seedCompartilhaHabitat(db: Database) {
  const collection = db.collection("compartilha_habitat");
  let count = 0;

  for (let i = 0; i < ANIMAIS.length; i++) {
    for (let j = 0; j < ANIMAIS.length; j++) {
      if (i === j) continue;

      const animalA = ANIMAIS[i];
      const animalB = ANIMAIS[j];
      const biomasCompartilhados = animalA.biomas.filter((b) => animalB.biomas.includes(b));

      for (const bioma of biomasCompartilhados) {
        const biomaSlug = bioma
          .normalize("NFD")
          .replace(/[̀-ͯ]/g, "")
          .toLowerCase()
          .replace(/\s+/g, "-");
        const _key = `${animalA._key}_${animalB._key}_${biomaSlug}`;
        await collection.save(
          { _key, _from: `animais/${animalA._key}`, _to: `animais/${animalB._key}`, bioma },
          { overwriteMode: "replace" }
        );
        count++;
      }
    }
  }

  console.log(`${count} arestas "compartilha_habitat" inseridas/atualizadas.`);
}

async function main() {
  console.log("Iniciando seed do banco fauna_brasileira...");

  const db = await ensureDatabase();
  await ensureCollections(db);
  await ensureIndexes(db);
  await ensureGraph(db);

  await upsertDocuments(db, "taxonomia", TAXONOMIA);
  await upsertDocuments(db, "biomas", BIOMAS);
  await upsertDocuments(db, "animais", ANIMAIS);

  await seedPertenceA(db);
  await seedRelacaoAlimentar(db);
  await seedCompartilhaHabitat(db);

  console.log("Seed concluído com sucesso.");
}

main()
  .catch((error) => {
    console.error("Erro ao executar seed:", error);
    process.exitCode = 1;
  })
  .finally(() => {
    process.exit(process.exitCode ?? 0);
  });
