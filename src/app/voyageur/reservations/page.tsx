import { getDemoTraveler, getMyBookings } from "@/lib/traveler-data";
import { cancelBookingAction } from "@/app/voyageur/actions";
import { Badge, Card, NoticeBox, PageHeader, StatusDot } from "@/components/ui";
import { BOOKING_CATEGORY_META, BOOKING_STATUS_META, formatPrice, metaOf } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function ReservationsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const confirmed = typeof sp.confirmed === "string" ? sp.confirmed : null;
  const traveler = await getDemoTraveler();
  const bookings = traveler ? await getMyBookings(traveler.id) : [];

  return (
    <>
      <PageHeader
        eyebrow="Espace voyageur · Réservations"
        title="Mes réservations"
        description="Retrouvez toutes vos réservations de transport, hébergement, restauration et activités."
      />

      <div className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        {confirmed ? (
          <NoticeBox kind="live" className="mb-8">
            Réservation confirmée — référence <strong>{confirmed}</strong>.
          </NoticeBox>
        ) : null}

        {bookings.length === 0 ? (
          <Card className="p-8 text-center text-sm text-forest-600">
            Aucune réservation pour le moment. Direction{" "}
            <a href="/voyageur/reserver" className="font-bold text-forest-900 underline">
              la page réserver
            </a>{" "}
            pour commencer.
          </Card>
        ) : (
          <div className="grid gap-4">
            {bookings.map((b) => {
              const catMeta = BOOKING_CATEGORY_META[b.category];
              const statusMeta = metaOf(BOOKING_STATUS_META, b.status);
              return (
                <Card key={b.id} className="flex flex-wrap items-center gap-4 p-5">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-forest-50 text-xl ring-1 ring-forest-900/5">
                    {catMeta.emoji}
                  </span>
                  <div className="min-w-[200px] flex-1">
                    <p className="font-bold text-forest-950">{b.itemLabel}</p>
                    <p className="text-xs text-forest-600">
                      {catMeta.label} · {b.itemLocation ?? "—"} · Réf. {b.reference}
                    </p>
                    <p className="mt-1 text-xs text-forest-600">
                      {b.dateStart}
                      {b.dateEnd ? ` → ${b.dateEnd}` : ""} · Qté {b.quantity}
                    </p>
                  </div>
                  <p className="font-display text-lg font-semibold text-forest-950">
                    {formatPrice(b.totalPrice)}
                  </p>
                  <Badge className={statusMeta.badgeClass}>
                    <StatusDot className={statusMeta.dotClass} />
                    {statusMeta.label}
                  </Badge>
                  {b.status !== "annulee" ? (
                    <form action={cancelBookingAction}>
                      <input type="hidden" name="bookingId" value={b.id} />
                      <button
                        type="submit"
                        className="rounded-full border border-forest-900/15 px-4 py-1.5 text-xs font-bold text-forest-800 transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-700"
                      >
                        Annuler
                      </button>
                    </form>
                  ) : null}
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}
