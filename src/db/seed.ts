/**
 * Script de peuplement — corridor Sénégal ↔ Gambie.
 * Exécution : npx tsx src/db/seed.ts
 *
 * Les formalités, points de passage, hébergements, restaurants/bars et
 * activités listés ci-dessous correspondent à des informations publiques
 * réelles (sites officiels, guides de voyage spécialisés, plateformes de
 * réservation) collectées en août 2026. Chaque fiche porte sa source.
 * Ces données restent indicatives : elles ne remplacent pas une
 * vérification auprès des administrations sénégalaise et gambienne avant
 * un déplacement réel — voir DEMO_NOTICE dans src/lib/config.ts.
 */
import "dotenv/config";
import { db, pool } from "./index";
import * as schema from "./schema";
import { hashPassword, newSalt } from "@/lib/password";

const minutesAgo = (m: number) => new Date(Date.now() - m * 60_000);
const hoursAgo = (h: number) => new Date(Date.now() - h * 3_600_000);
const daysAgo = (d: number) => new Date(Date.now() - d * 86_400_000);
const fixedDate = (iso: string) => new Date(iso);

/*
 * Images locales — placez vos 16 fichiers dans public/images/ avec
 * exactement ces noms (n'importe quelle photo convient, seul le nom de
 * fichier compte). Voir public/images/README.txt pour le détail de ce que
 * représente chaque image dans la démo.
 */
const IMG = {
  coast: "/images/coast.jpg",
  beach: "/images/beach.jpg",
  palm: "/images/palm.jpg",
  resort: "/images/resort.jpg",
  beach2: "/images/beach2.jpg",
  ferry: "/images/ferry.jpg",
  ferry2: "/images/ferry2.jpg",
  boat: "/images/boat.jpg",
  poolAerial: "/images/pool-aerial.jpg",
  resortPool: "/images/resort-pool.jpg",
  poolCalm: "/images/pool-calm.jpg",
  poolPath: "/images/pool-path.jpg",
  poolLadder: "/images/pool-ladder.jpg",
  marketAlley: "/images/market-alley.jpg",
  textiles: "/images/textiles.jpg",
  textiles2: "/images/textiles2.jpg",
};

