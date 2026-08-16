import { asc, desc, eq } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import * as s from "@/db/schema";
import { ADMIN_RESOURCES, canRead, canWrite, getSession, type AdminResource } from "@/lib/auth";
import { ADMIN_RESOURCE_CONFIGS } from "@/lib/admin-config";

export const dynamic = "force-dynamic";

const DEMO_SOURCE = "Données de démonstration — non officielles";

async function logUpdate(title: string, content: string, category: string, userId: number) {
  await db.insert(s.updates).values({
    title,
    content,
    category,
    source: "Espace administrateur",
    createdBy: userId,
  });
}

function forbidden() {
  return Response.json({ ok: false, error: "Accès refusé pour votre rôle." }, { status: 403 });
}

function bad(msg: string) {
  return Response.json({ ok: false, error: msg }, { status: 400 });
}

/* ------------------------------------------------------------------ */
/* GET — lecture                                                       */
/* ------------------------------------------------------------------ */

async function readRows(resource: AdminResource, sessionEmail?: string, role?: string) {
  switch (resource) {
    case "formalites": {
      const natCountries = alias(s.countries, "nc");
      const destCountries = alias(s.countries, "dc");
      const rows = await db
        .select({
          id: s.travelRequirements.id,
          stayDuration: s.travelRequirements.stayDuration,
          purpose: s.travelRequirements.purpose,
          visaRequired: s.travelRequirements.visaRequired,
          passportRequired: s.travelRequirements.passportRequired,
          authorizedDuration: s.travelRequirements.authorizedDuration,
          requiredDocuments: s.travelRequirements.requiredDocuments,
          additionalInformation: s.travelRequirements.additionalInformation,
          source: s.travelRequirements.source,
          status: s.travelRequirements.status,
          verifiedAt: s.travelRequirements.verifiedAt,
          nationality: s.nationalities.name,
          nationalityCode: natCountries.code,
          destination: destCountries.name,
          destinationCode: destCountries.code,
        })
        .from(s.travelRequirements)
        .innerJoin(s.nationalities, eq(s.travelRequirements.nationalityId, s.nationalities.id))
        .innerJoin(natCountries, eq(s.nationalities.countryId, natCountries.id))
        .innerJoin(destCountries, eq(s.travelRequirements.destinationCountryId, destCountries.id))
        .orderBy(asc(s.travelRequirements.id));
      return rows.map((r) => ({
        id: r.id,
        nationality: r.nationality,
        nationality_code: r.nationalityCode,
        destination: r.destination,
        destination_code: r.destinationCode,
        stay_duration: r.stayDuration,
        purpose: r.purpose,
        visa_required: r.visaRequired,
        passport_required: r.passportRequired,
        authorized_duration: r.authorizedDuration,
        required_documents: r.requiredDocuments,
        additional_information: r.additionalInformation,
        status: r.status,
        source: r.source,
        verified_at: r.verifiedAt,
      }));
    }
    case "frontieres": {
      const rows = await db.select().from(s.borderPoints).orderBy(asc(s.borderPoints.id));
      return rows;
    }
    case "transport": {
      const rows = await db.select().from(s.transportRoutes).orderBy(asc(s.transportRoutes.id));
      return rows;
    }
    case "etablissements": {
      const rows = await db
        .select()
        .from(s.accommodations)
        .where(role === "prestataire" ? eq(s.accommodations.providerEmail, sessionEmail ?? "") : undefined)
        .orderBy(asc(s.accommodations.id));
      return rows.map((r) => ({
        id: r.id,
        name: r.name,
        country: r.country,
        city: r.city,
        category: r.category,
        description: r.description,
        indicative_price: r.indicativePrice,
        phone: r.phone,
        address: r.address,
        verified: r.verified,
        image_url: r.imageUrl,
        services: (r.services ?? []).join(", "),
        provider_email: r.providerEmail,
      }));
    }
    case "prestations": {
      const rows = await db
        .select()
        .from(s.tourismServices)
        .where(role === "prestataire" ? eq(s.tourismServices.providerEmail, sessionEmail ?? "") : undefined)
        .orderBy(asc(s.tourismServices.id));
      return rows.map((r) => ({
        id: r.id,
        name: r.name,
        category: r.category,
        country: r.country,
        city: r.city,
        description: r.description,
        indicative_price: r.indicativePrice,
        phone: r.phone,
        address: r.address,
        verified: r.verified,
        image_url: r.imageUrl,
        provider_email: r.providerEmail,
      }));
    }
    case "alertes": {
      const rows = await db
        .select({
          id: s.alerts.id,
          title: s.alerts.title,
          content: s.alerts.content,
          severity: s.alerts.severity,
          country: s.alerts.country,
          location: s.alerts.location,
          active: s.alerts.active,
          createdAt: s.alerts.createdAt,
          expiresAt: s.alerts.expiresAt,
          author: s.users.name,
        })
        .from(s.alerts)
        .leftJoin(s.users, eq(s.alerts.createdBy, s.users.id))
        .orderBy(asc(s.alerts.id));
      return rows.map((r) => ({
        id: r.id,
        title: r.title,
        content: r.content,
        severity: r.severity,
        country: r.country,
        location: r.location,
        active: r.active,
        created_at: r.createdAt,
        expires_at: r.expiresAt,
        author: r.author,
      }));
    }
    case "updates": {
      const rows = await db
        .select({
          id: s.updates.id,
          title: s.updates.title,
          content: s.updates.content,
          category: s.updates.category,
          country: s.updates.country,
          createdAt: s.updates.createdAt,
          author: s.users.name,
        })
        .from(s.updates)
        .leftJoin(s.users, eq(s.updates.createdBy, s.users.id))
        .orderBy(desc(s.updates.createdAt));
      return rows.map((r) => ({
        id: r.id,
        title: r.title,
        content: r.content,
        category: r.category,
        country: r.country,
        created_at: r.createdAt,
        author: r.author,
      }));
    }
  }
}

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ resource: string }> }
) {
  const { resource } = await params;
  if (!ADMIN_RESOURCES.includes(resource as AdminResource)) {
    return Response.json({ ok: false, error: "Ressource inconnue." }, { status: 404 });
  }
  const session = await getSession();
  if (!session) return forbidden();
  if (!canRead(session.role, resource as AdminResource)) return forbidden();

  const rows = await readRows(resource as AdminResource, session.email, session.role);
  return Response.json({ ok: true, rows });
}

