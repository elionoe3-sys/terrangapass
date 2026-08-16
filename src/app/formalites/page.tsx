import Link from "next/link";
import { getCountries, getRequirements } from "@/lib/data";
import { JourneyForm } from "@/components/journey-form";
import { RequirementsPanel } from "@/components/requirements-panel";
import { NoticeBox, PageHeader } from "@/components/ui";
import { PLATFORM_COUNTRIES, STAY_DURATIONS, TRAVEL_PURPOSES, type StayDurationKey } from "@/lib/config";

export const dynamic = "force-dynamic";

export default async function FormalitesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const destParam = typeof sp.dest === "string" ? sp.dest : null;
  const nationalityParam = typeof sp.nationality === "string" ? sp.nationality : null;
  const durationParam = typeof sp.duration === "string" ? sp.duration : null;
  const purposeParam = typeof sp.purpose === "string" ? sp.purpose : null;
  const hasQuery = destParam !== null && nationalityParam !== null;

  const countries = await getCountries();

  let content = null;
  if (hasQuery && destParam && nationalityParam) {
    const destCodes = destParam
      .split("-")
      .filter((c: string) => (PLATFORM_COUNTRIES as readonly string[]).includes(c));
    const nationality = nationalityParam;
    const duration = (durationParam ?? "w7_30") as StayDurationKey;
    const purpose = purposeParam ?? "tourisme";

    const reqData =
      destCodes.length > 0
        ? await getRequirements({ nationalityCode: nationality, destinationCodes: destCodes, duration, purpose })
        : null;

    const durationLabel = STAY_DURATIONS.find((d) => d.key === duration)?.label ?? duration;
    const purposeLabel = TRAVEL_PURPOSES.find((p) => p.key === purpose)?.label ?? purpose;

    content = reqData ? (
      <RequirementsPanel data={reqData} durationLabel={durationLabel} purposeLabel={purposeLabel} />
    ) : (
      <NoticeBox kind="legal">
        Aucune règle renseignée pour cette combinaison dans la base de démonstration. Vérifiez les
        exigences officielles avant votre voyage.
      </NoticeBox>
    );
  }

  return (
    <>
      <PageHeader
        eyebrow="Module 01 · Données structurées"
        title="Formalités touristiques"
        description="Passeport, visa, durée autorisée et documents complémentaires : les règles sont lues dans la base de données de la plateforme — aucune règle n'est codée en dur dans l'interface."
      />

      <div className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-[420px_1fr] lg:items-start">
          <div className="lg:sticky lg:top-24">
            <JourneyForm
              countries={countries}
              withPurpose
              submitTo="/formalites"
              ctaLabel="Afficher mes formalités"
              defaultDestination={destParam ?? undefined}
              defaultNationality={nationalityParam ?? undefined}
              defaultDuration={(durationParam as StayDurationKey | undefined) ?? undefined}
            />
            <div className="mt-4">
              <NoticeBox kind="demo">
                Les règles affichées sont des données de démonstration. Dans la version de
                production, elles seront publiées par des administrations partenaires après
                vérification officielle.
              </NoticeBox>
            </div>
          </div>

          <div className="min-w-0">
            {content ? (
              content
            ) : (
              <div className="rounded-3xl border border-dashed border-forest-900/15 bg-white/60 p-10 text-center">
                <p className="text-4xl">🛂</p>
                <p className="mt-3 font-display text-lg font-semibold text-forest-950">
                  Votre résultat s&apos;affichera ici
                </p>
                <p className="mx-auto mt-2 max-w-sm text-sm text-forest-600">
                  Sélectionnez votre pays d&apos;origine, votre destination, la durée du séjour et le
                  motif du voyage pour consulter les règles enregistrées.
                </p>
                <Link
                  href="/parcours"
                  className="mt-6 inline-block rounded-full bg-forest-900 px-6 py-3 text-sm font-bold text-white"
                >
                  Ou générez un parcours complet →
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
