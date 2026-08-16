"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { cn } from "@/lib/utils";

const inputClass =
  "w-full rounded-xl border border-forest-900/15 bg-white px-4 py-3 text-sm font-medium text-forest-950 focus:border-gold-400 focus:ring-2 focus:ring-gold-200 focus:outline-none";

export const DEMO_ACCOUNTS = [
  { email: "superadmin@terangapass.sn", label: "Super admin", emoji: "👑" },
  { email: "tourisme@terangapass.sn", label: "Admin tourisme", emoji: "🧭" },
  { email: "frontiere@terangapass.sn", label: "Admin frontière", emoji: "🛃" },
  { email: "transport@terangapass.sn", label: "Admin transport", emoji: "🚌" },
  { email: "hotel@terangapass.sn", label: "Prestataire (Hôtel Teranga)", emoji: "🏨" },
  { email: "guide@terangapass.sn", label: "Prestataire (Guide)", emoji: "🧭" },
];

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("demo1234");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!data.ok) {
        setError(data.error ?? "Connexion impossible.");
        return;
      }
      const next = searchParams.get("next");
      router.push(next && next.startsWith("/") ? next : "/admin");
      router.refresh();
    } catch {
      setError("Erreur réseau. Réessayez.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label htmlFor="email" className="mb-1.5 block text-xs font-bold tracking-wide text-forest-700 uppercase">
          Email
        </label>
        <input
          id="email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="prenom@terangapass.sn"
          className={inputClass}
          autoComplete="username"
        />
      </div>
      <div>
        <label htmlFor="password" className="mb-1.5 block text-xs font-bold tracking-wide text-forest-700 uppercase">
          Mot de passe
        </label>
        <input
          id="password"
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={inputClass}
          autoComplete="current-password"
        />
      </div>
      {error ? (
        <p className="rounded-xl border border-coral-200 bg-coral-50 px-4 py-3 text-sm font-semibold text-coral-700">
          {error}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-2xl bg-forest-900 px-6 py-3.5 text-sm font-bold text-white shadow-soft transition-colors hover:bg-forest-800 disabled:opacity-60"
      >
        {loading ? "Connexion…" : "Se connecter"}
      </button>

      <div className="border-t border-forest-900/8 pt-4">
        <p className="mb-2.5 text-[11px] font-bold tracking-wide text-forest-500 uppercase">
          Comptes de démonstration — mot de passe : demo1234
        </p>
        <div className="grid grid-cols-2 gap-1.5">
          {DEMO_ACCOUNTS.map((a) => (
            <button
              key={a.email}
              type="button"
              onClick={() => {
                setEmail(a.email);
                setPassword("demo1234");
              }}
              className={cn(
                "rounded-xl border border-forest-900/10 px-2.5 py-2 text-left text-[11px] font-semibold text-forest-800 transition-colors hover:bg-forest-900/5",
                email === a.email && "border-gold-400 bg-gold-50"
              )}
            >
              {a.emoji} {a.label}
            </button>
          ))}
        </div>
      </div>
    </form>
  );
}
