/**
 * Configuration de marque — l'architecture permet de renommer le produit
 * ultérieurement en modifiant uniquement ce fichier.
 */
export const APP_NAME = "Teranga Pass";
export const APP_TAGLINE =
  "La porte numérique du tourisme en Afrique de l'Ouest";
export const APP_DESCRIPTION =
  "Formalités, transport, hébergement et informations en temps réel pour voyager entre le Sénégal et la Gambie.";
export const APP_ORG =
  "Teranga Pass — prototype de démonstration (plateforme de données touristiques)";

export const DEMO_NOTICE =
  "Prototype de démonstration : les données présentées sont fictives et indicatives. Elles ne constituent pas une information officielle.";

export const LEGAL_NOTICE =
  "Informations fournies à titre informatif. Vérifiez les exigences officielles avant votre voyage.";

export const PRODUCT_VISION = {
  title: "Une couche numérique d'information touristique",
  items: [
    "Une seule information",
    "Une seule source structurée",
    "Plusieurs administrations",
    "Plusieurs acteurs touristiques",
    "Un seul parcours pour le voyageur",
  ],
};

/** Durées de séjour possibles (clés stockées en base). */
export const STAY_DURATIONS = [
  { key: "lt7", label: "Moins de 7 jours", short: "< 7 jours" },
  { key: "w7_30", label: "7 à 30 jours", short: "7–30 jours" },
  { key: "m1_3", label: "1 à 3 mois", short: "1–3 mois" },
  { key: "gt3m", label: "Plus de 3 mois", short: "> 3 mois" },
] as const;

export type StayDurationKey = (typeof STAY_DURATIONS)[number]["key"];

export const TRAVEL_PURPOSES = [
  { key: "tourisme", label: "Tourisme" },
  { key: "affaires", label: "Affaires" },
  { key: "famille", label: "Visite familiale" },
] as const;

/** Codes pays des deux destinations couvertes par le prototype. */
export const PLATFORM_COUNTRIES = ["SN", "GM"] as const;

export const BORDER_ORDER = ["Karang", "Amdallai"] as const;
