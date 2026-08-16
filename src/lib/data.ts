import "server-only";
import { and, asc, desc, eq, gte, inArray, isNull, or, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  accommodations,
  alerts,
  borderPoints,
  countries,
  destinations,
  nationalities,
  priceInformation,
  tourismServices,
  transportRoutes,
  travelRequirements,
  updates,
  users,
} from "@/db/schema";
import type { StayDuration } from "@/db/schema";

/* ---------------------------------------------------------------- */
/* Référentiels                                                      */
/* ---------------------------------------------------------------- */

export async function getCountries() {
  return db
    .select({ id: countries.id, name: countries.name, code: countries.code, flag: countries.flag })
    .from(countries)
    .orderBy(asc(countries.name));
}

export async function getDestinations() {
  const rows = await db
    .select({
      id: destinations.id,
      name: destinations.name,
      description: destinations.description,
      imageUrl: destinations.imageUrl,
      countryId: destinations.countryId,
      countryCode: countries.code,
      countryName: countries.name,
      flag: countries.flag,
    })
    .from(destinations)
    .innerJoin(countries, eq(destinations.countryId, countries.id))
    .orderBy(asc(destinations.name));
  return rows;
}

/* ---------------------------------------------------------------- */
/* Formalités                                                        */
/* ---------------------------------------------------------------- */

export async function getRequirements(params: {
  nationalityCode: string;
  destinationCodes: string[];
  duration: StayDuration;
  purpose?: string;
}) {
  const natRows = await db
    .select({
      id: nationalities.id,
      name: nationalities.name,
      countryCode: countries.code,
      countryName: countries.name,
      flag: countries.flag,
    })
    .from(nationalities)
    .innerJoin(countries, eq(nationalities.countryId, countries.id))
    .where(eq(countries.code, params.nationalityCode))
    .limit(1);

  if (natRows.length === 0) return null;
  const nationality = natRows[0];

  const destRows = await db
    .select({ id: countries.id, name: countries.name, code: countries.code, flag: countries.flag })
    .from(countries)
    .where(inArray(countries.code, params.destinationCodes));

  const results = await Promise.all(
    destRows.map(async (dest) => {
      let row = await db.query.travelRequirements.findFirst({
        where: and(
          eq(travelRequirements.nationalityId, nationality.id),
          eq(travelRequirements.destinationCountryId, dest.id),
          eq(travelRequirements.stayDuration, params.duration),
          eq(travelRequirements.purpose, params.purpose ?? "tourisme")
        ),
      });
      if (!row) {
        // Repli : règle « tourisme » de la même durée, sinon première règle disponible.
        row = await db.query.travelRequirements.findFirst({
          where: and(
            eq(travelRequirements.nationalityId, nationality.id),
            eq(travelRequirements.destinationCountryId, dest.id),
            eq(travelRequirements.stayDuration, params.duration)
          ),
        });
      }
      return { destination: dest, requirement: row ?? null };
    })
  );

  return { nationality, results };
}

/* ---------------------------------------------------------------- */
/* Frontières                                                        */
/* ---------------------------------------------------------------- */

export async function getBorderPoints() {
  return db.select().from(borderPoints).orderBy(asc(borderPoints.id));
}

/* ---------------------------------------------------------------- */
/* Transport                                                         */
/* ---------------------------------------------------------------- */

export async function getTransportRoutes(type?: string) {
  return db
    .select()
    .from(transportRoutes)
    .where(type ? eq(transportRoutes.type, type as never) : undefined)
    .orderBy(asc(transportRoutes.id));
}

/* ---------------------------------------------------------------- */
/* Hébergements                                                      */
/* ---------------------------------------------------------------- */

export async function getAccommodations(country?: string) {
  return db
    .select()
    .from(accommodations)
    .where(country ? eq(accommodations.country, country) : undefined)
    .orderBy(desc(accommodations.verified), asc(accommodations.id));
}

