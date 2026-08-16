import { AssistanceSelector } from "@/components/assistance-selector";
import { Badge, Card, NoticeBox, PageHeader, SectionLabel } from "@/components/ui";
import {
  COUNTRIES,
  getCityEmergencyData,
  getNationalNumbers,
  type CountryCode,
  type Contact,
  type HealthFacility,
} from "@/lib/emergency-data";
import { cn } from "@/lib/utils";

function isKnownPhone(tel?: string) {
  return !!tel && !tel.toLowerCase().includes("à préciser") && !tel.toLowerCase().includes("à confirmer") && !tel.toLowerCase().includes("à compléter");
}

function telHref(tel: string) {
  return `tel:${tel.replace(/[^\d+]/g, "")}`;
}

const HEALTH_TYPE_META: Record<string, { label: string; emoji: string }> = {
  hopital: { label: "Hôpital", emoji: "🏥" },
  clinique: { label: "Clinique", emoji: "⚕️" },
  dentiste: { label: "Dentiste", emoji: "🦷" },
  medecin_generaliste: { label: "Médecin généraliste", emoji: "🩺" },
};

function PhoneLine({ label, tel }: { label?: string; tel?: string }) {
  if (!tel) return null;
  return isKnownPhone(tel) ? (
    <a
      href={telHref(tel)}
      className="inline-flex items-center gap-1 font-mono text-sm font-semibold text-forest-900 hover:text-gold-600"
    >
      📞 {tel}
      {label ? <span className="font-sans font-normal text-forest-500">({label})</span> : null}
    </a>
  ) : (
    <span className="text-xs italic text-forest-400">{label ? `${label} — ` : ""}Numéro à préciser</span>
  );
}

function ContactCard({ contact, accent }: { contact: Contact; accent?: string }) {
  return (
    <div className={cn("rounded-xl border border-forest-900/8 bg-white p-4", accent)}>
      <p className="font-bold text-forest-950">{contact.nom}</p>
      {contact.adresse ? <p className="mt-0.5 text-xs text-forest-600">{contact.adresse}</p> : null}
      <div className="mt-2 flex flex-col gap-1">
        <PhoneLine tel={contact.telephone} />
        <PhoneLine tel={contact.telephoneAlt} label="alt." />
      </div>
      {contact.note ? (
        <p className="mt-2 rounded-lg bg-gold-50 px-2 py-1 text-[11px] leading-relaxed text-gold-800">
          ℹ️ {contact.note}
        </p>
      ) : null}
    </div>
  );
}

export const dynamic = "force-dynamic";

