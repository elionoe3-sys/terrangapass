import { TransportSearchForm } from "@/components/search-forms";
import { Card, NoticeBox, PageHeader } from "@/components/ui";
import {
  LOCATIONS,
  TRANSPORT_MODE_LABELS,
  findLocation,
  searchTransport,
  type TransportMode,
} from "@/lib/search-engine";
import { formatPrice } from "@/lib/utils";

const MODE_EMOJI: Record<TransportMode, string> = {
  bus: "🚌",
  taxi_partage: "🚕",
  ferry: "⛴️",
  vol_domestique: "✈️",
};

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

export default async function TransportSearchPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const origin = typeof sp.origin === "string" ? sp.origin : "DKR";
  const destination = typeof sp.destination === "string" ? sp.destination : "BJL";
  const date = typeof sp.date === "string" && sp.date ? sp.date : todayISO();
  const passengers = typeof sp.passengers === "string" ? Number(sp.passengers) || 1 : 1;

  const hasSearched = typeof sp.origin === "string" || typeof sp.destination === "string";
  const results = await searchTransport({ originCode: origin, destinationCode: destination, date, passengers });

  const originLoc = findLocation(origin);
  const destLoc = findLocation(destination);

  return (
    <>
      <PageHeader
        eyebrow="Moteur de recherche · Transport"
        title="Voyagez entre le Sénégal et la Gambie"
        description="Bus, taxis partagés, ferrys, vols domestiques : recherchez dans les deux sens, Sénégal ↔ Gambie."
      />

      <div className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <div className="mb-8">
          <TransportSearchForm
            defaultOrigin={origin}
            defaultDestination={destination}
            defaultDate={date}
            defaultPassengers={passengers}
          />
        </div>

        <NoticeBox kind="demo" className="mb-8">
          Moteur de recherche de démonstration : les trajets, horaires et prix affichés sont
          fictifs. Cette page est conçue pour être raccordée plus tard à l&apos;API réelle des
          opérateurs (bus, BRT, ferrys, compagnies aériennes régionales) sans changer
          l&apos;interface.
        </NoticeBox>

        {originLoc && destLoc ? (
          <p className="mb-4 text-sm font-semibold text-forest-800">
            {results.length} résultat{results.length > 1 ? "s" : ""} pour{" "}
            <span className="text-forest-950">
              {originLoc.name} → {destLoc.name}
            </span>{" "}
            le {date}
            {destLoc.country !== originLoc.country ? (
              <span className="ml-2 rounded-full bg-gold-50 px-2 py-0.5 text-xs font-bold text-gold-700 ring-1 ring-gold-200">
                Trajet transfrontalier
              </span>
            ) : null}
          </p>
        ) : null}

        <div className="grid gap-3">
          {results.map((r) => (
            <Card key={r.id} className="flex flex-wrap items-center gap-4 p-5">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-forest-50 text-xl ring-1 ring-forest-900/5">
                {MODE_EMOJI[r.mode]}
              </span>
              <div className="min-w-[180px] flex-1">
                <p className="font-bold text-forest-950">
                  {originLoc?.name} <span className="mx-1 text-gold-500">→</span> {destLoc?.name}
                </p>
                <p className="text-xs text-forest-600">
                  {r.operator} · {TRANSPORT_MODE_LABELS[r.mode]} · départ {r.departureTime}
                </p>
              </div>
              <div className="text-sm text-forest-700">
                <p>
                  {Math.floor(r.durationMinutes / 60)}h{String(r.durationMinutes % 60).padStart(2, "0")}
                </p>
                <p className="text-xs text-forest-500">{r.seatsLeft} places restantes</p>
              </div>
              <p className="font-display text-lg font-semibold text-forest-950">
                {formatPrice(r.price)}
              </p>
              <a
                href={`/voyageur/reserver?cat=transport`}
                className="rounded-full bg-forest-900 px-5 py-2 text-sm font-bold text-white shadow-soft transition-all hover:bg-forest-800"
              >
                Réserver
              </a>
            </Card>
          ))}
          {hasSearched && results.length === 0 ? (
            <Card className="p-8 text-center text-sm text-forest-600">
              Aucun trajet trouvé — essayez une autre origine ou destination.
            </Card>
          ) : null}
        </div>

        <div className="mt-10 flex flex-wrap gap-2 text-xs text-forest-500">
          <span className="font-semibold text-forest-700">Villes couvertes :</span>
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
