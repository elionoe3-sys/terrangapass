import Link from "next/link";
import { getDemoTraveler, getMyBookings, getWallet } from "@/lib/traveler-data";
import { Card, NoticeBox, PageHeader, SectionLabel } from "@/components/ui";
import { BOOKING_CATEGORY_META, formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

const SHORTCUTS = [
  {
    href: "/reserver/transport",
    emoji: "🚌",
    title: "Rechercher un trajet",
    description: "Bus, taxi, ferry, vol : Sénégal ↔ Gambie dans les deux sens.",
  },
  {
    href: "/reserver/hebergement",
    emoji: "🏨",
    title: "Rechercher un hébergement",
    description: "Hôtels et résidences au Sénégal et en Gambie.",
  },
  {
    href: "/voyageur/portefeuille",
    emoji: "🎫",
    title: "Mon portefeuille",
    description: "Titres de transport numériques, dont vos titres BRT rattachés.",
  },
  {
    href: "/voyageur/reservations",
    emoji: "🧾",
    title: "Mes réservations",
    description: "Historique et statut de toutes vos réservations.",
  },
];

const UPCOMING_ACCOUNTS = [
  { emoji: "🏨", label: "Acteurs du marché", detail: "Hôtels, restaurants, guides, activités" },
  { emoji: "🚌", label: "Opérateurs transport", detail: "BRT, bus, ferry — émission de titres" },
  { emoji: "🏛️", label: "Administrations", detail: "Diffusion d'informations en temps réel" },
];

export default async function VoyageurHomePage() {
  const traveler = await getDemoTraveler();
  const bookings = traveler ? await getMyBookings(traveler.id) : [];
  const wallet = traveler ? await getWallet(traveler.id) : [];

  const activeBookings = bookings.filter((b) => b.status !== "annulee");
  const totalSpent = activeBookings.reduce((sum, b) => sum + b.totalPrice, 0);

  return (
    <>
      <PageHeader
        eyebrow="Espace voyageur · Démo"
        title={traveler ? `Bonjour, ${traveler.name.split(" ")[0]}` : "Espace voyageur"}
        description="Réservez tout votre séjour au même endroit et gardez vos titres de transport numériques à portée de main."
      />

      <div className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        {!traveler ? (
          <NoticeBox kind="demo" className="mb-8">
            Aucun voyageur démo n&apos;est initialisé. Lancez <code>npm run db:seed</code> pour
            peupler l&apos;espace voyageur avec des données de démonstration.
          </NoticeBox>
        ) : null}

        <div className="mb-10 grid gap-4 sm:grid-cols-3">
          <Card className="p-5">
            <p className="text-xs font-semibold tracking-wide text-forest-600 uppercase">
              Réservations actives
            </p>
            <p className="mt-2 font-display text-3xl font-semibold text-forest-950">
              {activeBookings.length}
            </p>
          </Card>
          <Card className="p-5">
            <p className="text-xs font-semibold tracking-wide text-forest-600 uppercase">
              Titres dans le portefeuille
            </p>
            <p className="mt-2 font-display text-3xl font-semibold text-forest-950">
              {wallet.length}
            </p>
          </Card>
          <Card className="p-5">
            <p className="text-xs font-semibold tracking-wide text-forest-600 uppercase">
              Montant réservé
            </p>
            <p className="mt-2 font-display text-3xl font-semibold text-forest-950">
              {formatPrice(totalSpent)}
            </p>
          </Card>
        </div>

        <SectionLabel>Accès rapide</SectionLabel>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SHORTCUTS.map((s) => (
            <Link key={s.href} href={s.href}>
              <Card lift className="h-full p-5">
                <span className="flex size-11 items-center justify-center rounded-xl bg-forest-50 text-xl ring-1 ring-forest-900/5">
                  {s.emoji}
                </span>
                <p className="mt-3 font-display text-lg font-semibold text-forest-950">{s.title}</p>
                <p className="mt-1 text-sm leading-relaxed text-forest-700/80">{s.description}</p>
              </Card>
            </Link>
          ))}
        </div>

        {activeBookings.length > 0 ? (
          <div className="mt-12">
            <SectionLabel>Dernières réservations</SectionLabel>
            <div className="grid gap-3 sm:grid-cols-2">
              {activeBookings.slice(0, 4).map((b) => {
                const meta = BOOKING_CATEGORY_META[b.category];
                return (
                  <Card key={b.id} className="flex items-center gap-3 p-4">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-forest-50 text-lg">
                      {meta.emoji}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-forest-950">{b.itemLabel}</p>
                      <p className="text-xs text-forest-600">
                        {b.dateStart}
                        {b.dateEnd ? ` → ${b.dateEnd}` : ""} · {formatPrice(b.totalPrice)}
                      </p>
                    </div>
                  </Card>
                );
              })}
            </div>
          </div>
        ) : null}

        <div className="mt-14 rounded-2xl border border-dashed border-forest-900/15 bg-white/60 p-6">
          <p className="mb-4 text-xs font-bold tracking-[0.18em] text-gold-600 uppercase">
            Bientôt sur Teranga Pass
          </p>
          <div className="grid gap-4 sm:grid-cols-3">
            {UPCOMING_ACCOUNTS.map((a) => (
              <div key={a.label} className="flex items-start gap-3">
                <span className="text-xl">{a.emoji}</span>
                <div>
                  <p className="text-sm font-bold text-forest-900">{a.label}</p>
                  <p className="text-xs text-forest-700/80">{a.detail}</p>
                </div>
              </div>
            ))}
          </div>
          <p className="mt-4 text-xs leading-relaxed text-forest-700/70">
            L&apos;espace voyageur, présenté ici, est le premier des quatre comptes de la
            plateforme. Les mêmes briques (réservation, catalogue, statuts) seront réutilisées
            pour les comptes acteurs du marché, opérateurs de transport et administrations.
          </p>
        </div>
      </div>
    </>
  );
}
