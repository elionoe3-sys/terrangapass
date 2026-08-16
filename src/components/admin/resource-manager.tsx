"use client";

import { useCallback, useEffect, useState } from "react";
import type { ResourceConfig, FieldDef } from "@/lib/admin-config";
import { cn, formatPrice, timeAgo } from "@/lib/utils";
import { Badge } from "@/components/ui";

type Row = Record<string, unknown>;

const STATUS_LABELS: Record<string, string> = {
  open: "Ouvert",
  info: "Information",
  closed: "Fermé",
  active: "En service",
  suspended: "Suspendu",
  demo: "Démonstration",
  published: "Publiée",
};

const SEVERITY_LABELS: Record<string, string> = {
  info: "Information",
  warning: "Attention",
  urgent: "Urgent",
};

const DURATION_LABELS: Record<string, string> = {
  lt7: "< 7 jours",
  w7_30: "7–30 jours",
  m1_3: "1–3 mois",
  gt3m: "> 3 mois",
};

const TYPE_LABELS: Record<string, string> = {
  road: "🚗 Route",
  bus: "🚌 Bus",
  ferry: "⛴️ Ferry",
  plane: "✈️ Avion",
};

const CATEGORY_LABELS: Record<string, string> = {
  restaurants: "🍽️ Restaurants",
  hotels: "🏨 Hôtels",
  guides: "🧭 Guides",
  activities: "🏝️ Activités",
  culture: "🎭 Culture",
  transport: "🚗 Transport",
  artisanat: "🛍️ Artisanat",
};

function renderCell(columnName: string, renderType: string | undefined, value: unknown): string {
  if (value == null) return "—";
  if (renderType === "bool") return value === true ? "✓" : "—";
  if (renderType === "price") return formatPrice(Number(value));
  if (renderType === "date") return timeAgo(String(value));
  if (renderType === "status") return STATUS_LABELS[String(value)] ?? String(value);
  if (renderType === "severity") return SEVERITY_LABELS[String(value)] ?? String(value);
  if (renderType === "duration") return DURATION_LABELS[String(value)] ?? String(value);
  if (columnName === "type") return TYPE_LABELS[String(value)] ?? String(value);
  if (columnName === "category") return CATEGORY_LABELS[String(value)] ?? String(value);
  return String(value);
}

function emptyValues(fields: FieldDef[]): Record<string, unknown> {
  const v: Record<string, unknown> = {};
  for (const f of fields) {
    if (f.type === "boolean") v[f.name] = f.name === "passport_required" || f.name === "active";
    else if (f.type === "select") v[f.name] = f.options?.[0]?.value ?? "";
    else v[f.name] = "";
  }
  return v;
}

const inputClass =
  "w-full rounded-xl border border-forest-900/15 bg-white px-3.5 py-2.5 text-sm font-medium text-forest-950 focus:border-gold-400 focus:ring-2 focus:ring-gold-200 focus:outline-none";

