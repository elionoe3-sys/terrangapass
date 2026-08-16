import type { ReactNode } from "react";
import { cn, formatDateFr } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/* Marque                                                              */
/* ------------------------------------------------------------------ */

export function BrandMark({ size = 40 }: { size?: number }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- petite icône statique, next/image superflu ici
    <img
      src="/logo-icon.png"
      alt=""
      aria-hidden="true"
      width={size}
      height={size}
      className="shrink-0 rounded-xl object-contain"
      style={{ width: size, height: size }}
    />
  );
}

export function Logo({ className, dark = false }: { className?: string; dark?: boolean }) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <BrandMark size={34} />
      <span className="leading-none">
        <span
          className={cn(
            "block font-display text-lg font-semibold tracking-tight",
            dark ? "text-white" : "text-forest-950"
          )}
        >
          Teranga <span className="text-gold-500">Pass</span>
        </span>
        <span
          className={cn(
            "mt-0.5 block text-[10px] font-medium tracking-wide uppercase",
            dark ? "text-sand-200/70" : "text-forest-600"
          )}
        >
          Sénégal · Gambie
        </span>
      </span>
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Primitives                                                          */
/* ------------------------------------------------------------------ */

export function Badge({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset",
        className
      )}
    >
      {children}
    </span>
  );
}

export function StatusDot({ className }: { className?: string }) {
  return <span className={cn("inline-block size-2 rounded-full", className)} />;
}

export function VerifiedBadge({
  verified,
  verifiedAt,
  compact = false,
}: {
  verified: boolean;
  verifiedAt: Date | null;
  compact?: boolean;
}) {
  if (verified) {
    return (
      <Badge className="bg-emerald-50 text-emerald-700 ring-emerald-200">
        <StatusDot className="bg-emerald-500" />
        Établissement enregistré
        {verifiedAt && !compact ? ` · ${formatDateFr(verifiedAt)}` : null}
      </Badge>
    );
  }
  return (
    <Badge className="bg-amber-50 text-amber-700 ring-amber-200">
      <StatusDot className="bg-amber-500" />
      Vérification en attente
    </Badge>
  );
}

export function Card({
  children,
  className,
  lift = false,
}: {
  children: ReactNode;
  className?: string;
  lift?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-forest-900/8 bg-white shadow-soft",
        lift && "card-lift",
        className
      )}
    >
      {children}
    </div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  children?: ReactNode;
}) {
  return (
    <header className="mx-auto max-w-6xl px-4 pt-10 pb-8 sm:px-6 sm:pt-14">
      {eyebrow ? (
        <p className="mb-3 text-xs font-bold tracking-[0.18em] text-gold-600 uppercase">
          {eyebrow}
        </p>
      ) : null}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h1 className="font-display text-3xl font-semibold tracking-tight text-forest-950 sm:text-4xl">
            {title}
          </h1>
          {description ? (
            <p className="mt-3 text-base leading-relaxed text-forest-800/80">
              {description}
            </p>
          ) : null}
        </div>
        {children}
      </div>
    </header>
  );
}

export function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <div className="mb-6 flex items-center gap-3">
      <span className="text-xs font-bold tracking-[0.18em] text-gold-600 uppercase">
        {children}
      </span>
      <span className="h-px flex-1 bg-gradient-to-r from-gold-400/50 to-transparent" />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Encarts d'information                                               */
/* ------------------------------------------------------------------ */

export function NoticeBox({
  kind = "legal",
  children,
  className,
}: {
  kind?: "legal" | "demo" | "live";
  children: ReactNode;
  className?: string;
}) {
  const styles = {
    legal: "border-gold-200 bg-gold-50 text-forest-900",
    demo: "border-sand-200 bg-sand-50 text-forest-800",
    live: "border-emerald-200 bg-emerald-50 text-emerald-900",
  } as const;
  return (
    <div
      className={cn(
        "flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm leading-relaxed",
        styles[kind],
        className
      )}
    >
      <span aria-hidden="true" className="mt-0.5 text-base">
        {kind === "legal" ? "ℹ️" : kind === "live" ? "📡" : "🧪"}
      </span>
      <p>{children}</p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Statistique admin                                                   */
/* ------------------------------------------------------------------ */

export function StatCard({
  label,
  value,
  hint,
  emoji,
}: {
  label: string;
  value: string | number;
  hint?: string;
  emoji?: string;
}) {
  return (
    <div className="rounded-2xl border border-forest-900/8 bg-white p-5 shadow-soft">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold tracking-wide text-forest-600 uppercase">
          {label}
        </p>
        {emoji ? <span className="text-lg">{emoji}</span> : null}
      </div>
      <p className="mt-2 font-display text-3xl font-semibold text-forest-950">
        {value}
      </p>
      {hint ? <p className="mt-1 text-xs text-forest-600/80">{hint}</p> : null}
    </div>
  );
}