/* ------------------------------------------------------------------ */
/* POST — création                                                     */
/* ------------------------------------------------------------------ */

async function resolveNationality(code: string) {
  const row = await db
    .select({ id: s.nationalities.id })
    .from(s.nationalities)
    .innerJoin(s.countries, eq(s.nationalities.countryId, s.countries.id))
    .where(eq(s.countries.code, code))
    .limit(1);
  return row[0]?.id ?? null;
}

async function resolveCountry(code: string) {
  const row = await db
    .select({ id: s.countries.id })
    .from(s.countries)
    .where(eq(s.countries.code, code))
    .limit(1);
  return row[0]?.id ?? null;
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ resource: string }> }
) {
  const { resource } = await params;
  if (!ADMIN_RESOURCES.includes(resource as AdminResource)) {
    return Response.json({ ok: false, error: "Ressource inconnue." }, { status: 404 });
  }
  const session = await getSession();
  if (!session) return forbidden();
  if (!canWrite(session.role, resource as AdminResource)) return forbidden();
  if (resource === "updates") return forbidden();

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return bad("Corps de requête invalide.");
  const cfg = ADMIN_RESOURCE_CONFIGS[resource as AdminResource];

  try {
    switch (resource) {
      case "formalites": {
        const natCode = String(body.nationality_code ?? "");
        const destCode = String(body.destination_code ?? "");
        const natId = await resolveNationality(natCode);
        const destId = await resolveCountry(destCode);
        if (!natId || !destId) return bad("Nationalité ou destination inconnue.");
        await db.insert(s.travelRequirements).values({
          nationalityId: natId,
          destinationCountryId: destId,
          stayDuration: (body.stay_duration ?? "w7_30") as s.StayDuration,
          purpose: String(body.purpose ?? "tourisme"),
          visaRequired: body.visa_required === true,
          passportRequired: body.passport_required !== false,
          authorizedDuration: body.authorized_duration ? String(body.authorized_duration) : null,
          requiredDocuments: body.required_documents ? String(body.required_documents) : null,
          additionalInformation: body.additional_information
            ? String(body.additional_information)
            : null,
          source: String(body.source ?? DEMO_SOURCE),
          verifiedAt: new Date(),
          status: String(body.status ?? "demo"),
        });
        break;
      }
      case "frontieres":
        await db.insert(s.borderPoints).values({
          name: String(body.name),
          countryFrom: String(body.country_from ?? "SN"),
          countryTo: String(body.country_to ?? "GM"),
          location: body.location ? String(body.location) : null,
          openingTime: body.opening_time ? String(body.opening_time) : null,
          closingTime: body.closing_time ? String(body.closing_time) : null,
          status: (body.status ?? "open") as s.BorderStatus,
          information: body.information ? String(body.information) : null,
          updatedAt: new Date(),
        });
        break;
      case "transport":
        await db.insert(s.transportRoutes).values({
          origin: String(body.origin),
          destination: String(body.destination),
          type: (body.type ?? "road") as s.TransportType,
          operator: body.operator ? String(body.operator) : null,
          departureTime: body.departure_time ? String(body.departure_time) : null,
          arrivalTime: body.arrival_time ? String(body.arrival_time) : null,
          duration: body.duration ? String(body.duration) : null,
          indicativePrice:
            body.indicative_price != null && body.indicative_price !== ""
              ? Number(body.indicative_price)
              : null,
          status: (body.status ?? "active") as s.RouteStatus,
          updatedAt: new Date(),
        });
        break;
      case "etablissements": {
        const isProvider = session.role === "prestataire";
        await db.insert(s.accommodations).values({
          name: String(body.name),
          country: String(body.country ?? "SN"),
          city: String(body.city),
          category: body.category ? String(body.category) : null,
          description: body.description ? String(body.description) : null,
          indicativePrice:
            body.indicative_price != null && body.indicative_price !== ""
              ? Number(body.indicative_price)
              : null,
          phone: body.phone ? String(body.phone) : null,
          address: body.address ? String(body.address) : null,
          verified: isProvider ? false : body.verified === true,
          imageUrl: body.image_url ? String(body.image_url) : null,
          services: body.services
            ? String(body.services)
                .split(",")
                .map((x) => x.trim())
                .filter(Boolean)
            : [],
          providerEmail: isProvider ? session.email : body.provider_email ? String(body.provider_email) : null,
        });
        break;
      }
      case "prestations": {
        const isProvider = session.role === "prestataire";
        await db.insert(s.tourismServices).values({
          name: String(body.name),
          category: String(body.category ?? "activities"),
          country: String(body.country ?? "SN"),
          city: String(body.city),
          description: body.description ? String(body.description) : null,
          indicativePrice:
            body.indicative_price != null && body.indicative_price !== ""
              ? Number(body.indicative_price)
              : null,
          phone: body.phone ? String(body.phone) : null,
          address: body.address ? String(body.address) : null,
          verified: isProvider ? false : body.verified === true,
          imageUrl: body.image_url ? String(body.image_url) : null,
          providerEmail: isProvider ? session.email : body.provider_email ? String(body.provider_email) : null,
        });
        break;
      }
      case "alertes":
        await db.insert(s.alerts).values({
          title: String(body.title),
          content: String(body.content),
          severity: (body.severity ?? "info") as s.AlertSeverity,
          country: body.country ? String(body.country) : null,
          location: body.location ? String(body.location) : null,
          active: body.active !== false,
          createdBy: session.id,
        });
        break;
    }

    await logUpdate(
      `« ${cfg.label} » : nouvelle fiche`,
      `${String(body[cfg.titleField] ?? "")} ajouté(e) par ${session.name}.`,
      cfg.label,
      session.id
    );
    revalidatePath("/", "layout");
    return Response.json({ ok: true });
  } catch (err) {
    console.error("Admin POST error:", err);
    return Response.json({ ok: false, error: "Erreur lors de l'enregistrement." }, { status: 500 });
  }
}

