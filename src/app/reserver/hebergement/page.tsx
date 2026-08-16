import { StaySearchForm } from "@/components/search-forms";
import { Card, NoticeBox, PageHeader, VerifiedBadge } from "@/components/ui";
import { LOCATIONS, findLocation } from "@/lib/search-engine";
import { searchAccommodations } from "@/lib/traveler-data";
import { formatPrice } from "@/lib/utils";

function todayISO(offsetDays = 0) {
  return new Date(Date.now() + offsetDays * 86_400_000).toISOString().slice(0, 10);
}

export const dynamic = "force-dynamic";

export default async function HebergementSearchPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const locationCode = typeof sp.location === "string" ? sp.location : "SLY";
  const checkIn = typeof sp.checkIn === "string" && sp.checkIn ? sp.checkIn : todayISO(7);
  const checkOut = typeof sp.checkOut === "string" && sp.checkOut ? sp.checkOut : todayISO(10);
  const guests = typeof sp.guests === "string" ? Number(sp.guests) || 1 : 1;

  const loc = findLocation(locationCode);
  const { results, fallbackToCountry } = loc
    ? await searchAccommodations({ city: loc.name, country: loc.country, guests })
    : { results: [], fallbackToCountry: false };

  return (
    <>
      <PageHeader
        eyebrow="Moteur de recherche · Hébergement"
        title="Trouvez où dormir au Sénégal ou en Gambie"
        description="Hôtels, résidences, lodges : recherchez votre hébergement dans les deux pays du corridor."
      />

      <div className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <div className="mb-8">
          <StaySearchForm
            defaultLocation={locationCode}
            defaultCheckIn={checkIn}
            defaultCheckOut={checkOut}
            defaultGuests={guests}
          />
        </div>

        <NoticeBox kind="demo" className="mb-8">
          Ce moteur interroge le catalogue d&apos;hébergements déjà présent dans Teranga Pass
          (mêmes fiches que la page Hébergement). Les disponibilités par date sont simulées en
          attendant le raccordement aux moteurs de réservation réels des hôtels partenaires.
        </NoticeBox>

        {loc ? (
          <p className="mb-4 text-sm font-semibold text-forest-800">
            {results.length} établissement{results.length > 1 ? "s" : ""}{" "}
            {fallbackToCountry ? (
              <>
                en <span className="text-forest-950">{loc.country}</span> — aucune fiche à{" "}
                {loc.name} pour le moment
              </>
            ) : (
              <>
                à <span className="text-forest-950">{loc.name} ({loc.country})</span>
              </>
            )}{" "}
            · {checkIn} → {checkOut}
          </p>
        ) : null}

        <div className="grid gap-4 sm:grid-cols-2">
          {results.map((r) => (
            <Card key={r.id} lift className="overflow-hidden">
              {r.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={r.imageUrl} alt={r.name} className="h-44 w-full object-cover" />
              ) : null}
              <div className="p-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-bold text-forest-950">{r.name}</p>
                    <p className="text-xs text-forest-600">
                      {r.city}, {r.country === "SN" ? "Sénégal" : "Gambie"}
                      {r.category ? ` · ${r.category}` : ""}
                    </p>
                  </div>
                  <VerifiedBadge verified={r.verified} verifiedAt={r.verifiedAt} compact />
                </div>

                {r.description ? (
                  <p className="mt-2 text-sm leading-relaxed text-forest-700/80">{r.description}</p>
                ) : null}

                {r.services && r.services.length > 0 ? (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {r.services.map((s) => (
                      <span
                        key={s}
                        className="rounded-full bg-sand-50 px-2 py-0.5 text-[11px] text-forest-700 ring-1 ring-forest-900/5"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                ) : null}

                <div className="mt-4 flex items-center justify-between border-t border-forest-900/8 pt-4">
                  <p className="font-display text-lg font-semibold text-forest-950">
                    {formatPrice(r.indicativePrice)}{" "}
                    <span className="text-xs font-normal text-forest-600">/ nuit</span>
                  </p>
                  <a
                    href="/voyageur/reserver?cat=hebergement"
                    className="rounded-full bg-forest-900 px-5 py-2 text-sm font-bold text-white shadow-soft transition-all hover:bg-forest-800"
                  >
                    Réserver
                  </a>
                </div>
              </div>
            </Card>
          ))}
          {results.length === 0 ? (
            <Card className="col-span-full p-8 text-center text-sm text-forest-600">
              Aucun établissement trouvé pour cette destination.
            </Card>
          ) : null}
        </div>

        <div className="mt-10 flex flex-wrap gap-2 text-xs text-forest-500">
          <span className="font-semibold text-forest-700">Destinations couvertes :</span>
          {LOCATIONS.map((l) => (
            <span key={l.code} className="rounded-full bg-white px-2.5 py-1 ring-1 ring-forest-900/8">
              {l.name} ({l.country})
            </span>
          ))}
        </div>
      </div>
    </>
  );
}
