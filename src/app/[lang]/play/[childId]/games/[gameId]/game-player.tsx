"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { Locale } from "@/config/app";
import { gradeIndex, type Grade } from "@/config/grades";
import { hosts } from "@/config/hosts";
import type { VoiceId } from "@/config/voices";
import { buildRound, gameById, mechanicIcons } from "@/games/registry";
import type { Round } from "@/games/types";
import { Balloons, Frog, Quiz, Whack } from "@/games/mechanics/choice";
import { Match, Memory } from "@/games/mechanics/pairs";
import { Builder } from "@/games/mechanics/builder";
import { Baskets } from "@/games/mechanics/baskets";
import { Rocket } from "@/games/mechanics/rocket";
import { Clock } from "@/games/mechanics/clock";
import { Shop } from "@/games/mechanics/shop";
import { Abacus, NumberLine, Pizza } from "@/games/mechanics/numbers";
import { PathGame } from "@/games/mechanics/path";
import { Canvas } from "@/games/mechanics/canvas";
import { Mosaic } from "@/games/mechanics/mosaic";
import { Maker, Mixer, Story } from "@/games/mechanics/studio";
import { Dots, Melody } from "@/games/mechanics/music";
import { NEXT_MS, type Play } from "@/games/mechanics/play";
import type { Dictionary } from "@/i18n";
import { speak, stopSpeaking } from "@/lib/speech";
import { sfx } from "@/lib/sfx";
import { supabaseBrowser } from "@/lib/supabase/client";
import { Buddy, type Mood } from "@/components/buddy";

type Props = {
  lang: Locale;
  childId: string;
  parentId: string;
  gameId: string;
  grade: Grade;
  readAloud: boolean;
  t: Dictionary["games"];
  challenge?: { id: string; seed: number } | null;
  backToFriends?: string;
};

const pickOne = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];

function Board({ round, play, english }: { round: Round; play: Play; english: boolean }) {
  const speakLang = english ? ("en" as const) : undefined;
  switch (round.mechanic) {
    case "quiz": return <Quiz items={round.items} play={play} />;
    case "balloons": return <Balloons items={round.items} play={play} />;
    case "whack": return <Whack items={round.items} play={play} />;
    case "frog": return <Frog items={round.items} play={play} />;
    case "memory": return <Memory pairs={round.pairs} play={play} speakLang={speakLang} />;
    case "match": return <Match pairs={round.pairs} play={play} speakLang={speakLang} />;
    case "builder": return <Builder items={round.items} play={play} />;
    case "baskets": return <Baskets sort={round.sort} play={play} />;
    case "rocket": return <Rocket items={round.items} play={play} />;
    case "clock": return <Clock items={round.items} play={play} />;
    case "shop": return <Shop items={round.items} play={play} />;
    case "abacus": return <Abacus items={round.items} play={play} />;
    case "pizza": return <Pizza items={round.items} play={play} />;
    case "numberline": return <NumberLine items={round.items} play={play} />;
    case "path": return <PathGame items={round.items} play={play} />;
    case "canvas": return <Canvas items={round.items} play={play} />;
    case "mosaic": return <Mosaic items={round.items} play={play} />;
    case "mixer": return <Mixer items={round.items} play={play} />;
    case "melody": return <Melody items={round.items} play={play} />;
    case "dots": return <Dots items={round.items} play={play} />;
    case "maker": return <Maker items={round.items} play={play} />;
    case "story": return <Story items={round.items} play={play} />;
  }
}

