"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { COUNTRIES, getCitiesForCountry, type CountryCode } from "@/lib/emergency-data";

export function AssistanceSelector({
  defaultCountry,
  defaultCity,
}: {
  defaultCountry: CountryCode | "";
  defaultCity: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const cities = defaultCountry ? getCitiesForCountry(defaultCountry) : [];

  function handleCountryChange(country: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (country) {
      params.set("country", country);
    } else {
      params.delete("country");
    }
    params.delete("city");
    router.push(`/assistance?${params.toString()}`);
  }

  function handleCityChange(city: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (defaultCountry) params.set("country", defaultCountry);
    if (city) {
      params.set("city", city);
    } else {
      params.delete("city");
    }
    router.push(`/assistance?${params.toString()}`);
  }

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-forest-900/10 bg-white p-4 shadow-soft sm:flex-row sm:items-end sm:gap-4 sm:p-5">
      <label className="flex flex-1 flex-col gap-1 text-xs font-semibold text-forest-700">
        1. Pays
        <select
          value={defaultCountry}
          onChange={(e) => handleCountryChange(e.target.value)}
          className="rounded-lg border border-forest-900/15 bg-white px-3 py-2.5 text-sm font-medium text-forest-950"
        >
          <option value="">Choisir un pays…</option>
          {COUNTRIES.map((c) => (
            <option key={c.code} value={c.code}>
              {c.name}
            </option>
          ))}
        </select>
      </label>

      <label className="flex flex-1 flex-col gap-1 text-xs font-semibold text-forest-700">
        2. Ville
        <select
          value={defaultCity}
          disabled={!defaultCountry}
          onChange={(e) => handleCityChange(e.target.value)}
          className="rounded-lg border border-forest-900/15 bg-white px-3 py-2.5 text-sm font-medium text-forest-950 disabled:cursor-not-allowed disabled:bg-forest-50 disabled:text-forest-400"
        >
          <option value="">
            {defaultCountry ? "Choisir une ville…" : "Choisissez d'abord un pays"}
          </option>
          {cities.map((city) => (
            <option key={city} value={city}>
              {city}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
