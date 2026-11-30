"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { SequenceItem } from "../types";
import { sfx } from "@/lib/sfx";
import { Prompt } from "./choice";
import { NEXT_MS, type Play } from "./play";

// Costruisci: i pezzi (sillabe, lettere, parole, numeri) vanno toccati nell'ordine giusto.

type Tile = { id: number; text: string };

function mixed(tokens: string[]): Tile[] {
  const tiles = tokens.map((text, id) => ({ id, text }));
  for (let tries = 0; tries < 8; tries++) {
    const s = [...tiles].sort(() => Math.random() - 0.5);
    if (s.some((t, i) => t.text !== tokens[i])) return s;
  }
  return tiles.reverse();
}

export function Builder({ items, play }: { items: SequenceItem[]; play: Play }) {
  const [index, setIndex] = useState(0);
  const item = items[index] as SequenceItem | undefined;
  const tray = useMemo(() => (item ? mixed(item.tokens) : []), [item]);
  const [placed, setPlaced] = useState<Tile[]>([]);
  const [shake, setShake] = useState<number | null>(null);
  const missed = useRef(false);

  useEffect(() => {
    if (!item) return;
    if (item.say) play.say(item.say.text, item.say.lang);
    else if (play.readAloud) play.say(item.prompt);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  if (!item) return null;
  const complete = placed.length === item.tokens.length;
  const letters = item.tokens.every((t) => [...t].length <= 3);

  function tap(tile: Tile) {
    if (!item || complete || placed.some((p) => p.id === tile.id)) return;
    if (tile.text === item.tokens[placed.length]) {
      sfx.tap();
      const now = [...placed, tile];
      setPlaced(now);
      if (now.length === item.tokens.length) {
        play.step(!missed.current);
        if (item.say) setTimeout(() => play.say(item.say!.text, item.say!.lang), 350);
        setTimeout(() => {
          setIndex((i) => i + 1);
          setPlaced([]);
          missed.current = false;
        }, NEXT_MS + 350);
      }
    } else {
      missed.current = true;
      setShake(tile.id);
      play.miss();
      setTimeout(() => setShake(null), 500);
    }
  }

  const size = letters ? "min-h-16 min-w-14 px-3 text-3xl sm:min-w-16 sm:text-4xl" : "min-h-14 px-4 text-xl sm:text-2xl";
  return (
    <section key={index} className="animate-pop flex flex-1 flex-col items-center justify-center gap-6">
      <Prompt q={item} play={play} />
      {item.visual && <div className="text-7xl sm:text-8xl">{item.visual}</div>}
      <div className={`card flex min-h-24 w-full flex-wrap items-center justify-center p-4 ${letters ? "gap-2" : "gap-3"} ${complete ? "bg-mint/15!" : ""}`}>
        {item.tokens.map((_, i) =>
          placed[i] ? (
            <span key={i} className={`tile animate-pop ${complete ? "tile-good" : ""} ${size}`}>{placed[i].text}</span>
          ) : (
            <span key={i} className={`rounded-2xl border-3 border-dashed border-line ${letters ? "min-h-16 min-w-14 sm:min-w-16" : "min-h-14 min-w-20"}`} />
          ),
        )}
      </div>
      <div className={`flex min-h-20 flex-wrap items-center justify-center ${letters ? "gap-3" : "gap-3"}`}>
        {tray.map((t) =>
          placed.some((p) => p.id === t.id) ? (
            <span key={t.id} className={`invisible ${size}`}>{t.text}</span>
          ) : (
            <button key={t.id} onClick={() => tap(t)} className={`tile ${size} ${shake === t.id ? "tile-bad animate-shake" : ""}`}>{t.text}</button>
          ),
        )}
      </div>
    </section>
  );
}
