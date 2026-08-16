import Link from "next/link";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { accommodations, tourismServices } from "@/db/schema";
import { getSession, canRead } from "@/lib/auth";
import { getAdminStats, getUpdates } from "@/lib/data";
import { ADMIN_RESOURCE_CONFIGS, RESOURCE_ORDER } from "@/lib/admin-config";
import { NoticeBox, StatCard } from "@/components/ui";
import { ROLE_LABELS, timeAgo } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const session = (await getSession())!;
  const [stats, updates] = await Promise.all([getAdminStats(), getUpdates(8)]);

  const allowedResources = RESOURCE_ORDER.filter((r) => canRead(session.role, r));
  const isProvider = session.role === "prestataire";

  const [myAccoms, myServices] = isProvider
    ? await Promise.all([
        db.select().from(accommodations).where(eq(accommodations.providerEmail, session.email)),
        db.select().from(tourismServices).where(eq(tourismServices.providerEmail, session.email)),
      ])
    : [[], []];

  const statCards = [
    { label: "Voyageurs", value: stats.users, emoji: "🧳", hint: "Utilisateurs enregistrés" },
    { label: "Formalités", value: stats.requirements, emoji: "🛂", hint: "Règles en base" },
    { label: "Établissements", value: stats.accommodations, emoji: "🏨", hint: "Hôtels & lodges" },
    { label: "Prestataires", value: stats.services, emoji: "🧭", hint: "Services touristiques" },
    { label: "Frontières", value: stats.borders, emoji: "🛃", hint: "Points de passage" },
    { label: "Alertes actives", value: stats.activeAlerts, emoji: "📢", hint: `${stats.alerts} au total` },
  ];

  return (
    <div className="space-y-8 pb-12">
      {/* En-tête */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-forest-950">
            Bonjour, {session.name.split(" ")[0]} 👋
          </h1>
          <p className="mt-1 text-sm text-forest-600">
            Connecté en tant que{" "}
            <span className="font-bold text-forest-950">{ROLE_LABELS[session.role] ?? session.role}</span>
          </p>
        </div>
        <Link
          href="/alertes"
          className="rounded-full bg-gold-400 px-5 py-2.5 text-sm font-bold text-forest-950 shadow-soft transition-colors hover:bg-gold-300"
        >
          Voir côté voyageur →
        </Link>
      </div>

      {/* Statistiques */}
      {!isProvider ? (
        <div>
          <h2 className="mb-3 text-xs font-bold tracking-[0.16em] text-forest-600 uppercase">
            Vue générale
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
            {statCards.map((s) => (
              <StatCard key={s.label} {...s} />
            ))}
          </div>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          <Link
            href="/admin/etablissements"
            className="card-lift rounded-2xl border border-forest-900/8 bg-white p-6 shadow-soft"
          >
            <p className="text-xs font-bold tracking-wide text-forest-500 uppercase">
              Mes établissements
            </p>
            <p className="mt-2 font-display text-3xl font-semibold text-forest-950">{myAccoms.length}</p>
            <p className="mt-1 text-sm text-forest-600">Fiches gérées : {myAccoms.map((a) => a.name).join(", ") || "aucune"}</p>
            <span className="mt-3 inline-block text-sm font-bold text-gold-600">Gérer mes fiches →</span>
          </Link>
          <Link
            href="/admin/prestations"
            className="card-lift rounded-2xl border border-forest-900/8 bg-white p-6 shadow-soft"
          >
            <p className="text-xs font-bold tracking-wide text-forest-500 uppercase">
              Mes prestations
            </p>
            <p className="mt-2 font-display text-3xl font-semibold text-forest-950">{myServices.length}</p>
            <p className="mt-1 text-sm text-forest-600">Fiches gérées : {myServices.map((s) => s.name).join(", ") || "aucune"}</p>
            <span className="mt-3 inline-block text-sm font-bold text-gold-600">Gérer mes fiches →</span>
          </Link>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        {/* Flux de mises à jour */}
        <div className="rounded-2xl border border-forest-900/8 bg-white p-6 shadow-soft">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-bold text-forest-950">🗞️ Dernières mises à jour</h2>
            <Link href="/admin/updates" className="text-xs font-bold text-forest-600 hover:text-gold-600">
              Tout voir →
            </Link>
          </div>
          <ol className="space-y-3">
            {updates.map((u) => (
              <li key={u.id} className="flex gap-3 rounded-xl bg-sand-50 px-4 py-3">
                <span className="mt-1.5 size-2 shrink-0 rounded-full bg-gold-400" />
                <div className="min-w-0">
                  <p className="text-sm font-bold text-forest-950">{u.title}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-forest-700">{u.content}</p>
                  <p className="mt-1 text-[11px] font-semibold text-forest-500">
                    {u.category} · {u.author ?? "Administrateur"} · {timeAgo(u.createdAt)}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        {/* Actions & démo */}
        <div className="space-y-4">
          {!isProvider ? (
            <div className="rounded-2xl border border-forest-900/8 bg-white p-6 shadow-soft">
              <h2 className="text-sm font-bold text-forest-950">⚡ Actions rapides</h2>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {allowedResources.map((r) => (
                  <Link
                    key={r}
                    href={`/admin/${r}`}
                    className="rounded-xl border border-forest-900/10 px-3 py-3 text-center text-xs font-bold text-forest-800 transition-colors hover:bg-forest-900/5"
                  >
                    {ADMIN_RESOURCE_CONFIGS[r].emoji} {ADMIN_RESOURCE_CONFIGS[r].label}
                  </Link>
                ))}
              </div>
            </div>
          ) : null}

          <div className="relative overflow-hidden rounded-2xl bg-forest-950 p-6 text-white">
            <div className="bg-pattern-diamond-dark absolute inset-0" aria-hidden="true" />
            <div className="relative">
              <h2 className="text-sm font-bold text-gold-300">🎬 Démo en 2 minutes</h2>
              <ol className="mt-3 list-inside list-decimal space-y-1.5 text-xs leading-relaxed text-sand-200/90">
                <li>
                  {isProvider
                    ? "Modifiez le prix ou les services de votre fiche."
                    : "Modifiez une alerte (statut d'un ferry, temps d'attente…)."}
                </li>
                <li>L&apos;information est enregistrée dans la base de la plateforme.</li>
                <li>
                  Ouvrez la page <strong>Alertes</strong> côté voyageur : l&apos;information apparaît
                  immédiatement.
                </li>
              </ol>
              <div className="mt-4 flex gap-2">
                {!isProvider && canRead(session.role, "alertes") ? (
                  <Link
                    href="/admin/alertes"
                    className="rounded-full bg-gold-400 px-4 py-2 text-xs font-bold text-forest-950"
                  >
                    Modifier une alerte
                  </Link>
                ) : null}
                <Link
                  href="/alertes"
                  className="rounded-full border border-white/25 px-4 py-2 text-xs font-bold text-white"
                >
                  Page voyageur
                </Link>
              </div>
            </div>
          </div>

          <NoticeBox kind="demo" className="text-xs">
            Rôles gérés : super admin (tout), admin tourisme (formalités, établissements,
            prestations), admin frontière (frontières, alertes), admin transport (transport) et
            prestataire (ses propres fiches uniquement).
          </NoticeBox>
        </div>
      </div>
    </div>
  );
}