/* ------------------------------------------------------------------ */
/* PATCH — modification                                                */
/* ------------------------------------------------------------------ */

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ resource: string }> }
) {
  const { resource } = await params;
  if (!ADMIN_RESOURCES.includes(resource as AdminResource)) {
    return Response.json({ ok: false, error: "Ressource inconnue." }, { status: 404 });
  }
  const session = await getSession();
  if (!session) return forbidden();
  if (!canWrite(session.role, resource as AdminResource)) return forbidden();
  if (resource === "updates") return forbidden();

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || typeof body.id !== "number") return bad("Identifiant requis.");
  const id = body.id;
  const cfg = ADMIN_RESOURCE_CONFIGS[resource as AdminResource];

  // Un prestataire ne peut modifier que ses propres fiches.
  if (session.role === "prestataire" && (resource === "etablissements" || resource === "prestations")) {
    const table = resource === "etablissements" ? s.accommodations : s.tourismServices;
    const row = await db.select().from(table).where(eq(table.id, id)).limit(1);
    if (!row[0] || row[0].providerEmail !== session.email) return forbidden();
  }

  try {
    switch (resource) {
      case "formalites": {
        const natCode = body.nationality_code ? String(body.nationality_code) : null;
        const destCode = body.destination_code ? String(body.destination_code) : null;
        const natId = natCode ? await resolveNationality(natCode) : null;
        const destId = destCode ? await resolveCountry(destCode) : null;
        if (natCode && !natId) return bad("Nationalité inconnue.");
        if (destCode && !destId) return bad("Destination inconnue.");
        await db
          .update(s.travelRequirements)
          .set({
            ...(natId ? { nationalityId: natId } : {}),
            ...(destId ? { destinationCountryId: destId } : {}),
            stayDuration: (body.stay_duration ?? "w7_30") as s.StayDuration,
            purpose: String(body.purpose ?? "tourisme"),
            visaRequired: body.visa_required === true,
            passportRequired: body.passport_required !== false,
            authorizedDuration: body.authorized_duration ? String(body.authorized_duration) : null,
            requiredDocuments: body.required_documents ? String(body.required_documents) : null,
            additionalInformation: body.additional_information
              ? String(body.additional_information)
              : null,
            status: String(body.status ?? "demo"),
          })
          .where(eq(s.travelRequirements.id, id));
        break;
      }
      case "frontieres":
        await db
          .update(s.borderPoints)
          .set({
            name: String(body.name),
            countryFrom: String(body.country_from ?? "SN"),
            countryTo: String(body.country_to ?? "GM"),
            location: body.location ? String(body.location) : null,
            openingTime: body.opening_time ? String(body.opening_time) : null,
            closingTime: body.closing_time ? String(body.closing_time) : null,
            status: (body.status ?? "open") as s.BorderStatus,
            information: body.information ? String(body.information) : null,
            updatedAt: new Date(),
          })
          .where(eq(s.borderPoints.id, id));
        break;
      case "transport":
        await db
          .update(s.transportRoutes)
          .set({
            origin: String(body.origin),
            destination: String(body.destination),
            type: (body.type ?? "road") as s.TransportType,
            operator: body.operator ? String(body.operator) : null,
            departureTime: body.departure_time ? String(body.departure_time) : null,
            arrivalTime: body.arrival_time ? String(body.arrival_time) : null,
            duration: body.duration ? String(body.duration) : null,
            indicativePrice:
              body.indicative_price != null && body.indicative_price !== ""
                ? Number(body.indicative_price)
                : null,
            status: (body.status ?? "active") as s.RouteStatus,
            updatedAt: new Date(),
          })
          .where(eq(s.transportRoutes.id, id));
        break;
      case "etablissements": {
        await db
          .update(s.accommodations)
          .set({
            name: String(body.name),
            country: String(body.country ?? "SN"),
            city: String(body.city),
            category: body.category ? String(body.category) : null,
            description: body.description ? String(body.description) : null,
            indicativePrice:
              body.indicative_price != null && body.indicative_price !== ""
                ? Number(body.indicative_price)
                : null,
            phone: body.phone ? String(body.phone) : null,
            address: body.address ? String(body.address) : null,
            ...(session.role === "prestataire" ? {} : { verified: body.verified === true }),
            imageUrl: body.image_url ? String(body.image_url) : null,
            services: body.services
              ? String(body.services)
                  .split(",")
                  .map((x) => x.trim())
                  .filter(Boolean)
              : [],
          })
          .where(eq(s.accommodations.id, id));
        break;
      }
      case "prestations":
        await db
          .update(s.tourismServices)
          .set({
            name: String(body.name),
            category: String(body.category ?? "activities"),
            country: String(body.country ?? "SN"),
            city: String(body.city),
            description: body.description ? String(body.description) : null,
            indicativePrice:
              body.indicative_price != null && body.indicative_price !== ""
                ? Number(body.indicative_price)
                : null,
            phone: body.phone ? String(body.phone) : null,
            address: body.address ? String(body.address) : null,
            ...(session.role === "prestataire" ? {} : { verified: body.verified === true }),
            imageUrl: body.image_url ? String(body.image_url) : null,
          })
          .where(eq(s.tourismServices.id, id));
        break;
      case "alertes":
        await db
          .update(s.alerts)
          .set({
            title: String(body.title),
            content: String(body.content),
            severity: (body.severity ?? "info") as s.AlertSeverity,
            country: body.country ? String(body.country) : null,
            location: body.location ? String(body.location) : null,
            active: body.active !== false,
          })
          .where(eq(s.alerts.id, id));
        break;
    }

    await logUpdate(
      `« ${cfg.label} » : modification`,
      `${String(body[cfg.titleField] ?? "")} modifié(e) par ${session.name}.`,
      cfg.label,
      session.id
    );
    revalidatePath("/", "layout");
    return Response.json({ ok: true });
  } catch (err) {
    console.error("Admin PATCH error:", err);
    return Response.json({ ok: false, error: "Erreur lors de la modification." }, { status: 500 });
  }
}