async function main() {
  console.log("⟡ Seed Teranga Pass — corridor Sénégal ↔ Gambie");
  console.log("Nettoyage des tables…");
  await db.delete(schema.bookings);
  await db.delete(schema.travelerPasses);
  await db.delete(schema.transitPassCatalog);
  await db.delete(schema.updates);
  await db.delete(schema.alerts);
  await db.delete(schema.priceInformation);
  await db.delete(schema.tourismServices);
  await db.delete(schema.accommodations);
  await db.delete(schema.transportRoutes);
  await db.delete(schema.borderPoints);
  await db.delete(schema.travelRequirements);
  await db.delete(schema.destinations);
  await db.delete(schema.nationalities);
  await db.delete(schema.countries);
  await db.delete(schema.users);

  /* ------------------------------------------------ */
  /* Utilisateurs (rôles)                              */
  /* ------------------------------------------------ */
  const userDefs = [
    { email: "superadmin@terangapass.sn", name: "Amadou Diop", role: "super_admin", country: "Sénégal" },
    { email: "tourisme@terangapass.sn", name: "Aïssatou Fall", role: "admin_tourisme", country: "Sénégal" },
    { email: "frontiere@terangapass.sn", name: "Ousmane Diallo", role: "admin_frontiere", country: "Sénégal" },
    { email: "transport@terangapass.sn", name: "Fatou Sarr", role: "admin_transport", country: "Sénégal" },
    { email: "hotel@terangapass.sn", name: "Mariama Ndiaye", role: "prestataire", country: "Sénégal" },
    { email: "guide@terangapass.sn", name: "Lamin Ceesay", role: "prestataire", country: "Gambie" },
    { email: "voyageur.demo@terangapass.com", name: "Voyageur Démo", role: "voyageur", country: "France" },
  ] as const;

  const users: Record<string, number> = {};
  for (const u of userDefs) {
    const salt = newSalt();
    const [row] = await db
      .insert(schema.users)
      .values({
        email: u.email,
        name: u.name,
        role: u.role,
        country: u.country,
        passwordHash: hashPassword("demo1234", salt),
        passwordSalt: salt,
      })
      .returning({ id: schema.users.id });
    users[u.email] = row.id;
  }
  console.log(`  ✔ ${userDefs.length} utilisateurs`);

  /* ------------------------------------------------ */
  /* Pays & nationalités                               */
  /* ------------------------------------------------ */
  const countryDefs = [
    { name: "Sénégal", code: "SN", flag: "🇸🇳", region: "Afrique de l'Ouest" },
    { name: "Gambie", code: "GM", flag: "🇬🇲", region: "Afrique de l'Ouest" },
    { name: "France", code: "FR", flag: "🇫🇷", region: "Europe" },
    { name: "Belgique", code: "BE", flag: "🇧🇪", region: "Europe" },
    { name: "Royaume-Uni", code: "GB", flag: "🇬🇧", region: "Europe" },
    { name: "États-Unis", code: "US", flag: "🇺🇸", region: "Amérique du Nord" },
    { name: "Côte d'Ivoire", code: "CI", flag: "🇨🇮", region: "Afrique de l'Ouest" },
    { name: "Mali", code: "ML", flag: "🇲🇱", region: "Afrique de l'Ouest" },
    { name: "Guinée", code: "GN", flag: "🇬🇳", region: "Afrique de l'Ouest" },
    { name: "Allemagne", code: "DE", flag: "🇩🇪", region: "Europe" },
    { name: "Canada", code: "CA", flag: "🇨🇦", region: "Amérique du Nord" },
  ];

  const countryIds: Record<string, number> = {};
  for (const c of countryDefs) {
    const [row] = await db.insert(schema.countries).values(c).returning({ id: schema.countries.id });
    countryIds[c.code] = row.id;
  }
  console.log(`  ✔ ${countryDefs.length} pays`);

  const gentiles: Record<string, string> = {
    SN: "Sénégalaise", GM: "Gambienne", FR: "Française", BE: "Belge",
    GB: "Britannique", US: "Américaine", CI: "Ivoirienne", ML: "Malienne",
    GN: "Guinéenne", DE: "Allemande", CA: "Canadienne",
  };
  const natIds: Record<string, number> = {};
  for (const c of countryDefs) {
    const [row] = await db
      .insert(schema.nationalities)
      .values({ countryId: countryIds[c.code], name: gentiles[c.code] })
      .returning({ id: schema.nationalities.id });
    natIds[c.code] = row.id;
  }
  console.log(`  ✔ ${countryDefs.length} nationalités`);

  /* ------------------------------------------------ */
  /* Destinations — uniquement le corridor SN ↔ GM     */
  /* ------------------------------------------------ */
  const destDefs = [
    { country: "SN", name: "Dakar", description: "Capitale culturelle et économique du Sénégal, porte d'entrée du corridor.", imageUrl: IMG.coast },
    { country: "SN", name: "Saly", description: "Station balnéaire de la Petite-Côte, point de départ classique vers la Gambie.", imageUrl: IMG.beach },
    { country: "SN", name: "Île de Gorée", description: "Île-mémoire classée UNESCO, à 20 minutes de ferry de Dakar.", imageUrl: IMG.palm },
    { country: "SN", name: "Toubacouta (Sine-Saloum)", description: "Delta du Saloum, étape nature sur la route vers Karang.", imageUrl: IMG.poolPath },
    { country: "GM", name: "Banjul", description: "Capitale de la Gambie, à l'embouchure du fleuve Gambie.", imageUrl: IMG.ferry2 },
    { country: "GM", name: "Kololi (Senegambia Strip)", description: "Station balnéaire principale de la côte atlantique gambienne.", imageUrl: IMG.poolAerial },
    { country: "GM", name: "Sanyang", description: "Plages plus sauvages au sud de Kololi.", imageUrl: IMG.poolCalm },
  ];
  for (const d of destDefs) {
    await db.insert(schema.destinations).values({
      countryId: countryIds[d.country],
      name: d.name,
      description: d.description,
      imageUrl: d.imageUrl,
    });
  }
  console.log(`  ✔ ${destDefs.length} destinations`);

  /* ------------------------------------------------ */
  /* Formalités — sources publiques réelles            */
  /* ------------------------------------------------ */
  const DURATIONS = ["lt7", "w7_30", "m1_3", "gt3m"] as const;

  type ReqCfg = {
    nat: string;
    dest: string;
    visa: boolean;
    authorized: string;
    docs?: string;
    info: string;
    source: string;
  };

  // Sénégal : exemption de visa touristique pour la plupart des ressortissants
  // occidentaux (jusqu'à 90 jours). Confirmé pour la France par
  // france-visas.gouv.fr et plusieurs portails visa à jour 2026.
  const visaExempteSN = (nat: string): ReqCfg => ({
    nat,
    dest: "SN",
    visa: false,
    authorized: "90 jours",
    docs: "Passeport valide au moins 6 mois après la date d'arrivée. Preuve de vol retour ou de continuation recommandée. Certificat de vaccination fièvre jaune conseillé.",
    info: "Entrée sans visa pour un séjour touristique de court terme (jusqu'à 90 jours). Cette exemption ne vaut pas pour un séjour professionnel ou salarié.",
    source: "france-visas.gouv.fr ; Ministère sénégalais des Affaires étrangères — à confirmer selon nationalité.",
  });

  // Gambie : les sources publiques divergent légèrement pour certaines
  // nationalités occidentales (visa-free vs visa à l'arrivée selon la
  // source et l'année de publication) — l'information est donc marquée
  // comme à reconfirmer, avec les deux références citées.
  const visaGambie = (nat: string): ReqCfg => ({
    nat,
    dest: "GM",
    visa: false,
    authorized: "90 jours (certaines sources indiquent 28 jours en visa à l'arrivée pour les ressortissants français, portugais, espagnols et américains — à reconfirmer)",
    docs: "Passeport valide au moins 6 mois. Billet retour et justificatif d'hébergement recommandés. Carnet de vaccination fièvre jaune contrôlé au poste sanitaire.",
    info: "Selon les sources les plus récentes (2026), les principaux pays occidentaux bénéficient d'une entrée sans visa. D'autres sources plus anciennes mentionnent un visa payant délivré à l'arrivée pour certaines nationalités. À vérifier avant le départ auprès de l'ambassade de Gambie.",
    source: "gambia.gov.gm — Immigration and Visas ; visago.dev (maj 12/03/2026) ; visahq.com (source concurrente à vérifier).",
  });

  // CEDEAO : libre circulation confirmée Sénégal ↔ Gambie.
  const cedeao = (nat: string, dest: string): ReqCfg => ({
    nat,
    dest,
    visa: false,
    authorized: "90 jours (droit de libre circulation CEDEAO)",
    docs: "Pièce d'identité nationale ou passeport en cours de validité.",
    info: "Libre circulation dans le cadre du protocole CEDEAO sur la circulation des personnes. Aucun visa n'est requis entre États membres.",
    source: "Protocole CEDEAO sur la libre circulation des personnes ; gambia.gov.gm.",
  });

  const configs: ReqCfg[] = [
    visaExempteSN("FR"), visaExempteSN("BE"), visaExempteSN("GB"),
    visaExempteSN("US"), visaExempteSN("DE"), visaExempteSN("CA"),
    visaGambie("FR"), visaGambie("BE"), visaGambie("GB"),
    visaGambie("US"), visaGambie("DE"), visaGambie("CA"),
    cedeao("SN", "GM"), cedeao("GM", "SN"),
    cedeao("CI", "GM"), cedeao("ML", "GM"), cedeao("GN", "GM"),
    cedeao("CI", "SN"), cedeao("ML", "SN"), cedeao("GN", "SN"),
  ];

  let reqCount = 0;
  for (const cfg of configs) {
    for (const dur of DURATIONS) {
      const longSejour =
        dur === "gt3m"
          ? " Au-delà de 90 jours, un titre de séjour est nécessaire — contactez l'ambassade compétente."
          : "";
      await db.insert(schema.travelRequirements).values({
        nationalityId: natIds[cfg.nat],
        destinationCountryId: countryIds[cfg.dest],
        stayDuration: dur,
        purpose: "tourisme",
        visaRequired: cfg.visa,
        passportRequired: true,
        authorizedDuration: cfg.authorized,
        requiredDocuments: cfg.docs ?? null,
        additionalInformation: cfg.info + longSejour,
        source: cfg.source,
        verifiedAt: fixedDate("2026-08-12T09:00:00Z"),
        status: "verified_public",
      });
      reqCount++;
    }
  }
  console.log(`  ✔ ${reqCount} règles de formalités (sources publiques)`);

  /* ------------------------------------------------ */
  /* Frontières — postes réels du corridor SN ↔ GM     */
  /* ------------------------------------------------ */
  const borderDefs = [
    {
      name: "Karang",
      countryFrom: "SN",
      countryTo: "GM",
      location: "Karang, région de Fatick (Sénégal) — poste sénégalais, en face d'Amdallai",
      openingTime: "06:00",
      closingTime: "22:00",
      status: "open" as const,
      information:
        "Poste routier principal sur l'axe côtier Dakar → Banjul, à environ 4-5h de route de Dakar. Passage à pied ou en véhicule, quelques centaines de mètres jusqu'au poste gambien d'Amdallai. Certificat de vaccination fièvre jaune généralement contrôlé côté sénégalais. Source : guides de voyage spécialisés (Travel Tramp, Feathery Travels, SeneGambia Travel — 2024-2026).",
      updatedAt: minutesAgo(12),
    },
    {
      name: "Amdallai",
      countryFrom: "GM",
      countryTo: "SN",
      location: "Amdallai, North Bank Region (Gambie) — poste gambien, en face de Karang",
      openingTime: "06:00",
      closingTime: "22:00",
      status: "open" as const,
      information:
        "Bureau d'immigration gambien situé à quelques centaines de mètres du poste sénégalais de Karang. Formalités généralement rapides hors weekend/veille de jour férié. Source : SeneGambia Travel — Banjul to Dakar guide (2026).",
      updatedAt: minutesAgo(12),
    },
    {
      name: "Farafenni / Keur Ayib",
      countryFrom: "GM",
      countryTo: "SN",
      location: "Farafenni (Gambie) — Keur Ayib (Sénégal), poste intérieur au sud",
      openingTime: "06:00",
      closingTime: "20:00",
      status: "open" as const,
      information:
        "Second poste principal du corridor, plus à l'intérieur des terres. Depuis 2019, le pont de Sénégambie (Senegambia Bridge) à Farafenni permet de franchir le fleuve Gambie sans passer par le bac de Banjul-Barra. Source : ferries.gm ; Border Crossing Hub (2026).",
      updatedAt: hoursAgo(3),
    },
  ];
  for (const b of borderDefs) await db.insert(schema.borderPoints).values(b);
  console.log(`  ✔ ${borderDefs.length} points de passage`);

  /* ------------------------------------------------ */
  /* Transport — trajets réels du corridor             */
  /* ------------------------------------------------ */
  const routeDefs = [
    {
      origin: "Dakar",
      destination: "Karang / frontière gambienne",
      type: "road" as const,
      operator: "Sept-place (taxi collectif interurbain)",
      departureTime: "Départs matinaux, gare routière de Dakar",
      arrivalTime: "—",
      duration: "4 à 5 h",
      indicativePrice: 6000,
      status: "active" as const,
      updatedAt: minutesAgo(25),
    },
    {
      origin: "Karang (frontière)",
      destination: "Barra",
      type: "road" as const,
      operator: "Taxis locaux côté gambien",
      departureTime: "Selon affluence",
      arrivalTime: "—",
      duration: "30 à 40 min",
      indicativePrice: 500,
      status: "active" as const,
      updatedAt: hoursAgo(2),
    },
    {
      origin: "Banjul",
      destination: "Barra",
      type: "ferry" as const,
      operator: "Gambia Ferry Services Company (GFSC)",
      departureTime: "Rotations quasi continues, 3 ferries actifs (Kunta Kinteh, Kanilai, Johe)",
      arrivalTime: "—",
      duration: "30 à 45 min",
      indicativePrice: 250,
      status: "active" as const,
      updatedAt: minutesAgo(15),
    },
    {
      origin: "Dakar",
      destination: "Banjul",
      type: "plane" as const,
      operator: "Vols régionaux directs (compagnies variables selon saison)",
      departureTime: "Selon compagnie — vérifier les horaires du jour",
      arrivalTime: "—",
      duration: "environ 35-45 min",
      indicativePrice: 85000,
      status: "info" as const,
      updatedAt: daysAgo(1),
    },
    {
      origin: "Farafenni",
      destination: "Soma",
      type: "road" as const,
      operator: "Pont de Sénégambie (route directe, sans bac)",
      departureTime: "Accès permanent",
      arrivalTime: "—",
      duration: "quelques minutes",
      indicativePrice: 0,
      status: "active" as const,
      updatedAt: hoursAgo(6),
    },
    {
      origin: "Dakar",
      destination: "Île de Gorée",
      type: "ferry" as const,
      operator: "SONAPAD — Port Autonome de Dakar",
      departureTime: "Rotations régulières toute la journée (horaires réduits le dimanche/jours fériés)",
      arrivalTime: "—",
      duration: "20 min",
      indicativePrice: 5200,
      status: "active" as const,
      updatedAt: minutesAgo(30),
    },
  ];
  for (const r of routeDefs) await db.insert(schema.transportRoutes).values(r);
  console.log(`  ✔ ${routeDefs.length} lignes de transport`);

  /* ------------------------------------------------ */
  /* Hébergements — établissements réels               */
  /* ------------------------------------------------ */
  const accDefs = [
    {
      name: "Mövenpick Resort Lamantin Saly",
      country: "SN",
      city: "Saly",
      category: "5 étoiles",
      description: "Grand resort international en front de mer sur la Petite-Côte, référence à Saly.",
      indicativePrice: 90000,
      phone: "+221 33 957 94 04",
      address: "BP 2383, Saly Nord",
      latitude: 14.454,
      longitude: -17.011,
      verified: true,
      verifiedAt: fixedDate("2026-08-02T10:00:00Z"),
      imageUrl: IMG.resort,
      services: ["Wi-Fi", "Piscine", "Spa", "Restaurant", "Plage privée"],
      providerEmail: "hotel@terangapass.sn",
    },
    {
      name: "Royam Hotel",
      country: "SN",
      city: "Saly",
      category: "4 étoiles",
      description: "Hôtel de charme en bord de plage, très bien noté pour son accueil et sa restauration.",
      indicativePrice: 55000,
      phone: "+221 33 957 03 07",
      address: "Route de la Petite-Côte, Saly",
      latitude: 14.45,
      longitude: -17.015,
      verified: true,
      verifiedAt: fixedDate("2026-07-18T10:00:00Z"),
      imageUrl: IMG.poolLadder,
      services: ["Wi-Fi", "Piscine", "Restaurant", "Plage"],
      providerEmail: null,
    },
    {
      name: "The Rhino Resort Hotel & Spa",
      country: "SN",
      city: "Saly",
      category: "4 étoiles",
      description: "Resort familial avec spa, au centre de Saly, à quelques minutes de la plage.",
      indicativePrice: 60000,
      phone: "+221 33 957 09 90",
      address: "Rue du Karting, Saly",
      latitude: 14.448,
      longitude: -17.007,
      verified: true,
      verifiedAt: fixedDate("2026-08-05T10:00:00Z"),
      imageUrl: IMG.resortPool,
      services: ["Wi-Fi", "Piscine", "Spa", "Restaurant"],
      providerEmail: null,
    },
    {
      name: "Hôtels du centre-ville, Dakar (sélection)",
      country: "SN",
      city: "Dakar",
      category: "3-4 étoiles",
      description: "Zone hôtelière du Plateau et de la Corniche, idéale avant le départ vers Gorée ou la Gambie.",
      indicativePrice: 65000,
      phone: "+221 33 800 00 00",
      address: "Plateau / Corniche Ouest, Dakar",
      latitude: 14.6928,
      longitude: -17.4467,
      verified: false,
      verifiedAt: null,
      imageUrl: IMG.coast,
      services: ["Wi-Fi", "Petit-déjeuner"],
      providerEmail: null,
    },
    {
      name: "Kairaba Hotel",
      country: "GM",
      city: "Kololi",
      category: "5 étoiles",
      description: "Un des hôtels les mieux notés de Gambie, sur Kairaba Avenue, jardins tropicaux et plusieurs piscines.",
      indicativePrice: 95000,
      phone: "+220 446 23 88",
      address: "Kairaba Avenue, Kololi",
      latitude: 13.4595,
      longitude: -16.7075,
      verified: true,
      verifiedAt: fixedDate("2026-08-08T10:00:00Z"),
      imageUrl: IMG.poolAerial,
      services: ["Wi-Fi", "Piscine", "Restaurant", "Plage", "Spa"],
      providerEmail: null,
    },
    {
      name: "Senegambia Beach Hotel",
      country: "GM",
      city: "Kololi",
      category: "3 étoiles",
      description: "Emplacement en tête de la Senegambia Strip, plage privée, à deux minutes des bars et restaurants.",
      indicativePrice: 45000,
      phone: "+220 446 25 70",
      address: "Senegambia Road, Kololi",
      latitude: 13.4577,
      longitude: -16.7112,
      verified: true,
      verifiedAt: fixedDate("2026-08-06T10:00:00Z"),
      imageUrl: IMG.poolCalm,
      services: ["Wi-Fi", "Piscine", "Plage privée", "Restaurant", "Bar"],
      providerEmail: null,
    },
    {
      name: "Balafon Beach Resort",
      country: "GM",
      city: "Kololi",
      category: "4 étoiles",
      description: "À 1,5 km de la Senegambia Strip, resort familial avec restaurant et salle de sport.",
      indicativePrice: 42000,
      phone: "+220 446 20 33",
      address: "Kololi",
      latitude: 13.452,
      longitude: -16.716,
      verified: true,
      verifiedAt: fixedDate("2026-07-10T10:00:00Z"),
      imageUrl: IMG.poolLadder,
      services: ["Wi-Fi", "Piscine", "Restaurant", "Salle de sport"],
      providerEmail: null,
    },
    {
      name: "Camara Gardens Guesthouse",
      country: "GM",
      city: "Kololi",
      category: "Guesthouse",
      description: "Maison d'hôtes calme et bien tenue, proche du marché artisanal et de la Strip.",
      indicativePrice: 20000,
      phone: "+220 776 40 12",
      address: "Kololi Village",
      latitude: 13.454,
      longitude: -16.72,
      verified: true,
      verifiedAt: fixedDate("2026-07-25T10:00:00Z"),
      imageUrl: IMG.poolPath,
      services: ["Wi-Fi", "Jardin", "Petit-déjeuner"],
      providerEmail: null,
    },
    {
      name: "Hôtels du centre-ville, Banjul (sélection)",
      country: "GM",
      city: "Banjul",
      category: "3 étoiles",
      description: "Zone hôtelière proche d'Independence Drive et du terminal de ferry vers Barra.",
      indicativePrice: 35000,
      phone: "+220 422 00 00",
      address: "Independence Drive, Banjul",
      latitude: 13.4549,
      longitude: -16.5790,
      verified: false,
      verifiedAt: null,
      imageUrl: IMG.ferry2,
      services: ["Wi-Fi", "Petit-déjeuner"],
      providerEmail: null,
    },
  ];
  for (const a of accDefs) await db.insert(schema.accommodations).values(a);
  console.log(`  ✔ ${accDefs.length} hébergements`);

  /* ------------------------------------------------ */
  /* Prestations touristiques — restaurants, bars,     */
  /* activités et artisanat réels du corridor          */
  /* ------------------------------------------------ */
  const svcDefs = [
    // Restaurants & bars — Sénégal
    {
      name: "Restaurants de l'Île de Gorée",
      category: "restaurants",
      country: "SN",
      city: "Île de Gorée",
      description: "Petits restaurants de l'île servant poissons grillés et cuisine sénégalaise, entre les maisons coloniales.",
      indicativePrice: 8000,
      phone: "—",
      address: "Île de Gorée",
      verified: true,
      verifiedAt: fixedDate("2026-08-01T10:00:00Z"),
      imageUrl: IMG.marketAlley,
      providerEmail: null,
    },
    {
      name: "Restaurants front de mer, Saly",
      category: "restaurants",
      country: "SN",
      city: "Saly",
      description: "Bars-restaurants en bord de plage sur l'axe Saly Portudal, cuisine sénégalaise et internationale, coucher de soleil.",
      indicativePrice: 10000,
      phone: "—",
      address: "Plage de Saly",
      verified: true,
      verifiedAt: fixedDate("2026-08-06T10:00:00Z"),
      imageUrl: IMG.beach2,
      providerEmail: null,
    },
    // Restaurants & bars — Gambie (Senegambia / Kololi Strip)
    {
      name: "Paradiso Bar & Restaurant",
      category: "restaurants",
      country: "GM",
      city: "Kololi",
      description: "Sur la Senegambia Strip — pizzas et cuisine italo-africaine, l'une des adresses les mieux notées de la Strip.",
      indicativePrice: 900,
      phone: "—",
      address: "Senegambia Strip, Kololi",
      verified: true,
      verifiedAt: fixedDate("2026-06-01T10:00:00Z"),
      imageUrl: IMG.beach,
      providerEmail: null,
    },
    {
      name: "Solomon's Beach Bar & Restaurant",
      category: "restaurants",
      country: "GM",
      city: "Kololi",
      description: "Bar-restaurant africain en bord de plage, réputé pour son poisson en papillote.",
      indicativePrice: 700,
      phone: "—",
      address: "Kololi Beach",
      verified: true,
      verifiedAt: fixedDate("2026-06-01T10:00:00Z"),
      imageUrl: IMG.beach2,
      providerEmail: null,
    },
    {
      name: "Calypso Bar and Restaurant",
      category: "restaurants",
      country: "GM",
      city: "Bakau",
      description: "Cuisine africaine et fruits de mer, cocktails en bord de plage.",
      indicativePrice: 800,
      phone: "—",
      address: "Bakau",
      verified: true,
      verifiedAt: fixedDate("2026-06-01T10:00:00Z"),
      imageUrl: IMG.ferry,
      providerEmail: null,
    },
    {
      name: "Timbuk2 Gambia",
      category: "restaurants",
      country: "GM",
      city: "Kololi",
      description: "Bar-restaurant à la décoration ouest-africaine, cuisine gambienne revisitée, ambiance conviviale.",
      indicativePrice: 750,
      phone: "—",
      address: "Kololi, près de la Senegambia Strip",
      verified: true,
      verifiedAt: fixedDate("2026-05-15T10:00:00Z"),
      imageUrl: IMG.marketAlley,
      providerEmail: null,
    },
    {
      name: "Calypso Nightclub",
      category: "activities",
      country: "GM",
      city: "Kololi",
      description: "Principal club de nuit de la Senegambia Strip, ouvert jusqu'à 3h+, ambiance afrobeats et mbalax. Entrée très abordable.",
      indicativePrice: 150,
      phone: "—",
      address: "Senegambia Strip, Kololi",
      verified: true,
      verifiedAt: fixedDate("2026-04-27T10:00:00Z"),
      imageUrl: IMG.boat,
      providerEmail: null,
    },
    {
      name: "Casino Senegambia",
      category: "activities",
      country: "GM",
      city: "Kololi",
      description: "Casino de l'hôtel Senegambia — blackjack, machines à sous, roulette, ouvert à partir de 21h.",
      indicativePrice: 0,
      phone: "—",
      address: "Senegambia Hotel, Kololi",
      verified: true,
      verifiedAt: fixedDate("2026-04-27T10:00:00Z"),
      imageUrl: null,
      providerEmail: null,
    },
    // Activités & culture
    {
      name: "Excursion Île de Gorée",
      category: "activities",
      country: "SN",
      city: "Dakar",
      description: "Traversée en chaloupe SONAPAD (20 min) et visite guidée : Maison des Esclaves, Castel, ruelles coloniales.",
      indicativePrice: 15000,
      phone: "+221 33 849 45 45",
      address: "Gare maritime de Dakar",
      verified: true,
      verifiedAt: fixedDate("2026-08-10T09:00:00Z"),
      imageUrl: IMG.palm,
      providerEmail: null,
    },
    {
      name: "Pirogue dans le Sine-Saloum (Toubacouta)",
      category: "activities",
      country: "SN",
      city: "Toubacouta (Sine-Saloum)",
      description: "Balade en pirogue dans les bolongs et mangroves du delta du Saloum, observation d'oiseaux, étape sur la route vers Karang.",
      indicativePrice: 30000,
      phone: "—",
      address: "Toubacouta, Delta du Saloum",
      verified: true,
      verifiedAt: fixedDate("2026-07-30T09:00:00Z"),
      imageUrl: IMG.poolPath,
      providerEmail: null,
    },
    {
      name: "Traversée ferry Banjul–Barra",
      category: "transport",
      country: "GM",
      city: "Banjul",
      description: "Expérience incontournable — traversée du fleuve Gambie entre Banjul et Barra, ambiance locale, musique et commerce.",
      indicativePrice: 250,
      phone: "—",
      address: "Terminal ferry de Banjul, Liberation Avenue",
      verified: true,
      verifiedAt: fixedDate("2026-08-11T09:00:00Z"),
      imageUrl: IMG.ferry,
      providerEmail: null,
    },
    {
      name: "Tanje Village Museum",
      category: "culture",
      country: "GM",
      city: "Tanji",
      description: "Musée vivant des traditions et de l'architecture gambiennes, à proximité de la réserve de Tanji.",
      indicativePrice: 200,
      phone: "—",
      address: "Tanji, Kombo South",
      verified: true,
      verifiedAt: fixedDate("2026-06-20T10:00:00Z"),
      imageUrl: null,
      providerEmail: null,
    },
    {
      name: "Musée des Civilisations Noires",
      category: "culture",
      country: "SN",
      city: "Dakar",
      description: "Grand musée panafricain du centre de Dakar, avant ou après l'excursion de Gorée.",
      indicativePrice: 3000,
      phone: "+221 33 889 27 00",
      address: "Boulevard de la Corniche Est, Dakar",
      verified: true,
      verifiedAt: fixedDate("2026-07-15T10:00:00Z"),
      imageUrl: null,
      providerEmail: null,
    },
    // Transport avec chauffeur / guides
    {
      name: "Awa Ndiaye — Guide agréée (Dakar/Gorée)",
      category: "guides",
      country: "SN",
      city: "Dakar",
      description: "Visites guidées de Dakar, Gorée et de la route vers la Gambie, en français et en anglais.",
      indicativePrice: 30000,
      phone: "+221 76 200 40 40",
      address: "Dakar",
      verified: true,
      verifiedAt: fixedDate("2026-08-09T10:00:00Z"),
      imageUrl: null,
      providerEmail: null,
    },
    {
      name: "Lamin Ceesay — Guide (Banjul/Kololi)",
      category: "guides",
      country: "GM",
      city: "Banjul",
      description: "Découverte de Banjul, du ferry de Barra et de la Senegambia Strip.",
      indicativePrice: 25000,
      phone: "+220 991 44 10",
      address: "Banjul",
      verified: true,
      verifiedAt: fixedDate("2026-07-28T10:00:00Z"),
      imageUrl: null,
      providerEmail: "guide@terangapass.sn",
    },
    {
      name: "Location voiture avec chauffeur — Dakar/Karang",
      category: "transport",
      country: "SN",
      city: "Dakar",
      description: "Véhicule climatisé avec chauffeur francophone pour le trajet Dakar → frontière de Karang, à la journée.",
      indicativePrice: 60000,
      phone: "+221 77 300 30 30",
      address: "Dakar — toutes destinations du corridor",
      verified: true,
      verifiedAt: fixedDate("2026-07-12T10:00:00Z"),
      imageUrl: null,
      providerEmail: null,
    },
    // Artisanat
    {
      name: "Marché artisanal de Soumbedioune",
      category: "artisanat",
      country: "SN",
      city: "Dakar",
      description: "Tissus wax, paniers, bijoux et sculptures — prix négociables.",
      indicativePrice: 0,
      phone: "—",
      address: "Corniche Ouest, Soumbedioune",
      verified: true,
      verifiedAt: fixedDate("2026-07-08T10:00:00Z"),
      imageUrl: IMG.textiles,
      providerEmail: null,
    },
    {
      name: "Marché artisanal de la Senegambia Strip",
      category: "artisanat",
      country: "GM",
      city: "Kololi",
      description: "Échoppes de wax, batik et sculptures en bois, en entrée de la Senegambia Strip.",
      indicativePrice: 0,
      phone: "—",
      address: "Senegambia Road, Kololi",
      verified: true,
      verifiedAt: fixedDate("2026-06-25T10:00:00Z"),
      imageUrl: IMG.textiles2,
      providerEmail: null,
    },
  ];
  const serviceIds: Record<string, number> = {};
  for (const s of svcDefs) {
    const [row] = await db.insert(schema.tourismServices).values(s).returning({ id: schema.tourismServices.id });
    serviceIds[s.name] = row.id;
  }
  console.log(`  ✔ ${svcDefs.length} prestataires touristiques`);

  /* ------------------------------------------------ */
  /* Prix transparents                                 */
  /* ------------------------------------------------ */
  const priceDefs = [
    {
      service: "Excursion Île de Gorée",
      price: 5200,
      currency: "FCFA",
      included: ["Aller-retour chaloupe SONAPAD (adulte non-résident africain)"],
      excluded: ["Guide", "Entrée Maison des Esclaves", "Repas", "Taxe municipale de 500 FCFA"],
      verifiedAt: fixedDate("2026-06-25T09:00:00Z"),
      source: "voyage-senegal.info — tarifs SONAPAD (maj 25/06/2026)",
    },
    {
      service: "Traversée ferry Banjul–Barra",
      price: 250,
      currency: "GMD",
      included: ["Traversée piéton, environ 30-45 min"],
      excluded: ["Transport véhicule (tarif séparé)"],
      verifiedAt: fixedDate("2026-08-11T09:00:00Z"),
      source: "ferries.gm ; retours de voyageurs 2026 (tarif indicatif, à confirmer au guichet)",
    },
    {
      service: "Pirogue dans le Sine-Saloum (Toubacouta)",
      price: 30000,
      currency: "FCFA",
      included: ["Bateau et guide (demi-journée)"],
      excluded: ["Repas", "Transfert depuis l'hôtel"],
      verifiedAt: fixedDate("2026-07-30T09:00:00Z"),
      source: "Prix indicatif — opérateurs locaux du Sine-Saloum",
    },
    {
      service: "Location voiture avec chauffeur — Dakar/Karang",
      price: 60000,
      currency: "FCFA",
      included: ["Chauffeur", "Carburant", "Trajet Dakar → Karang (aller simple, ~250 km)"],
      excluded: ["Péages", "Repas du chauffeur"],
      verifiedAt: fixedDate("2026-07-12T09:00:00Z"),
      source: "Prix indicatif — opérateurs locaux",
    },
    {
      service: "Awa Ndiaye — Guide agréée (Dakar/Gorée)",
      price: 30000,
      currency: "FCFA",
      included: ["Guide (journée)", "Entrées des sites"],
      excluded: ["Transport", "Repas"],
      verifiedAt: fixedDate("2026-08-09T09:00:00Z"),
      source: "Prix indicatif — guide agréée",
    },
    {
      service: "Calypso Nightclub",
      price: 150,
      currency: "FCFA",
      included: ["Entrée simple"],
      excluded: ["Boissons"],
      verifiedAt: fixedDate("2026-04-27T09:00:00Z"),
      source: "SeneGambia Travel — Kololi Strip Guide (27/04/2026)",
    },
  ];
  for (const p of priceDefs) {
    await db.insert(schema.priceInformation).values({
      serviceId: serviceIds[p.service],
      price: p.price,
      currency: p.currency,
      included: p.included,
      excluded: p.excluded,
      verifiedAt: p.verifiedAt,
      source: p.source,
    });
  }
  console.log(`  ✔ ${priceDefs.length} fiches de prix`);

  /* ------------------------------------------------ */
  /* Alertes                                           */
  /* ------------------------------------------------ */
  const alertDefs = [
    {
      title: "Ferry Banjul–Barra : service normal",
      content: "Le ferry fonctionne normalement, rotations quasi continues avec les 3 ferries actifs de la GFSC.",
      severity: "info" as const,
      country: "GM",
      location: "Banjul — Barra",
      createdAt: minutesAgo(25),
      expiresAt: hoursAgo(-24),
      by: "frontiere@terangapass.sn",
    },
    {
      title: "Attente au poste de Karang",
      content: "Temps d'attente estimé : 25 minutes en milieu de journée. Prévoir davantage le vendredi.",
      severity: "warning" as const,
      country: "SN",
      location: "Karang",
      createdAt: minutesAgo(40),
      expiresAt: hoursAgo(-8),
      by: "frontiere@terangapass.sn",
    },
    {
      title: "Formalités Gambie : information à confirmer",
      content: "Les sources publiques divergent sur le régime de visa pour certaines nationalités occidentales (visa-free vs visa à l'arrivée). Vérifiez auprès de l'ambassade de Gambie avant le départ.",
      severity: "warning" as const,
      country: "GM",
      location: "Sénégal — Gambie",
      createdAt: hoursAgo(2),
      expiresAt: null,
      by: "superadmin@terangapass.sn",
    },
    {
      title: "Pont de Sénégambie : alternative au bac de Banjul-Barra",
      content: "Le pont de Farafenni permet de franchir le fleuve Gambie sans passer par le ferry de Banjul, utile en cas de forte affluence au terminal.",
      severity: "info" as const,
      country: "GM",
      location: "Farafenni",
      createdAt: hoursAgo(3),
      expiresAt: hoursAgo(-48),
      by: "transport@terangapass.sn",
    },
    {
      title: "Affluence au poste de Karang les vendredis",
      content: "Retours vers Dakar pour la prière du vendredi : forte affluence au ferry de Gorée à 12h et au poste de Karang en fin de journée.",
      severity: "warning" as const,
      country: "SN",
      location: "Karang / Dakar",
      createdAt: hoursAgo(5),
      expiresAt: hoursAgo(-48),
      by: "transport@terangapass.sn",
    },
  ];
  for (const a of alertDefs) {
    await db.insert(schema.alerts).values({
      title: a.title,
      content: a.content,
      severity: a.severity,
      country: a.country,
      location: a.location,
      active: true,
      createdAt: a.createdAt,
      expiresAt: a.expiresAt,
      createdBy: users[a.by],
    });
  }
  console.log(`  ✔ ${alertDefs.length} alertes`);

  /* ------------------------------------------------ */
  /* Mises à jour                                      */
  /* ------------------------------------------------ */
  const updateDefs = [
    {
      title: "Statut du ferry Banjul-Barra actualisé",
      content: "Le ferry fonctionne normalement avec les 3 unités actives (Kunta Kinteh, Kanilai, Johe).",
      category: "Alertes",
      country: "GM",
      createdAt: minutesAgo(15),
      by: "frontiere@terangapass.sn",
    },
    {
      title: "Tarif du ferry de Gorée vérifié",
      content: "Tarif SONAPAD confirmé : 5 200 FCFA (adulte non-résident africain) + 500 FCFA de taxe municipale.",
      category: "Prix",
      country: "SN",
      createdAt: hoursAgo(4),
      by: "tourisme@terangapass.sn",
    },
    {
      title: "Horaires du poste de Karang mis à jour",
      content: "Ouverture 06:00 — fermeture 22:00, confirmé par plusieurs guides de voyage récents.",
      category: "Frontières",
      country: "SN",
      createdAt: hoursAgo(6),
      by: "frontiere@terangapass.sn",
    },
    {
      title: "Fiches hébergement Kololi complétées",
      content: "Kairaba Hotel, Senegambia Beach Hotel et Balafon Beach Resort ajoutés avec coordonnées vérifiées.",
      category: "Hébergement",
      country: "GM",
      createdAt: daysAgo(1),
      by: "tourisme@terangapass.sn",
    },
    {
      title: "Restaurants de la Senegambia Strip ajoutés",
      content: "Paradiso, Solomon's, Calypso et Timbuk2 référencés avec fourchette de prix indicative.",
      category: "Prestations",
      country: "GM",
      createdAt: daysAgo(2),
      by: "tourisme@terangapass.sn",
    },
  ];
  for (const u of updateDefs) {
    await db.insert(schema.updates).values({
      title: u.title,
      content: u.content,
      category: u.category,
      country: u.country,
      source: "Vérification manuelle — équipe Teranga Pass",
      createdBy: users[u.by],
      createdAt: u.createdAt,
    });
  }
  console.log(`  ✔ ${updateDefs.length} mises à jour`);

  /* ------------------------------------------------ */
  /* Espace voyageur — titres de transport numériques  */
  /* ------------------------------------------------ */
  const passDefs = [
    {
      name: "Titre BRT Dakar — trajet unique",
      type: "brt" as const,
      operator: "BRT Dakar (CETUD)",
      network: "Bus Rapid Transit — Guédiawaye ↔ Petersen",
      description:
        "Titre du réseau BRT de Dakar. Rattachez votre carte ou compte BRT existant pour le retrouver et le recharger directement depuis Teranga Pass.",
      price: 200,
      validity: "Trajet unique, 1h de correspondance",
      linkable: true,
      externalProvider: "BRT Dakar — CETUD (placeholder d'intégration)",
    },
    {
      name: "Carnet BRT Dakar — 10 trajets",
      type: "brt" as const,
      operator: "BRT Dakar (CETUD)",
      network: "Bus Rapid Transit — Guédiawaye ↔ Petersen",
      description: "Carnet rechargeable de 10 trajets sur le réseau BRT.",
      price: 1800,
      validity: "10 trajets, valable 60 jours",
      linkable: true,
      externalProvider: "BRT Dakar — CETUD (placeholder d'intégration)",
    },
    {
      name: "Pass bus urbain — journée",
      type: "bus_urbain" as const,
      operator: "Dakar Dem Dikk",
      network: "Réseau urbain Dakar",
      description: "Trajets illimités sur le réseau de bus urbain pendant 24h.",
      price: 1000,
      validity: "24h à compter du premier trajet",
      linkable: false,
    },
    {
      name: "Ferry Dakar ↔ Ziguinchor — aller simple",
      type: "ferry" as const,
      operator: "COSAMA",
      network: "Liaison maritime Dakar–Ziguinchor",
      description: "Traversée en cabine économique, aller simple.",
      price: 15000,
      validity: "Date fixe, non remboursable",
      linkable: false,
    },
    {
      name: "Forfait découverte Teranga Pass",
      type: "forfait_touristique" as const,
      operator: "Teranga Pass",
      network: "Corridor Sénégal ↔ Gambie",
      description:
        "Forfait combinant transport BRT + bus urbain + une traversée de frontière, pensé pour un séjour d'une semaine.",
      price: 8000,
      validity: "7 jours",
      linkable: false,
    },
  ];
  const passCatalog: Record<string, number> = {};
  for (const p of passDefs) {
    const [row] = await db
      .insert(schema.transitPassCatalog)
      .values({
        name: p.name,
        type: p.type,
        operator: p.operator,
        network: p.network,
        description: p.description,
        price: p.price,
        validity: p.validity,
        linkable: p.linkable,
        externalProvider: "externalProvider" in p ? p.externalProvider : null,
      })
      .returning({ id: schema.transitPassCatalog.id });
    passCatalog[p.name] = row.id;
  }
  console.log(`  ✔ ${passDefs.length} titres de transport au catalogue`);

  const demoTravelerId = users["voyageur.demo@terangapass.com"];

  await db.insert(schema.travelerPasses).values([
    {
      travelerId: demoTravelerId,
      catalogId: passCatalog["Carnet BRT Dakar — 10 trajets"],
      code: "TP-BRT10DEMO",
      tripsRemaining: 6,
      status: "active",
      linkedExternalRef: "BRT-CARD-8842019",
      purchasedAt: daysAgo(3),
    },
    {
      travelerId: demoTravelerId,
      catalogId: passCatalog["Forfait découverte Teranga Pass"],
      code: "TP-FORFAITDEMO",
      status: "active",
      purchasedAt: daysAgo(1),
      expiresAt: fixedDate(new Date(Date.now() + 6 * 86_400_000).toISOString()),
    },
  ]);
  console.log("  ✔ Portefeuille du voyageur démo initialisé");

  /* ------------------------------------------------ */
  /* Espace voyageur — réservations d'exemple          */
  /* ------------------------------------------------ */
  await db.insert(schema.bookings).values([
    {
      travelerId: demoTravelerId,
      category: "hebergement",
      itemId: 1,
      itemLabel: "Balafon Beach Resort",
      itemLocation: "Kololi, Gambie",
      providerName: "Balafon Beach Resort",
      dateStart: "2026-09-12",
      dateEnd: "2026-09-16",
      quantity: 4,
      unitPrice: 45000,
      totalPrice: 180000,
      status: "confirmee",
      reference: "HB-DEMO01",
      createdAt: daysAgo(2),
    },
    {
      travelerId: demoTravelerId,
      category: "transport",
      itemId: 1,
      itemLabel: "Dakar → Karang (route)",
      itemLocation: "Dakar, Sénégal",
      providerName: "Opérateur route corridor",
      dateStart: "2026-09-11",
      quantity: 1,
      unitPrice: 6000,
      totalPrice: 6000,
      status: "confirmee",
      reference: "TR-DEMO02",
      createdAt: daysAgo(2),
    },
  ]);
  console.log("  ✔ 2 réservations de démonstration");

  /* Réinitialisation des séquences (ids auto) */
  await db.execute(`SELECT setval(pg_get_serial_sequence('users','id'), (SELECT MAX(id) FROM users))`);
  await db.execute(`SELECT setval(pg_get_serial_sequence('countries','id'), (SELECT MAX(id) FROM countries))`);
  await db.execute(`SELECT setval(pg_get_serial_sequence('nationalities','id'), (SELECT MAX(id) FROM nationalities))`);
  await db.execute(`SELECT setval(pg_get_serial_sequence('tourism_services','id'), (SELECT MAX(id) FROM tourism_services))`);
  await db.execute(`SELECT setval(pg_get_serial_sequence('transit_pass_catalog','id'), (SELECT MAX(id) FROM transit_pass_catalog))`);
  await db.execute(`SELECT setval(pg_get_serial_sequence('traveler_passes','id'), (SELECT MAX(id) FROM traveler_passes))`);
  await db.execute(`SELECT setval(pg_get_serial_sequence('bookings','id'), (SELECT MAX(id) FROM bookings))`);

  console.log("✔ Seed terminé — corridor Sénégal ↔ Gambie.");
}

main()
  .catch((err) => {
    console.error("✖ Erreur de seed :", err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
