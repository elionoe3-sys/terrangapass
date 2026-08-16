"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { LOCATIONS } from "@/lib/search-engine";

export function TransportSearchForm({
  defaultOrigin,
  defaultDestination,
  defaultDate,
  defaultPassengers,
}: {
  defaultOrigin: string;
  defaultDestination: string;
  defaultDate: string;
  defaultPassengers: number;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [origin, setOrigin] = useState(defaultOrigin);
  const [destination, setDestination] = useState(defaultDestination);

  function handleSwap() {
    setOrigin(destination);
    setDestination(origin);
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const params = new URLSearchParams(searchParams.toString());
    params.set("origin", origin);
    params.set("destination", destination);
    params.set("date", String(form.get("date") || ""));
    params.set("passengers", String(form.get("passengers") || "1"));
    router.push(`/reserver/transport?${params.toString()}`);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="grid gap-3 rounded-2xl border border-forest-900/10 bg-white p-4 shadow-soft sm:grid-cols-[1fr_auto_1fr_auto_auto_auto] sm:items-end sm:p-5"
    >
      <label className="flex flex-col gap-1 text-xs font-semibold text-forest-700">
        Origine
        <select
          value={origin}
          onChange={(e) => setOrigin(e.target.value)}
          className="rounded-lg border border-forest-900/15 px-3 py-2 text-sm text-forest-950"
        >
          {LOCATIONS.map((l) => (
            <option key={l.code} value={l.code}>
              {l.name} ({l.country})
            </option>
          ))}
        </select>
      </label>

      <button
        type="button"
        onClick={handleSwap}
        aria-label="Inverser origine et destination"
        title="Inverser origine et destination"
        className="mb-0.5 flex size-9 items-center justify-center self-center rounded-full border border-forest-900/15 bg-sand-50 text-forest-800 transition-transform hover:rotate-180"
      >
        ⇄
      </button>

      <label className="flex flex-col gap-1 text-xs font-semibold text-forest-700">
        Destination
        <select
          value={destination}
          onChange={(e) => setDestination(e.target.value)}
          className="rounded-lg border border-forest-900/15 px-3 py-2 text-sm text-forest-950"
        >
          {LOCATIONS.map((l) => (
            <option key={l.code} value={l.code}>
              {l.name} ({l.country})
            </option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-1 text-xs font-semibold text-forest-700">
        Date
        <input
          type="date"
          name="date"
          defaultValue={defaultDate}
          required
          className="rounded-lg border border-forest-900/15 px-3 py-2 text-sm text-forest-950"
        />
      </label>

      <label className="flex flex-col gap-1 text-xs font-semibold text-forest-700">
        Passagers
        <input
          type="number"
          name="passengers"
          min={1}
          max={9}
          defaultValue={defaultPassengers}
          className="w-20 rounded-lg border border-forest-900/15 px-3 py-2 text-sm text-forest-950"
        />
      </label>

      <button
        type="submit"
        className="rounded-full bg-forest-900 px-6 py-2.5 text-sm font-bold text-white shadow-soft transition-all hover:bg-forest-800"
      >
        Rechercher
      </button>
    </form>
  );
}

export function StaySearchForm({
  defaultLocation,
  defaultCheckIn,
  defaultCheckOut,
  defaultGuests,
}: {
  defaultLocation: string;
  defaultCheckIn: string;
  defaultCheckOut: string;
  defaultGuests: number;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const params = new URLSearchParams(searchParams.toString());
    params.set("location", String(form.get("location") || defaultLocation));
    params.set("checkIn", String(form.get("checkIn") || ""));
    params.set("checkOut", String(form.get("checkOut") || ""));
    params.set("guests", String(form.get("guests") || "1"));
    router.push(`/reserver/hebergement?${params.toString()}`);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="grid gap-3 rounded-2xl border border-forest-900/10 bg-white p-4 shadow-soft sm:grid-cols-[1.4fr_1fr_1fr_auto_auto] sm:items-end sm:p-5"
    >
      <label className="flex flex-col gap-1 text-xs font-semibold text-forest-700">
        Destination
        <select
          name="location"
          defaultValue={defaultLocation}
          className="rounded-lg border border-forest-900/15 px-3 py-2 text-sm text-forest-950"
        >
          {LOCATIONS.map((l) => (
            <option key={l.code} value={l.code}>
              {l.name} ({l.country})
            </option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-1 text-xs font-semibold text-forest-700">
        Arrivée
        <input
          type="date"
          name="checkIn"
          defaultValue={defaultCheckIn}
          required
          className="rounded-lg border border-forest-900/15 px-3 py-2 text-sm text-forest-950"
        />
      </label>

      <label className="flex flex-col gap-1 text-xs font-semibold text-forest-700">
        Départ
        <input
          type="date"
          name="checkOut"
          defaultValue={defaultCheckOut}
          required
          className="rounded-lg border border-forest-900/15 px-3 py-2 text-sm text-forest-950"
        />
      </label>

      <label className="flex flex-col gap-1 text-xs font-semibold text-forest-700">
        Voyageurs
        <input
          type="number"
          name="guests"
          min={1}
          max={12}
          defaultValue={defaultGuests}
          className="w-20 rounded-lg border border-forest-900/15 px-3 py-2 text-sm text-forest-950"
        />
      </label>

      <button
        type="submit"
        className="rounded-full bg-forest-900 px-6 py-2.5 text-sm font-bold text-white shadow-soft transition-all hover:bg-forest-800"
      >
        Rechercher
      </button>
    </form>
  );
}