export default async function AssistancePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const countryParam = typeof sp.country === "string" ? sp.country : "";
  const country = (COUNTRIES.some((c) => c.code === countryParam) ? countryParam : "") as CountryCode | "";
  const city = typeof sp.city === "string" ? sp.city : "";

  const countryLabel = COUNTRIES.find((c) => c.code === country)?.name;
  const nationalNumbers = country ? getNationalNumbers(country) : null;
  const cityData = country && city ? getCityEmergencyData(country, city) : null;

  return (
    <>
      <PageHeader
        eyebrow="Assistance · Démo"
        title="Police & Santé"
        description="Retrouvez les numéros d'urgence et les services de police et de santé au Sénégal et en Gambie."
      />

      <div className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <div className="mb-8">
          <AssistanceSelector defaultCountry={country} defaultCity={city} />
        </div>

        <NoticeBox kind="demo" className="mb-8">
          Données de démonstration compilées par recherche web — adresses et numéros à vérifier
          avant mise en production. Certaines fiches sont volontairement marquées « à préciser »
          en attendant confirmation officielle.
        </NoticeBox>

        {!country ? (
          <Card className="p-10 text-center text-sm text-forest-600">
            👆 Choisissez d&apos;abord un pays pour afficher les numéros d&apos;urgence.
          </Card>
        ) : (
          <>
            {/* Deux colonnes : numéros nationaux (fixes) + contacts d'urgence de la ville */}
            <div className="mb-12 grid gap-5 lg:grid-cols-2 lg:items-start">
              <div className="lg:sticky lg:top-24">
                <Card className="overflow-hidden border-forest-900/10 bg-forest-950 p-0 text-white">
                  <div className="bg-pattern-diamond-dark border-b border-white/10 px-5 py-4">
                    <p className="text-xs font-bold tracking-[0.14em] text-gold-300 uppercase">
                      Numéros d&apos;urgence — {countryLabel}
                    </p>
                    <p className="text-[11px] text-sand-200/60">Valables sur tout le territoire, ne dépendent pas de la ville</p>
                  </div>
                  <div className="space-y-4 p-5">
                    {[nationalNumbers!.primary, nationalNumbers!.secondary].map((group, gi) => (
                      <div key={gi} className="space-y-2">
                        {group.map((n, i) => (
                          <div
                            key={`${n.service}-${i}`}
                            className="flex items-center justify-between gap-3 rounded-xl bg-white/5 px-3 py-2.5"
                          >
                            <div>
                              <p className="text-sm font-semibold">{n.service}</p>
                              {n.description ? (
                                <p className="text-[11px] text-sand-200/60">{n.description}</p>
                              ) : null}
                            </div>
                            <a
                              href={telHref(n.numero)}
                              className="shrink-0 rounded-full bg-gold-400 px-3 py-1 font-mono text-sm font-bold text-forest-950"
                            >
                              {n.numero}
                            </a>
                          </div>
                        ))}
                      </div>
                    ))}
                    {nationalNumbers?.note ? (
                      <p className="rounded-lg bg-white/5 px-3 py-2 text-[11px] leading-relaxed text-sand-200/70">
                        ℹ️ {nationalNumbers.note}
                      </p>
                    ) : null}
                  </div>
                </Card>
              </div>

              <Card className="p-5">
                <p className="mb-1 text-xs font-bold tracking-[0.14em] text-forest-600 uppercase">
                  Contacts d&apos;urgence {city ? `à ${city}` : ""}
                </p>
                {!city ? (
                  <p className="py-8 text-center text-sm text-forest-500">
                    👆 Choisissez une ville pour voir les contacts et adresses locales.
                  </p>
                ) : cityData && cityData.urgencesContacts.length > 0 ? (
                  <div className="mt-3 grid gap-3">
                    {cityData.urgencesContacts.map((c, i) => (
                      <ContactCard key={i} contact={c} />
                    ))}
                  </div>
                ) : (
                  <p className="py-8 text-center text-sm text-forest-500">
                    Aucun contact d&apos;urgence spécifique répertorié pour {city} — utilisez les
                    numéros nationaux.
                  </p>
                )}
              </Card>
            </div>

            {/* Résultats détaillés, séparés par thème */}
            {city && cityData ? (
              <>
                <SectionLabel>👮 Police & Immigration — {city}</SectionLabel>
                <div className="mb-12 grid gap-3 sm:grid-cols-2">
                  {cityData.police.commissariats.map((c, i) => (
                    <ContactCard key={i} contact={c} />
                  ))}
                  {cityData.police.immigration ? (
                    <ContactCard
                      contact={{ ...cityData.police.immigration, nom: `🛂 ${cityData.police.immigration.nom}` }}
                      accent="ring-1 ring-gold-300 bg-gold-50/40"
                    />
                  ) : null}
                  {cityData.police.hygiene ? (
                    <ContactCard
                      contact={{ ...cityData.police.hygiene, nom: `🧴 ${cityData.police.hygiene.nom}` }}
                      accent="ring-1 ring-forest-200"
                    />
                  ) : null}
                  {cityData.police.commissariats.length === 0 &&
                  !cityData.police.immigration &&
                  !cityData.police.hygiene ? (
                    <Card className="col-span-full p-6 text-center text-sm text-forest-500">
                      Aucune fiche police répertoriée pour {city}.
                    </Card>
                  ) : null}
                </div>

                <SectionLabel>🏥 Santé — {city}</SectionLabel>
                <div className="mb-4 grid gap-3 sm:grid-cols-2">
                  {cityData.sante.etablissements.map((e: HealthFacility, i) => {
                    const meta = HEALTH_TYPE_META[e.type] ?? { label: e.type, emoji: "➕" };
                    return (
                      <Card key={i} className="p-4">
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-bold text-forest-950">{e.nom}</p>
                          <Badge className="shrink-0 bg-forest-50 text-forest-700 ring-forest-200">
                            {meta.emoji} {meta.label}
                          </Badge>
                        </div>
                        {e.adresse ? <p className="mt-1 text-xs text-forest-600">{e.adresse}</p> : null}
                        <div className="mt-2 flex flex-col gap-1">
                          <PhoneLine tel={e.telephone} />
                          <PhoneLine tel={e.telephoneAlt} label="alt." />
                        </div>
                        {e.note ? (
                          <p className="mt-2 rounded-lg bg-gold-50 px-2 py-1 text-[11px] leading-relaxed text-gold-800">
                            ℹ️ {e.note}
                          </p>
                        ) : null}
                      </Card>
                    );
                  })}
                  {cityData.sante.etablissements.length === 0 ? (
                    <Card className="col-span-full p-6 text-center text-sm text-forest-500">
                      Aucun établissement de santé répertorié pour {city}.
                    </Card>
                  ) : null}
                </div>

                {cityData.sante.pharmacies.length > 0 ? (
                  <div>
                    <p className="mb-2 text-xs font-bold tracking-[0.14em] text-forest-600 uppercase">
                      💊 Pharmacies
                    </p>
                    <div className="grid gap-3 sm:grid-cols-2">
                      {cityData.sante.pharmacies.map((p, i) => (
                        <ContactCard key={i} contact={p} />
                      ))}
                    </div>
                  </div>
                ) : null}
              </>
            ) : null}
          </>
        )}
      </div>
    </>
  );
}
