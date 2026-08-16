import Link from "next/link";
import { getAlerts, getCountries, getDestinations, getLatestBorderUpdate } from "@/lib/data";
import { JourneyForm } from "@/components/journey-form";
import { NoticeBox, SectionLabel } from "@/components/ui";
import { timeAgo } from "@/lib/utils";

export const dynamic = "force-dynamic";

const MODULES = [
  {
    href: "/formalites",
    emoji: "🛂",
    title: "Formalités",
    text: "Passeport, visa et documents nécessaires, selon votre nationalité, votre destination et la durée de votre séjour.",
  },
  {
    href: "/transport",
    emoji: "🚗",
    title: "Transport",
    text: "Route, bus, ferry et avion entre Dakar, Banjul et au-delà — horaires, opérateurs et prix indicatifs.",
  },
  {
    href: "/hebergement",
    emoji: "🏨",
    title: "Hébergement",
    text: "Hôtels et lodges enregistrés et vérifiés, avec prix indicatifs transparents.",
  },
  {
    href: "/alertes",
    emoji: "📢",
    title: "Informations en temps réel",
    text: "Alertes mises à jour en continu par les administrateurs : frontières, transports et conditions locales.",
  },
];

export default async function HomePage() {
  const [countries, destinations, alerts, latestBorderUpdate] = await Promise.all([
    getCountries(),
    getDestinations(),
    getAlerts(true),
    getLatestBorderUpdate(),
  ]);

  const snDest = destinations.filter((d) => d.countryCode === "SN").slice(0, 3);
  const gmDest = destinations.filter((d) => d.countryCode === "GM").slice(0, 3);

  return (
    <>
      {/* ------------------------------------------------------------ */}
      {/* Hero                                                          */}
      {/* ------------------------------------------------------------ */}
      <section className="relative overflow-hidden bg-forest-950 text-white">
        <div className="bg-pattern-diamond-dark absolute inset-0" aria-hidden="true" />
        <div
          className="absolute -top-40 right-[-10%] h-[480px] w-[480px] rounded-full bg-forest-700/40 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-[1.1fr_1fr]">
            <div className="animate-fade-up">
              <p className="inline-flex items-center gap-2 rounded-full border border-gold-400/30 bg-gold-400/10 px-4 py-1.5 text-xs font-bold tracking-wide text-gold-300">
                <span className="animate-pulse-soft inline-block size-1.5 rounded-full bg-gold-400" />
                Sénégal ↔ Gambie · Plateforme d&apos;information touristique
              </p>
              <h1 className="mt-6 font-display text-4xl leading-[1.08] font-semibold tracking-tight sm:text-5xl lg:text-6xl">
                Votre voyage
                <br />
                commence <span className="text-gold-400">ici.</span>
              </h1>
              <p className="mt-5 text-lg font-semibold text-gold-300">
                Formalités. Transport. Hébergement. Informations.
              </p>
              <p className="mt-3 max-w-md text-base leading-relaxed text-sand-200/85">
                Tout ce dont vous avez besoin pour voyager au Sénégal et en Gambie — une seule
                plateforme, une information structurée, un parcours simplifié.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href="#prepare"
                  className="rounded-full bg-gold-400 px-7 py-3.5 text-sm font-bold text-forest-950 shadow-lift transition-all hover:bg-gold-300"
                >
                  Préparer mon voyage
                </a>
                <a
                  href="#destinations"
                  className="rounded-full border border-white/25 bg-white/5 px-7 py-3.5 text-sm font-bold text-white backdrop-blur transition-colors hover:bg-white/10"
                >
                  Explorer les destinations
                </a>
              </div>
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-sand-200/70">
                <span className="flex items-center gap-2">
                  <span className="inline-block size-1.5 rounded-full bg-emerald-400" />
                  {latestBorderUpdate
                    ? `Frontières mises à jour ${timeAgo(latestBorderUpdate)}`
                    : "Statut des frontières"}
                </span>
                <span className="flex items-center gap-2">
                  <span className="inline-block size-1.5 rounded-full bg-gold-400" />
                  {alerts.length} alertes actives côté voyageurs
                </span>
              </div>
            </div>

            <div id="prepare" className="animate-fade-up scroll-mt-24" style={{ animationDelay: "120ms" }}>
              <JourneyForm countries={countries} />
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ */}
      {/* Promesse + 4 modules                                          */}
      {/* ------------------------------------------------------------ */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <div className="ornament mx-auto" aria-hidden="true" />
          <h2 className="mt-4 font-display text-2xl font-semibold tracking-tight text-forest-950 sm:text-3xl">
            Un voyage. Une information fiable.
            <br className="hidden sm:block" /> Un parcours simplifié.
          </h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {MODULES.map((m) => (
            <Link
              key={m.href}
              href={m.href}
              className="card-lift group rounded-2xl border border-forest-900/8 bg-white p-6 shadow-soft"
            >
              <span className="flex size-12 items-center justify-center rounded-2xl bg-forest-50 text-2xl ring-1 ring-forest-900/5">
                {m.emoji}
              </span>
              <h3 className="mt-4 text-base font-bold text-forest-950 group-hover:text-forest-700">
                {m.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-forest-700/90">{m.text}</p>
              <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-gold-600">
                Découvrir
                <span className="transition-transform group-hover:translate-x-0.5">→</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* ------------------------------------------------------------ */}
      {/* Destinations                                                  */}
      {/* ------------------------------------------------------------ */}
      <section id="destinations" className="scroll-mt-24 bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionLabel>Destinations</SectionLabel>
          <div className="grid gap-5 md:grid-cols-2">
            {[
              {
                code: "SN",
                flag: "🇸🇳",
                name: "Sénégal",
                text: "De Dakar à Saly, avec l'incontournable Île de Gorée : plages, histoire et porte d'entrée vers la Gambie.",
                image: "/images/coast.jpg",
                chips: snDest,
              },
              {
                code: "GM",
                flag: "🇬🇲",
                name: "Gambie",
                text: "Le plus petit pays d'Afrique continentale, au bord du fleuve Gambie : écoute, plages et écotourisme.",
                image: "/images/ferry2.jpg",
                chips: gmDest,
              },
            ].map((d) => (
              <div key={d.code} className="card-lift group overflow-hidden rounded-3xl border border-forest-900/8 bg-white shadow-soft">
                <div className="relative h-56 overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={d.image}
                    alt={d.name}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-forest-950/70 via-transparent to-transparent" />
                  <div className="absolute bottom-4 left-5">
                    <p className="text-3xl">{d.flag}</p>
                    <p className="font-display text-2xl font-semibold text-white">{d.name}</p>
                  </div>
                </div>
                <div className="p-6">
                  <p className="text-sm leading-relaxed text-forest-700">{d.text}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {d.chips.map((c) => (
                      <Link
                        key={c.id}
                        href={`/explorer?cat=activities`}
                        className="rounded-full bg-sand-100 px-3 py-1 text-xs font-semibold text-forest-800 transition-colors hover:bg-gold-100"
                      >
                        {c.name}
                      </Link>
                    ))}
                  </div>
                  <Link
                    href={`/parcours?dest=${d.code}&nationality=FR&duration=w7_30&purpose=tourisme`}
                    className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-forest-900 transition-colors hover:text-gold-600"
                  >
                    Préparer ce voyage →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ */}
      {/* Prix transparents                                             */}
      {/* ------------------------------------------------------------ */}
      <section className="bg-pattern-stripes bg-forest-950">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 py-14 sm:px-6 md:flex-row md:items-center">
          <div>
            <p className="text-xs font-bold tracking-[0.18em] text-gold-400 uppercase">
              Comprendre les prix
            </p>
            <h2 className="mt-3 font-display text-2xl font-semibold text-white sm:text-3xl">
              Des prix indicatifs, vérifiés et datés.
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-sand-200/85">
              Chaque prestation affiche son prix indicatif, ce qui est inclus, ce qui ne l&apos;est
              pas, et la date de dernière vérification.
            </p>
          </div>
          <Link
            href="/prix"
            className="shrink-0 rounded-full bg-white px-7 py-3.5 text-sm font-bold text-forest-950 transition-colors hover:bg-gold-200"
          >
            Voir les prix vérifiés
          </Link>
        </div>
      </section>

      {/* ------------------------------------------------------------ */}
      {/* Vision                                                        */}
      {/* ------------------------------------------------------------ */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
        <div className="rounded-3xl border border-forest-900/8 bg-white p-8 shadow-soft sm:p-10">
          <div className="grid items-center gap-8 md:grid-cols-[1fr_1.2fr]">
            <div>
              <p className="text-xs font-bold tracking-[0.18em] text-gold-600 uppercase">
                La vision
              </p>
              <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight text-forest-950 sm:text-3xl">
                Une couche numérique d&apos;information touristique.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-forest-700">
                Centralisation, structuration, mise à jour, diffusion&nbsp;: la même information
                partagée entre les administrations et les acteurs du tourisme, pour un seul parcours
                côté voyageur.
              </p>
            </div>
            <ol className="grid gap-3 sm:grid-cols-2">
              {[
                "Une seule information",
                "Une seule source structurée",
                "Plusieurs administrations",
                "Plusieurs acteurs touristiques",
                "Un seul parcours pour le voyageur",
              ].map((item, i) => (
                <li
                  key={item}
                  className="flex items-center gap-3 rounded-2xl bg-sand-50 px-4 py-3.5 text-sm font-semibold text-forest-900"
                >
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-forest-900 font-display text-xs font-bold text-gold-400">
                    {i + 1}
                  </span>
                  {item}
                </li>
              ))}
            </ol>
          </div>
        </div>
        <div className="mt-8">
          <NoticeBox kind="demo">
            Prototype de démonstration — les informations affichées ne sont pas officiellement
            validées par les gouvernements. L&apos;architecture est prévue pour connecter
            ultérieurement des administrations et sources officielles.
          </NoticeBox>
        </div>
      </section>
    </>
  );
}
