import { getBorderPoints, getCountries } from "@/lib/data";
import { Badge, Card, NoticeBox, PageHeader, StatusDot } from "@/components/ui";
import { cn, metaOf, BORDER_STATUS_META, timeAgo } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function FrontieresPage() {
  const [borders, countries] = await Promise.all([getBorderPoints(), getCountries()]);
  const countryOf = (code: string) => countries.find((c) => c.code === code);
  const latest = borders.reduce<Date | null>(
    (acc, b) => (acc == null || b.updatedAt > acc ? b.updatedAt : acc),
    null
  );

  const karang = borders.find((b) => b.name === "Karang");
  const amdallai = borders.find((b) => b.name === "Amdallai");

  return (
    <>
      <PageHeader
        eyebrow="Module 04 · Frontières"
        title="Passages frontaliers"
        description="Statut, horaires et informations pratiques des postes entre le Sénégal et la Gambie — mis à jour par les administrateurs frontière."
      />

      <div className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        {/* Dernière mise à jour */}
        <div className="mb-8 flex flex-wrap items-center gap-3">
          <NoticeBox kind="live" className="flex-1 sm:flex-none">
            📡 Dernière mise à jour : informations mises à jour{" "}
            <strong>{latest ? timeAgo(latest) : "—"}</strong>.
          </NoticeBox>
          <Badge className="bg-white text-forest-600 ring-forest-900/15">
            ⏱️ Données lues dans la base de la plateforme
          </Badge>
        </div>

        {/* Représentation visuelle de l'itinéraire */}
        <Card className="mb-10 overflow-hidden">
          <div className="bg-pattern-diamond-dark bg-forest-950 px-6 py-8">
            <div className="mx-auto flex max-w-3xl flex-col items-center gap-2 sm:flex-row sm:justify-center sm:gap-0">
              <div className="rounded-2xl bg-white/10 px-6 py-4 text-center backdrop-blur">
                <p className="text-2xl">🇸🇳</p>
                <p className="mt-1 text-sm font-bold text-white">Sénégal</p>
                <p className="text-[11px] text-sand-200/70">Départ</p>
              </div>
              <ArrowDown className="mx-2 rotate-90 text-gold-400 sm:rotate-0" />
              <div className="rounded-2xl bg-gold-400 px-6 py-4 text-center shadow-lift">
                <p className="text-lg font-bold text-forest-950">Karang</p>
                <p className="text-[11px] font-semibold text-forest-800">
                  {karang?.status === "open" ? "🟢 Ouvert" : karang?.status === "info" ? "🟠 Information" : "🔴 Fermé"}
                </p>
              </div>
              <ArrowDown className="mx-2 rotate-90 text-gold-400 sm:rotate-0" />
              <div className="rounded-2xl bg-gold-400 px-6 py-4 text-center shadow-lift">
                <p className="text-lg font-bold text-forest-950">Amdallai</p>
                <p className="text-[11px] font-semibold text-forest-800">
                  {amdallai?.status === "open" ? "🟢 Ouvert" : amdallai?.status === "info" ? "🟠 Information" : "🔴 Fermé"}
                </p>
              </div>
              <ArrowDown className="mx-2 rotate-90 text-gold-400 sm:rotate-0" />
              <div className="rounded-2xl bg-white/10 px-6 py-4 text-center backdrop-blur">
                <p className="text-2xl">🇬🇲</p>
                <p className="mt-1 text-sm font-bold text-white">Gambie</p>
                <p className="text-[11px] text-sand-200/70">Arrivée</p>
              </div>
            </div>
          </div>
          <p className="px-6 py-4 text-center text-xs text-forest-600">
            Axe principal Dakar → Banjul (route Trans-Gambie). Carte interactive prévue dans une
            version ultérieure — le prototype n&apos;en dépend pas.
          </p>
        </Card>

        {/* Liste des postes */}
        <div className="grid gap-4 md:grid-cols-2">
          {borders.map((b) => {
            const meta = metaOf(BORDER_STATUS_META, b.status);
            return (
              <Card key={b.id} lift className="p-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-display text-lg font-semibold text-forest-950">{b.name}</p>
                    <p className="mt-0.5 text-sm font-semibold text-forest-600">
                      {countryOf(b.countryFrom)?.flag} {countryOf(b.countryFrom)?.name} →{" "}
                      {countryOf(b.countryTo)?.flag} {countryOf(b.countryTo)?.name}
                    </p>
                  </div>
                  <Badge className={meta.badgeClass}>
                    <StatusDot className={meta.dotClass} />
                    {meta.label}
                  </Badge>
                </div>

                <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                  <div>
                    <dt className="text-[11px] font-bold tracking-wide text-forest-500 uppercase">Horaires</dt>
                    <dd className="mt-0.5 font-semibold text-forest-900">
                      {b.openingTime ?? "—"} – {b.closingTime ?? "—"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] font-bold tracking-wide text-forest-500 uppercase">Type de passage</dt>
                    <dd className="mt-0.5 font-semibold text-forest-900">Routier</dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="text-[11px] font-bold tracking-wide text-forest-500 uppercase">Localisation</dt>
                    <dd className="mt-0.5 font-semibold text-forest-900">{b.location ?? "—"}</dd>
                  </div>
                </dl>

                <p className="mt-4 rounded-xl bg-sand-50 px-4 py-3 text-xs leading-relaxed text-forest-800">
                  {b.information ?? "—"}
                </p>

                <p className="mt-3 text-[11px] font-semibold text-forest-500">
                  🕓 Dernière mise à jour : {timeAgo(b.updatedAt)}
                </p>
              </Card>
            );
          })}
        </div>

        <div className="mt-8">
          <NoticeBox kind="demo">
            Les statuts, horaires et informations affichés sont des données de démonstration. En
            production, ils seront renseignés par les services frontaliers des deux pays via
            l&apos;espace administrateur dédié.
          </NoticeBox>
        </div>
      </div>
    </>
  );
}

function ArrowDown({ className }: { className?: string }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 22 22"
      fill="none"
      className={cn("shrink-0", className)}
      aria-hidden="true"
    >
      <path d="M2 11h16M13 5l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