export function GamePlayer({ lang, childId, parentId, gameId, grade, readAloud, t, challenge, backToFriends }: Props) {
  const game = gameById(gameId)!;
  const host = hosts[game.skill.subject];
  const mech = t.mechanics[game.mechanic];
  const [phase, setPhase] = useState<"intro" | "play" | "done">("intro");
  const [attempt, setAttempt] = useState(0);
  // Componente caricato solo nel browser (vedi game-loader): le prove casuali si generano subito.
  const round = useMemo(
    () => buildRound(game, { grade, locale: lang }, attempt === 0 ? challenge?.seed : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [attempt],
  );
  const [done, setDone] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [mood, setMood] = useState<Mood>("idle");
  const [line, setLine] = useState<string | null>(null);
  const counts = useRef({ done: 0, correct: 0 });
  const startedAt = useRef(0);
  const moodTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSpokenMiss = useRef(0);

  const hostVoice = host.id as VoiceId;
  const say: Play["say"] = (text, l) => (l === "en" ? speak(text, "en", "daisy") : speak(text, lang, host.speaks ? "narrator" : hostVoice));
  const hostSays = (text: string) => speak(text, host.speaks ?? lang, hostVoice);

  useEffect(() => {
    if (phase === "intro" && readAloud) speak(`${game.skill.title[lang]}. ${mech.how}`, lang, "narrator");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);
  useEffect(() => stopSpeaking, []);

  function react(next: Mood, text: string) {
    setMood(next);
    setLine(text);
    if (moodTimer.current) clearTimeout(moodTimer.current);
    moodTimer.current = setTimeout(() => setMood("idle"), 900);
  }

  async function finish() {
    setPhase("done");
    sfx.win();
    hostSays(host.bye[lang]);
    const { correct: finalCorrect } = counts.current;
    if (challenge && attempt === 0) {
      await fetch("/api/friends/challenges/result", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ childId, challengeId: challenge.id, correct: finalCorrect }),
      }).catch(() => {});
    }
    await supabaseBrowser().from("activity_results").insert({
      parent_id: parentId,
      child_id: childId,
      game_id: game.id,
      subject: game.skill.subject,
      level: gradeIndex(grade),
      correct: finalCorrect,
      total: round.steps,
      duration_seconds: Math.round((Date.now() - startedAt.current) / 1000),
    });
  }

  const play: Play = {
    lang,
    readAloud,
    say,
    ui: {
      ok: t.ok, go: t.go, undo: t.undo, tooMuch: t.tooMuch, tooLittle: t.tooLittle, total: t.total, tapToHear: t.tapToHear,
      finished: t.finished, clear: t.clear, roll: t.roll, listenAgain: t.listenAgain, yourTurn: t.yourTurn, listenFirst: t.listenFirst, creative: t.creative, savePicture: t.savePicture,
    },
    step(firstTry) {
      const c = counts.current;
      if (c.done >= round.steps) return;
      c.done += 1;
      if (firstTry) c.correct += 1;
      setDone(c.done);
      setCorrect(c.correct);
      sfx.good();
      const cheer = pickOne(host.cheers[lang]);
      react("happy", cheer);
      // Daisy parla sempre (si impara ascoltando); gli altri solo con chi non legge ancora.
      if (readAloud || host.speaks) hostSays(cheer);
      if (c.done >= round.steps) setTimeout(finish, NEXT_MS + 250);
    },
    miss() {
      sfx.miss();
      const retry = pickOne(host.retries[lang]);
      react("oops", retry);
      if ((readAloud || host.speaks) && Date.now() - lastSpokenMiss.current > 4000) {
        lastSpokenMiss.current = Date.now();
        hostSays(retry);
      }
    },
  };

  function start() {
    counts.current = { done: 0, correct: 0 };
    startedAt.current = Date.now();
    setDone(0);
    setCorrect(0);
    setLine(null);
    setMood("idle");
    setPhase("play");
  }

  const world = `/${lang}/play/${childId}/world/${game.skill.subject}`;
  return (
    <div className="min-h-dvh" style={{ background: `linear-gradient(${host.color}aa, var(--color-cream) 55%)` }}>
      <main className="safe-area no-select mx-auto flex min-h-dvh max-w-3xl flex-col gap-4">
        <header className="flex items-center gap-3">
          <Link href={world} className="btn btn-ghost !min-h-12 !w-12 !px-0 text-2xl" aria-label={t.backHome}>←</Link>
          <div className="h-4 flex-1 overflow-hidden rounded-full bg-paper shadow-[inset_0_0_0_2px_var(--color-line)]">
            <div className="h-full rounded-full bg-mint transition-all duration-500" style={{ width: `${(done / round.steps) * 100}%` }} />
          </div>
          <span className="font-display text-xl font-bold">⭐ {correct}</span>
        </header>

        {phase === "intro" && (
          <section className="animate-pop flex flex-1 flex-col items-center justify-center gap-5 text-center">
            <Buddy id={host.id} size={190} />
            <p className="rounded-full bg-paper px-4 py-1.5 font-bold text-ink-soft shadow-[inset_0_0_0_2px_var(--color-line)]">{host.world[lang]}</p>
            <h1 className="font-display text-4xl leading-tight font-extrabold sm:text-5xl">{game.skill.icon} {game.skill.title[lang]}</h1>
            <p className="flex items-center gap-2 text-xl text-ink-soft">
              <span className="text-3xl">{mechanicIcons[game.mechanic]}</span> {mech.name} · {mech.how}
            </p>
            <button onClick={start} className="btn btn-coral !min-h-20 !px-14 !text-3xl">▶ {t.play}</button>
          </section>
        )}

        {phase === "play" && (
          <>
            <div className="flex min-h-[4.5rem] items-end gap-2">
              <Buddy id={host.id} mood={mood} size={72} />
              {line && (
                <p key={line + done + mood} className="animate-pop mb-3 rounded-3xl rounded-bl-md bg-paper px-4 py-2 font-display text-lg font-bold shadow-[inset_0_0_0_2px_var(--color-line)]">
                  {line}
                </p>
              )}
            </div>
            <Board key={attempt} round={round} play={play} english={game.skill.subject === "english"} />
          </>
        )}

        {phase === "done" && (
          <section className="relative flex flex-1 flex-col items-center justify-center gap-5 text-center">
            <Confetti />
            <Buddy id={host.id} mood="happy" size={190} />
            <h1 className="font-display text-5xl font-extrabold">{t.wellDone}</h1>
            <p className="max-w-md font-display text-3xl leading-snug">
              {"⭐".repeat(correct)}
              <span className="opacity-25">{"⭐".repeat(Math.max(0, round.steps - correct))}</span>
            </p>
            <p className="rounded-3xl bg-paper px-5 py-2 font-display text-xl font-bold shadow-[inset_0_0_0_2px_var(--color-line)]">{host.bye[lang]}</p>
            <div className="flex flex-wrap justify-center gap-3">
              {challenge ? (
                <Link href={`/${lang}/play/${childId}/friends`} className="btn btn-coral">🤝 {backToFriends}</Link>
              ) : (
                <button className="btn btn-coral" onClick={() => { setAttempt((a) => a + 1); start(); }}>🔁 {t.playAgain}</button>
              )}
              <Link href={world} className="btn btn-primary">🎮 {t.otherGames}</Link>
              <Link href={`/${lang}/play/${childId}`} className="btn btn-ghost">🏠 {t.backHome}</Link>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

function Confetti() {
  const [bits] = useState(() =>
    Array.from({ length: 28 }, (_, i) => ({ left: Math.random() * 100, delay: Math.random() * 0.8, time: 2.2 + Math.random() * 1.8, emoji: ["⭐", "🎉", "✨", "🎈", "💛"][i % 5] })),
  );
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {bits.map((b, i) => (
        <span key={i} className="confetti text-2xl" style={{ left: `${b.left}%`, animationDuration: `${b.time}s`, animationDelay: `${b.delay}s` }}>{b.emoji}</span>
      ))}
    </div>
  );
}
