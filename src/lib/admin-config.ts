import type { AdminResource } from "@/lib/auth";
import { STAY_DURATIONS, TRAVEL_PURPOSES } from "@/lib/config";

export type FieldType = "text" | "textarea" | "number" | "select" | "boolean";

export type FieldDef = {
  name: string;
  label: string;
  type: FieldType;
  options?: { value: string; label: string }[];
  required?: boolean;
  helper?: string;
};

export type ColumnDef = {
  name: string;
  label: string;
  render?: "text" | "bool" | "price" | "status" | "severity" | "duration" | "date";
};

export type ResourceConfig = {
  key: AdminResource;
  label: string;
  emoji: string;
  description: string;
  columns: ColumnDef[];
  fields: FieldDef[];
  titleField: string;
};

export const COUNTRY_OPTIONS = [
  { value: "SN", label: "🇸🇳 Sénégal" },
  { value: "GM", label: "🇬🇲 Gambie" },
];

export const NATIONALITY_OPTIONS = [
  { value: "SN", label: "🇸🇳 Sénégalaise" },
  { value: "GM", label: "🇬🇲 Gambienne" },
  { value: "FR", label: "🇫🇷 Française" },
  { value: "BE", label: "🇧🇪 Belge" },
  { value: "GB", label: "🇬🇧 Britannique" },
  { value: "US", label: "🇺🇸 Américaine" },
  { value: "CI", label: "🇨🇮 Ivoirienne" },
  { value: "ML", label: "🇲🇱 Malienne" },
  { value: "GN", label: "🇬🇳 Guinéenne" },
  { value: "DE", label: "🇩🇪 Allemande" },
  { value: "CA", label: "🇨🇦 Canadienne" },
];

