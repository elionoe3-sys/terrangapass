import { Card, Badge, NoticeBox, StatusDot } from "@/components/ui";
import { formatDateFr } from "@/lib/utils";
import { LEGAL_NOTICE } from "@/lib/config";
import type { getRequirements } from "@/lib/data";

type RequirementsResult = NonNullable<Awaited<ReturnType<typeof getRequirements>>>;

function Row({
  label,
  value,
  state,
}: {
  label: string;
  value: string;
  state: "ok" | "attention" | "neutral";
}) {
  const dot =
    state === "ok" ? "bg-emerald-500" : state === "attention" ? "bg-amber-500" : "bg-forest-300";
  return (
    <div className="flex items-start justify-between gap-4 border-b border-forest-900/6 py-3 last:border-0">
      <span className="text-sm font-medium text-forest-700">{label}</span>
      <span className="flex items-center gap-2 text-right text-sm font-bold text-forest-950">
        <StatusDot className={dot} />
        {value}
      </span>
    </div>
  );
}

export function RequirementsPanel({
  data,
  durationLabel,
  purposeLabel,
}: {
  data: RequirementsResult;
  durationLabel: string;
  purposeLabel: string;
}) {
  return (
    <section aria-label="Résultat des formalités" className="space-y-4">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <Badge className="bg-forest-900 text-white ring-forest-900">
          {data.nationality.flag} {data.nationality.name}
        </Badge>
        <Badge className="bg-white text-forest-700 ring-forest-900/15">Durée : {durationLabel}</Badge>
        <Badge className="bg-white text-forest-700 ring-forest-900/15">Motif : {purposeLabel}</Badge>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {data.results.map(({ destination, requirement }) => (
          <Card key={destination.code} className="overflow-hidden">
            <div className="flex items-center justify-between border-b border-forest-900/6 bg-forest-950 px-5 py-3.5">
              <p className="font-semibold text-white">
                {destination.flag} Entrée {destination.name}
              </p>
              {requirement ? (
                <Badge className="bg-white/10 text-sand-200 ring-white/20">
                  {requirement.status === "demo" ? "Donnée de démonstration" : "Publiée"}
                </Badge>
              ) : null}
            </div>
            <div className="px-5 py-2">
              {requirement ? (
                <>
                  <Row
                    label="Passeport"
                    value={requirement.passportRequired ? "Requis" : "Non requis"}
                    state={requirement.passportRequired ? "ok" : "attention"}
                  />
                  <Row
                    label="Visa"
                    value={requirement.visaRequired ? "Requis" : "Non requis"}
                    state={requirement.visaRequired ? "attention" : "ok"}
                  />
                  <Row
                    label="Durée autorisée"
                    value={requirement.authorizedDuration ?? "—"}
                    state="neutral"
                  />
                  <Row
                    label="Documents complémentaires"
                    value={requirement.requiredDocuments ?? "Aucun document supplémentaire renseigné."}
                    state="neutral"
                  />
                </>
              ) : (
                <p className="py-4 text-sm text-forest-700">
                  Aucune règle renseignée pour cette combinaison. Contactez votre consulat.
                </p>
              )}
            </div>
            {requirement?.additionalInformation ? (
              <div className="mx-5 mb-4 rounded-xl bg-sand-50 px-4 py-3 text-xs leading-relaxed text-forest-800">
                <span className="font-bold">Information complémentaire : </span>
                {requirement.additionalInformation}
              </div>
            ) : null}
            {requirement ? (
              <div className="mx-5 mb-4 flex flex-wrap items-center justify-between gap-2 text-[11px] text-forest-500">
                <span>Source : {requirement.source ?? "—"}</span>
                {requirement.verifiedAt ? (
                  <span>Vérifié le {formatDateFr(requirement.verifiedAt)}</span>
                ) : null}
              </div>
            ) : null}
          </Card>
        ))}
      </div>

      <NoticeBox kind="legal">
        <strong className="font-semibold">{LEGAL_NOTICE}</strong>{" "}
        Les règles sont stockées dans la base de données de la plateforme et peuvent être mises à
        jour par les administrations partenaires.
      </NoticeBox>
    </section>
  );
}
