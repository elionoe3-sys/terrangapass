import Link from "next/link";
import { notFound } from "next/navigation";
import { getAccommodations, getAlerts, getBorderPoints, getCountries, getRequirements, getTourismServices, getTransportRoutes } from "@/lib/data";
import { RequirementsPanel } from "@/components/requirements-panel";
import { Badge, Card, NoticeBox, PageHeader, StatusDot } from "@/components/ui";
import { cn, formatPrice, metaOf, BORDER_STATUS_META, timeAgo } from "@/lib/utils";
import { PLATFORM_COUNTRIES, STAY_DURATIONS, TRAVEL_PURPOSES, type StayDurationKey } from "@/lib/config";

export const dynamic = "force-dynamic";

type StepStatus = "ok" | "attention";

type Step = {
  emoji: string;
  title: string;
  status: StepStatus;
  statusLabel: string;
  detail: string;
  href?: string;
  cta?: string;
};

function computeSteps(ctx: {
  combined: boolean;
  visaRequired: boolean;
  borderOk: boolean;
  hasTransport: boolean;
  hasLodging: boolean;
  hasActivities: boolean;
}): Step[] {
  const steps: Step[] = [
    {
      emoji: "🛂",
      title: "Documents",
      status: "ok",
      statusLabel: "Prêt",
      detail: "Passeport valide requis — vérifiez la validité d'au moins 6 mois après votre arrivée.",
    },
    {
      emoji: "🛡️",
      title: "Visa",
      status: ctx.visaRequired ? "attention" : "ok",
      statusLabel: ctx.visaRequired ? "À vérifier" : "Aucune démarche",
      detail: ctx.visaRequired
        ? "Un visa est requis pour au moins une de vos destinations. Consultez le détail des formalités ci-dessous."
        : "Visa non requis pour vos destinations et votre durée de séjour.",
      href: "#formalites",
      cta: "Voir le détail",
    },
    {
      emoji: "🚗",
      title: "Transport",
      status: ctx.hasTransport ? "ok" : "attention",
      statusLabel: ctx.hasTransport ? "Options disponibles" : "À planifier",
      detail: ctx.hasTransport
        ? "Route, bus, ferry et avion : comparez les options entre vos destinations."
        : "Aucune ligne renseignée pour le moment.",
      href: "/transport",
      cta: "Choisir mon itinéraire",
    },
  ];

  if (ctx.combined) {
    steps.push({
      emoji: "🛃",
      title: "Frontière",
      status: ctx.borderOk ? "ok" : "attention",
      statusLabel: ctx.borderOk ? "Passage ouvert" : "Information",
      detail: ctx.borderOk
        ? "Les postes de Karang et d'Amdallai sont ouverts. Consultez les horaires et le statut en temps réel."
        : "Consultez le statut des postes avant de partir.",
      href: "/frontieres",
      cta: "Voir les passages",
    });
  }

  steps.push(
    {
      emoji: "🏨",
      title: "Hébergement",
      status: ctx.hasLodging ? "ok" : "attention",
      statusLabel: ctx.hasLodging ? "Établissements vérifiés" : "À prévoir",
      detail: ctx.hasLodging
        ? "Des établissements enregistrés et vérifiés sont disponibles sur votre itinéraire."
        : "Aucun établissement renseigné pour le moment.",
      href: "/hebergement",
      cta: "Réserver un établissement",
    },
    {
      emoji: "🏝️",
      title: "Séjour",
      status: ctx.hasActivities ? "ok" : "attention",
      statusLabel: ctx.hasActivities ? "Prêt à explorer" : "À construire",
      detail: ctx.hasActivities
        ? "Restaurants, guides, activités et culture : découvrez les prestataires vérifiés."
        : "Les activités seront bientôt disponibles.",
      href: "/explorer",
      cta: "Découvrir les activités",
    }
  );

  return steps;
}

