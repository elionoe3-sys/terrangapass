import {
  pgEnum,
  pgTable,
  serial,
  text,
  integer,
  boolean,
  timestamp,
  jsonb,
  real,
  uniqueIndex,
} from "drizzle-orm/pg-core";

/* ------------------------------------------------------------------ */
/* Enums                                                               */
/* ------------------------------------------------------------------ */

export const userRoleEnum = pgEnum("user_role", [
  "super_admin",
  "admin_tourisme",
  "admin_frontiere",
  "admin_transport",
  "prestataire",
  "voyageur",
]);

export const alertSeverityEnum = pgEnum("alert_severity", [
  "info",
  "warning",
  "urgent",
]);

export const borderStatusEnum = pgEnum("border_status", [
  "open",
  "info",
  "closed",
]);

export const transportTypeEnum = pgEnum("transport_type", [
  "road",
  "bus",
  "ferry",
  "plane",
]);

export const routeStatusEnum = pgEnum("route_status", [
  "active",
  "info",
  "suspended",
]);

export const stayDurationEnum = pgEnum("stay_duration", [
  "lt7",
  "w7_30",
  "m1_3",
  "gt3m",
]);

/*
 * Espace voyageur — réservations.
 * "category" couvre les 4 verticales du compte voyageur (transport,
 * hébergement, restauration, activités). "itemType" indique la table
 * source pour pouvoir remonter à la fiche d'origine (transport_routes,
 * accommodations, tourism_services). Ce même schéma sert de contrat pour
 * le futur raccordement aux moteurs de réservation réels des acteurs du
 * marché (compte "prestataire") — voir README, section Architecture.
 */
export const bookingCategoryEnum = pgEnum("booking_category", [
  "transport",
  "hebergement",
  "restauration",
  "activite",
]);

export const bookingStatusEnum = pgEnum("booking_status", [
  "en_attente",
  "confirmee",
  "annulee",
]);

/* Type de titre de transport numérique. */
export const passTypeEnum = pgEnum("pass_type", [
  "brt",
  "bus_urbain",
  "ferry",
  "forfait_touristique",
]);

export const passStatusEnum = pgEnum("pass_status", [
  "active",
  "epuise",
  "expire",
]);

/* ------------------------------------------------------------------ */
/* Users & référentiels                                                */
/* ------------------------------------------------------------------ */

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  role: userRoleEnum("role").notNull().default("prestataire"),
  country: text("country"),
  passwordHash: text("password_hash"),
  passwordSalt: text("password_salt"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const countries = pgTable("countries", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  code: text("code").notNull().unique(),
  flag: text("flag").notNull().default("🌍"),
  region: text("region"),
});

export const destinations = pgTable("destinations", {
  id: serial("id").primaryKey(),
  countryId: integer("country_id")
    .notNull()
    .references(() => countries.id),
  name: text("name").notNull(),
  description: text("description"),
  imageUrl: text("image_url"),
});

export const nationalities = pgTable("nationalities", {
  id: serial("id").primaryKey(),
  countryId: integer("country_id")
    .notNull()
    .references(() => countries.id),
  name: text("name").notNull(),
});

/* ------------------------------------------------------------------ */
/* Formalités                                                          */
/* ------------------------------------------------------------------ */

export const travelRequirements = pgTable(
  "travel_requirements",
  {
    id: serial("id").primaryKey(),
    nationalityId: integer("nationality_id")
      .notNull()
      .references(() => nationalities.id),
    destinationCountryId: integer("destination_country_id")
      .notNull()
      .references(() => countries.id),
    stayDuration: stayDurationEnum("stay_duration").notNull(),
    purpose: text("purpose").notNull().default("tourisme"),
    visaRequired: boolean("visa_required").notNull().default(false),
    passportRequired: boolean("passport_required").notNull().default(true),
    authorizedDuration: text("authorized_duration"),
    requiredDocuments: text("required_documents"),
    additionalInformation: text("additional_information"),
    source: text("source"),
    verifiedAt: timestamp("verified_at", { withTimezone: true }),
    status: text("status").notNull().default("demo"),
  },
  (t) => [
    uniqueIndex("travel_requirements_unq").on(
      t.nationalityId,
      t.destinationCountryId,
      t.stayDuration,
      t.purpose
    ),
  ]
);

/* ------------------------------------------------------------------ */
/* Frontières                                                          */
/* ------------------------------------------------------------------ */

