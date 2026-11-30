import Link from "next/link";
import { notFound } from "next/navigation";
import { appName, isLocale } from "@/config/app";
import { grades } from "@/config/grades";
import { hostList, hosts } from "@/config/hosts";
import { catalogStats, gamesFor, mechanicIcons, skillsFor } from "@/games/registry";
import { mechanics } from "@/games/types";
import { getDictionary } from "@/i18n";
import { currentParent } from "@/lib/supabase/server";
import { LanguageSwitch } from "@/components/language-switch";
import { Buddy } from "@/components/buddy";
import { ClassExplorer, type ClassData } from "./class-explorer";

export default async function Landing({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = await getDictionary(lang);
  const session = await currentParent();
  const ctaHref = session ? `/${lang}/play` : `/${lang}/login`;

  // I numeri della pagina vengono dal catalogo vero dei giochi: quello che c'è scritto è quello che c'è nell'app.
  const classes: ClassData[] = grades.map((grade) => ({
    grade,
    label: t.grades[grade],
    games: catalogStats(grade, lang).games,
    topics: catalogStats(grade, lang).skills,
    subjects: hostList
      .map((h) => {
        const list = skillsFor(grade, lang, h.subject);
        return { id: h.subject, host: h.id, label: h.label[lang], color: h.color, games: gamesFor(grade, lang, h.subject).length, examples: list.slice(0, 5).map((s) => s.title[lang]), more: Math.max(0, list.length - 5) };
      })
      .filter((s) => s.games > 0),
  }));
  const allGames = new Set(grades.flatMap((g) => gamesFor(g, lang).map((x) => x.id))).size;
  // solo i mondi che hanno giochi in questa lingua (il programma completo oggi è quello italiano)
  const live = hostList.filter((h) => grades.some((g) => gamesFor(g, lang, h.subject).length > 0));
  const stats: [string, string][] = [
    [String(allGames), t.landing.stats.games],
    [String(live.length), t.landing.stats.subjects],
    [String(grades.length), t.landing.stats.grades],
    ["0", t.landing.stats.ads],
  ];

  return (
    <div className="safe-area mx-auto flex max-w-6xl flex-col gap-20 pb-10">
      <header className="flex items-center justify-between gap-3">
        <Link href={`/${lang}`} className="flex items-center gap-2 font-display text-2xl font-extrabold">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icons/icon-192.png" alt="" className="h-10 w-10 rounded-xl" />
          {appName}
        </Link>
        <nav className="flex items-center gap-2">
          <LanguageSwitch current={lang} />
          <Link href={ctaHref} className="btn btn-ghost !min-h-11 !px-4 !text-base">
            {session ? t.kid.games : t.landing.login}
          </Link>
        </nav>
      </header>

      <section className="grid items-center gap-10 md:grid-cols-[1.05fr_1fr]">
        <div className="flex flex-col gap-6">
          <span className="w-fit rounded-full bg-brand-soft px-4 py-1.5 text-sm font-bold text-brand">{t.landing.badge}</span>
          <h1 className="font-display text-5xl leading-[1.05] font-extrabold sm:text-6xl lg:text-7xl">{t.landing.title}</h1>
          <p className="text-lg text-ink-soft sm:text-xl">{t.landing.subtitle}</p>
          <div className="flex flex-wrap gap-3">
            <Link href={ctaHref} className="btn btn-coral !min-h-14 !px-8 !text-xl">▶ {t.landing.cta}</Link>
            <a href="#giochi" className="btn btn-ghost !min-h-14">{t.landing.ctaSecondary}</a>
          </div>
          <p className="text-sm font-bold text-ink-soft">{t.landing.beta}</p>
        </div>
        <div className="mx-auto grid w-full max-w-md grid-cols-3 gap-3" aria-hidden>
          {live.map((h, i) => (
            <div
              key={h.id}
              className={`animate-pop flex flex-col items-center gap-1 rounded-[1.75rem] p-3 shadow-[0_5px_0_rgba(0,0,0,0.1)] ${i === 6 ? "col-start-2" : ""}`}
              style={{ background: h.color, animationDelay: `${i * 70}ms` }}
            >
              <Buddy id={h.id} size={88} />
              <span className="font-display text-lg leading-none font-extrabold">{h.name}</span>
              <span className="text-center text-xs font-bold opacity-75">{h.label[lang]}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map(([value, label]) => (
          <div key={label} className="card flex flex-col items-center p-5 text-center">
            <span className="font-display text-5xl font-extrabold text-brand">{value}</span>
            <span className="font-bold text-ink-soft">{label}</span>
          </div>
        ))}
      </section>

      <section id="giochi" className="flex scroll-mt-6 flex-col gap-5">
        <div className="flex flex-col gap-2">
          <h2 className="font-display text-4xl font-extrabold">🎒 {t.landing.classTitle}</h2>
          <p className="max-w-3xl text-lg text-ink-soft">{t.landing.classText}</p>
        </div>
        <ClassExplorer classes={classes} initial="g2" t={{ games: t.landing.classGames, topics: t.landing.classTopics, more: t.landing.classMore }} />
      </section>

      <section className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <h2 className="font-display text-4xl font-extrabold">{t.landing.friendsTitle}</h2>
          <p className="max-w-3xl text-lg text-ink-soft">{t.landing.friendsText}</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {live.map((h) => (
            <div key={h.id} className="card flex items-center gap-4 p-4">
              <span className="flex h-24 w-24 shrink-0 items-center justify-center rounded-3xl" style={{ background: h.color }}>
                <Buddy id={h.id} size={84} still />
              </span>
              <div className="flex flex-col">
                <span className="font-display text-2xl font-extrabold">{h.name}</span>
                <span className="text-sm font-bold" style={{ color: h.deep }}>{h.world[lang]}</span>
                <span className="text-ink-soft">{t.landing.friends[h.subject]}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <h2 className="font-display text-4xl font-extrabold">🎮 {t.landing.gamesTitle}</h2>
          <p className="max-w-3xl text-lg text-ink-soft">{t.landing.gamesText}</p>
        </div>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {mechanics.map((m) => (
            <li key={m} className="card flex flex-col gap-1 p-4">
              <span className="text-4xl">{mechanicIcons[m]}</span>
              <span className="font-display text-lg leading-tight font-extrabold">{t.games.mechanics[m].name}</span>
              <span className="text-sm text-ink-soft">{t.games.mechanics[m].how}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-5">
        <h2 className="font-display text-4xl font-extrabold">👨‍👩‍👧 {t.landing.parentsTitle}</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {t.landing.parents.map((f) => (
            <div key={f.title} className="card flex flex-col gap-2 p-6">
              <span className="text-4xl">{f.icon}</span>
              <h3 className="font-display text-xl font-bold">{f.title}</h3>
              <p className="text-ink-soft">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="grid items-center gap-6 rounded-[2rem] p-7 md:grid-cols-[auto_1fr]" style={{ background: hosts.italian.color }}>
        <Buddy id="pip" size={150} />
        <div className="flex flex-col gap-3">
          <h2 className="font-display text-3xl font-extrabold">💬 {t.landing.aiTitle}</h2>
          <p className="text-lg">{t.landing.aiText}</p>
        </div>
      </section>

      <section className="grid gap-8 md:grid-cols-2">
        <div className="flex flex-col gap-4">
          <h2 className="font-display text-3xl font-extrabold">📲 {t.landing.installTitle}</h2>
          <ol className="flex flex-col gap-3">
            {t.landing.install.map((s, i) => (
              <li key={s} className="card flex items-center gap-4 p-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-sun font-display text-xl font-extrabold">{i + 1}</span>
                <span className="text-lg">{s}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="card flex flex-col gap-5 bg-ink! p-7 text-white">
          <h2 className="font-display text-3xl font-extrabold">🛡️ {t.landing.safetyTitle}</h2>
          <ul className="flex flex-col gap-3">
            {t.landing.safety.map((s) => (
              <li key={s} className="flex gap-3 text-lg"><span className="text-mint">✔</span>{s}</li>
            ))}
          </ul>
          <Link href={`/${lang}/trust`} className="btn btn-primary w-fit">{t.landing.trustCta}</Link>
        </div>
      </section>

      <section className="flex flex-col items-center gap-5 text-center">
        <div className="flex max-w-full flex-wrap justify-center gap-1">
          {live.map((h) => (
            <Buddy key={h.id} id={h.id} size={44} mood="happy" still />
          ))}
        </div>
        <Link href={ctaHref} className="btn btn-coral !min-h-16 !px-10 !text-2xl">▶ {t.landing.cta}</Link>
        <p className="text-sm font-bold text-ink-soft">{t.landing.beta}</p>
      </section>

      <footer className="flex flex-wrap items-center justify-between gap-3 text-sm text-ink-soft">
        <span>© {new Date().getFullYear()} {appName} · {t.landing.footer}</span>
        <span className="flex flex-wrap gap-4">
          <Link href={`/${lang}/trust/terms`} className="underline">{t.landing.terms}</Link>
          <Link href={`/${lang}/trust/privacy-policy`} className="underline">{t.common.privacy}</Link>
          <Link href={`/${lang}/trust`} className="underline">{t.common.trust}</Link>
        </span>
      </footer>
    </div>
  );
}
