import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/config/app";
import { avatarById, mascotById } from "@/config/characters";
import { hostList, hosts } from "@/config/hosts";
import { dailyPicks, gameById, gamesFor, mechanicIcons, skillsFor } from "@/games/registry";
import { getDictionary } from "@/i18n";
import { fmt } from "@/i18n/format";
import { requireChild } from "@/lib/kid";
import { KidGate } from "@/components/kid-gate";
import { Buddy } from "@/components/buddy";
import { MascotPicker } from "./mascot-picker";
import { friendsActivity, friendsOf, splitChallenges } from "@/lib/friends";

export default async function KidHome({ params }: PageProps<"/[lang]/play/[childId]">) {
  const { lang, childId } = await params;
  if (!isLocale(lang)) notFound();
  const t = await getDictionary(lang);
  const { child, parent, supabase } = await requireChild(lang, childId);

  const gate = {
    childId,
    lang,
    dailyLimitMinutes: parent.daily_limit_minutes,
    quietStart: parent.quiet_hours_start,
    quietEnd: parent.quiet_hours_end,
    texts: { timeUp: t.kid.timeUp, quietHours: t.kid.quietHours, parentArea: t.kid.parentArea },
  };

  const mascot = mascotById(child.mascot);
  if (!mascot) {
    return (
      <KidGate {...gate}>
        <main className="safe-area no-select flex min-h-dvh items-center justify-center">
          <MascotPicker lang={lang} childId={childId} title={t.kid.chooseMascot} intro={t.kid.mascotIntro} />
        </main>
      </KidGate>
    );
  }

  const [{ data: results }, friends, activity] = await Promise.all([
    supabase.from("activity_results").select("game_id, correct").eq("child_id", childId),
    friendsOf(childId),
    friendsActivity(childId),
  ]);
  const hasFriends = friends.some((f) => f.status === "active");
  const friendBadge =
    [...activity.unreadBy.values()].reduce((a, b) => a + b, 0) + splitChallenges(activity.challenges, childId).toPlay.length;
  const stars = (results ?? []).reduce((sum, r) => sum + r.correct, 0);
  const avatar = avatarById(child.avatar);

  // quante volte è stato giocato ogni argomento: serve a proporre quelli meno visti
  const played = new Map<string, number>();
  for (const r of results ?? []) {
    const skillId = gameById(r.game_id)?.skill.id;
    if (skillId) played.set(skillId, (played.get(skillId) ?? 0) + 1);
  }
  // Giorno calcolato sul server: la proposta cambia ogni giorno, uguale per tutta la giornata.
  // eslint-disable-next-line react-hooks/purity
  const today = Math.floor(Date.now() / 86_400_000);
  const picks = dailyPicks(child.grade, lang, played, today);
  const worlds = hostList
    .map((h) => ({ host: h, topics: skillsFor(child.grade, lang, h.subject).length, games: gamesFor(child.grade, lang, h.subject).length }))
    .filter((w) => w.games > 0);

  return (
    <KidGate {...gate}>
      <main className="safe-area no-select mx-auto flex min-h-dvh max-w-5xl flex-col gap-7 pb-8">
        <header className="flex items-center justify-between gap-3">
          <Link href={`/${lang}/play`} className="flex items-center gap-3">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl text-4xl" style={{ background: avatar.color }}>
              {avatar.emoji}
            </span>
            <span className="flex flex-col">
              <span className="font-display text-2xl leading-tight font-extrabold">{fmt(t.kid.hello, { name: child.nickname })}</span>
              <span className="text-sm font-bold text-ink-soft">🎒 {t.grades[child.grade]}</span>
            </span>
          </Link>
          <span className="flex items-center gap-2 rounded-full bg-paper px-4 py-2 font-display text-xl font-bold shadow-[inset_0_0_0_2px_var(--color-line)]">
            ⭐ {stars}
          </span>
        </header>

        {picks.length > 0 && (
          <section className="flex flex-col gap-3">
            <h2 className="font-display text-2xl font-extrabold">✨ {t.kid.today}</h2>
            <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-4 sm:overflow-visible sm:px-0">
              {picks.map((g, i) => {
                const h = hosts[g.skill.subject];
                return (
                  <Link
                    key={g.id}
                    href={`/${lang}/play/${childId}/games/${g.id}`}
                    className="animate-pop relative flex w-40 shrink-0 snap-start flex-col gap-2 rounded-[1.75rem] p-4 shadow-[0_5px_0_rgba(0,0,0,0.12)] transition active:scale-95 sm:w-auto"
                    style={{ background: h.color, animationDelay: `${i * 60}ms` }}
                  >
                    <span className="flex items-start justify-between">
                      <span className="text-5xl">{g.skill.icon}</span>
                      <Buddy id={h.id} size={46} still />
                    </span>
                    <span className="font-display text-lg leading-tight font-extrabold">{g.skill.title[lang]}</span>
                    <span className="w-fit rounded-full bg-white/70 px-2.5 py-0.5 text-sm font-bold">{mechanicIcons[g.mechanic]} {t.games.mechanics[g.mechanic].name}</span>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        <section className="flex flex-col gap-3">
          <h2 className="font-display text-2xl font-extrabold">🗺️ {t.kid.worlds}</h2>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
            {worlds.map(({ host: h, topics, games }, i) => (
              <Link
                key={h.subject}
                href={`/${lang}/play/${childId}/world/${h.subject}`}
                className="animate-pop flex flex-col items-center gap-1 rounded-[2rem] p-4 text-center shadow-[0_6px_0_rgba(0,0,0,0.12)] transition active:scale-95 sm:flex-row sm:gap-4 sm:p-5 sm:text-left"
                style={{ background: h.color, animationDelay: `${i * 60}ms` }}
              >
                <Buddy id={h.id} size={104} />
                <span className="flex flex-col gap-0.5">
                  <span className="font-display text-xl leading-tight font-extrabold sm:text-2xl">{h.label[lang]}</span>
                  <span className="text-sm font-bold opacity-75">{h.world[lang]}</span>
                  <span className="mt-1 w-fit self-center rounded-full bg-white/70 px-2.5 py-0.5 text-sm font-bold sm:self-start">
                    {fmt(t.kid.gamesCount, { n: String(games) })} · {fmt(t.kid.topics, { n: String(topics) })}
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </section>

        <section className="grid gap-4 sm:grid-cols-2">
          {child.chat_enabled && (
            <Link
              href={`/${lang}/play/${childId}/chat`}
              className="card flex items-center gap-4 p-4 transition active:scale-[0.98]"
              style={{ background: mascot.color }}
            >
              <Buddy id={mascot.id} size={84} />
              <span className="flex flex-col gap-1">
                <span className="font-display text-2xl leading-tight font-extrabold">{fmt(t.kid.chat, { mascot: mascot.name })}</span>
                <span className="text-lg opacity-80">💬</span>
              </span>
            </Link>
          )}
          {hasFriends && (
            <Link href={`/${lang}/play/${childId}/friends`} className="card relative flex items-center gap-4 bg-sun! p-4 transition active:scale-[0.98]">
              <span className="text-6xl">🤝</span>
              <span className="font-display text-2xl font-extrabold">{t.kid.friends.title}</span>
              {friendBadge > 0 && (
                <span className="ml-auto flex h-10 min-w-10 items-center justify-center rounded-full bg-coral px-3 font-display text-xl font-bold text-white">{friendBadge}</span>
              )}
            </Link>
          )}
        </section>
      </main>
    </KidGate>
  );
}
