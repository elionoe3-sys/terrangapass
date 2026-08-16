import "server-only";
import { and, asc, desc, eq, ilike } from "drizzle-orm";
import { db } from "@/db";
import {
  accommodations,
  bookings,
  transitPassCatalog,
  transportRoutes,
  travelerPasses,
  tourismServices,
  users,
} from "@/db/schema";
import type { BookingCategory } from "@/db/schema";

/*
 * Compte voyageur — mode démo.
 *
 * Il n'y a pas encore d'authentification voyageur (à venir avec le
 * raccordement final). En attendant, toutes les actions de cette section
 * s'appuient sur un unique voyageur de démonstration, créé au seed
 * (DEMO_TRAVELER_EMAIL). Le jour où l'authentification voyageur existera,
 * seule cette fonction aura besoin de changer : le reste de l'app lit
 * l'id voyageur à travers elle.
 */
const DEMO_TRAVELER_EMAIL = "voyageur.demo@terangapass.com";

export async function getDemoTraveler() {
  const rows = await db
    .select({ id: users.id, name: users.name, email: users.email })
    .from(users)
    .where(eq(users.email, DEMO_TRAVELER_EMAIL))
    .limit(1);
  return rows[0] ?? null;
}

/* ---------------------------------------------------------------- */
/* Catalogue réservable — transport / hébergement / restauration /   */
/* activités. On réutilise les tables déjà alimentées par les        */
/* administrations et prestataires ; le compte voyageur ajoute la    */
/* couche "réservation" par-dessus.                                  */
/* ---------------------------------------------------------------- */

export async function getBookableTransport() {
  return db.select().from(transportRoutes).orderBy(asc(transportRoutes.id));
}

export async function getBookableStays() {
  return db
    .select()
    .from(accommodations)
    .orderBy(desc(accommodations.verified), asc(accommodations.id));
}

/* Recherche d'hébergement pour le moteur /reserver/hebergement.
   Réutilise le catalogue réel `accommodations` (déjà alimenté avec
   photos par les administrations/prestataires) plutôt que d'inventer
   des établissements. Repli sur le pays entier si la ville exacte n'a
   pas encore de fiche, pour que la recherche reste utile en démo. */
export async function searchAccommodations(input: {
  city: string;
  country: "Sénégal" | "Gambie";
  guests: number;
}) {
  const countryCode = input.country === "Sénégal" ? "SN" : "GM";

  const exactCity = await db
    .select()
    .from(accommodations)
    .where(
      and(eq(accommodations.country, countryCode), ilike(accommodations.city, input.city))
    )
    .orderBy(desc(accommodations.verified), asc(accommodations.id));

  if (exactCity.length > 0) return { results: exactCity, fallbackToCountry: false };

  const countryWide = await db
    .select()
    .from(accommodations)
    .where(eq(accommodations.country, countryCode))
    .orderBy(desc(accommodations.verified), asc(accommodations.id));

  return { results: countryWide, fallbackToCountry: true };
}

export async function getBookableRestaurants() {
  return db
    .select()
    .from(tourismServices)
    .where(eq(tourismServices.category, "restaurants"))
    .orderBy(desc(tourismServices.verified), asc(tourismServices.id));
}

export async function getBookableActivities() {
  return db
    .select()
    .from(tourismServices)
    .where(eq(tourismServices.category, "activities"))
    .orderBy(desc(tourismServices.verified), asc(tourismServices.id));
}

/* ---------------------------------------------------------------- */
/* Réservations                                                      */
/* ---------------------------------------------------------------- */

function generateReference(category: string) {
  const prefix = { transport: "TR", hebergement: "HB", restauration: "RS", activite: "AC" }[
    category
  ] ?? "TP";
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `${prefix}-${rand}`;
}

export async function createBooking(input: {
  travelerId: number;
  category: BookingCategory;
  itemId: number;
  itemLabel: string;
  itemLocation?: string | null;
  itemImageUrl?: string | null;
  providerName?: string | null;
  dateStart: string;
  dateEnd?: string | null;
  quantity: number;
  unitPrice: number;
  currency?: string;
}) {
  const reference = generateReference(input.category);
  const totalPrice = input.unitPrice * Math.max(1, input.quantity);
  const [row] = await db
    .insert(bookings)
    .values({
      travelerId: input.travelerId,
      category: input.category,
      itemId: input.itemId,
      itemLabel: input.itemLabel,
      itemLocation: input.itemLocation ?? null,
      itemImageUrl: input.itemImageUrl ?? null,
      providerName: input.providerName ?? null,
      dateStart: input.dateStart,
      dateEnd: input.dateEnd ?? null,
      quantity: Math.max(1, input.quantity),
      unitPrice: input.unitPrice,
      totalPrice,
      currency: input.currency ?? "FCFA",
      status: "confirmee",
      reference,
    })
    .returning();
  return row;
}

export async function getMyBookings(travelerId: number) {
  return db
    .select()
    .from(bookings)
    .where(eq(bookings.travelerId, travelerId))
    .orderBy(desc(bookings.createdAt));
}

export async function cancelBooking(bookingId: number, travelerId: number) {
  await db
    .update(bookings)
    .set({ status: "annulee" })
    .where(and(eq(bookings.id, bookingId), eq(bookings.travelerId, travelerId)));
}

/* ---------------------------------------------------------------- */
/* Titres de transport numériques — catalogue & portefeuille         */
/* ---------------------------------------------------------------- */

export async function getPassCatalog() {
  return db.select().from(transitPassCatalog).orderBy(asc(transitPassCatalog.id));
}

export async function getWallet(travelerId: number) {
  const rows = await db
    .select({
      id: travelerPasses.id,
      code: travelerPasses.code,
      tripsRemaining: travelerPasses.tripsRemaining,
      status: travelerPasses.status,
      linkedExternalRef: travelerPasses.linkedExternalRef,
      purchasedAt: travelerPasses.purchasedAt,
      expiresAt: travelerPasses.expiresAt,
      catalogId: transitPassCatalog.id,
      name: transitPassCatalog.name,
      type: transitPassCatalog.type,
      operator: transitPassCatalog.operator,
      network: transitPassCatalog.network,
      imageUrl: transitPassCatalog.imageUrl,
      externalProvider: transitPassCatalog.externalProvider,
    })
    .from(travelerPasses)
    .innerJoin(transitPassCatalog, eq(travelerPasses.catalogId, transitPassCatalog.id))
    .where(eq(travelerPasses.travelerId, travelerId))
    .orderBy(desc(travelerPasses.purchasedAt));
  return rows;
}

function generatePassCode() {
  return `TP-${Math.random().toString(36).slice(2, 10).toUpperCase()}`;
}

export async function addPassToWallet(input: {
  travelerId: number;
  catalogId: number;
  tripsRemaining?: number | null;
  linkedExternalRef?: string | null;
}) {
  const [row] = await db
    .insert(travelerPasses)
    .values({
      travelerId: input.travelerId,
      catalogId: input.catalogId,
      code: generatePassCode(),
      tripsRemaining: input.tripsRemaining ?? null,
      linkedExternalRef: input.linkedExternalRef ?? null,
      status: "active",
    })
    .returning();
  return row;
}
