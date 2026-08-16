import Link from "next/link";
import { getAlerts } from "@/lib/data";
import { Badge, Card, NoticeBox, PageHeader, StatusDot } from "@/components/ui";
import { cn, formatDateTimeFr, metaOf, ALERT_SEVERITY_META, timeAgo } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AlertesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const severityParam = typeof sp.severity === "string" ? sp.severity : null;
  const alerts = (await getAlerts(true)).filter(
    (a) => !severityParam || a.severity === severityParam
  );

  const filters = [
    { value: "", label: "Toutes", emoji: "📢" },
    { value: "info", label: "Information", emoji: "🟢" },
    { value: "warning", label: "Attention", emoji: "🟠" },
    { value: "urgent", label: "Urgent", emoji: "🔴" },
  ];

  const latest = alerts.reduce<Date | null>(
    (acc, a) => (acc == null || a.createdAt > acc ? a.createdAt : acc),
    null
  );

  return (
    <>
      <PageHeader
        eyebrow="Module 08 · Temps réel"
        title="Informations voyageurs"
        description="Alertes publiées par les administrateurs : statut des frontières, transports, événements locaux — chaque alerte est horodatée, localisée et signée."
      />

      <div className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <div className="mb-8 flex flex-wrap items-center gap-3">
          <NoticeBox kind="live" className="flex-1 sm:flex-none">
            📡 Dernière information publiée <strong>{latest ? timeAgo(latest) : "—"}</strong>.
          </NoticeBox>
          <Badge className="bg-white text-forest-600 ring-forest-900/15">
            {alerts.length} alerte{alerts.length > 1 ? "s" : ""} active{alerts.length > 1 ? "s" : ""}
          </Badge>
        </div>

        <div className="mb-8 flex flex-wrap gap-2">
          {filters.map((f) => (
            <Link
              key={f.value}
              href={f.value ? `/alertes?severity=${f.value}` : "/alertes"}
              className={cn(
                "rounded-full px-4 py-2 text-sm font-bold transition-all",
                (severityParam ?? "") === f.value
                  ? "bg-forest-900 text-white shadow-soft"
                  : "border border-forest-900/12 bg-white text-forest-800 hover:border-forest-900/30"
              )}
            >
              {f.emoji} {f.label}
            </Link>
          ))}
        </div>

        <div className="space-y-4">
          {alerts.map((a) => {
            const meta = metaOf(ALERT_SEVERITY_META, a.severity);
            return (
              <Card
                key={a.id}
                className={cn(
                  "p-6",
                  a.severity === "urgent" && "border-coral-200 ring-1 ring-coral-200/60"
                )}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <span
                      className={cn(
                        "mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl text-sm ring-1 ring-inset",
                        meta.badgeClass
                      )}
                    >
                      {meta.emoji}
                    </span>
                    <div>
                      <h2 className="text-base font-bold text-forest-950">{a.title}</h2>
                      <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-forest-600">
                        <span>
                          {a.country === "SN" ? "🇸🇳 Sénégal" : a.country === "GM" ? "🇬🇲 Gambie" : "🌍"}
                          {a.location ? ` · ${a.location}` : ""}
                        </span>
                        <span>🕓 {formatDateTimeFr(a.createdAt)}</span>
                        <span>👤 {a.author ?? "Administrateur"}</span>
                      </p>
                    </div>
                  </div>
                  <Badge className={meta.badgeClass}>
                    <StatusDot className={meta.dotClass} />
                    {meta.label}
                  </Badge>
                </div>
                <p className="mt-3 rounded-xl bg-sand-50 px-4 py-3 text-sm leading-relaxed text-forest-900">
                  {a.content}
                </p>
              </Card>
            );
          })}
        </div>

        {alerts.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-forest-900/15 bg-white/60 p-10 text-center text-sm text-forest-600">
            Aucune alerte de ce niveau actuellement. Profitez de votre voyage !
          </p>
        ) : null}

        <div className="mt-8">
          <NoticeBox kind="demo">
            Démonstration temps réel : ouvrez l&apos;espace administrateur (rôle « Admin frontière »),
            modifiez une alerte, puis revenez ici — l&apos;information apparaît immédiatement côté
            voyageur.
          </NoticeBox>
        </div>
      </div>
    </>
  );
}
