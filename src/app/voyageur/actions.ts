"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import {
  addPassToWallet,
  cancelBooking,
  createBooking,
  getDemoTraveler,
} from "@/lib/traveler-data";
import type { BookingCategory } from "@/db/schema";

async function requireDemoTraveler() {
  const traveler = await getDemoTraveler();
  if (!traveler) {
    throw new Error(
      "Aucun voyageur démo trouvé — exécutez `npm run db:seed` pour initialiser l'espace voyageur."
    );
  }
  return traveler;
}

export async function createBookingAction(formData: FormData) {
  const traveler = await requireDemoTraveler();

  const category = String(formData.get("category")) as BookingCategory;
  const itemId = Number(formData.get("itemId"));
  const itemLabel = String(formData.get("itemLabel"));
  const itemLocation = formData.get("itemLocation") ? String(formData.get("itemLocation")) : null;
  const providerName = formData.get("providerName") ? String(formData.get("providerName")) : null;
  const dateStart = String(formData.get("dateStart") || "");
  const dateEndRaw = formData.get("dateEnd");
  const dateEnd = dateEndRaw ? String(dateEndRaw) : null;
  const quantity = Math.max(1, Number(formData.get("quantity") || 1));
  const unitPrice = Number(formData.get("unitPrice") || 0);

  if (!dateStart) {
    throw new Error("Merci d'indiquer une date.");
  }

  const booking = await createBooking({
    travelerId: traveler.id,
    category,
    itemId,
    itemLabel,
    itemLocation,
    providerName,
    dateStart,
    dateEnd,
    quantity,
    unitPrice,
  });

  revalidatePath("/voyageur/reservations");
  revalidatePath("/voyageur");
  redirect(`/voyageur/reservations?confirmed=${booking.reference}`);
}

export async function cancelBookingAction(formData: FormData) {
  const traveler = await requireDemoTraveler();
  const bookingId = Number(formData.get("bookingId"));
  await cancelBooking(bookingId, traveler.id);
  revalidatePath("/voyageur/reservations");
}

export async function addPassAction(formData: FormData) {
  const traveler = await requireDemoTraveler();
  const catalogId = Number(formData.get("catalogId"));
  const trips = formData.get("tripsRemaining");

  await addPassToWallet({
    travelerId: traveler.id,
    catalogId,
    tripsRemaining: trips ? Number(trips) : null,
  });

  revalidatePath("/voyageur/portefeuille");
  redirect("/voyageur/portefeuille?added=1");
}

export async function linkExternalPassAction(formData: FormData) {
  const traveler = await requireDemoTraveler();
  const catalogId = Number(formData.get("catalogId"));
  const externalRef = String(formData.get("externalRef") || "").trim();

  if (!externalRef) {
    throw new Error("Merci de saisir le numéro ou l'identifiant de votre titre existant.");
  }

  await addPassToWallet({
    travelerId: traveler.id,
    catalogId,
    linkedExternalRef: externalRef,
  });

  revalidatePath("/voyageur/portefeuille");
  redirect("/voyageur/portefeuille?linked=1");
}
