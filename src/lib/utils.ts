export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export function formatPrice(value: number | null | undefined): string {
  if (value == null) return "—";
  return `${new Intl.NumberFormat("fr-FR").format(value)} FCFA`;
}

export function formatDateFr(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(d);
}

export function formatDateTimeFr(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

/** « il y a 12 minutes » à partir d'un timestamp. */
export function timeAgo(date: Date | string | null | undefined): string {
  if (!date) return "—";
  const d = typeof date === "string" ? new Date(date) : date;
  const seconds = Math.max(0, Math.floor((Date.now() - d.getTime()) / 1000));
  if (seconds < 60) return `il y a ${seconds} secondes`;
  const minutes = Math.floor(seconds / 60);
  if (minutes === 1) return "il y a 1 minute";
  if (minutes < 60) return `il y a ${minutes} minutes`;
  const hours = Math.floor(minutes / 60);
  if (hours === 1) return "il y a 1 heure";
  if (hours < 24) return `il y a ${hours} heures`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "hier";
  return `il y a ${days} jours`;
}

/* ---------------------------------------------------------------- */
/* Méta-données d'affichage                                          */
/* ---------------------------------------------------------------- */

export type Meta<T extends string> = {
  value: T;
  label: string;
  emoji?: string;
  dotClass: string;
  badgeClass: string;
};

export const BORDER_STATUS_META: Meta<"open" | "info" | "closed">[] = [
  {
    value: "open",
    label: "Ouvert",
    dotClass: "bg-emerald-500",
    badgeClass: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  },
  {
    value: "info",
    label: "Information",
    dotClass: "bg-amber-500",
    badgeClass: "bg-amber-50 text-amber-700 ring-amber-200",
  },
  {
    value: "closed",
    label: "Fermé",
    dotClass: "bg-red-500",
    badgeClass: "bg-red-50 text-red-700 ring-red-200",
  },
];

export const ROUTE_STATUS_META: Meta<"active" | "info" | "suspended">[] = [
  {
    value: "active",
    label: "En service",
    dotClass: "bg-emerald-500",
    badgeClass: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  },
  {
    value: "info",
    label: "Information",
    dotClass: "bg-amber-500",
    badgeClass: "bg-amber-50 text-amber-700 ring-amber-200",
  },
  {
    value: "suspended",
    label: "Suspendu",
    dotClass: "bg-red-500",
    badgeClass: "bg-red-50 text-red-700 ring-red-200",
  },
];

export const ALERT_SEVERITY_META: Meta<"info" | "warning" | "urgent">[] = [
  {
    value: "info",
    label: "Information",
    emoji: "🟢",
    dotClass: "bg-emerald-500",
    badgeClass: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  },
  {
    value: "warning",
    label: "Attention",
    emoji: "🟠",
    dotClass: "bg-amber-500",
    badgeClass: "bg-amber-50 text-amber-800 ring-amber-200",
  },
  {
    value: "urgent",
    label: "Urgent",
    emoji: "🔴",
    dotClass: "bg-red-500",
    badgeClass: "bg-red-50 text-red-700 ring-red-200",
  },
];

export const TRANSPORT_TYPE_META = [
  { value: "road", label: "Route", emoji: "🚗" },
  { value: "bus", label: "Bus", emoji: "🚌" },
  { value: "ferry", label: "Ferry", emoji: "⛴️" },
  { value: "plane", label: "Avion", emoji: "✈️" },
] as const;

export const SERVICE_CATEGORY_META: Record<string, { label: string; emoji: string }> = {
  restaurants: { label: "Restaurants", emoji: "🍽️" },
  hotels: { label: "Hôtels", emoji: "🏨" },
  guides: { label: "Guides", emoji: "🧭" },
  activities: { label: "Activités", emoji: "🏝️" },
  culture: { label: "Culture", emoji: "🎭" },
  transport: { label: "Transport", emoji: "🚗" },
  artisanat: { label: "Artisanat", emoji: "🛍️" },
};

export const SERVICE_CATEGORIES = Object.keys(SERVICE_CATEGORY_META);

export function metaOf<T extends string>(list: Meta<T>[], value: T): Meta<T> {
  return list.find((m) => m.value === value) ?? list[0];
}

export function countryName(countries: { code: string; name: string; flag: string }[], code: string) {
  return countries.find((c) => c.code === code);
}

export const ROLE_LABELS: Record<string, string> = {
  super_admin: "Super administrateur",
  admin_tourisme: "Admin tourisme",
  admin_frontiere: "Admin frontière",
  admin_transport: "Admin transport",
  prestataire: "Prestataire",
  voyageur: "Voyageur",
};

/* ---------------------------------------------------------------- */
/* Espace voyageur — réservations & titres de transport              */
/* ---------------------------------------------------------------- */

export const BOOKING_CATEGORY_META: Record<
  "transport" | "hebergement" | "restauration" | "activite",
  { label: string; emoji: string; href: string }
> = {
  transport: { label: "Transport", emoji: "🚌", href: "/transport" },
  hebergement: { label: "Hébergement", emoji: "🏨", href: "/hebergement" },
  restauration: { label: "Restauration", emoji: "🍽️", href: "/explorer?cat=restaurants" },
  activite: { label: "Activités", emoji: "🏝️", href: "/explorer?cat=activities" },
};

export const BOOKING_STATUS_META: Meta<"en_attente" | "confirmee" | "annulee">[] = [
  {
    value: "confirmee",
    label: "Confirmée",
    emoji: "✅",
    dotClass: "bg-emerald-500",
    badgeClass: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  },
  {
    value: "en_attente",
    label: "En attente",
    emoji: "🕓",
    dotClass: "bg-amber-500",
    badgeClass: "bg-amber-50 text-amber-800 ring-amber-200",
  },
  {
    value: "annulee",
    label: "Annulée",
    emoji: "✕",
    dotClass: "bg-red-500",
    badgeClass: "bg-red-50 text-red-700 ring-red-200",
  },
];

export const PASS_TYPE_META: Record<
  "brt" | "bus_urbain" | "ferry" | "forfait_touristique",
  { label: string; emoji: string }
> = {
  brt: { label: "BRT", emoji: "🚏" },
  bus_urbain: { label: "Bus urbain", emoji: "🚌" },
  ferry: { label: "Ferry", emoji: "⛴️" },
  forfait_touristique: { label: "Forfait touristique", emoji: "🎫" },
};

export const PASS_STATUS_META: Meta<"active" | "epuise" | "expire">[] = [
  {
    value: "active",
    label: "Actif",
    dotClass: "bg-emerald-500",
    badgeClass: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  },
  {
    value: "epuise",
    label: "Épuisé",
    dotClass: "bg-amber-500",
    badgeClass: "bg-amber-50 text-amber-800 ring-amber-200",
  },
  {
    value: "expire",
    label: "Expiré",
    dotClass: "bg-red-500",
    badgeClass: "bg-red-50 text-red-700 ring-red-200",
  },
];