export default async function ParcoursPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const destParam = typeof sp.dest === "string" ? sp.dest : "SN-GM";
  const destCodes = destParam
    .split("-")
    .filter((c) => (PLATFORM_COUNTRIES as readonly string[]).includes(c));
  if (destCodes.length === 0) notFound();

  const nationalityCode = typeof sp.nationality === "string" ? sp.nationality : "FR";
  const duration = (typeof sp.duration === "string" ? sp.duration : "w7_30") as StayDurationKey;
  const purpose = typeof sp.purpose === "string" ? sp.purpose : "tourisme";

  const [countries, reqData, borders, routes, accoms, services, alerts] = await Promise.all([
    getCountries(),
    getRequirements({ nationalityCode, destinationCodes: destCodes, duration, purpose }),
    getBorderPoints(),
    getTransportRoutes(),
    getAccommodations(),
    getTourismServices(),
    getAlerts(true),
  ]);

  const countryOf = (code: string) => countries.find((c) => c.code === code);
  const destNames = destCodes.map((c) => countryOf(c)).filter(Boolean);

  if (!reqData) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-6">
        <p className="text-5xl">🌍</p>
        <h1 className="mt-4 font-display text-2xl font-semibold">Nationalité introuvable</h1>
        <p className="mt-2 text-sm text-forest-700">
          Cette nationalité n&apos;est pas encore renseignée dans la base de démonstration.
        </p>
        <Link
          href="/formalites"
          className="mt-6 inline-block rounded-full bg-forest-900 px-6 py-3 text-sm font-bold text-white"
        >
          Retour aux formalités
        </Link>
      </div>
    );
  }

  const durationLabel = STAY_DURATIONS.find((d) => d.key === duration)?.label ?? duration;
  const purposeLabel = TRAVEL_PURPOSES.find((p) => p.key === purpose)?.label ?? purpose;

  const combined = destCodes.length > 1;
  const visaRequired = reqData.results.some((r) => r.requirement?.visaRequired);
  const borderOk = borders.every(
    (b) => (b.status === "open" && b.countryFrom !== "GM") || b.status !== "closed"
  );
  const hasTransport = routes.length > 0;
  const hasLodging = accoms.some((a) => destCodes.includes(a.country) && a.verified);
  const hasActivities = services.some((s) => destCodes.includes(s.country));

  const steps = computeSteps({ combined, visaRequired, borderOk, hasTransport, hasLodging, hasActivities });
  const score = steps.reduce((acc, s) => acc + (s.status === "ok" ? 2 : 1), 0);
  const progress = Math.round((score / (steps.length * 2)) * 100 / 5) * 5;

  const relevantAlerts = alerts
    .filter((a) => !a.country || destCodes.includes(a.country))
    .slice(0, 3);

  return (
    <>
      <PageHeader
        eyebrow="Mon parcours"
        title={`${destNames.map((d) => `${d?.flag} ${d?.name}`).join(" → ")}`}
        description={`${reqData.nationality.flag} Voyageur ${reqData.nationality.name} · ${durationLabel} · Motif : ${purposeLabel.toLowerCase()}`}
      />

      <div className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        {/* Barre de progression */}
        <Card className="p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-bold text-forest-950">
              Votre parcours&nbsp;: <span className="text-forest-600">{progress}&nbsp;% préparé</span>
            </p>
            <p className="text-xs text-forest-600">
              {steps.filter((s) => s.status === "ok").length} étape{steps.filter((s) => s.status === "ok").length > 1 ? "s" : ""} validée{steps.filter((s) => s.status === "ok").length > 1 ? "s" : ""} sur {steps.length}
            </p>
          </div>
          <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-forest-900/8">
            <div
              className="progress-fill h-full rounded-full bg-gradient-to-r from-forest-700 via-forest-500 to-gold-400"
              style={{ width: `${progress}%` }}
            />
          </div>
        </Card>

        <div className="mt-8 grid gap-8 lg:grid-cols-[1.15fr_1fr]">
          {/* Timeline */}
          <div>
            <h2 className="mb-4 font-display text-xl font-semibold text-forest-950">
              Les étapes de votre voyage
            </h2>
            <ol className="relative space-y-4 border-l-2 border-forest-900/10 pl-6">
              {steps.map((step, i) => (
                <li key={step.title} className="relative">
                  <span
                    className={cn(
                      "absolute -left-[35px] flex size-7 items-center justify-center rounded-full text-sm ring-4 ring-sand-50",
                      step.status === "ok" ? "bg-emerald-500" : "bg-amber-400"
                    )}
                    aria-hidden="true"
                  >
                    {step.status === "ok" ? "✓" : "!"}
                  </span>
                  <Card className="p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="flex items-center gap-2 font-bold text-forest-950">
                        <span className="text-lg">{step.emoji}</span>
                        <span className="text-xs font-bold text-forest-400">
                          Étape {i + 1} —
                        </span>
                        {step.title}
                      </p>
                      <Badge
                        className={
                          step.status === "ok"
                            ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
                            : "bg-amber-50 text-amber-800 ring-amber-200"
                        }
                      >
                        <StatusDot className={step.status === "ok" ? "bg-emerald-500" : "bg-amber-500"} />
                        {step.statusLabel}
                      </Badge>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-forest-700">{step.detail}</p>
                    {step.href ? (
                      <Link
                        href={step.href}
                        className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-forest-900 transition-colors hover:text-gold-600"
                      >
                        {step.cta} →
                      </Link>
                    ) : null}
                  </Card>
                </li>
              ))}
            </ol>
          </div>

          {/* Colonne latérale */}
          <div className="space-y-5">
            <Card className="overflow-hidden">
              <div className="border-b border-forest-900/6 bg-forest-950 px-5 py-3.5">
                <p className="text-sm font-bold text-white">📡 Informations en direct</p>
              </div>
              <div className="divide-y divide-forest-900/6">
                {relevantAlerts.length > 0 ? (
                  relevantAlerts.map((a) => (
                    <Link key={a.id} href="/alertes" className="block px-5 py-3.5 hover:bg-sand-50">
                      <p className="flex items-center gap-2 text-sm font-bold text-forest-950">
                        <StatusDot
                          className={cn(
                            a.severity === "urgent"
                              ? "bg-red-500"
                              : a.severity === "warning"
                                ? "bg-amber-500"
                                : "bg-emerald-500"
                          )}
                        />
                        {a.title}
                      </p>
                      <p className="mt-0.5 text-xs text-forest-600">
                        {a.location} · {timeAgo(a.createdAt)}
                      </p>
                    </Link>
                  ))
                ) : (
                  <p className="px-5 py-4 text-sm text-forest-600">Aucune alerte active.</p>
                )}
              </div>
            </Card>

            <Card className="p-5">
              <p className="text-sm font-bold text-forest-950">🛃 Statut des frontières</p>
              {combined ? (
                <ul className="mt-3 space-y-2.5">
                  {borders.slice(0, 3).map((b) => {
                    const meta = metaOf(BORDER_STATUS_META, b.status);
                    return (
                      <li key={b.id} className="flex items-center justify-between text-sm">
                        <span className="flex items-center gap-2 font-semibold text-forest-800">
                          {b.countryFrom === "SN" ? "🇸🇳" : "🇬🇲"} {b.name}
                        </span>
                        <span className="flex items-center gap-1.5 text-xs font-bold text-forest-600">
                          <StatusDot className={meta.dotClass} />
                          {meta.label}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="mt-2 text-sm text-forest-600">
                  Pas de passage frontalier pour un séjour dans un seul pays.
                </p>
              )}
              <Link
                href="/frontieres"
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-forest-900 hover:text-gold-600"
              >
                Tous les passages →
              </Link>
            </Card>

            <NoticeBox kind="demo">
              Les pourcentages de préparation sont indicatifs et calculés à partir des données de
              démonstration de la plateforme.
            </NoticeBox>
          </div>
        </div>

        {/* Formalités détaillées */}
        <div id="formalites" className="mt-12 scroll-mt-24">
          <h2 className="mb-4 font-display text-xl font-semibold text-forest-950">
            Vos formalités détaillées
          </h2>
          <RequirementsPanel
            data={reqData}
            durationLabel={durationLabel}
            purposeLabel={purposeLabel}
          />
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/formalites"
              className="rounded-full border border-forest-900/15 px-5 py-2.5 text-sm font-bold text-forest-900 hover:bg-forest-900/5"
            >
              Modifier ma recherche
            </Link>
            <Link
              href="/frontieres"
              className="rounded-full border border-forest-900/15 px-5 py-2.5 text-sm font-bold text-forest-900 hover:bg-forest-900/5"
            >
              Voir les frontières
            </Link>
            <Link
              href="/transport"
              className="rounded-full border border-forest-900/15 px-5 py-2.5 text-sm font-bold text-forest-900 hover:bg-forest-900/5"
            >
              Options de transport ({routes.length})
            </Link>
            <Link
              href="/hebergement"
              className="rounded-full border border-forest-900/15 px-5 py-2.5 text-sm font-bold text-forest-900 hover:bg-forest-900/5"
            >
              Hébergements vérifiés ({accoms.filter((a) => a.verified).length})
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
