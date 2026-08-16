import Link from "next/link";
import {
  getBookableActivities,
  getBookableRestaurants,
  getBookableStays,
  getBookableTransport,
} from "@/lib/traveler-data";
import { createBookingAction } from "@/app/voyageur/actions";
import { Badge, Card, NoticeBox, PageHeader, VerifiedBadge } from "@/components/ui";
import { cn, formatPrice, BOOKING_CATEGORY_META, TRANSPORT_TYPE_META } from "@/lib/utils";
import type { BookingCategory } from "@/db/schema";

export const dynamic = "force-dynamic";

const CATEGORIES: BookingCategory[] = ["transport", "hebergement", "restauration", "activite"];

function BookingForm({
  category,
  itemId,
  itemLabel,
  itemLocation,
  providerName,
  unitPrice,
  quantityLabel,
  needsEndDate,
}: {
  category: BookingCategory;
  itemId: number;
  itemLabel: string;
  itemLocation?: string | null;
  providerName?: string | null;
  unitPrice: number;
  quantityLabel: string;
  needsEndDate?: boolean;
}) {
  return (
    <form action={createBookingAction} className="mt-4 flex flex-wrap items-end gap-2 border-t border-forest-900/8 pt-4">
      <input type="hidden" name="category" value={category} />
      <input type="hidden" name="itemId" value={itemId} />
      <input type="hidden" name="itemLabel" value={itemLabel} />
      <input type="hidden" name="itemLocation" value={itemLocation ?? ""} />
      <input type="hidden" name="providerName" value={providerName ?? ""} />
      <input type="hidden" name="unitPrice" value={unitPrice} />

      <label className="flex flex-col gap-1 text-xs font-semibold text-forest-700">
        Date {needsEndDate ? "d'arrivée" : ""}
        <input
          type="date"
          name="dateStart"
          required
          className="rounded-lg border border-forest-900/15 px-2.5 py-1.5 text-sm text-forest-950"
        />
      </label>

      {needsEndDate ? (
        <label className="flex flex-col gap-1 text-xs font-semibold text-forest-700">
          Date de départ
          <input
            type="date"
            name="dateEnd"
            className="rounded-lg border border-forest-900/15 px-2.5 py-1.5 text-sm text-forest-950"
          />
        </label>
      ) : null}

      <label className="flex flex-col gap-1 text-xs font-semibold text-forest-700">
        {quantityLabel}
        <input
          type="number"
          name="quantity"
          min={1}
          defaultValue={1}
          required
          className="w-20 rounded-lg border border-forest-900/15 px-2.5 py-1.5 text-sm text-forest-950"
        />
      </label>

      <button
        type="submit"
        className="ml-auto rounded-full bg-forest-900 px-5 py-2 text-sm font-bold text-white shadow-soft transition-all hover:bg-forest-800"
      >
        Réserver
      </button>
    </form>
  );
}

export default async function ReserverPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const catParam = typeof sp.cat === "string" ? sp.cat : "transport";
  const category = (CATEGORIES.includes(catParam as BookingCategory) ? catParam : "transport") as BookingCategory;

  return (
    <>
      <PageHeader
        eyebrow="Espace voyageur · Réserver"
        title="Réservez tout votre séjour"
        description="Transport, hébergement, restauration, activités : parcourez le catalogue et réservez directement, comme sur Booking ou UberEats."
      />

      <div className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <div className="mb-8 flex flex-wrap gap-2">
          {CATEGORIES.map((c) => {
            const meta = BOOKING_CATEGORY_META[c];
            return (
              <Link
                key={c}
                href={`/voyageur/reserver?cat=${c}`}
                className={cn(
                  "rounded-full px-4 py-2 text-sm font-bold transition-all",
                  category === c
                    ? "bg-forest-900 text-white shadow-soft"
                    : "border border-forest-900/12 bg-white text-forest-800 hover:border-forest-900/30"
                )}
              >
                {meta.emoji} {meta.label}
              </Link>
            );
          })}
        </div>

        <NoticeBox kind="demo" className="mb-8">
          Catalogue de démonstration : les fiches et prix proviennent des données de test du
          prototype. Chaque bouton « Réserver » crée une réservation réelle dans la base de
          démo — c&apos;est ce même mécanisme qui, demain, appellera les systèmes des acteurs du
          marché (hôtels, restaurants, opérateurs) rattachés à Teranga Pass.
        </NoticeBox>

        {category === "transport" ? <TransportCatalog /> : null}
        {category === "hebergement" ? <StaysCatalog /> : null}
        {category === "restauration" ? <RestaurantsCatalog /> : null}
        {category === "activite" ? <ActivitiesCatalog /> : null}
      </div>
    </>
  );
}

