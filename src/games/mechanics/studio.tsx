"use client";

import { useEffect, useRef, useState } from "react";
import type { MakerItem, MixerItem, StoryItem } from "../types";
import { diceOrder, mixOf, pots, storyDice, type Pot } from "../art-data";
import { sfx } from "@/lib/sfx";
import { Prompt } from "./choice";
import { NEXT_MS, type Play } from "./play";

// L'atelier di Iris: mescola i colori, crea il personaggio, dadi delle storie.

// --- Mescola i colori --------------------------------------------------------------------------------

export function Mixer({ items, play }: { items: MixerItem[]; play: Play }) {
  const [index, setIndex] = useState(0);
  const item = items[index] as MixerItem | undefined;
  const [bowl, setBowl] = useState<string[]>([]);
  const [verdict, setVerdict] = useState<"good" | "bad" | null>(null);
  const missed = useRef(false);
  const prompt = item ? (play.lang === "it" ? `Prepara il colore ${item.name}` : `Make ${item.name}`) : "";

  useEffect(() => {
    if (item && play.readAloud) play.say(prompt);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  if (!item) return null;
  const mixed = bowl.length ? mixOf(bowl) : null;

  function toggle(p: string) {
    if (verdict === "good") return;
    sfx.pop();
    setVerdict(null);
    setBowl((b) => (b.includes(p) ? b.filter((x) => x !== p) : b.length >= 3 ? b : [...b, p]));
  }

  function check() {
    if (!item || !bowl.length || verdict === "good") return;
    if ([...bowl].sort().join("+") === [...item.recipe].sort().join("+")) {
      setVerdict("good");
      play.step(!missed.current);
      setTimeout(() => {
        setIndex((i) => i + 1);
        setBowl([]);
        setVerdict(null);
        missed.current = false;
      }, NEXT_MS + 300);
    } else {
      missed.current = true;
      setVerdict("bad");
      play.miss();
    }
  }

  return (
    <section key={index} className="animate-pop flex flex-1 flex-col items-center justify-center gap-5">
      <Prompt q={{ prompt }} play={play} />
      <div className="flex items-center justify-center gap-6">
        <div className="flex flex-col items-center gap-2">
          <span className="h-24 w-24 rounded-3xl shadow-[inset_0_0_0_4px_rgba(0,0,0,0.12),0_5px_0_var(--color-line)] sm:h-28 sm:w-28" style={{ background: item.color }} />
          <span className="font-display text-xl font-extrabold">{item.name}</span>
        </div>
        <span className="text-4xl">{verdict === "good" ? "✅" : "👉"}</span>
        <div className={`flex flex-col items-center gap-2 ${verdict === "bad" ? "animate-shake" : ""}`}>
          {/* la ciotola: mostra il colore che esce davvero dalla mescolanza */}
          <span
            className="flex h-24 w-32 items-center justify-center rounded-b-[4rem] rounded-t-xl text-3xl shadow-[inset_0_0_0_4px_rgba(0,0,0,0.15),0_5px_0_var(--color-line)] transition-colors duration-500 sm:h-28 sm:w-40"
            style={{ background: mixed ?? (bowl.length ? "#7d7468" : "#fff") }}
          >
            {!bowl.length ? "🥣" : mixed ? "" : "🤔"}
          </span>
          <span className="flex min-h-7 gap-1">
            {bowl.map((p) => (
              <span key={p} className="h-6 w-6 rounded-full shadow-[inset_0_0_0_2px_rgba(0,0,0,0.2)]" style={{ background: pots[p as Pot].hex }} />
            ))}
          </span>
        </div>
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        {item.pots.map((p) => {
          const pot = pots[p as Pot];
          const on = bowl.includes(p);
          return (
            <button key={p} onClick={() => toggle(p)} className={`flex flex-col items-center gap-1 transition ${on ? "-translate-y-2" : ""}`}>
              <span className={`h-20 w-16 rounded-b-2xl rounded-t-md shadow-[inset_0_0_0_3px_rgba(0,0,0,0.18),0_5px_0_var(--color-line)] ${on ? "ring-4 ring-brand" : ""}`} style={{ background: pot.hex }} />
              <span className="font-display font-bold">{pot[play.lang]}</span>
            </button>
          );
        })}
      </div>
      <button onClick={check} disabled={!bowl.length} className={`btn !min-h-16 !px-10 !text-2xl ${verdict === "good" ? "bg-mint text-white" : "btn-coral"}`}>🥄 {play.ui.ok}</button>
    </section>
  );
}

// --- Crea il personaggio -------------------------------------------------------------------------------

const INK = "#2b2a4c";
const bodies = [
  "M20 70 Q14 22 60 18 Q106 22 100 70 Q104 108 60 108 Q16 108 20 70 Z",
  "M60 14 A47 47 0 1 1 59.9 14 Z",
  "M24 24 Q60 12 96 24 Q108 62 96 102 Q60 112 24 102 Q12 62 24 24 Z",
  "M60 10 Q98 60 96 84 Q92 110 60 110 Q28 110 24 84 Q22 60 60 10 Z",
  "M34 110 L28 44 Q30 14 60 14 Q90 14 92 44 L86 110 Q60 100 34 110 Z",
];
const skins = ["#7BDCA4", "#8FD0F2", "#FF9EC4", "#FFCF4A", "#B58BFF", "#FF8A1F", "#e5484d", "#9AA0A6"];
const eyeSets = [[[60, 52, 15]], [[44, 52, 11], [76, 52, 11]], [[38, 54, 9], [60, 46, 10], [82, 54, 9]], [[46, 48, 7], [74, 48, 7], [46, 66, 5], [74, 66, 5]]];
const mouths = ["smile", "teeth", "tongue", "oh", "zigzag"] as const;
const tops = ["none", "horns", "antennae", "hat", "bow", "hair"] as const;

type Look = { body: number; skin: number; eyes: number; mouth: number; top: number };
const parts: { key: keyof Look; icon: string; count: number }[] = [
  { key: "body", icon: "🫧", count: bodies.length },
  { key: "skin", icon: "🎨", count: skins.length },
  { key: "eyes", icon: "👀", count: eyeSets.length },
  { key: "mouth", icon: "👄", count: mouths.length },
  { key: "top", icon: "🎩", count: tops.length },
];

function Monster({ look, size }: { look: Look; size: number }) {
  const skin = skins[look.skin];
  const line = { stroke: INK, strokeWidth: 3, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  const mouth = mouths[look.mouth];
  const top = tops[look.top];
  return (
    <svg viewBox="0 0 120 124" width={size} height={size} className="overflow-visible">
      {top === "horns" && <><path d="M34 30 L22 4 L48 22 Z" fill="#FFE9A8" {...line} /><path d="M86 30 L98 4 L72 22 Z" fill="#FFE9A8" {...line} /></>}
      {top === "antennae" && <><path d="M46 22 Q40 6 30 4 M74 22 Q80 6 90 4" fill="none" {...line} /><circle cx="29" cy="4" r="5" fill="#FF7A59" {...line} /><circle cx="91" cy="4" r="5" fill="#FF7A59" {...line} /></>}
      {top === "hair" && <path d="M38 22 q4 -18 10 0 q4 -20 12 0 q6 -20 12 0 q6 -18 10 0" fill="none" {...line} strokeWidth={5} />}
      <path d={bodies[look.body]} fill={skin} {...line} />
      {top === "hat" && <><path d="M36 22 L46 -4 L74 -4 L84 22 Z" fill="#5B4BDB" {...line} /><path d="M28 22 H92" {...line} strokeWidth={6} /></>}
      {top === "bow" && <><path d="M60 14 L40 2 L40 26 Z M60 14 L80 2 L80 26 Z" fill="#FF7A59" {...line} /><circle cx="60" cy="14" r="5" fill="#FFCF4A" {...line} /></>}
      {eyeSets[look.eyes].map(([cx, cy, r], i) => (
        <g key={i}>
          <circle cx={cx} cy={cy} r={r} fill="#fff" {...line} />
          <circle cx={cx + 1} cy={cy + 1} r={r * 0.45} fill={INK} />
          <circle cx={cx + r * 0.3} cy={cy - r * 0.25} r={Math.max(1.3, r * 0.16)} fill="#fff" />
        </g>
      ))}
      {mouth === "smile" && <path d="M44 82 Q60 96 76 82" fill="none" {...line} />}
      {mouth === "teeth" && <><path d="M42 80 H78 Q76 98 60 98 Q44 98 42 80 Z" fill="#fff" {...line} /><path d="M51 80 V88 M60 80 V89 M69 80 V88" {...line} strokeWidth={2} /></>}
      {mouth === "tongue" && <><path d="M44 80 Q60 94 76 80 Z" fill={INK} {...line} /><path d="M54 86 Q60 104 66 86 Z" fill="#FF7A8A" {...line} /></>}
      {mouth === "oh" && <ellipse cx="60" cy="86" rx="7" ry="9" fill={INK} />}
      {mouth === "zigzag" && <path d="M42 84 l6 -6 l6 6 l6 -6 l6 6 l6 -6 l6 6" fill="none" {...line} />}
    </svg>
  );
}

const randomLook = (): Look => ({
  body: Math.floor(Math.random() * bodies.length),
  skin: Math.floor(Math.random() * skins.length),
  eyes: Math.floor(Math.random() * eyeSets.length),
  mouth: Math.floor(Math.random() * mouths.length),
  top: Math.floor(Math.random() * tops.length),
});

export function Maker({ items, play }: { items: MakerItem[]; play: Play }) {
  const [index, setIndex] = useState(0);
  const item = items[index] as MakerItem | undefined;
  const [look, setLook] = useState<Look>({ body: 0, skin: 0, eyes: 1, mouth: 0, top: 0 });
  const [part, setPart] = useState<keyof Look>("body");
  const [cheer, setCheer] = useState(false);

  useEffect(() => {
    if (item && play.readAloud) play.say(item.prompt);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  if (!item) return null;
  const active = parts.find((p) => p.key === part)!;

  function finished() {
    setCheer(true);
    play.step(true);
    setTimeout(() => {
      setCheer(false);
      setIndex((i) => i + 1);
    }, NEXT_MS);
  }

  return (
    <section className="flex flex-1 flex-col items-center gap-4">
      <Prompt q={{ prompt: item.prompt }} play={play} />
      <div className={`card flex items-center justify-center p-5 ${cheer ? "animate-hop" : ""}`}>
        <Monster look={look} size={200} />
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        {parts.map((p) => (
          <button key={p.key} onClick={() => { sfx.tap(); setPart(p.key); }} className={`tile h-14 w-14 text-3xl ${part === p.key ? "!bg-brand" : ""}`}>{p.icon}</button>
        ))}
        <button onClick={() => { sfx.pop(); setLook(randomLook()); }} className="tile h-14 w-14 text-3xl" aria-label={play.ui.roll}>🎲</button>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        {Array.from({ length: active.count }, (_, i) => (
          <button
            key={i}
            onClick={() => { sfx.tap(); setLook((l) => ({ ...l, [part]: i })); }}
            className={`tile h-20 w-20 ${look[part] === i ? "ring-4 ring-brand" : ""}`}
          >
            <Monster look={{ ...look, [part]: i }} size={58} />
          </button>
        ))}
      </div>
      <button onClick={finished} className="btn btn-coral !min-h-14 !px-8 !text-xl">✔ {play.ui.finished}</button>
    </section>
  );
}

// --- I dadi delle storie ---------------------------------------------------------------------------------

export function Story({ items, play }: { items: StoryItem[]; play: Play }) {
  const [index, setIndex] = useState(0);
  const item = items[index] as StoryItem | undefined;
  const [rolled, setRolled] = useState<{ index: number; dice: string[] } | null>(null);
  const [rolling, setRolling] = useState(false);
  const dice = rolled?.index === index ? rolled.dice : (item?.dice ?? []);
  const it = play.lang === "it";
  const prompt = it ? "Inventa una storia con questi disegni e raccontala a voce a qualcuno!" : "Make up a story with these pictures and tell it out loud to someone!";

  useEffect(() => {
    if (item && play.readAloud) play.say(`${prompt} ${item.opening}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  if (!item) return null;

  function roll() {
    sfx.pop();
    setRolling(true);
    setTimeout(() => {
      setRolled({ index, dice: dice.map((_, i) => { const pool = storyDice[diceOrder[i % diceOrder.length]]; return pool[Math.floor(Math.random() * pool.length)]; }) });
      setRolling(false);
    }, 350);
  }

  function finished() {
    play.step(true);
    setTimeout(() => setIndex((i) => i + 1), NEXT_MS);
  }

  return (
    <section key={index} className="animate-pop flex flex-1 flex-col items-center justify-center gap-6">
      <Prompt q={{ prompt }} play={play} />
      <p className="card px-6 py-3 font-display text-2xl font-extrabold italic">{item.opening}</p>
      <div className="flex flex-wrap justify-center gap-3">
        {dice.map((d, i) => (
          <span
            key={i}
            className={`flex h-24 w-24 items-center justify-center rounded-3xl bg-paper text-6xl shadow-[0_6px_0_var(--color-line),inset_0_0_0_3px_var(--color-line)] ${rolling ? "animate-wiggle" : "animate-pop"}`}
            style={{ animationDelay: `${i * 70}ms` }}
          >
            {rolling ? "🎲" : d}
          </span>
        ))}
      </div>
      <p className="max-w-md text-center text-ink-soft">{play.ui.creative}</p>
      <div className="flex flex-wrap justify-center gap-3">
        <button onClick={roll} className="btn btn-ghost !min-h-14 !text-xl">🎲 {play.ui.roll}</button>
        <button onClick={finished} className="btn btn-coral !min-h-14 !px-8 !text-xl">✔ {play.ui.finished}</button>
      </div>
    </section>
  );
}