export const borderPoints = pgTable("border_points", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  countryFrom: text("country_from").notNull(),
  countryTo: text("country_to").notNull(),
  location: text("location"),
  openingTime: text("opening_time"),
  closingTime: text("closing_time"),
  status: borderStatusEnum("status").notNull().default("open"),
  information: text("information"),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

/* ------------------------------------------------------------------ */
/* Transport                                                           */
/* ------------------------------------------------------------------ */

export const transportRoutes = pgTable("transport_routes", {
  id: serial("id").primaryKey(),
  origin: text("origin").notNull(),
  destination: text("destination").notNull(),
  type: transportTypeEnum("type").notNull().default("road"),
  operator: text("operator"),
  departureTime: text("departure_time"),
  arrivalTime: text("arrival_time"),
  duration: text("duration"),
  indicativePrice: integer("indicative_price"),
  status: routeStatusEnum("status").notNull().default("active"),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

/* ------------------------------------------------------------------ */
/* Hébergements & prestations                                          */
/* ------------------------------------------------------------------ */

export const accommodations = pgTable("accommodations", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  country: text("country").notNull(),
  city: text("city").notNull(),
  category: text("category"),
  description: text("description"),
  indicativePrice: integer("indicative_price"),
  phone: text("phone"),
  address: text("address"),
  latitude: real("latitude"),
  longitude: real("longitude"),
  verified: boolean("verified").notNull().default(false),
  verifiedAt: timestamp("verified_at", { withTimezone: true }),
  imageUrl: text("image_url"),
  services: jsonb("services").$type<string[]>().default([]),
  providerEmail: text("provider_email"),
});

export const tourismServices = pgTable("tourism_services", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  category: text("category").notNull().default("activities"),
  country: text("country").notNull(),
  city: text("city").notNull(),
  description: text("description"),
  indicativePrice: integer("indicative_price"),
  phone: text("phone"),
  address: text("address"),
  verified: boolean("verified").notNull().default(false),
  verifiedAt: timestamp("verified_at", { withTimezone: true }),
  imageUrl: text("image_url"),
  providerEmail: text("provider_email"),
});

export const priceInformation = pgTable("price_information", {
  id: serial("id").primaryKey(),
  serviceId: integer("service_id")
    .notNull()
    .references(() => tourismServices.id),
  price: integer("price").notNull(),
  currency: text("currency").notNull().default("FCFA"),
  included: jsonb("included").$type<string[]>().default([]),
  excluded: jsonb("excluded").$type<string[]>().default([]),
  verifiedAt: timestamp("verified_at", { withTimezone: true }),
  source: text("source"),
});

/* ------------------------------------------------------------------ */
/* Alertes & mises à jour                                              */
/* ------------------------------------------------------------------ */

export const alerts = pgTable("alerts", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  severity: alertSeverityEnum("severity").notNull().default("info"),
  country: text("country"),
  location: text("location"),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  expiresAt: timestamp("expires_at", { withTimezone: true }),
  createdBy: integer("created_by").references(() => users.id),
});

export const updates = pgTable("updates", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  content: text("content"),
  category: text("category"),
  country: text("country"),
  source: text("source"),
  createdBy: integer("created_by").references(() => users.id),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

/* ------------------------------------------------------------------ */
/* Espace voyageur — réservations tous domaines                        */
/* ------------------------------------------------------------------ */

export const bookings = pgTable("bookings", {
  id: serial("id").primaryKey(),
  travelerId: integer("traveler_id")
    .notNull()
    .references(() => users.id),
  category: bookingCategoryEnum("category").notNull(),
  /* Réfère librement transport_routes.id / accommodations.id /
     tourism_services.id selon la catégorie — pas de FK stricte pour
     rester agnostique de la source (catalogue interne aujourd'hui,
     API d'un acteur du marché ou d'un opérateur demain). */
  itemId: integer("item_id").notNull(),
  itemLabel: text("item_label").notNull(),
  itemLocation: text("item_location"),
  itemImageUrl: text("item_image_url"),
  providerName: text("provider_name"),
  dateStart: text("date_start").notNull(),
  dateEnd: text("date_end"),
  quantity: integer("quantity").notNull().default(1),
  unitPrice: integer("unit_price").notNull().default(0),
  totalPrice: integer("total_price").notNull().default(0),
  currency: text("currency").notNull().default("FCFA"),
  status: bookingStatusEnum("status").notNull().default("confirmee"),
  reference: text("reference").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

/* ------------------------------------------------------------------ */
/* Titres de transport numériques                                      */
/* ------------------------------------------------------------------ */

/* Catalogue des titres proposables : ceux émis nativement par Teranga
   Pass (forfaits touristiques démo) et ceux d'opérateurs existants dont
   le titre peut être rattaché au portefeuille voyageur (ex. BRT Dakar).
   "externalProvider" / "externalSyncUrl" sont des placeholders prévus
   pour le futur raccordement à l'API réelle de l'opérateur. */
export const transitPassCatalog = pgTable("transit_pass_catalog", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  type: passTypeEnum("type").notNull(),
  operator: text("operator").notNull(),
  network: text("network"),
  description: text("description"),
  price: integer("price").notNull().default(0),
  currency: text("currency").notNull().default("FCFA"),
  validity: text("validity"),
  imageUrl: text("image_url"),
  linkable: boolean("linkable").notNull().default(false),
  externalProvider: text("external_provider"),
  externalSyncUrl: text("external_sync_url"),
});

/* Portefeuille : titres possédés par un voyageur, achetés dans l'appli
   ou rattachés depuis un système existant. */
export const travelerPasses = pgTable("traveler_passes", {
  id: serial("id").primaryKey(),
  travelerId: integer("traveler_id")
    .notNull()
    .references(() => users.id),
  catalogId: integer("catalog_id")
    .notNull()
    .references(() => transitPassCatalog.id),
  code: text("code").notNull(),
  tripsRemaining: integer("trips_remaining"),
  status: passStatusEnum("status").notNull().default("active"),
  linkedExternalRef: text("linked_external_ref"),
  purchasedAt: timestamp("purchased_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  expiresAt: timestamp("expires_at", { withTimezone: true }),
});

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export type UserRole = (typeof userRoleEnum.enumValues)[number];
export type AlertSeverity = (typeof alertSeverityEnum.enumValues)[number];
export type BorderStatus = (typeof borderStatusEnum.enumValues)[number];
export type TransportType = (typeof transportTypeEnum.enumValues)[number];
export type RouteStatus = (typeof routeStatusEnum.enumValues)[number];
export type StayDuration = (typeof stayDurationEnum.enumValues)[number];
export type BookingCategory = (typeof bookingCategoryEnum.enumValues)[number];
export type BookingStatus = (typeof bookingStatusEnum.enumValues)[number];
export type PassType = (typeof passTypeEnum.enumValues)[number];
export type PassStatus = (typeof passStatusEnum.enumValues)[number];
