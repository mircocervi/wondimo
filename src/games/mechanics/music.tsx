"use client";

import { useEffect, useRef, useState } from "react";
import type { DotsItem, MelodyItem } from "../types";
import { melodyPads, scale } from "../art-data";
import { playNote, sfx } from "@/lib/sfx";
import { Prompt } from "./choice";
import { NEXT_MS, type Play } from "./play";

// Musica: ripeti la melodia (ascolta e rifai) e pianola libera. In fondo: unisci i puntini.

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function Melody({ items, play }: { items: MelodyItem[]; play: Play }) {
  const [index, setIndex] = useState(0);
  const item = items[index] as MelodyItem | undefined;
  const [lit, setLit] = useState<number | null>(null);
  const [turn, setTurn] = useState<"listen" | "play" | "good">("listen");
  const [typed, setTyped] = useState(0);
  const missed = useRef(false);
  const alive = useRef(true);

  /** Fa sentire la melodia; chi la chiama mette prima il turno su "ascolta". */
  async function playback(notes: number[]) {
    await wait(500);
    for (const n of notes) {
      if (!alive.current) return;
      setLit(n);
      playNote(scale[n].hz);
      await wait(430);
      setLit(null);
      await wait(130);
    }
    setTyped(0);
    setTurn("play");
  }

  useEffect(() => {
    alive.current = true;
    // la melodia parte un attimo dopo che la schermata è comparsa (e si ferma se si esce)
    const start = item?.mode === "repeat" ? setTimeout(() => void playback(item.notes), 100) : null;
    if (item?.mode === "free" && play.readAloud) play.say(item.prompt);
    return () => {
      alive.current = false;
      if (start) clearTimeout(start);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  if (!item) return null;

  function next(firstTry: boolean) {
    play.step(firstTry);
    setTimeout(() => {
      missed.current = false;
      setTurn("listen");
      setIndex((i) => i + 1);
    }, NEXT_MS);
  }

  function press(n: number) {
    playNote(scale[n].hz);
    setLit(n);
    setTimeout(() => setLit((l) => (l === n ? null : l)), 220);
    if (!item || item.mode === "free" || turn !== "play") return;
    if (item.notes[typed] === n) {
      setTyped(typed + 1);
      if (typed + 1 === item.notes.length) {
        setTurn("good");
        next(!missed.current);
      }
    } else {
      missed.current = true;
      play.miss();
      setTurn("listen");
      void playback(item.notes);
    }
  }

  const keys = item.mode === "free" ? scale.map((_, i) => i) : melodyPads;
  const prompt = item.mode === "free" ? item.prompt : turn === "listen" ? `👂 ${play.ui.listenFirst}` : turn === "good" ? "🎵" : `👉 ${play.ui.yourTurn}`;
  return (
    <section key={index} className="animate-pop flex flex-1 flex-col items-center justify-center gap-6">
      <Prompt q={{ prompt }} play={play} />
      {item.mode === "repeat" && (
        <div className="flex gap-2">
          {item.notes.map((_, i) => (
            <span key={i} className={`h-4 w-4 rounded-full ${turn !== "listen" && i < typed ? "bg-mint" : "bg-ink/15"}`} />
          ))}
        </div>
      )}
      <div className={`grid w-full gap-2 ${item.mode === "free" ? "grid-cols-8" : "grid-cols-5"}`}>
        {keys.map((n, k) => (
          <button
            key={k}
            onPointerDown={() => press(n)}
            disabled={item.mode === "repeat" && turn !== "play"}
            className={`flex h-44 flex-col items-center justify-end rounded-b-3xl rounded-t-lg pb-3 font-display text-lg font-extrabold text-white shadow-[0_6px_0_rgba(0,0,0,0.18)] transition-transform sm:h-56 sm:text-2xl ${lit === n ? "translate-y-1 scale-[0.97] brightness-125" : ""} ${item.mode === "repeat" && turn === "listen" && lit !== n ? "opacity-60" : ""}`}
            style={{ background: scale[n].color }}
          >
            {scale[n].it}
          </button>
        ))}
      </div>
      {item.mode === "repeat" ? (
        <button onClick={() => { setTurn("listen"); void playback(item.notes); }} disabled={turn !== "play"} className="btn btn-ghost">🔁 {play.ui.listenAgain}</button>
      ) : (
        <button onClick={() => next(true)} className="btn btn-coral !min-h-14 !px-8 !text-xl">✔ {play.ui.finished}</button>
      )}
    </section>
  );
}

export function Dots({ items, play }: { items: DotsItem[]; play: Play }) {
  const [index, setIndex] = useState(0);
  const item = items[index] as DotsItem | undefined;
  const [reached, setReached] = useState(0);
  const [wrong, setWrong] = useState<number | null>(null);
  const missed = useRef(false);
  const it = play.lang === "it";
  const prompt = item ? (item.by === 1 ? (it ? "Unisci i puntini in ordine: 1, 2, 3…" : "Join the dots in order: 1, 2, 3…") : it ? `Unisci i puntini contando per ${item.by}` : `Join the dots counting in ${item.by}s`) : "";

  useEffect(() => {
    if (item && play.readAloud) play.say(prompt);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  if (!item) return null;
  const complete = reached === item.points.length;

  function tap(i: number) {
    if (!item || complete || i < reached) return;
    if (i === reached) {
      sfx.tap();
      setReached(i + 1);
      if (i + 1 === item.points.length) {
        play.step(!missed.current);
        play.say(it ? `È ${item.name}!` : `It's ${item.name}!`);
        setTimeout(() => {
          setIndex((x) => x + 1);
          setReached(0);
          missed.current = false;
        }, NEXT_MS + 900);
      }
    } else {
      missed.current = true;
      setWrong(i);
      play.miss();
      setTimeout(() => setWrong(null), 500);
    }
  }

  const done = item.points.slice(0, reached);
  return (
    <section key={index} className="animate-pop flex flex-1 flex-col items-center justify-center gap-4">
      <Prompt q={{ prompt }} play={play} />
      <svg viewBox="-6 -6 112 112" className="card w-full max-w-[30rem] touch-manipulation">
        {complete ? (
          <polygon points={item.points.map((p) => p.join(",")).join(" ")} fill="#ffcf4a" stroke="#2b2a4c" strokeWidth="1.6" strokeLinejoin="round" />
        ) : (
          <polyline points={done.map((p) => p.join(",")).join(" ")} fill="none" stroke="#5b4bdb" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" />
        )}
        {!complete &&
          item.points.map(([x, y], i) => {
            const isNext = i === reached;
            return (
              <g key={i} onPointerDown={() => tap(i)} className="cursor-pointer">
                <circle cx={x} cy={y} r="8" fill="transparent" />
                <circle cx={x} cy={y} r={isNext ? 3.4 : 2.6} fill={i < reached ? "#2bb673" : wrong === i ? "#ff7a59" : isNext ? "#5b4bdb" : "#2b2a4c"} />
                <text x={x} y={y - 4.6} textAnchor="middle" fontSize="5.4" fontWeight="800" fill="#2b2a4c" fontFamily="var(--font-display)">{(i + 1) * item.by}</text>
              </g>
            );
          })}
        {complete && <text x="50" y="58" textAnchor="middle" fontSize="26">{item.emoji}</text>}
      </svg>
      {complete && <p className="animate-pop font-display text-3xl font-extrabold">{it ? `È ${item.name}!` : `It's ${item.name}!`}</p>}
    </section>
  );
}
