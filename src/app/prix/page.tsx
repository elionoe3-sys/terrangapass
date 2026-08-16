import { getPriceInformation } from "@/lib/data";
import { Badge, Card, NoticeBox, PageHeader } from "@/components/ui";
import { formatDateFr, formatPrice, SERVICE_CATEGORY_META } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function PrixPage() {
  const prices = await getPriceInformation();

  return (
    <>
      <PageHeader
        eyebrow="Module 07 · Transparence"
        title="Comprendre les prix"
        description="Plus de prix flous : chaque prestation affiche son prix indicatif, ce qui est inclus, ce qui ne l'est pas, et la date de dernière vérification — une donnée structurée dans la base de la plateforme."
      />

      <div className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {prices.map((p) => {
            const cat = SERVICE_CATEGORY_META[p.serviceCategory];
            return (
              <Card key={p.id} lift className="overflow-hidden">
                <div className="bg-pattern-diamond-dark bg-forest-950 px-6 py-5">
                  <p className="text-xs font-bold text-gold-300">
                    {cat?.emoji} {cat?.label} · {p.serviceCountry === "SN" ? "🇸🇳" : "🇬🇲"}{" "}
                    {p.serviceCity}
                  </p>
                  <h2 className="mt-1 font-display text-lg font-semibold text-white">
                    {p.serviceName}
                  </h2>
                  <p className="mt-3 text-sm font-bold text-gold-400">Prix indicatif</p>
                  <p className="font-display text-3xl font-semibold text-white">
                    {formatPrice(p.price)}
                  </p>
                </div>
                <div className="p-6">
                  <p className="text-[11px] font-bold tracking-wide text-forest-500 uppercase">
                    ✓ Inclus
                  </p>
                  <ul className="mt-2 space-y-1.5">
                    {(p.included ?? []).map((item) => (
                      <li key={item} className="flex items-start gap-2 text-sm text-forest-800">
                        <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-[10px] font-bold text-emerald-700">
                          ✓
                        </span>
                        {item}
                      </li>
                    ))}
                  </ul>

                  <p className="mt-4 text-[11px] font-bold tracking-wide text-forest-500 uppercase">
                    ✗ Non inclus
                  </p>
                  <ul className="mt-2 space-y-1.5">
                    {(p.excluded ?? []).map((item) => (
                      <li key={item} className="flex items-start gap-2 text-sm text-forest-700">
                        <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-forest-900/8 text-[10px] font-bold text-forest-500">
                          ✗
                        </span>
                        {item}
                      </li>
                    ))}
                  </ul>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-forest-900/6 pt-4">
                    <Badge className="bg-emerald-50 text-emerald-700 ring-emerald-200">
                      ✓ Prix vérifié le {p.verifiedAt ? formatDateFr(p.verifiedAt) : "—"}
                    </Badge>
                    <span className="text-[11px] font-semibold text-forest-500">
                      {p.source ?? "—"}
                    </span>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        <div className="mt-8 grid gap-4">
          <NoticeBox kind="demo">
            Les prix affichés sont des prix indicatifs de démonstration, stockés dans la base de la
            plateforme avec leur date de vérification. Ils ne constituent pas une offre commerciale.
          </NoticeBox>
          <NoticeBox kind="live">
            Dans la version de production, chaque prestataire met à jour ses prix depuis son espace
            dédié, puis un administrateur tourisme les vérifie et les publie — avec un horodatage
            visible pour le voyageur.
          </NoticeBox>
        </div>
      </div>
    </>
  );
}
