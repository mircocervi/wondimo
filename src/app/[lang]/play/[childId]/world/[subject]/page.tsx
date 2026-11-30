import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/config/app";
import { hosts } from "@/config/hosts";
import { gameById, gamesOf, mechanicIcons, skillsFor } from "@/games/registry";
import { subjects, type Subject } from "@/games/types";
import { getDictionary } from "@/i18n";
import { fmt } from "@/i18n/format";
import { requireChild } from "@/lib/kid";
import { KidGate } from "@/components/kid-gate";
import { Buddy } from "@/components/buddy";
import { HostHello } from "./host-hello";

// Il mondo di una materia: il personaggio accoglie il bambino e mostra il percorso dell'anno,
// argomento per argomento, nell'ordine in cui si studiano a scuola.

export default async function World({ params }: PageProps<"/[lang]/play/[childId]/world/[subject]">) {
  const { lang, childId, subject } = await params;
  if (!isLocale(lang) || !(subjects as readonly string[]).includes(subject)) notFound();
  const t = await getDictionary(lang);
  const { child, parent, supabase } = await requireChild(lang, childId);
  const host = hosts[subject as Subject];
  const list = skillsFor(child.grade, lang, host.subject);
  if (!list.length) notFound();

  const { data: results } = await supabase.from("activity_results").select("game_id, correct").eq("child_id", childId).eq("subject", host.subject);
  // per ogni gioco: il numero più alto di stelle raccolte in una partita
  const best = new Map<string, number>();
  for (const r of results ?? []) {
    const id = gameById(r.game_id)?.id;
    if (id) best.set(id, Math.max(best.get(id) ?? 0, r.correct));
  }

  return (
    <KidGate
      childId={childId}
      lang={lang}
      dailyLimitMinutes={parent.daily_limit_minutes}
      quietStart={parent.quiet_hours_start}
      quietEnd={parent.quiet_hours_end}
      texts={{ timeUp: t.kid.timeUp, quietHours: t.kid.quietHours, parentArea: t.kid.parentArea }}
    >
      <div className="min-h-dvh" style={{ background: `linear-gradient(${host.color}, var(--color-cream) 26rem)` }}>
        <main className="safe-area no-select mx-auto flex min-h-dvh max-w-4xl flex-col gap-6 pb-10">
          <header className="flex items-center gap-3">
            <Link href={`/${lang}/play/${childId}`} className="btn btn-ghost !min-h-12 !w-12 !px-0 text-2xl" aria-label={t.common.back}>←</Link>
            <div className="flex flex-col">
              <h1 className="font-display text-3xl leading-tight font-extrabold">{host.world[lang]}</h1>
              <span className="font-bold text-ink/70">{host.label[lang]} · {fmt(t.kid.program, { grade: t.grades[child.grade] })}</span>
            </div>
          </header>

          <HostHello hostId={host.id} hello={host.hello[lang]} speaks={host.speaks ?? lang} label={t.games.tapToHear} />

          <ol className="relative flex flex-col gap-4">
            <span className="absolute top-6 bottom-6 left-[1.6rem] w-1.5 rounded-full bg-white/70" aria-hidden />
            {list.map((skill, i) => {
              const games = gamesOf(skill);
              const done = games.some((g) => best.has(g.id));
              return (
                <li key={skill.id} className="animate-pop relative flex gap-3" style={{ animationDelay: `${Math.min(i, 10) * 40}ms` }}>
                  <span
                    className={`z-10 flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-3xl shadow-[0_4px_0_rgba(0,0,0,0.12)] ${done ? "bg-mint" : "bg-paper"}`}
                  >
                    {skill.icon}
                  </span>
                  <div className="card flex flex-1 flex-col gap-3 p-4">
                    <h2 className="font-display text-xl leading-tight font-extrabold sm:text-2xl">{skill.title[lang]}</h2>
                    <div className="flex flex-wrap gap-2">
                      {games.map((g) => (
                        <Link
                          key={g.id}
                          href={`/${lang}/play/${childId}/games/${g.id}`}
                          className="flex items-center gap-2 rounded-2xl px-3.5 py-2.5 font-display text-lg font-bold shadow-[0_4px_0_rgba(0,0,0,0.12)] transition active:translate-y-0.5"
                          style={{ background: host.color }}
                        >
                          <span className="text-2xl">{mechanicIcons[g.mechanic]}</span>
                          {t.games.mechanics[g.mechanic].name}
                          {best.has(g.id) && <span className="rounded-full bg-white/75 px-2 text-sm">⭐ {best.get(g.id)}</span>}
                        </Link>
                      ))}
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
          <div className="flex justify-center"><Buddy id={host.id} mood="happy" size={120} still /></div>
        </main>
      </div>
    </KidGate>
  );
}
