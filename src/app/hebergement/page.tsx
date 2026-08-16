import Link from "next/link";
import { getAccommodations } from "@/lib/data";
import { Card, NoticeBox, PageHeader, VerifiedBadge } from "@/components/ui";
import { cn, formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function HebergementPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const countryParam = typeof sp.country === "string" ? sp.country : null;
  const accoms = await getAccommodations(countryParam ?? undefined);

  const filters = [
    { value: "", label: "Tout", flag: "🌍" },
    { value: "SN", label: "Sénégal", flag: "🇸🇳" },
    { value: "GM", label: "Gambie", flag: "🇬🇲" },
  ];

  return (
    <>
      <PageHeader
        eyebrow="Module 05 · Hébergement"
        title="Où dormir ?"
        description="Hôtels et lodges enregistrés sur la plateforme, avec prix indicatifs par nuit, services et statut de vérification."
      />

      <div className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <div className="mb-8 flex flex-wrap gap-2">
          {filters.map((f) => (
            <Link
              key={f.value}
              href={f.value ? `/hebergement?country=${f.value}` : "/hebergement"}
              className={cn(
                "rounded-full px-4 py-2 text-sm font-bold transition-all",
                (countryParam ?? "") === f.value
                  ? "bg-forest-900 text-white shadow-soft"
                  : "border border-forest-900/12 bg-white text-forest-800 hover:border-forest-900/30"
              )}
            >
              {f.flag} {f.label}
            </Link>
          ))}
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {accoms.map((a) => (
            <Card key={a.id} lift className="overflow-hidden">
              <div className="relative h-44 overflow-hidden bg-forest-100">
                {a.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={a.imageUrl} alt={a.name} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center bg-pattern-diamond-light text-4xl">
                    🏨
                  </div>
                )}
                <span className="absolute top-3 left-3 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-forest-900 backdrop-blur">
                  {a.country === "SN" ? "🇸🇳" : "🇬🇲"} {a.city}
                </span>
              </div>
              <div className="p-5">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-display text-lg leading-tight font-semibold text-forest-950">
                    {a.name}
                  </h3>
                  {a.category ? (
                    <span className="shrink-0 rounded-full bg-gold-50 px-2.5 py-1 text-[11px] font-bold whitespace-nowrap text-gold-700 ring-1 ring-gold-200">
                      ⭐ {a.category}
                    </span>
                  ) : null}
                </div>
                <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-forest-700">
                  {a.description ?? "—"}
                </p>

                {a.services && a.services.length > 0 ? (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {a.services.map((s) => (
                      <span
                        key={s}
                        className="rounded-full bg-sand-100 px-2.5 py-1 text-[11px] font-semibold text-forest-800"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                ) : null}

                <div className="mt-4 flex items-end justify-between border-t border-forest-900/6 pt-4">
                  <div>
                    <p className="text-[11px] font-bold tracking-wide text-forest-500 uppercase">
                      À partir de
                    </p>
                    <p className="text-lg font-bold text-forest-950">
                      {formatPrice(a.indicativePrice)}
                      <span className="text-xs font-semibold text-forest-500"> / nuit</span>
                    </p>
                  </div>
                  <div className="text-right">
                    <VerifiedBadge verified={a.verified} verifiedAt={a.verifiedAt} compact />
                  </div>
                </div>

                {a.phone ? (
                  <p className="mt-3 text-xs font-semibold text-forest-600">📞 {a.phone}</p>
                ) : null}
              </div>
            </Card>
          ))}
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <NoticeBox kind="demo">
            Les établissements listés sont fictifs, créés comme données de démonstration dans la
            base de la plateforme. Aucune réservation réelle n&apos;est possible dans ce prototype.
          </NoticeBox>
          <NoticeBox kind="live">
            Chaque fiche est publiée et vérifiée par un administrateur tourisme. Le prestataire
            gère sa propre fiche (prix, services, coordonnées) depuis l&apos;espace administrateur.
          </NoticeBox>
        </div>
      </div>
    </>
  );
}
