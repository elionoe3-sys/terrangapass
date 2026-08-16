/*
 * Moteur de recherche — mode démo.
 *
 * Ce module simule ce que renverrait un vrai moteur de recherche
 * (type GDS/API opérateurs pour le transport, API façon Booking pour
 * l'hébergement). Les résultats sont générés de façon déterministe
 * (seed basée sur la requête) pour que la démo paraisse cohérente d'un
 * essai à l'autre, sans base de données.
 *
 * Le jour de l'intégration réelle : remplacer le corps de
 * `searchTransport` / `searchHebergement` par un appel réseau vers
 * l'API du partenaire, en conservant la même signature d'entrée/sortie
 * pour ne rien casser côté pages.
 */

export type Country = "Sénégal" | "Gambie";

export interface Location {
  code: string;
  name: string;
  country: Country;
}

export const LOCATIONS: Location[] = [
  { code: "DKR", name: "Dakar", country: "Sénégal" },
  { code: "ZIG", name: "Ziguinchor", country: "Sénégal" },
  { code: "KLK", name: "Kaolack", country: "Sénégal" },
  { code: "SLS", name: "Saint-Louis", country: "Sénégal" },
  { code: "KRG", name: "Karang", country: "Sénégal" },
  { code: "MBR", name: "Mbour", country: "Sénégal" },
  { code: "SLY", name: "Saly", country: "Sénégal" },
  { code: "BJL", name: "Banjul", country: "Gambie" },
  { code: "SKT", name: "Serekunda", country: "Gambie" },
  { code: "BSG", name: "Brikama", country: "Gambie" },
  { code: "FRF", name: "Farafenni", country: "Gambie" },
  { code: "KLI", name: "Kololi", country: "Gambie" },
];

export function findLocation(code: string): Location | undefined {
  return LOCATIONS.find((l) => l.code === code);
}

/* Petit hash déterministe pour transformer une requête texte en graine
   numérique — permet des résultats stables sans base de données. */
function seedFrom(...parts: string[]): number {
  const str = parts.join("|");
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h << 5) - h + str.charCodeAt(i);
    h |= 0;
  }
  return Math.abs(h);
}

function mulberry32(seed: number) {
  let a = seed;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ------------------------------------------------------------------ */
/* Transport — bidirectionnel Sénégal ↔ Gambie                        */
/* ------------------------------------------------------------------ */

export type TransportMode = "bus" | "taxi_partage" | "ferry" | "vol_domestique";

export interface TransportResult {
  id: string;
  mode: TransportMode;
  operator: string;
  originCode: string;
  destinationCode: string;
  departureTime: string;
  durationMinutes: number;
  price: number;
  currency: string;
  seatsLeft: number;
  crossesBorder: boolean;
}

const TRANSPORT_OPERATORS: Record<TransportMode, string[]> = {
  bus: ["Dakar Dem Dikk", "Le Car Rapide+", "GATO Gambie", "TransCorridor"],
  taxi_partage: ["Sept-Place Corridor", "Coopérative Karang-Amdalaye"],
  ferry: ["COSAMA", "Gambia Ferry Services"],
  vol_domestique: ["Sénégal Air Link", "Gambia Bird Connect"],
};

const MODE_LABELS: Record<TransportMode, string> = {
  bus: "Bus",
  taxi_partage: "Taxi partagé",
  ferry: "Ferry",
  vol_domestique: "Vol domestique",
};

export { MODE_LABELS as TRANSPORT_MODE_LABELS };

export interface TransportSearchParams {
  originCode: string;
  destinationCode: string;
  date: string;
  passengers: number;
}

export async function searchTransport(
  params: TransportSearchParams
): Promise<TransportResult[]> {
  // Emplacement du futur appel API réel (opérateurs + BRT + compagnies
  // aériennes régionales). Simule une petite latence réseau.
  await new Promise((r) => setTimeout(r, 120));

  const origin = findLocation(params.originCode);
  const destination = findLocation(params.destinationCode);
  if (!origin || !destination || origin.code === destination.code) return [];

  const crossesBorder = origin.country !== destination.country;
  const rand = mulberry32(seedFrom(origin.code, destination.code, params.date));

  const distanceFactor = seedFrom(origin.code, destination.code) % 400;
  const basePrice = 1500 + distanceFactor * 20 + (crossesBorder ? 3000 : 0);

  const modes: TransportMode[] = crossesBorder
    ? ["bus", "taxi_partage", "vol_domestique"]
    : ["bus", "taxi_partage", "ferry"];

  const count = 3 + Math.floor(rand() * 2); // 3 à 4 résultats
  const results: TransportResult[] = [];

  for (let i = 0; i < count; i++) {
    const mode = modes[Math.floor(rand() * modes.length)];
    const operators = TRANSPORT_OPERATORS[mode];
    const operator = operators[Math.floor(rand() * operators.length)];
    const hour = 6 + Math.floor(rand() * 13);
    const minute = rand() > 0.5 ? "00" : "30";
    const duration = crossesBorder
      ? 150 + Math.floor(rand() * 180)
      : 45 + Math.floor(rand() * 150);
    const priceJitter = 0.85 + rand() * 0.3;

    results.push({
      id: `${origin.code}-${destination.code}-${params.date}-${i}`,
      mode,
      operator,
      originCode: origin.code,
      destinationCode: destination.code,
      departureTime: `${String(hour).padStart(2, "0")}:${minute}`,
      durationMinutes: duration,
      price: Math.round((basePrice * priceJitter) / 100) * 100,
      currency: "FCFA",
      seatsLeft: 1 + Math.floor(rand() * 30),
      crossesBorder,
    });
  }

  return results.sort((a, b) => a.departureTime.localeCompare(b.departureTime));
}

/* ------------------------------------------------------------------ */
/* Hébergement — Sénégal & Gambie                                     */
/* ------------------------------------------------------------------ */

/* La recherche d'hébergement interroge directement la base
   `accommodations` déjà alimentée (avec photos) — voir
   `searchAccommodations` dans `src/lib/traveler-data.ts`. Elle n'est
   pas dupliquée ici pour éviter d'inventer des établissements qui
   existent déjà dans le catalogue réel. */
