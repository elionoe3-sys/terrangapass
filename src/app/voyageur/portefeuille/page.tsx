import { addPassAction, linkExternalPassAction } from "@/app/voyageur/actions";
import { getDemoTraveler, getPassCatalog, getWallet } from "@/lib/traveler-data";
import { Badge, Card, NoticeBox, PageHeader, SectionLabel, StatusDot } from "@/components/ui";
import { PASS_STATUS_META, PASS_TYPE_META, formatDateFr, formatPrice, metaOf } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function PortefeuillePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const added = sp.added === "1";
  const linked = sp.linked === "1";

  const traveler = await getDemoTraveler();
  const wallet = traveler ? await getWallet(traveler.id) : [];
  const catalog = await getPassCatalog();

  const linkableCatalog = catalog.filter((c) => c.linkable);
  const purchasableCatalog = catalog.filter((c) => !c.linkable);

  return (
    <>
      <PageHeader
        eyebrow="Espace voyageur · Portefeuille"
        title="Mes titres de transport"
        description="Titres numériques Teranga Pass et titres d'opérateurs existants (comme le BRT de Dakar) rattachés à votre compte."
      />

      <div className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        {added ? (
          <NoticeBox kind="live" className="mb-8">
            Titre ajouté à votre portefeuille.
          </NoticeBox>
        ) : null}
        {linked ? (
          <NoticeBox kind="live" className="mb-8">
            Titre existant rattaché avec succès à votre portefeuille Teranga Pass.
          </NoticeBox>
        ) : null}

        <SectionLabel>Mon portefeuille</SectionLabel>
        {wallet.length === 0 ? (
          <Card className="mb-12 p-8 text-center text-sm text-forest-600">
            Aucun titre pour le moment — ajoutez-en un depuis le catalogue ci-dessous.
          </Card>
        ) : (
          <div className="mb-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {wallet.map((p) => {
              const typeMeta = PASS_TYPE_META[p.type];
              const statusMeta = metaOf(PASS_STATUS_META, p.status);
              return (
                <Card
                  key={p.id}
                  className="relative overflow-hidden bg-forest-950 p-5 text-white"
                >
                  <div className="bg-pattern-diamond-dark absolute inset-0" aria-hidden="true" />
                  <div className="relative">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-2xl">{typeMeta.emoji}</span>
                      <Badge className={statusMeta.badgeClass}>
                        <StatusDot className={statusMeta.dotClass} />
                        {statusMeta.label}
                      </Badge>
                    </div>
                    <p className="mt-3 font-display text-lg font-semibold">{p.name}</p>
                    <p className="text-xs text-sand-200/70">{p.operator}</p>
                    {p.network ? <p className="mt-1 text-[11px] text-sand-200/60">{p.network}</p> : null}

                    <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-xs">
                      <span className="font-mono tracking-wider text-gold-300">{p.code}</span>
                      {p.tripsRemaining != null ? (
                        <span className="text-sand-200/80">{p.tripsRemaining} trajets restants</span>
                      ) : null}
                    </div>
                    {p.linkedExternalRef ? (
                      <p className="mt-2 text-[11px] text-sand-200/60">
                        Rattaché à {p.externalProvider ?? "un opérateur externe"} · Réf. {p.linkedExternalRef}
                      </p>
                    ) : null}
                    {p.expiresAt ? (
                      <p className="mt-1 text-[11px] text-sand-200/60">
                        Valable jusqu&apos;au {formatDateFr(p.expiresAt)}
                      </p>
                    ) : null}
                  </div>
                </Card>
              );
            })}
          </div>
        )}

        <SectionLabel>Rattacher un titre existant</SectionLabel>
        <NoticeBox kind="demo" className="mb-6">
          Vous possédez déjà une carte ou un compte BRT Dakar ? Rattachez-le pour le retrouver
          ici. En démo, cette action enregistre simplement la référence saisie — le raccordement
          réel à l&apos;API de l&apos;opérateur se fera lors de l&apos;intégration finale.
        </NoticeBox>
        <div className="mb-12 grid gap-4 sm:grid-cols-2">
          {linkableCatalog.map((c) => (
            <Card key={c.id} className="p-6">
              <div className="flex items-center gap-3">
                <span className="flex size-11 items-center justify-center rounded-xl bg-forest-50 text-xl ring-1 ring-forest-900/5">
                  {PASS_TYPE_META[c.type].emoji}
                </span>
                <div>
                  <p className="font-bold text-forest-950">{c.name}</p>
                  <p className="text-xs text-forest-600">{c.operator}</p>
                </div>
              </div>
              {c.description ? (
                <p className="mt-3 text-sm leading-relaxed text-forest-700/80">{c.description}</p>
              ) : null}
              <form action={linkExternalPassAction} className="mt-4 flex flex-wrap items-end gap-2 border-t border-forest-900/8 pt-4">
                <input type="hidden" name="catalogId" value={c.id} />
                <label className="flex flex-1 flex-col gap-1 text-xs font-semibold text-forest-700">
                  Numéro de carte / compte {c.externalProvider ?? "existant"}
                  <input
                    type="text"
                    name="externalRef"
                    required
                    placeholder="ex. BRT-CARD-XXXXXXX"
                    className="rounded-lg border border-forest-900/15 px-2.5 py-1.5 text-sm text-forest-950"
                  />
                </label>
                <button
                  type="submit"
                  className="rounded-full bg-forest-900 px-5 py-2 text-sm font-bold text-white shadow-soft transition-all hover:bg-forest-800"
                >
                  Rattacher
                </button>
              </form>
            </Card>
          ))}
        </div>

        <SectionLabel>Acheter un nouveau titre</SectionLabel>
        <div className="grid gap-4 sm:grid-cols-2">
          {purchasableCatalog.map((c) => (
            <Card key={c.id} className="p-6">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex size-11 items-center justify-center rounded-xl bg-forest-50 text-xl ring-1 ring-forest-900/5">
                    {PASS_TYPE_META[c.type].emoji}
                  </span>
                  <div>
                    <p className="font-bold text-forest-950">{c.name}</p>
                    <p className="text-xs text-forest-600">{c.operator}</p>
                  </div>
                </div>
                <p className="font-display text-lg font-semibold text-forest-950">{formatPrice(c.price)}</p>
              </div>
              {c.description ? (
                <p className="mt-3 text-sm leading-relaxed text-forest-700/80">{c.description}</p>
              ) : null}
              {c.validity ? <p className="mt-1 text-xs text-forest-600">{c.validity}</p> : null}
              <form action={addPassAction} className="mt-4 border-t border-forest-900/8 pt-4">
                <input type="hidden" name="catalogId" value={c.id} />
                <button
                  type="submit"
                  className="w-full rounded-full bg-forest-900 px-5 py-2 text-sm font-bold text-white shadow-soft transition-all hover:bg-forest-800"
                >
                  Ajouter à mon portefeuille
                </button>
              </form>
            </Card>
          ))}
        </div>
      </div>
    </>
  );
}