export const ADMIN_RESOURCE_CONFIGS: Record<AdminResource, ResourceConfig> = {
  formalites: {
    key: "formalites",
    label: "Formalités",
    emoji: "🛂",
    description:
      "Règles d'entrée par nationalité, destination, durée et motif. Ces données alimentent directement le module voyageur.",
    columns: [
      { name: "id", label: "ID" },
      { name: "nationality", label: "Nationalité" },
      { name: "destination", label: "Destination" },
      { name: "stay_duration", label: "Durée", render: "duration" },
      { name: "visa_required", label: "Visa", render: "bool" },
      { name: "passport_required", label: "Passeport", render: "bool" },
      { name: "status", label: "Statut", render: "status" },
    ],
    fields: [
      {
        name: "nationality_code",
        label: "Nationalité",
        type: "select",
        options: NATIONALITY_OPTIONS,
        required: true,
      },
      {
        name: "destination_code",
        label: "Destination",
        type: "select",
        options: COUNTRY_OPTIONS,
        required: true,
      },
      {
        name: "stay_duration",
        label: "Durée du séjour",
        type: "select",
        options: STAY_DURATIONS.map((d) => ({ value: d.key, label: d.label })),
        required: true,
      },
      {
        name: "purpose",
        label: "Motif du voyage",
        type: "select",
        options: TRAVEL_PURPOSES.map((p) => ({ value: p.key, label: p.label })),
        required: true,
      },
      { name: "visa_required", label: "Visa requis", type: "boolean" },
      { name: "passport_required", label: "Passeport requis", type: "boolean" },
      { name: "authorized_duration", label: "Durée autorisée", type: "text", helper: "Ex. : 90 jours" },
      { name: "required_documents", label: "Documents complémentaires", type: "textarea" },
      { name: "additional_information", label: "Information complémentaire", type: "textarea" },
      {
        name: "status",
        label: "Statut de publication",
        type: "select",
        options: [
          { value: "demo", label: "Donnée de démonstration" },
          { value: "published", label: "Publiée (source officielle)" },
        ],
        required: true,
      },
    ],
    titleField: "nationality",
  },

  frontieres: {
    key: "frontieres",
    label: "Frontières",
    emoji: "🛃",
    description:
      "Points de passage, horaires, statuts et informations pratiques. Modifiez un statut : il apparaît immédiatement côté voyageur.",
    columns: [
      { name: "id", label: "ID" },
      { name: "name", label: "Poste" },
      { name: "country_from", label: "De" },
      { name: "country_to", label: "Vers" },
      { name: "opening_time", label: "Ouverture" },
      { name: "status", label: "Statut", render: "status" },
      { name: "updated_at", label: "Mise à jour", render: "date" },
    ],
    fields: [
      { name: "name", label: "Nom du poste", type: "text", required: true },
      { name: "country_from", label: "Pays d'origine", type: "select", options: COUNTRY_OPTIONS, required: true },
      { name: "country_to", label: "Pays de destination", type: "select", options: COUNTRY_OPTIONS, required: true },
      { name: "location", label: "Localisation", type: "text" },
      { name: "opening_time", label: "Heure d'ouverture", type: "text", helper: "Ex. : 06:00" },
      { name: "closing_time", label: "Heure de fermeture", type: "text" },
      {
        name: "status",
        label: "Statut",
        type: "select",
        options: [
          { value: "open", label: "🟢 Ouvert" },
          { value: "info", label: "🟠 Information" },
          { value: "closed", label: "🔴 Fermé" },
        ],
        required: true,
      },
      { name: "information", label: "Informations", type: "textarea" },
    ],
    titleField: "name",
  },

  transport: {
    key: "transport",
    label: "Transport",
    emoji: "🚌",
    description:
      "Lignes, horaires, opérateurs et tarifs indicatifs — route, bus, ferry, avion.",
    columns: [
      { name: "id", label: "ID" },
      { name: "origin", label: "Départ" },
      { name: "destination", label: "Arrivée" },
      { name: "type", label: "Type" },
      { name: "indicative_price", label: "Prix", render: "price" },
      { name: "status", label: "Statut", render: "status" },
      { name: "updated_at", label: "Mise à jour", render: "date" },
    ],
    fields: [
      { name: "origin", label: "Départ", type: "text", required: true },
      { name: "destination", label: "Destination", type: "text", required: true },
      {
        name: "type",
        label: "Type de transport",
        type: "select",
        options: [
          { value: "road", label: "🚗 Route" },
          { value: "bus", label: "🚌 Bus" },
          { value: "ferry", label: "⛴️ Ferry" },
          { value: "plane", label: "✈️ Avion" },
        ],
        required: true,
      },
      { name: "operator", label: "Opérateur", type: "text" },
      { name: "departure_time", label: "Heure de départ", type: "text" },
      { name: "arrival_time", label: "Heure d'arrivée", type: "text" },
      { name: "duration", label: "Durée", type: "text", helper: "Ex. : 4 h 30" },
      { name: "indicative_price", label: "Prix indicatif (FCFA)", type: "number" },
      {
        name: "status",
        label: "Statut",
        type: "select",
        options: [
          { value: "active", label: "🟢 En service" },
          { value: "info", label: "🟠 Information" },
          { value: "suspended", label: "🔴 Suspendu" },
        ],
        required: true,
      },
    ],
    titleField: "origin",
  },

  etablissements: {
    key: "etablissements",
    label: "Établissements",
    emoji: "🏨",
    description:
      "Hôtels et lodges : fiches, prix indicatifs, services et statut de vérification. Un prestataire ne peut gérer que ses propres fiches.",
    columns: [
      { name: "id", label: "ID" },
      { name: "name", label: "Nom" },
      { name: "city", label: "Ville" },
      { name: "country", label: "Pays" },
      { name: "indicative_price", label: "Prix/nuit", render: "price" },
      { name: "verified", label: "Vérifié", render: "bool" },
      { name: "provider_email", label: "Prestataire" },
    ],
    fields: [
      { name: "name", label: "Nom de l'établissement", type: "text", required: true },
      { name: "country", label: "Pays", type: "select", options: COUNTRY_OPTIONS, required: true },
      { name: "city", label: "Ville", type: "text", required: true },
      { name: "category", label: "Catégorie", type: "text", helper: "Ex. : 3 étoiles" },
      { name: "description", label: "Description", type: "textarea" },
      { name: "indicative_price", label: "Prix indicatif / nuit (FCFA)", type: "number" },
      { name: "phone", label: "Téléphone", type: "text" },
      { name: "address", label: "Adresse", type: "text" },
      { name: "services", label: "Services (séparés par des virgules)", type: "text" },
      { name: "image_url", label: "URL de la photo", type: "text" },
      { name: "verified", label: "Établissement vérifié", type: "boolean" },
      { name: "provider_email", label: "Email du prestataire gestionnaire", type: "text" },
    ],
    titleField: "name",
  },

  prestations: {
    key: "prestations",
    label: "Prestations",
    emoji: "🧭",
    description:
      "Restaurants, guides, activités, culture, transport, artisanat : fiches et statut de vérification.",
    columns: [
      { name: "id", label: "ID" },
      { name: "name", label: "Nom" },
      { name: "category", label: "Catégorie" },
      { name: "city", label: "Ville" },
      { name: "indicative_price", label: "Prix", render: "price" },
      { name: "verified", label: "Vérifié", render: "bool" },
      { name: "phone", label: "Téléphone" },
    ],
    fields: [
      { name: "name", label: "Nom de la prestation", type: "text", required: true },
      {
        name: "category",
        label: "Catégorie",
        type: "select",
        options: [
          { value: "restaurants", label: "🍽️ Restaurants" },
          { value: "hotels", label: "🏨 Hôtels" },
          { value: "guides", label: "🧭 Guides" },
          { value: "activities", label: "🏝️ Activités" },
          { value: "culture", label: "🎭 Culture" },
          { value: "transport", label: "🚗 Transport" },
          { value: "artisanat", label: "🛍️ Artisanat" },
        ],
        required: true,
      },
      { name: "country", label: "Pays", type: "select", options: COUNTRY_OPTIONS, required: true },
      { name: "city", label: "Ville", type: "text", required: true },
      { name: "description", label: "Description", type: "textarea" },
      { name: "indicative_price", label: "Prix indicatif (FCFA, 0 = prix libre)", type: "number" },
      { name: "phone", label: "Téléphone", type: "text" },
      { name: "address", label: "Adresse", type: "text" },
      { name: "image_url", label: "URL de la photo", type: "text" },
      { name: "verified", label: "Prestataire vérifié", type: "boolean" },
      { name: "provider_email", label: "Email du prestataire gestionnaire", type: "text" },
    ],
    titleField: "name",
  },

  alertes: {
    key: "alertes",
    label: "Alertes",
    emoji: "📢",
    description:
      "Informations en temps réel destinées aux voyageurs. Toute modification est visible immédiatement sur la page Alertes.",
    columns: [
      { name: "id", label: "ID" },
      { name: "title", label: "Titre" },
      { name: "severity", label: "Niveau", render: "severity" },
      { name: "country", label: "Pays" },
      { name: "location", label: "Zone" },
      { name: "active", label: "Active", render: "bool" },
      { name: "created_at", label: "Publiée", render: "date" },
    ],
    fields: [
      { name: "title", label: "Titre", type: "text", required: true },
      { name: "content", label: "Contenu", type: "textarea", required: true },
      {
        name: "severity",
        label: "Niveau",
        type: "select",
        options: [
          { value: "info", label: "🟢 Information" },
          { value: "warning", label: "🟠 Attention" },
          { value: "urgent", label: "🔴 Urgent" },
        ],
        required: true,
      },
      { name: "country", label: "Pays", type: "select", options: COUNTRY_OPTIONS, required: true },
      { name: "location", label: "Zone", type: "text" },
      { name: "active", label: "Alerte active", type: "boolean" },
    ],
    titleField: "title",
  },

  updates: {
    key: "updates",
    label: "Mises à jour",
    emoji: "🗞️",
    description: "Journal des dernières mises à jour de la plateforme (lecture seule).",
    columns: [
      { name: "id", label: "ID" },
      { name: "title", label: "Titre" },
      { name: "category", label: "Catégorie" },
      { name: "author", label: "Auteur" },
      { name: "created_at", label: "Date", render: "date" },
    ],
    fields: [],
    titleField: "title",
  },
};

export const RESOURCE_ORDER: AdminResource[] = [
  "formalites",
  "frontieres",
  "transport",
  "etablissements",
  "prestations",
  "alertes",
  "updates",
];
