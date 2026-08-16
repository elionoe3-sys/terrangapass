"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { APP_NAME, APP_TAGLINE, DEMO_NOTICE, PRODUCT_VISION } from "@/lib/config";
import { BrandMark, Logo } from "@/components/ui";

const NAV_LINKS = [
  { href: "/", label: "Accueil" },
  { href: "/formalites", label: "Formalités" },
  { href: "/reserver/transport", label: "Transport" },
  { href: "/reserver/hebergement", label: "Hébergement" },
  { href: "/explorer", label: "Explorer" },
  { href: "/frontieres", label: "Frontières" },
  { href: "/assistance", label: "Police & Santé" },
  { href: "/alertes", label: "Alertes" },
];

const MOBILE_NAV = [
  { href: "/", label: "Accueil", emoji: "🏠" },
  { href: "/reserver/transport", label: "Transport", emoji: "🚌" },
  { href: "/reserver/hebergement", label: "Hébergement", emoji: "🏨" },
  { href: "/voyageur/portefeuille", label: "Titres", emoji: "🎫" },
  { href: "/voyageur", label: "Mon espace", emoji: "👤" },
];

/* ------------------------------------------------------------------ */
/* Header                                                              */
/* ------------------------------------------------------------------ */

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-forest-900/8 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" aria-label={APP_NAME} className="shrink-0">
          <Logo />
        </Link>

        <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Navigation principale">
          {NAV_LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={cn(
                "rounded-full px-3 py-2 text-sm font-semibold transition-colors",
                pathname === l.href
                  ? "bg-forest-900/5 text-forest-950"
                  : "text-forest-700 hover:bg-forest-900/5 hover:text-forest-950"
              )}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <Link
            href="/admin"
            className="rounded-full px-3 py-2 text-sm font-semibold text-forest-700 transition-colors hover:bg-forest-900/5"
          >
            Admin
          </Link>
          <Link
            href="/voyageur"
            className="rounded-full bg-forest-900 px-4 py-2 text-sm font-semibold text-white shadow-soft transition-all hover:bg-forest-800"
          >
            Mon espace voyageur
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setOpen(!open)}
          className="flex size-10 items-center justify-center rounded-xl border border-forest-900/10 text-forest-900 lg:hidden"
          aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
          aria-expanded={open}
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            {open ? (
              <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            ) : (
              <path d="M3 5h14M3 10h14M3 15h9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            )}
          </svg>
        </button>
      </div>

      {open ? (
        <div className="animate-fade-in border-t border-forest-900/8 bg-white lg:hidden">
          <nav className="mx-auto grid max-w-6xl gap-1 px-4 py-4" aria-label="Navigation mobile">
            {NAV_LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "rounded-xl px-4 py-3 text-sm font-semibold",
                  pathname === l.href ? "bg-forest-900/6 text-forest-950" : "text-forest-700"
                )}
              >
                {l.label}
              </Link>
            ))}
            <div className="mt-2 flex gap-2 px-2 pb-2">
              <Link
                href="/voyageur"
                onClick={() => setOpen(false)}
                className="flex-1 rounded-full bg-forest-900 px-4 py-3 text-center text-sm font-semibold text-white"
              >
                Mon espace voyageur
              </Link>
              <Link
                href="/admin"
                onClick={() => setOpen(false)}
                className="rounded-full border border-forest-900/15 px-4 py-3 text-sm font-semibold text-forest-800"
              >
                Admin
              </Link>
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}

/* ------------------------------------------------------------------ */
/* Navigation mobile basse                                             */
/* ------------------------------------------------------------------ */

