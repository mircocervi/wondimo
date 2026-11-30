"use client";

import { useEffect, useRef, useState } from "react";
import type { PathItem } from "../types";
import { sfx } from "@/lib/sfx";
import { Buddy } from "@/components/buddy";
import { Prompt } from "./choice";
import { NEXT_MS, type Play } from "./play";

// Programma il percorso: si prepara una fila di frecce, poi si preme "Vai" e Otto le esegue una per una.
// È il primo passo del coding: pensare prima, eseguire dopo.

const moves = { "⬆️": [0, -1], "⬇️": [0, 1], "⬅️": [-1, 0], "➡️": [1, 0] } as const;
type Arrow = keyof typeof moves;

export function PathGame({ items, play }: { items: PathItem[]; play: Play }) {
  const [index, setIndex] = useState(0);
  const item = items[index] as PathItem | undefined;
  const [program, setProgram] = useState<Arrow[]>([]);
  const [pos, setPos] = useState<[number, number] | null>(null);
  const [running, setRunning] = useState(false);
  const [crash, setCrash] = useState(false);
  const [won, setWon] = useState(false);
  const missed = useRef(false);
  const prompt = play.lang === "it" ? "Porta Otto alla stella: prepara le frecce e poi premi Vai" : "Take Otto to the star: line up the arrows, then press Go";

  useEffect(() => {
    if (item && play.readAloud) play.say(prompt);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  if (!item) return null;
  const here = pos ?? item.start;
  const isWall = (x: number, y: number) => item.walls.some(([wx, wy]) => wx === x && wy === y);

  function add(a: Arrow) {
    if (!item || running || won || program.length >= item.maxMoves) return;
    sfx.tap();
    setProgram((p) => [...p, a]);
  }

  async function run() {
    if (!item || running || won || !program.length) return;
    setRunning(true);
    setCrash(false);
    let [x, y] = item.start;
    setPos([x, y]);
    for (const a of program) {
      await new Promise((r) => setTimeout(r, 380));
      const nx = x + moves[a][0], ny = y + moves[a][1];
      if (nx < 0 || ny < 0 || nx >= item.size || ny >= item.size || isWall(nx, ny)) {
        setCrash(true);
        break;
      }
      [x, y] = [nx, ny];
      sfx.tap();
      setPos([x, y]);
    }
    await new Promise((r) => setTimeout(r, 300));
    if (x === item.goal[0] && y === item.goal[1]) {
      setWon(true);
      play.step(!missed.current);
      setTimeout(() => {
        setIndex((i) => i + 1);
        setProgram([]);
        setPos(null);
        setWon(false);
        setRunning(false);
        setCrash(false);
        missed.current = false;
      }, NEXT_MS);
    } else {
      missed.current = true;
      play.miss();
      setTimeout(() => {
        setPos(null);
        setCrash(false);
        setRunning(false);
      }, 700);
    }
  }

  return (
    <section key={index} className="animate-pop flex flex-1 flex-col items-center justify-center gap-4">
      <Prompt q={{ prompt }} play={play} />
      <div className={`grid gap-1.5 rounded-3xl bg-ink/10 p-2 ${crash ? "animate-shake" : ""}`} style={{ gridTemplateColumns: `repeat(${item.size}, minmax(0, 1fr))`, width: `min(100%, ${item.size * 5.2}rem)` }}>
        {Array.from({ length: item.size * item.size }, (_, i) => {
          const x = i % item.size, y = Math.floor(i / item.size);
          const otto = here[0] === x && here[1] === y;
          const goal = item.goal[0] === x && item.goal[1] === y;
          return (
            <span key={i} className={`flex aspect-square items-center justify-center rounded-2xl text-4xl sm:text-5xl ${isWall(x, y) ? "bg-ink/25" : "bg-paper"}`}>
              {otto ? <Buddy id="otto" size={52} mood={won ? "happy" : crash ? "oops" : "idle"} still={!won} /> : goal ? "⭐" : isWall(x, y) ? "🪨" : ""}
            </span>
          );
        })}
      </div>
      <div className="card flex min-h-16 w-full flex-wrap items-center gap-1.5 p-3">
        {program.map((a, i) => (
          <span key={i} className="text-3xl">{a}</span>
        ))}
        {Array.from({ length: item.maxMoves - program.length }, (_, i) => (
          <span key={i} className="h-8 w-8 rounded-lg border-2 border-dashed border-line" />
        ))}
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2">
        {(Object.keys(moves) as Arrow[]).map((a) => (
          <button key={a} onClick={() => add(a)} className="tile h-16 w-16 text-4xl">{a}</button>
        ))}
        <button onClick={() => { sfx.tap(); if (!running) setProgram((p) => p.slice(0, -1)); }} className="tile h-16 w-16 text-3xl" aria-label={play.ui.undo}>⌫</button>
        <button onClick={run} disabled={!program.length || running} className="btn btn-coral !min-h-16 !px-8 !text-2xl">▶ {play.ui.go}</button>
      </div>
    </section>
  );
}