async function TransportCatalog() {
  const routes = await getBookableTransport();
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {routes.map((r) => {
        const typeMeta = TRANSPORT_TYPE_META.find((t) => t.value === r.type);
        return (
          <Card key={r.id} lift className="p-6">
            <div className="flex items-center gap-3">
              <span className="flex size-11 items-center justify-center rounded-xl bg-forest-50 text-xl ring-1 ring-forest-900/5">
                {typeMeta?.emoji}
              </span>
              <div>
                <p className="font-bold text-forest-950">
                  {r.origin} <span className="mx-1 text-gold-500">→</span> {r.destination}
                </p>
                <p className="text-xs text-forest-600">
                  {r.operator ?? "Opérateur non précisé"} {r.departureTime ? `· départ ${r.departureTime}` : ""}
                </p>
              </div>
              <p className="ml-auto font-display text-lg font-semibold text-forest-950">
                {formatPrice(r.indicativePrice)}
              </p>
            </div>
            <BookingForm
              category="transport"
              itemId={r.id}
              itemLabel={`${r.origin} → ${r.destination}`}
              itemLocation={r.origin}
              providerName={r.operator}
              unitPrice={r.indicativePrice ?? 0}
              quantityLabel="Billets"
            />
          </Card>
        );
      })}
      {routes.length === 0 ? <EmptyCatalog /> : null}
    </div>
  );
}

async function StaysCatalog() {
  const stays = await getBookableStays();
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {stays.map((s) => (
        <Card key={s.id} lift className="overflow-hidden">
          {s.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={s.imageUrl} alt="" className="h-40 w-full object-cover" />
          ) : null}
          <div className="p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-bold text-forest-950">{s.name}</p>
                <p className="text-xs text-forest-600">
                  {s.city}, {s.country} {s.category ? `· ${s.category}` : ""}
                </p>
              </div>
              <VerifiedBadge verified={s.verified} verifiedAt={s.verifiedAt} compact />
            </div>
            {s.description ? (
              <p className="mt-2 text-sm leading-relaxed text-forest-700/80">{s.description}</p>
            ) : null}
            <p className="mt-3 font-display text-lg font-semibold text-forest-950">
              {formatPrice(s.indicativePrice)} <span className="text-xs font-normal text-forest-600">/ nuit</span>
            </p>
            <BookingForm
              category="hebergement"
              itemId={s.id}
              itemLabel={s.name}
              itemLocation={`${s.city}, ${s.country}`}
              providerName={s.name}
              unitPrice={s.indicativePrice ?? 0}
              quantityLabel="Nuits"
              needsEndDate
            />
          </div>
        </Card>
      ))}
      {stays.length === 0 ? <EmptyCatalog /> : null}
    </div>
  );
}

async function RestaurantsCatalog() {
  const items = await getBookableRestaurants();
  return <ServiceCatalog items={items} category="restauration" quantityLabel="Couverts" />;
}

async function ActivitiesCatalog() {
  const items = await getBookableActivities();
  return <ServiceCatalog items={items} category="activite" quantityLabel="Participants" />;
}

async function ServiceCatalog({
  items,
  category,
  quantityLabel,
}: {
  items: Awaited<ReturnType<typeof getBookableRestaurants>>;
  category: BookingCategory;
  quantityLabel: string;
}) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {items.map((s) => (
        <Card key={s.id} lift className="overflow-hidden">
          {s.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={s.imageUrl} alt="" className="h-40 w-full object-cover" />
          ) : null}
          <div className="p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-bold text-forest-950">{s.name}</p>
                <p className="text-xs text-forest-600">
                  {s.city}, {s.country}
                </p>
              </div>
              <VerifiedBadge verified={s.verified} verifiedAt={s.verifiedAt} compact />
            </div>
            {s.description ? (
              <p className="mt-2 text-sm leading-relaxed text-forest-700/80">{s.description}</p>
            ) : null}
            <p className="mt-3 font-display text-lg font-semibold text-forest-950">
              {formatPrice(s.indicativePrice)} <span className="text-xs font-normal text-forest-600">/ personne</span>
            </p>
            <BookingForm
              category={category}
              itemId={s.id}
              itemLabel={s.name}
              itemLocation={`${s.city}, ${s.country}`}
              providerName={s.name}
              unitPrice={s.indicativePrice ?? 0}
              quantityLabel={quantityLabel}
            />
          </div>
        </Card>
      ))}
      {items.length === 0 ? <EmptyCatalog /> : null}
    </div>
  );
}

function EmptyCatalog() {
  return (
    <Card className="col-span-full p-8 text-center text-sm text-forest-600">
      Aucune fiche disponible pour cette catégorie pour le moment.
    </Card>
  );
}
