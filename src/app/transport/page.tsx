import Link from "next/link";
import { getTransportRoutes } from "@/lib/data";
import { Badge, Card, NoticeBox, PageHeader, StatusDot } from "@/components/ui";
import { cn, formatPrice, metaOf, ROUTE_STATUS_META, TRANSPORT_TYPE_META, timeAgo } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function TransportPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const typeParam = typeof sp.type === "string" ? sp.type : null;
  const routes = await getTransportRoutes(typeParam ?? undefined);

  const tabs = [{ value: "", label: "Tout", emoji: "🧭" }, ...TRANSPORT_TYPE_META.map((t) => ({ value: t.value, label: t.label, emoji: t.emoji }))];

  return (
    <>
      <PageHeader
        eyebrow="Module 03 · Transport"
        title="Se déplacer"
        description="Route, bus, ferry et avion entre le Sénégal et la Gambie : horaires, opérateurs, durée et prix indicatifs — alimentés par les administrateurs transport."
      />

      <div className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        {/* Filtres */}
        <div className="mb-8 flex flex-wrap gap-2">
          {tabs.map((t) => (
            <Link
              key={t.value}
              href={t.value ? `/transport?type=${t.value}` : "/transport"}
              className={cn(
                "rounded-full px-4 py-2 text-sm font-bold transition-all",
                (typeParam ?? "") === t.value
                  ? "bg-forest-900 text-white shadow-soft"
                  : "border border-forest-900/12 bg-white text-forest-800 hover:border-forest-900/30"
              )}
            >
              {t.emoji} {t.label}
            </Link>
          ))}
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {routes.map((r) => {
            const meta = metaOf(ROUTE_STATUS_META, r.status);
            const typeMeta = TRANSPORT_TYPE_META.find((t) => t.value === r.type);
            return (
              <Card key={r.id} lift className="p-6">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="flex size-11 items-center justify-center rounded-xl bg-forest-50 text-xl ring-1 ring-forest-900/5">
                      {typeMeta?.emoji}
                    </span>
                    <div>
                      <p className="font-bold text-forest-950">
                        {r.origin} <span className="mx-1 text-gold-500">→</span> {r.destination}
                      </p>
                      <p className="text-xs font-semibold text-forest-600">{r.operator ?? "—"}</p>
                    </div>
                  </div>
                  <Badge className={meta.badgeClass}>
                    <StatusDot className={meta.dotClass} />
                    {meta.label}
                  </Badge>
                </div>

                <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                  <div>
                    <dt className="text-[11px] font-bold tracking-wide text-forest-500 uppercase">Départ</dt>
                    <dd className="mt-0.5 font-semibold text-forest-900">{r.departureTime ?? "—"}</dd>
                  </div>
                  <div>
                    <dt className="text-[11px] font-bold tracking-wide text-forest-500 uppercase">Arrivée</dt>
                    <dd className="mt-0.5 font-semibold text-forest-900">{r.arrivalTime ?? "—"}</dd>
                  </div>
                  <div>
                    <dt className="text-[11px] font-bold tracking-wide text-forest-500 uppercase">Durée</dt>
                    <dd className="mt-0.5 font-semibold text-forest-900">{r.duration ?? "—"}</dd>
                  </div>
                  <div>
                    <dt className="text-[11px] font-bold tracking-wide text-forest-500 uppercase">Prix indicatif</dt>
                    <dd className="mt-0.5 font-semibold text-gold-700">{formatPrice(r.indicativePrice)}</dd>
                  </div>
                </dl>

                <div className="mt-4 flex items-center justify-between border-t border-forest-900/6 pt-3">
                  <Link href="/prix" className="text-xs font-bold text-forest-800 hover:text-gold-600">
                    Comprendre ce prix →
                  </Link>
                  <p className="text-[11px] font-semibold text-forest-500">
                    🕓 Mis à jour {timeAgo(r.updatedAt)}
                  </p>
                </div>
              </Card>
            );
          })}
        </div>

        {routes.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-forest-900/15 bg-white/60 p-10 text-center text-sm text-forest-600">
            Aucune ligne pour cette catégorie.
          </p>
        ) : null}

        <div className="mt-8">
          <NoticeBox kind="demo">
            Horaires et tarifs indicatifs de démonstration — ils ne correspondent pas
            nécessairement aux services réels des opérateurs.
          </NoticeBox>
        </div>
      </div>
    </>
  );
}
