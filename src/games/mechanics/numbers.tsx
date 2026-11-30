"use client";

import { useEffect, useRef, useState } from "react";
import type { AbacusItem, LineItem, PizzaItem } from "../types";
import { sfx } from "@/lib/sfx";
import { Prompt } from "./choice";
import { NEXT_MS, type Play } from "./play";

// Tre giochi "con le mani" sui numeri: abaco (decine e unità), pizza (frazioni), linea dei numeri.

const places = [
  { it: "u", en: "O", name: { it: "unità", en: "ones" }, color: "#4AB3F4" },
  { it: "da", en: "T", name: { it: "decine", en: "tens" }, color: "#FF7A59" },
  { it: "h", en: "H", name: { it: "centinaia", en: "hundreds" }, color: "#2BB673" },
  { it: "k", en: "Th", name: { it: "migliaia", en: "thousands" }, color: "#B58BFF" },
];

export function Abacus({ items, play }: { items: AbacusItem[]; play: Play }) {
  const [index, setIndex] = useState(0);
  const item = items[index] as AbacusItem | undefined;
  const [digits, setDigits] = useState<number[]>([0, 0, 0, 0]);
  const [verdict, setVerdict] = useState<"good" | "bad" | null>(null);
  const missed = useRef(false);
  const prompt = item ? (play.lang === "it" ? `Componi il numero ${item.target}` : `Make the number ${item.target}`) : "";

  useEffect(() => {
    if (item) play.say(prompt);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  if (!item) return null;
  const value = digits.reduce((s, d, p) => s + d * 10 ** p, 0);

  function change(place: number, delta: number) {
    if (verdict === "good") return;
    sfx.tap();
    setDigits((d) => d.map((x, p) => (p === place ? Math.min(9, Math.max(0, x + delta)) : x)));
  }

  function check() {
    if (!item || verdict === "good") return;
    if (value === item.target) {
      setVerdict("good");
      play.step(!missed.current);
      setTimeout(() => {
        setIndex((i) => i + 1);
        setDigits([0, 0, 0, 0]);
        setVerdict(null);
        missed.current = false;
      }, NEXT_MS);
    } else {
      missed.current = true;
      setVerdict("bad");
      play.miss();
      setTimeout(() => setVerdict(null), 700);
    }
  }

  return (
    <section key={index} className="animate-pop flex flex-1 flex-col items-center justify-center gap-5">
      <Prompt q={{ prompt }} play={play} />
      <div className="card px-8 py-3 font-display text-6xl font-extrabold">{item.target}</div>
      <div className={`flex items-end justify-center gap-3 sm:gap-5 ${verdict === "bad" ? "animate-shake" : ""}`}>
        {Array.from({ length: item.places }, (_, k) => item.places - 1 - k).map((p) => (
          <div key={p} className="flex flex-col items-center gap-2">
            <button onClick={() => change(p, 1)} className="tile h-12 w-16 text-3xl sm:w-20">+</button>
            <div className="relative flex h-56 w-16 flex-col-reverse items-center gap-1 rounded-2xl bg-paper p-2 shadow-[inset_0_0_0_3px_var(--color-line)] sm:w-20">
              <span className="absolute inset-y-2 left-1/2 w-1 -translate-x-1/2 rounded bg-ink/20" />
              {Array.from({ length: digits[p] }, (_, i) => (
                <span key={i} className="animate-pop relative h-4 w-11 rounded-full sm:w-14" style={{ background: places[p].color }} />
              ))}
            </div>
            <button onClick={() => change(p, -1)} className="tile h-12 w-16 text-3xl sm:w-20">−</button>
            <span className="font-display text-3xl font-extrabold" style={{ color: places[p].color }}>{digits[p]}</span>
            <span className="text-center text-sm font-bold text-ink-soft">{places[p][play.lang]}<br />{places[p].name[play.lang]}</span>
          </div>
        ))}
      </div>
      <button onClick={check} className={`btn !min-h-16 !px-10 !text-2xl ${verdict === "good" ? "bg-mint text-white" : "btn-coral"}`}>✔ {play.ui.ok}</button>
    </section>
  );
}

function slicePath(i: number, n: number, r = 92) {
  const a0 = (i / n) * 2 * Math.PI - Math.PI / 2, a1 = ((i + 1) / n) * 2 * Math.PI - Math.PI / 2;
  const p = (a: number) => `${100 + Math.cos(a) * r} ${100 + Math.sin(a) * r}`;
  return `M100 100 L${p(a0)} A${r} ${r} 0 ${1 / n > 0.5 ? 1 : 0} 1 ${p(a1)} Z`;
}

export function Pizza({ items, play }: { items: PizzaItem[]; play: Play }) {
  const [index, setIndex] = useState(0);
  const item = items[index] as PizzaItem | undefined;
  const [on, setOn] = useState<number[]>([]);
  const [verdict, setVerdict] = useState<"good" | "bad" | null>(null);
  const missed = useRef(false);
  const prompt = item ? (play.lang === "it" ? `Colora ${item.num}/${item.den} della pizza` : `Colour ${item.num}/${item.den} of the pizza`) : "";

  useEffect(() => {
    if (item && play.readAloud) play.say(prompt);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  if (!item) return null;

  function check() {
    if (!item || verdict === "good") return;
    if (on.length === item.num) {
      setVerdict("good");
      play.step(!missed.current);
      setTimeout(() => {
        setIndex((i) => i + 1);
        setOn([]);
        setVerdict(null);
        missed.current = false;
      }, NEXT_MS);
    } else {
      missed.current = true;
      setVerdict("bad");
      play.miss();
      setTimeout(() => setVerdict(null), 700);
    }
  }

  return (
    <section key={index} className="animate-pop flex flex-1 flex-col items-center justify-center gap-5">
      <Prompt q={{ prompt }} play={play} />
      <div className="flex items-center gap-6">
        <span className="flex flex-col items-center font-display text-6xl leading-none font-extrabold">
          <span>{item.num}</span>
          <span className="my-1 h-1.5 w-14 rounded bg-ink" />
          <span>{item.den}</span>
        </span>
        <svg viewBox="0 0 200 200" width="250" height="250" className={`max-w-[60vw] drop-shadow-[0_6px_0_rgba(0,0,0,0.12)] ${verdict === "bad" ? "animate-shake" : ""}`}>
          <circle cx="100" cy="100" r="98" fill="#E0A458" />
          {Array.from({ length: item.den }, (_, i) => (
            <path
              key={i}
              d={slicePath(i, item.den)}
              fill={on.includes(i) ? "#FF7A59" : "#FFE9A8"}
              stroke="#2b2a4c"
              strokeWidth="3"
              strokeLinejoin="round"
              className="cursor-pointer transition-[fill]"
              onClick={() => { if (verdict !== "good") { sfx.tap(); setOn((s) => (s.includes(i) ? s.filter((x) => x !== i) : [...s, i])); } }}
            />
          ))}
        </svg>
      </div>
      <button onClick={check} className={`btn !min-h-16 !px-10 !text-2xl ${verdict === "good" ? "bg-mint text-white" : "btn-coral"}`}>✔ {play.ui.ok}</button>
    </section>
  );
}

const show = (n: number, lang: string) => (n < 0 ? `−${-n}` : String(n)).replace(".", lang === "it" ? "," : ".");

export function NumberLine({ items, play }: { items: LineItem[]; play: Play }) {
  const [index, setIndex] = useState(0);
  const item = items[index] as LineItem | undefined;
  const [picked, setPicked] = useState<number | null>(null);
  const [wrong, setWrong] = useState<number[]>([]);
  const prompt = item ? (play.lang === "it" ? `Tocca il posto del numero ${show(item.target, "it")}` : `Tap where ${show(item.target, "en")} goes`) : "";

  useEffect(() => {
    if (item && play.readAloud) play.say(prompt);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  if (!item) return null;
  const count = Math.round((item.max - item.min) / item.step);
  const valueAt = (k: number) => Math.round((item.min + k * item.step) * 100) / 100;
  // etichette solo ogni tanto: le altre tacche vanno "contate"
  const every = count <= 10 ? 1 : count === 20 ? (item.min < 0 ? 5 : item.step < 1 ? 10 : 5) : 5;

  function tap(k: number) {
    if (!item || picked !== null || wrong.includes(k)) return;
    if (valueAt(k) === item.target) {
      setPicked(k);
      play.step(wrong.length === 0);
      setTimeout(() => {
        setIndex((i) => i + 1);
        setPicked(null);
        setWrong([]);
      }, NEXT_MS);
    } else {
      setWrong((w) => [...w, k]);
      play.miss();
    }
  }

  return (
    <section key={index} className="animate-pop flex flex-1 flex-col items-center justify-center gap-8">
      <Prompt q={{ prompt }} play={play} />
      <div className="card px-8 py-3 font-display text-6xl font-extrabold">{show(item.target, play.lang)}</div>
      <div className="relative w-full pt-14 pb-10">
        <div className="absolute inset-x-0 top-[5.25rem] h-1.5 rounded bg-ink" />
        <div className="relative flex">
          {Array.from({ length: count + 1 }, (_, k) => {
            const labelled = k % every === 0;
            const state = picked === k ? "good" : wrong.includes(k) ? "bad" : null;
            return (
              <button key={k} onClick={() => tap(k)} className="relative flex h-24 flex-1 flex-col items-center" aria-label={labelled ? show(valueAt(k), play.lang) : "?"}>
                <span className={`absolute -top-12 text-4xl transition ${picked === k ? "animate-hop opacity-100" : "opacity-0"}`}>🐸</span>
                <span className={`mt-5 w-1 rounded ${labelled ? "h-9" : "h-6"} ${state === "good" ? "!w-2 bg-mint" : state === "bad" ? "bg-coral" : "bg-ink"}`} />
                <span className={`mt-1 font-display text-sm font-extrabold sm:text-xl ${state === "good" ? "text-mint-dark" : ""}`}>
                  {labelled || state === "good" ? show(valueAt(k), play.lang) : state === "bad" ? "·" : ""}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
