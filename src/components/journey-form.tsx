"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { STAY_DURATIONS, TRAVEL_PURPOSES, type StayDurationKey } from "@/lib/config";

export type CountryOption = { code: string; name: string; flag: string };

const DESTINATIONS: { code: string; flag: string; label: string; sub: string }[] = [
  { code: "SN", flag: "🇸🇳", label: "Sénégal", sub: "Dakar · Saly · Île de Gorée" },
  { code: "GM", flag: "🇬🇲", label: "Gambie", sub: "Banjul · Kololi · Sanyang" },
];

const labelClasses =
  "mb-2 block text-xs font-bold tracking-[0.14em] text-forest-700 uppercase";

export function JourneyForm({
  countries,
  withPurpose = false,
  submitTo = "/parcours",
  defaultDestination,
  defaultNationality,
  defaultDuration,
  ctaLabel = "Vérifier mes formalités",
  className,
}: {
  countries: CountryOption[];
  withPurpose?: boolean;
  submitTo?: string;
  defaultDestination?: string;
  defaultNationality?: string;
  defaultDuration?: StayDurationKey;
  ctaLabel?: string;
  className?: string;
}) {
  const router = useRouter();
  const [destinations, setDestinations] = useState<string[]>(() => {
    if (defaultDestination) {
      const parts = defaultDestination.split("-").filter((c) => c === "SN" || c === "GM");
      if (parts.length > 0) return parts;
    }
    return ["SN", "GM"];
  });
  const [nationality, setNationality] = useState(defaultNationality ?? "FR");
  const [duration, setDuration] = useState<StayDurationKey>(defaultDuration ?? "w7_30");
  const [purpose, setPurpose] = useState("tourisme");
  const [error, setError] = useState<string | null>(null);

  const sortedCountries = useMemo(
    () => [...countries].sort((a, b) => a.name.localeCompare(b.name, "fr")),
    [countries]
  );

  function toggleDestination(code: string) {
    setDestinations((prev) => {
      if (prev.includes(code)) {
        if (prev.length === 1) return prev; // au moins une destination
        return prev.filter((c) => c !== code);
      }
      return prev.includes(code) ? prev : [...prev, code];
    });
  }

  function submit() {
    if (destinations.length === 0) {
      setError("Sélectionnez au moins une destination.");
      return;
    }
    const params = new URLSearchParams({
      dest: destinations.join("-"),
      nationality,
      duration,
      purpose,
    });
    router.push(`${submitTo}?${params.toString()}`);
  }

  return (
    <div className={cn("rounded-3xl bg-white p-5 shadow-lift sm:p-7", className)}>
      <div className="mb-5 flex items-center justify-between gap-3">
        <h2 className="font-display text-xl font-semibold text-forest-950">
          Où allez-vous&nbsp;?
        </h2>
        <span className="rounded-full bg-gold-50 px-3 py-1 text-[11px] font-bold text-gold-700 ring-1 ring-gold-200">
          Votre parcours en 1 minute
        </span>
      </div>

      {/* Destinations */}
      <div className="grid grid-cols-2 gap-3">
        {DESTINATIONS.map((d) => {
          const selected = destinations.includes(d.code);
          return (
            <button
              key={d.code}
              type="button"
              onClick={() => toggleDestination(d.code)}
              aria-pressed={selected}
              className={cn(
                "group rounded-2xl border-2 p-4 text-left transition-all",
                selected
                  ? "border-gold-400 bg-gold-50 shadow-soft"
                  : "border-forest-900/10 bg-white hover:border-forest-900/25"
              )}
            >
              <span className="text-3xl">{d.flag}</span>
              <span className="mt-2 block text-base font-bold text-forest-950">{d.label}</span>
              <span className="mt-0.5 block text-[11px] leading-snug text-forest-600">
                {d.sub}
              </span>
              <span
                className={cn(
                  "mt-3 inline-flex items-center gap-1.5 text-[11px] font-bold",
                  selected ? "text-gold-700" : "text-forest-400 group-hover:text-forest-600"
                )}
              >
                <span
                  className={cn(
                    "flex size-4 items-center justify-center rounded-full border-2 text-[9px]",
                    selected ? "border-gold-500 bg-gold-400 text-forest-950" : "border-forest-300"
                  )}
                >
                  {selected ? "✓" : ""}
                </span>
                {selected ? "Sélectionnée" : "Sélectionner"}
              </span>
            </button>
          );
        })}
      </div>
      <p className="mt-2 text-[11px] text-forest-600">
        Astuce&nbsp;: sélectionnez les deux destinations pour préparer un itinéraire combiné
        Sénégal&nbsp;→&nbsp;Gambie.
      </p>

      {/* Nationalité */}
      <div className="mt-5">
        <label htmlFor="nationality" className={labelClasses}>
          Votre nationalité
        </label>
        <div className="relative">
          <select
            id="nationality"
            value={nationality}
            onChange={(e) => setNationality(e.target.value)}
            className="w-full appearance-none rounded-xl border border-forest-900/15 bg-white px-4 py-3 pr-10 text-sm font-semibold text-forest-950 focus:border-gold-400 focus:ring-2 focus:ring-gold-200 focus:outline-none"
          >
            {sortedCountries.map((c) => (
              <option key={c.code} value={c.code}>
                {c.flag} {c.name}
              </option>
            ))}
          </select>
          <svg
            className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-forest-500"
            width="14"
            height="14"
            viewBox="0 0 14 14"
            fill="none"
            aria-hidden="true"
          >
            <path d="M3 5l4 4 4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </div>
      </div>

      {/* Durée */}
      <div className="mt-5">
        <p className={labelClasses}>Combien de temps restez-vous&nbsp;?</p>
        <div className="grid grid-cols-2 gap-2">
          {STAY_DURATIONS.map((d) => (
            <button
              key={d.key}
              type="button"
              onClick={() => setDuration(d.key)}
              aria-pressed={duration === d.key}
              className={cn(
                "rounded-xl border px-3 py-2.5 text-sm font-semibold transition-all",
                duration === d.key
                  ? "border-forest-900 bg-forest-900 text-white shadow-soft"
                  : "border-forest-900/12 bg-white text-forest-800 hover:border-forest-900/30"
              )}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>

      {/* Motif (module formalités uniquement) */}
      {withPurpose ? (
        <div className="mt-5">
          <label htmlFor="purpose" className={labelClasses}>
            Motif du voyage
          </label>
          <select
            id="purpose"
            value={purpose}
            onChange={(e) => setPurpose(e.target.value)}
            className="w-full appearance-none rounded-xl border border-forest-900/15 bg-white px-4 py-3 text-sm font-semibold text-forest-950 focus:border-gold-400 focus:ring-2 focus:ring-gold-200 focus:outline-none"
          >
            {TRAVEL_PURPOSES.map((p) => (
              <option key={p.key} value={p.key}>
                {p.label}
              </option>
            ))}
          </select>
        </div>
      ) : null}

      {error ? <p className="mt-3 text-xs font-semibold text-coral-600">{error}</p> : null}

      <button
        type="button"
        onClick={submit}
        className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-gold-400 px-6 py-4 text-base font-bold text-forest-950 shadow-soft transition-all hover:bg-gold-300 active:scale-[0.99]"
      >
        {ctaLabel}
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
          <path d="M3 9h11M9 4l5 5-5 5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      <p className="mt-3 text-center text-[11px] text-forest-500">
        Aucun compte requis — résultats instantanés.
      </p>
    </div>
  );
}