/* ---------------------------------------------------------------- */
/* Prestations                                                       */
/* ---------------------------------------------------------------- */

export async function getTourismServices(category?: string) {
  return db
    .select()
    .from(tourismServices)
    .where(category ? eq(tourismServices.category, category) : undefined)
    .orderBy(desc(tourismServices.verified), asc(tourismServices.id));
}

export async function getPriceInformation() {
  return db
    .select({
      id: priceInformation.id,
      price: priceInformation.price,
      currency: priceInformation.currency,
      included: priceInformation.included,
      excluded: priceInformation.excluded,
      verifiedAt: priceInformation.verifiedAt,
      source: priceInformation.source,
      serviceName: tourismServices.name,
      serviceCity: tourismServices.city,
      serviceCountry: tourismServices.country,
      serviceCategory: tourismServices.category,
    })
    .from(priceInformation)
    .innerJoin(tourismServices, eq(priceInformation.serviceId, tourismServices.id))
    .orderBy(desc(priceInformation.verifiedAt));
}

/* ---------------------------------------------------------------- */
/* Alertes & mises à jour                                            */
/* ---------------------------------------------------------------- */

export async function getAlerts(onlyActive = true) {
  const rows = await db
    .select({
      id: alerts.id,
      title: alerts.title,
      content: alerts.content,
      severity: alerts.severity,
      country: alerts.country,
      location: alerts.location,
      active: alerts.active,
      createdAt: alerts.createdAt,
      expiresAt: alerts.expiresAt,
      author: users.name,
    })
    .from(alerts)
    .leftJoin(users, eq(alerts.createdBy, users.id))
    .where(onlyActive ? eq(alerts.active, true) : undefined)
    .orderBy(desc(alerts.createdAt));
  return rows;
}

export async function getUpdates(limit = 20) {
  return db
    .select({
      id: updates.id,
      title: updates.title,
      content: updates.content,
      category: updates.category,
      country: updates.country,
      createdAt: updates.createdAt,
      author: users.name,
    })
    .from(updates)
    .leftJoin(users, eq(updates.createdBy, users.id))
    .orderBy(desc(updates.createdAt))
    .limit(limit);
}

/* ---------------------------------------------------------------- */
/* Statistiques admin                                                */
/* ---------------------------------------------------------------- */

export async function getAdminStats() {
  const [userCount, reqCount, accCount, svcCount, borderCount, alertCount, activeAlertCount] =
    await Promise.all([
      db.select({ c: sql<number>`count(*)::int` }).from(users),
      db.select({ c: sql<number>`count(*)::int` }).from(travelRequirements),
      db.select({ c: sql<number>`count(*)::int` }).from(accommodations),
      db.select({ c: sql<number>`count(*)::int` }).from(tourismServices),
      db.select({ c: sql<number>`count(*)::int` }).from(borderPoints),
      db.select({ c: sql<number>`count(*)::int` }).from(alerts),
      db
        .select({ c: sql<number>`count(*)::int` })
        .from(alerts)
        .where(
          and(
            eq(alerts.active, true),
            or(isNull(alerts.expiresAt), gte(alerts.expiresAt, new Date()))
          )
        ),
    ]);

  return {
    users: userCount[0]?.c ?? 0,
    requirements: reqCount[0]?.c ?? 0,
    accommodations: accCount[0]?.c ?? 0,
    services: svcCount[0]?.c ?? 0,
    borders: borderCount[0]?.c ?? 0,
    alerts: alertCount[0]?.c ?? 0,
    activeAlerts: activeAlertCount[0]?.c ?? 0,
  };
}

export async function getLatestBorderUpdate() {
  const row = await db
    .select({ updatedAt: borderPoints.updatedAt })
    .from(borderPoints)
    .orderBy(desc(borderPoints.updatedAt))
    .limit(1);
  return row[0]?.updatedAt ?? null;
}
