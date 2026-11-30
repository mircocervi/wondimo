"use client";

import { useEffect, useRef, useState } from "react";
import type { MosaicItem } from "../types";
import { sfx } from "@/lib/sfx";
import { Prompt } from "./choice";
import { NEXT_MS, type Play } from "./play";

// Mosaico: si colorano le tessere per copiare un modello, un disegno a quadretti (pixel art)
// o per completare la metà mancante di una figura simmetrica.

function Model({ item }: { item: MosaicItem }) {
  return (
    <div className="grid w-28 gap-px rounded-xl bg-ink/15 p-1 sm:w-36" style={{ gridTemplateColumns: `repeat(${item.size}, 1fr)` }}>
      {item.target.map((c, i) => (
        <span key={i} className="aspect-square rounded-[3px]" style={{ background: item.palette[c] }} />
      ))}
    </div>
  );
}

export function Mosaic({ items, play }: { items: MosaicItem[]; play: Play }) {
  const [index, setIndex] = useState(0);
  const item = items[index] as MosaicItem | undefined;
  const [cells, setCells] = useState<number[]>(() => item?.given ?? item?.target.map(() => 0) ?? []);
  const [color, setColor] = useState(1);
  const [done, setDone] = useState(false);
  const painting = useRef(false);
  const mirror = !!item?.given;

  useEffect(() => {
    if (item && play.readAloud) play.say(item.prompt);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  if (!item) return null;
  const locked = (i: number) => !!item.given && item.given[i] !== 0;

  function paint(i: number) {
    if (!item || done || locked(i) || cells[i] === color) return;
    sfx.tap();
    const next = cells.map((c, k) => (k === i ? color : c));
    setCells(next);
    if (next.every((c, k) => c === item.target[k])) {
      setDone(true);
      play.step(true);
      setTimeout(() => {
        const following = items[index + 1];
        setIndex((x) => x + 1);
        setCells(following?.given ?? following?.target.map(() => 0) ?? []);
        setColor(1);
        setDone(false);
      }, NEXT_MS + 400);
    }
  }

  // Trascinando il dito si colorano più tessere di seguito.
  function drag(e: React.PointerEvent) {
    if (!painting.current) return;
    const el = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null;
    const i = el?.dataset.cell;
    if (i !== undefined) paint(Number(i));
  }

  return (
    <section key={index} className="animate-pop flex flex-1 flex-col items-center justify-center gap-4">
      <Prompt q={{ prompt: item.prompt }} play={play} />
      <div className="flex w-full flex-wrap items-center justify-center gap-5">
        {!mirror && <Model item={item} />}
        <div
          className={`relative grid touch-none gap-1 rounded-2xl bg-ink/15 p-1.5 ${done ? "animate-hop" : ""}`}
          style={{ gridTemplateColumns: `repeat(${item.size}, 1fr)`, width: `min(100%, ${item.size * 3.6}rem)` }}
          onPointerDown={(e) => { painting.current = true; drag(e); }}
          onPointerMove={drag}
          onPointerUp={() => (painting.current = false)}
          onPointerLeave={() => (painting.current = false)}
        >
          {cells.map((c, i) => (
            <button
              key={i}
              data-cell={i}
              onClick={() => paint(i)}
              className={`aspect-square rounded-md transition-colors ${locked(i) ? "opacity-95" : ""}`}
              style={{ background: item.palette[c] }}
              aria-label={`${i + 1}`}
            />
          ))}
          {mirror && <span className="pointer-events-none absolute inset-y-1 left-1/2 w-1 -translate-x-1/2 rounded bg-coral" />}
        </div>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        {item.palette.map((p, i) => (
          <button
            key={i}
            onClick={() => { sfx.tap(); setColor(i); }}
            className={`flex h-12 w-12 items-center justify-center rounded-full text-xl shadow-[inset_0_0_0_3px_rgba(0,0,0,0.15)] transition ${color === i ? "scale-110 ring-4 ring-brand" : ""}`}
            style={{ background: p }}
            aria-label={i === 0 ? play.ui.undo : p}
          >
            {i === 0 ? "🧽" : ""}
          </button>
        ))}
      </div>
    </section>
  );
}
