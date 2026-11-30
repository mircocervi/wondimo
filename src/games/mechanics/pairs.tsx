"use client";

import { useMemo, useRef, useState } from "react";
import type { PairItem } from "../types";
import { sfx } from "@/lib/sfx";
import type { Play } from "./play";

// Due giochi sulle coppie: memory (carte coperte) e collega (due colonne).

type Props = { pairs: PairItem[]; play: Play; /** Lingua in cui pronunciare le parole delle carte (inglese nel mondo di Daisy). */ speakLang?: "en" };

const isWord = (text: string) => /[a-zA-Z]{2,}/.test(text);
const len = (s: string) => [...s].length;
const cardText = (text: string) => (len(text) <= 2 ? "text-4xl sm:text-5xl" : len(text) <= 6 ? "text-2xl sm:text-3xl" : len(text) <= 10 ? "text-lg sm:text-xl" : "text-sm sm:text-base");

type Card = { key: string; pair: number; text: string };

function shuffled<T>(list: T[]) {
  return [...list].sort(() => Math.random() - 0.5);
}

export function Memory({ pairs, play, speakLang }: Props) {
  const cards = useMemo<Card[]>(
    () => shuffled(pairs.flatMap((p, i) => [{ key: `${i}a`, pair: i, text: p.a }, { key: `${i}b`, pair: i, text: p.b }])),
    [pairs],
  );
  const [open, setOpen] = useState<string[]>([]);
  const [found, setFound] = useState<number[]>([]);
  const missesSinceFound = useRef(0);
  const busy = useRef(false);

  function flip(card: Card) {
    if (busy.current || open.includes(card.key) || found.includes(card.pair)) return;
    sfx.flip();
    if (speakLang && isWord(card.text)) play.say(card.text, speakLang);
    const now = [...open, card.key];
    setOpen(now);
    if (now.length < 2) return;
    const first = cards.find((c) => c.key === now[0])!;
    if (first.pair === card.pair) {
      setFound((f) => [...f, card.pair]);
      setOpen([]);
      // esplorare fa parte del gioco: la stella si perde solo dopo più di due tentativi a vuoto
      play.step(missesSinceFound.current <= 2);
      missesSinceFound.current = 0;
    } else {
      missesSinceFound.current += 1;
      busy.current = true;
      setTimeout(() => {
        setOpen([]);
        busy.current = false;
      }, 1000);
    }
  }

  const cols = cards.length <= 8 ? "grid-cols-4" : cards.length <= 12 ? "grid-cols-4 sm:grid-cols-6" : "grid-cols-4 sm:grid-cols-8";
  return (
    <section className={`grid flex-1 content-center gap-3 ${cols}`}>
      {cards.map((c) => {
        const isFound = found.includes(c.pair);
        const isOpen = isFound || open.includes(c.key);
        return (
          <button key={c.key} onClick={() => flip(c)} className={`flip aspect-[3/4] ${isOpen ? "is-open" : ""} ${isFound ? "opacity-70" : ""}`} aria-label={isOpen ? c.text : "?"}>
            <span className="flip-inner block">
              <span className="flip-face bg-brand text-4xl text-white shadow-[0_5px_0_var(--color-brand-dark)]">❓</span>
              <span className={`flip-face flip-front px-1 text-center font-display leading-tight font-extrabold shadow-[inset_0_0_0_3px_var(--color-line)] ${isFound ? "bg-mint/25" : "bg-paper"} ${cardText(c.text)}`}>
                {c.text}
              </span>
            </span>
          </button>
        );
      })}
    </section>
  );
}

const pairColors = ["#FFD66B", "#A9DDF5", "#F5B8E6", "#A8E6A1", "#FFB27A", "#C9B8FF"];

export function Match({ pairs, play, speakLang }: Props) {
  const left = useMemo(() => shuffled(pairs.map((p, i) => ({ pair: i, text: p.a }))), [pairs]);
  const right = useMemo(() => shuffled(pairs.map((p, i) => ({ pair: i, text: p.b }))), [pairs]);
  const [selected, setSelected] = useState<number | null>(null);
  const [done, setDone] = useState<number[]>([]);
  const [shake, setShake] = useState<number | null>(null);
  const missed = useRef<Set<number>>(new Set());

  function pickLeft(pair: number, text: string) {
    if (done.includes(pair)) return;
    sfx.tap();
    if (speakLang && isWord(text)) play.say(text, speakLang);
    setSelected(pair);
  }

  function pickRight(pair: number, text: string) {
    if (selected === null || done.includes(pair)) return;
    if (speakLang && isWord(text)) play.say(text, speakLang);
    if (pair === selected) {
      setDone((d) => [...d, pair]);
      play.step(!missed.current.has(pair));
      setSelected(null);
    } else {
      missed.current.add(selected);
      setShake(pair);
      play.miss();
      setTimeout(() => setShake(null), 500);
    }
  }

  const cell = (text: string) => `tile min-h-16 w-full px-2 py-3 text-center leading-tight ${cardText(text)}`;
  return (
    <section className="grid flex-1 grid-cols-2 content-center gap-x-6 gap-y-3 sm:gap-x-12">
      <div className="flex flex-col gap-3">
        {left.map((c) => (
          <button
            key={c.pair}
            onClick={() => pickLeft(c.pair, c.text)}
            className={`${cell(c.text)} ${selected === c.pair ? "scale-105 ring-4 ring-brand" : ""}`}
            style={done.includes(c.pair) ? { background: pairColors[c.pair % pairColors.length], opacity: 0.75 } : undefined}
          >
            {c.text}
          </button>
        ))}
      </div>
      <div className="flex flex-col gap-3">
        {right.map((c) => (
          <button
            key={c.pair}
            onClick={() => pickRight(c.pair, c.text)}
            className={`${cell(c.text)} ${shake === c.pair ? "animate-shake" : ""}`}
            style={done.includes(c.pair) ? { background: pairColors[c.pair % pairColors.length], opacity: 0.75 } : undefined}
          >
            {c.text}
          </button>
        ))}
      </div>
    </section>
  );
}