/* ------------------------------------------------------------------ */
/* DELETE                                                              */
/* ------------------------------------------------------------------ */

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ resource: string }> }
) {
  const { resource } = await params;
  if (!ADMIN_RESOURCES.includes(resource as AdminResource)) {
    return Response.json({ ok: false, error: "Ressource inconnue." }, { status: 404 });
  }
  const session = await getSession();
  if (!session) return forbidden();
  if (session.role === "prestataire" || resource === "updates") return forbidden();
  if (!canWrite(session.role, resource as AdminResource)) return forbidden();

  const url = new URL(req.url);
  const id = Number(url.searchParams.get("id"));
  if (!Number.isInteger(id)) return bad("Identifiant requis.");

  const cfg = ADMIN_RESOURCE_CONFIGS[resource as AdminResource];
  try {
    switch (resource) {
      case "formalites":
        await db.delete(s.travelRequirements).where(eq(s.travelRequirements.id, id));
        break;
      case "frontieres":
        await db.delete(s.borderPoints).where(eq(s.borderPoints.id, id));
        break;
      case "transport":
        await db.delete(s.transportRoutes).where(eq(s.transportRoutes.id, id));
        break;
      case "etablissements":
        await db.delete(s.accommodations).where(eq(s.accommodations.id, id));
        break;
      case "prestations":
        await db.delete(s.tourismServices).where(eq(s.tourismServices.id, id));
        break;
      case "alertes":
        await db.delete(s.alerts).where(eq(s.alerts.id, id));
        break;
    }
    await logUpdate(
      `« ${cfg.label} » : suppression`,
      `Fiche #${id} supprimée par ${session.name}.`,
      cfg.label,
      session.id
    );
    revalidatePath("/", "layout");
    return Response.json({ ok: true });
  } catch (err) {
    console.error("Admin DELETE error:", err);
    return Response.json({ ok: false, error: "Erreur lors de la suppression." }, { status: 500 });
  }
}