export function MobileBottomNav() {
  const pathname = usePathname();
  return (
    <nav
      className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-forest-900/8 bg-white/95 backdrop-blur-md lg:hidden"
      aria-label="Navigation principale mobile"
    >
      <div className="mx-auto grid max-w-md grid-cols-5">
        {MOBILE_NAV.map((l) => {
          const active = pathname === l.href || (l.href !== "/" && pathname.startsWith(l.href));
          return (
            <Link
              key={l.href}
              href={l.href}
              className={cn(
                "flex flex-col items-center gap-0.5 py-2.5 text-[10px] font-semibold transition-colors",
                active ? "text-forest-900" : "text-forest-500"
              )}
            >
              <span className={cn("text-lg leading-none", active && "scale-110")}>{l.emoji}</span>
              {l.label}
              {active ? <span className="h-1 w-6 rounded-full bg-gold-400" /> : <span className="h-1 w-6" />}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

/* ------------------------------------------------------------------ */
/* Footer                                                              */
/* ------------------------------------------------------------------ */

export function Footer() {
  return (
    <footer className="relative mt-20 overflow-hidden bg-forest-950 text-sand-100">
      <div className="bg-pattern-diamond-dark absolute inset-0" aria-hidden="true" />
      <div className="relative mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 md:grid-cols-[1.2fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-3">
              <BrandMark size={38} />
              <div>
                <p className="font-display text-xl font-semibold text-white">
                  Teranga <span className="text-gold-400">Pass</span>
                </p>
                <p className="text-xs text-sand-200/70">{APP_TAGLINE}</p>
              </div>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-sand-200/80">
              Une couche numérique d&apos;information touristique permettant à plusieurs acteurs de
              partager une même information structurée, entre le Sénégal et la Gambie.
            </p>
            <ul className="mt-5 flex flex-wrap gap-x-4 gap-y-1.5 text-xs font-medium text-gold-300/90">
              {PRODUCT_VISION.items.map((item) => (
                <li key={item} className="flex items-center gap-1.5">
                  <span className="text-[8px] text-gold-400">◆</span> {item}
                </li>
              ))}
            </ul>
          </div>

          <nav aria-label="Navigation pied de page">
            <p className="mb-4 text-xs font-bold tracking-[0.16em] text-gold-400 uppercase">La plateforme</p>
            <ul className="grid grid-cols-2 gap-x-6 gap-y-2.5 text-sm">
              {NAV_LINKS.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-sand-200/85 transition-colors hover:text-gold-300">
                    {l.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/prix" className="text-sand-200/85 transition-colors hover:text-gold-300">
                  Comprendre les prix
                </Link>
              </li>
              <li>
                <Link href="/transport" className="text-sand-200/85 transition-colors hover:text-gold-300">
                  Infos réseaux de transport
                </Link>
              </li>
              <li>
                <Link href="/hebergement" className="text-sand-200/85 transition-colors hover:text-gold-300">
                  Annuaire hébergements
                </Link>
              </li>
              <li>
                <Link href="/parcours" className="text-sand-200/85 transition-colors hover:text-gold-300">
                  Mon parcours (formalités)
                </Link>
              </li>
              <li>
                <Link href="/admin" className="text-sand-200/85 transition-colors hover:text-gold-300">
                  Espace administrateur
                </Link>
              </li>
            </ul>
          </nav>

          <div>
            <p className="mb-4 text-xs font-bold tracking-[0.16em] text-gold-400 uppercase">À propos</p>
            <p className="text-sm leading-relaxed text-sand-200/80">
              Prototype institutionnel destiné à la démonstration du concept de digitalisation des
              formalités et informations touristiques Sénégal–Gambie.
            </p>
            <p className="mt-4 rounded-xl border border-sand-200/15 bg-white/5 px-4 py-3 text-xs leading-relaxed text-sand-200/70">
              🧪 {DEMO_NOTICE}
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center gap-2 border-t border-sand-200/10 pt-6 text-center">
          <div className="ornament" aria-hidden="true" />
          <p className="text-xs text-sand-200/60">
            © 2026 Teranga Pass — Prototype de démonstration · Les informations affichées ne sont pas
            officiellement validées.
          </p>
        </div>
      </div>
    </footer>
  );
}
