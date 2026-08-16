import Link from "next/link";
import { getTourismServices } from "@/lib/data";
import { Badge, Card, NoticeBox, PageHeader, VerifiedBadge } from "@/components/ui";
import { cn, formatPrice, SERVICE_CATEGORY_META, SERVICE_CATEGORIES } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function ExplorerPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const catParam = typeof sp.cat === "string" && SERVICE_CATEGORIES.includes(sp.cat) ? sp.cat : null;
  const services = await getTourismServices(catParam ?? undefined);

  return (
    <>
      <PageHeader
        eyebrow="Module 06 · Prestations"
        title="Découvrez"
        description="Restaurants, hôtels, guides, activités, culture, transport et artisanat : des prestataires vérifiés, avec prix indicatifs et coordonnées."
      />

      <div className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        {/* Catégories */}
        <div className="mb-8 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-8">
          <Link
            href="/explorer"
            className={cn(
              "flex flex-col items-center gap-1 rounded-2xl border px-3 py-3 text-center transition-all",
              !catParam
                ? "border-forest-900 bg-forest-900 text-white shadow-soft"
                : "border-forest-900/12 bg-white text-forest-800 hover:border-forest-900/30"
            )}
          >
            <span className="text-xl">✨</span>
            <span className="text-[11px] font-bold">Toutes</span>
          </Link>
          {SERVICE_CATEGORIES.map((cat) => {
            const meta = SERVICE_CATEGORY_META[cat];
            const active = catParam === cat;
            return (
              <Link
                key={cat}
                href={`/explorer?cat=${cat}`}
                className={cn(
                  "flex flex-col items-center gap-1 rounded-2xl border px-3 py-3 text-center transition-all",
                  active
                    ? "border-forest-900 bg-forest-900 text-white shadow-soft"
                    : "border-forest-900/12 bg-white text-forest-800 hover:border-forest-900/30"
                )}
              >
                <span className="text-xl">{meta.emoji}</span>
                <span className="text-[11px] font-bold">{meta.label}</span>
              </Link>
            );
          })}
        </div>

        {/* Carte prix */}
        <Link
          href="/prix"
          className="card-lift mb-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-gold-400 px-6 py-5"
        >
          <div>
            <p className="text-xs font-bold tracking-[0.14em] text-forest-800 uppercase">
              Comprendre les prix
            </p>
            <p className="mt-1 font-display text-lg font-semibold text-forest-950">
              Prix indicatifs, inclus / non inclus, vérifiés et datés.
            </p>
          </div>
          <span className="rounded-full bg-forest-950 px-5 py-2.5 text-sm font-bold text-white">
            Voir les prix vérifiés →
          </span>
        </Link>

        {/* Liste */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s) => {
            const meta = SERVICE_CATEGORY_META[s.category];
            return (
              <Card key={s.id} lift className="overflow-hidden">
                <div className="relative h-36 overflow-hidden bg-forest-100">
                  {s.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={s.imageUrl} alt={s.name} className="h-full w-full object-cover" />
                  ) : (
                    <div className="bg-pattern-diamond-light flex h-full items-center justify-center text-4xl">
                      {meta?.emoji ?? "✨"}
                    </div>
                  )}
                  <span className="absolute top-3 left-3 rounded-full bg-white/90 px-3 py-1 text-[11px] font-bold text-forest-900 backdrop-blur">
                    {meta?.emoji} {meta?.label}
                  </span>
                  <span className="absolute top-3 right-3 rounded-full bg-white/90 px-3 py-1 text-[11px] font-bold text-forest-900 backdrop-blur">
                    {s.country === "SN" ? "🇸🇳" : "🇬🇲"} {s.city}
                  </span>
                </div>
                <div className="p-5">
                  <h3 className="font-display text-lg leading-tight font-semibold text-forest-950">
                    {s.name}
                  </h3>
                  <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-forest-700">
                    {s.description ?? "—"}
                  </p>
                  <div className="mt-4 flex items-end justify-between border-t border-forest-900/6 pt-4">
                    <div>
                      <p className="text-[11px] font-bold tracking-wide text-forest-500 uppercase">
                        Prix indicatif
                      </p>
                      <p className="text-base font-bold text-forest-950">
                        {s.indicativePrice != null && s.indicativePrice > 0
                          ? formatPrice(s.indicativePrice)
                          : "Prix libre"}
                      </p>
                    </div>
                    <VerifiedBadge verified={s.verified} verifiedAt={s.verifiedAt} compact />
                  </div>
                  {s.phone ? (
                    <p className="mt-3 text-xs font-semibold text-forest-600">📞 {s.phone}</p>
                  ) : null}
                </div>
              </Card>
            );
          })}
        </div>

        {services.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-forest-900/15 bg-white/60 p-10 text-center text-sm text-forest-600">
            Aucune prestation dans cette catégorie pour le moment.
          </p>
        ) : null}

        <div className="mt-8">
          <NoticeBox kind="demo">
            Prestataires fictifs créés comme données de démonstration. Le statut de vérification
            est géré par l&apos;administrateur tourisme ; chaque prestataire gère sa propre fiche.
          </NoticeBox>
        </div>
      </div>
    </>
  );
}