export function ResourceManager({
  resource,
  config,
  readOnly,
}: {
  resource: string;
  config: ResourceConfig;
  readOnly: boolean;
}) {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<Row | null>(null);
  const [creating, setCreating] = useState(false);
  const [values, setValues] = useState<Record<string, unknown>>({});
  const [saving, setSaving] = useState(false);
  const [flash, setFlash] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/${resource}`, { cache: "no-store" });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error ?? "Erreur de chargement.");
      setRows(data.rows as Row[]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur de chargement.");
    } finally {
      setLoading(false);
    }
  }, [resource]);

  useEffect(() => {
    // Chargement des données à l'affichage / changement de ressource :
    // `load` gère lui-même son état (loading/error/rows) de façon asynchrone.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  function openCreate() {
    setValues(emptyValues(config.fields));
    setEditing(null);
    setCreating(true);
  }

  function openEdit(row: Row) {
    const v: Record<string, unknown> = {};
    for (const f of config.fields) {
      v[f.name] = row[f.name] ?? "";
    }
    setValues({ ...v, id: row.id });
    setEditing(row);
    setCreating(false);
  }

  function closeForm() {
    setCreating(false);
    setEditing(null);
  }

  async function save() {
    setSaving(true);
    setError(null);
    try {
      const payload: Record<string, unknown> = { ...values };
      for (const f of config.fields) {
        if (f.type === "number" && payload[f.name] === "") payload[f.name] = null;
      }
      const res = await fetch(`/api/admin/${resource}`, {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error ?? "Erreur d'enregistrement.");
      closeForm();
      setFlash("Enregistré — la modification est immédiatement visible côté voyageur. ✓");
      setTimeout(() => setFlash(null), 4000);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur d'enregistrement.");
    } finally {
      setSaving(false);
    }
  }

  async function remove(row: Row) {
    if (!window.confirm(`Supprimer la fiche « ${String(row[config.titleField] ?? row.id)} » ?`)) return;
    setError(null);
    try {
      const res = await fetch(`/api/admin/${resource}?id=${row.id}`, { method: "DELETE" });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error ?? "Erreur de suppression.");
      setFlash("Fiche supprimée.");
      setTimeout(() => setFlash(null), 3000);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur de suppression.");
    }
  }

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold text-forest-950">
            {config.emoji} Gestion — {config.label}
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-forest-700">{config.description}</p>
        </div>
        {!readOnly && config.fields.length > 0 ? (
          <button
            type="button"
            onClick={openCreate}
            className="rounded-full bg-forest-900 px-5 py-2.5 text-sm font-bold text-white shadow-soft transition-colors hover:bg-forest-800"
          >
            ＋ Nouveau
          </button>
        ) : null}
      </div>

      {flash ? (
        <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
          {flash}
        </div>
      ) : null}
      {error ? (
        <div className="mb-4 rounded-xl border border-coral-200 bg-coral-50 px-4 py-3 text-sm font-semibold text-coral-700">
          {error}
        </div>
      ) : null}

      {(creating || editing) && config.fields.length > 0 ? (
        <div className="mb-6 rounded-2xl border border-forest-900/8 bg-white p-6 shadow-soft">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-forest-950">
              {editing ? `Modifier — #${String(editing.id)}` : "Nouvelle fiche"}
            </h2>
            <button type="button" onClick={closeForm} className="text-sm font-bold text-forest-500 hover:text-forest-900">
              ✕ Fermer
            </button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {config.fields.map((f) => (
              <div key={f.name} className={cn(f.type === "textarea" && "sm:col-span-2")}>
                <label className="mb-1.5 block text-xs font-bold tracking-wide text-forest-700 uppercase">
                  {f.label}
                  {f.required ? <span className="text-coral-600"> *</span> : null}
                </label>
                {f.type === "select" ? (
                  <select
                    value={String(values[f.name] ?? "")}
                    onChange={(e) => setValues((v) => ({ ...v, [f.name]: e.target.value }))}
                    className={inputClass}
                  >
                    {f.options?.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                ) : f.type === "textarea" ? (
                  <textarea
                    rows={3}
                    value={String(values[f.name] ?? "")}
                    onChange={(e) => setValues((v) => ({ ...v, [f.name]: e.target.value }))}
                    className={inputClass}
                  />
                ) : f.type === "boolean" ? (
                  <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-forest-900/15 px-4 py-3">
                    <input
                      type="checkbox"
                      checked={values[f.name] === true}
                      onChange={(e) => setValues((v) => ({ ...v, [f.name]: e.target.checked }))}
                      className="size-4 accent-forest-800"
                    />
                    <span className="text-sm font-semibold text-forest-900">
                      {values[f.name] === true ? "Oui" : "Non"}
                    </span>
                  </label>
                ) : (
                  <input
                    type={f.type === "number" ? "number" : "text"}
                    value={String(values[f.name] ?? "")}
                    onChange={(e) =>
                      setValues((v) => ({
                        ...v,
                        [f.name]: f.type === "number" ? e.target.value : e.target.value,
                      }))
                    }
                    placeholder={f.helper ?? ""}
                    className={inputClass}
                  />
                )}
                {f.helper ? <p className="mt-1 text-[11px] text-forest-500">{f.helper}</p> : null}
              </div>
            ))}
          </div>
          <div className="mt-5 flex gap-3">
            <button
              type="button"
              onClick={save}
              disabled={saving}
              className="rounded-full bg-gold-400 px-6 py-2.5 text-sm font-bold text-forest-950 transition-colors hover:bg-gold-300 disabled:opacity-60"
            >
              {saving ? "Enregistrement…" : "Enregistrer et publier"}
            </button>
            <button
              type="button"
              onClick={closeForm}
              className="rounded-full border border-forest-900/15 px-6 py-2.5 text-sm font-bold text-forest-800 hover:bg-forest-900/5"
            >
              Annuler
            </button>
          </div>
        </div>
      ) : null}

      {/* Tableau */}
      <div className="overflow-hidden rounded-2xl border border-forest-900/8 bg-white shadow-soft">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-forest-900/8 bg-sand-50 text-[11px] tracking-wide text-forest-600 uppercase">
                {config.columns.map((c) => (
                  <th key={c.name} className="px-4 py-3 font-bold">
                    {c.label}
                  </th>
                ))}
                {config.fields.length > 0 ? (
                  <th className="px-4 py-3 text-right font-bold">Actions</th>
                ) : null}
              </tr>
            </thead>
            <tbody className="divide-y divide-forest-900/6">
              {loading ? (
                <tr>
                  <td colSpan={config.columns.length + 1} className="px-4 py-10 text-center text-forest-500">
                    Chargement…
                  </td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={config.columns.length + 1} className="px-4 py-10 text-center text-forest-500">
                    Aucune donnée pour le moment.
                  </td>
                </tr>
              ) : (
                rows.map((row) => (
                  <tr key={String(row.id)} className="hover:bg-sand-50/60">
                    {config.columns.map((c) => (
                      <td key={c.name} className="px-4 py-3 align-top">
                        {c.name === config.titleField ? (
                          <span className="font-bold text-forest-950">
                            {renderCell(c.name, c.render, row[c.name])}
                          </span>
                        ) : c.render === "status" || c.render === "severity" ? (
                          <Badge
                            className={
                              String(row[c.name]) === "closed" || String(row[c.name]) === "urgent" || String(row[c.name]) === "suspended"
                                ? "bg-red-50 text-red-700 ring-red-200"
                                : String(row[c.name]) === "open" || String(row[c.name]) === "active" || String(row[c.name]) === "published" || String(row[c.name]) === "info"
                                  ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
                                  : "bg-amber-50 text-amber-700 ring-amber-200"
                            }
                          >
                            {renderCell(c.name, c.render, row[c.name])}
                          </Badge>
                        ) : (
                          <span className="text-forest-800">{renderCell(c.name, c.render, row[c.name])}</span>
                        )}
                      </td>
                    ))}
                    {config.fields.length > 0 ? (
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        {!readOnly ? (
                          <button
                            type="button"
                            onClick={() => openEdit(row)}
                            className="rounded-full px-3 py-1.5 text-xs font-bold text-forest-800 hover:bg-forest-900/8"
                          >
                            Modifier
                          </button>
                        ) : null}
                        {!readOnly ? (
                          <button
                            type="button"
                            onClick={() => remove(row)}
                            className="rounded-full px-3 py-1.5 text-xs font-bold text-coral-600 hover:bg-coral-50"
                          >
                            Supprimer
                          </button>
                        ) : (
                          <span className="text-xs text-forest-400">Lecture seule</span>
                        )}
                      </td>
                    ) : null}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <p className="mt-4 text-xs text-forest-500">
        💡 Toute modification est répercutée immédiatement sur les pages voyageurs (alertes,
        frontières, transport, formalités…). Ouvrez le site dans un autre onglet pour le vérifier.
      </p>
    </div>
  );
}
