"use client";

import { useRef, useState } from "react";
import type { SortRound } from "../types";
import { Prompt } from "./choice";
import type { Play } from "./play";

// Cestini: un oggetto alla volta, da mettere nel cestino giusto.

const binColors = ["#FFD66B", "#A9DDF5", "#F5B8E6"];

export function Baskets({ sort, play }: { sort: SortRound; play: Play }) {
  const [index, setIndex] = useState(0);
  const [inside, setInside] = useState<string[][]>(() => sort.bins.map(() => []));
  const [shake, setShake] = useState<number | null>(null);
  const [flying, setFlying] = useState<number | null>(null);
  const missed = useRef(false);
  const item = sort.items[index];
  const single = sort.bins.every((b) => [...b].length <= 2);

  function drop(bin: number) {
    if (!item || flying !== null) return;
    if (bin === item.bin) {
      setFlying(bin);
      play.step(!missed.current);
      setTimeout(() => {
        setInside((all) => all.map((list, i) => (i === bin ? [...list, item.text] : list)));
        setIndex((i) => i + 1);
        setFlying(null);
        missed.current = false;
      }, 420);
    } else {
      missed.current = true;
      setShake(bin);
      play.miss();
      setTimeout(() => setShake(null), 500);
    }
  }

  return (
    <section className="flex flex-1 flex-col items-center gap-5">
      <Prompt q={{ prompt: sort.prompt }} play={play} />
      <div className="flex min-h-36 flex-1 items-center justify-center">
        {item && (
          <div
            key={index}
            className={`card px-8 py-6 text-center font-display font-extrabold transition-all duration-400 ${flying !== null ? "translate-y-24 scale-50 opacity-0" : "animate-pop"} ${[...item.text].length <= 3 ? "text-7xl" : [...item.text].length <= 10 ? "text-4xl sm:text-5xl" : "text-2xl sm:text-3xl"}`}
          >
            {item.text}
          </div>
        )}
      </div>
      <div className={`grid w-full gap-3 ${sort.bins.length === 3 ? "grid-cols-3" : "grid-cols-2"}`}>
        {sort.bins.map((bin, i) => (
          <button
            key={i}
            onClick={() => drop(i)}
            className={`flex min-h-36 flex-col items-center gap-2 rounded-b-[2.5rem] rounded-t-xl border-4 border-b-8 border-ink/15 p-3 transition active:scale-95 ${shake === i ? "animate-shake" : ""} ${flying === i ? "scale-105" : ""}`}
            style={{ background: binColors[i % binColors.length] }}
          >
            <span className={`font-display leading-tight font-extrabold ${single ? "text-5xl" : "text-lg sm:text-2xl"}`}>{bin}</span>
            <span className="flex flex-wrap justify-center gap-1 text-sm font-bold text-ink/70">
              {inside[i].slice(-6).map((t, k) => (
                <span key={k} className="rounded-full bg-white/70 px-2 py-0.5">{t}</span>
              ))}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
