"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { ClockItem } from "../types";
import { sfx } from "@/lib/sfx";
import { Prompt } from "./choice";
import { NEXT_MS, seededShuffle, type Play } from "./play";

// Orologio: leggere l'ora sulle lancette oppure metterle al posto giusto.

const pad = (n: number) => String(n).padStart(2, "0");
const digital = (h: number, m: number) => `${h}:${pad(m)}`;

export function timeInWords(h: number, m: number, lang: string) {
  const next = h === 12 ? 1 : h + 1;
  if (lang === "it") {
    const le = (x: number) => (x === 1 ? "l'una" : `le ${x}`);
    if (m === 0) return `${le(h)} in punto`;
    if (m === 15) return `${le(h)} e un quarto`;
    if (m === 30) return `${le(h)} e mezza`;
    if (m === 45) return `${le(next)} meno un quarto`;
    return `${le(h)} e ${m}`;
  }
  if (m === 0) return `${h} o'clock`;
  if (m === 15) return `quarter past ${h}`;
  if (m === 30) return `half past ${h}`;
  if (m === 45) return `quarter to ${next}`;
  return m < 30 ? `${m} past ${h}` : `${60 - m} to ${next}`;
}

function Face({ h, m, onHour, size = 260 }: { h: number; m: number; onHour?: (h: number) => void; size?: number }) {
  const hourAngle = ((h % 12) + m / 60) * 30;
  const minuteAngle = m * 6;
  return (
    <svg viewBox="0 0 200 200" width={size} height={size} className="max-w-full drop-shadow-[0_6px_0_rgba(0,0,0,0.1)]">
      <circle cx="100" cy="100" r="96" fill="#fff" stroke="#2b2a4c" strokeWidth="6" />
      {Array.from({ length: 60 }, (_, i) => (
        <line key={i} x1="100" y1="10" x2="100" y2={i % 5 === 0 ? 20 : 14} stroke="#2b2a4c" strokeWidth={i % 5 === 0 ? 3 : 1} transform={`rotate(${i * 6} 100 100)`} />
      ))}
      {Array.from({ length: 12 }, (_, i) => {
        const n = i + 1;
        const a = (n * 30 - 90) * (Math.PI / 180);
        const x = 100 + Math.cos(a) * 72, y = 100 + Math.sin(a) * 72;
        return (
          <g key={n} onClick={onHour ? () => onHour(n) : undefined} className={onHour ? "cursor-pointer" : undefined}>
            {onHour && <circle cx={x} cy={y} r="15" fill={h === n ? "#ffcf4a" : "#ece9ff"} />}
            <text x={x} y={y + 7} textAnchor="middle" fontSize="20" fontWeight="800" fill="#2b2a4c" fontFamily="var(--font-display)">{n}</text>
          </g>
        );
      })}
      <line x1="100" y1="100" x2="100" y2="56" stroke="#ff7a59" strokeWidth="8" strokeLinecap="round" transform={`rotate(${hourAngle} 100 100)`} style={{ transition: "transform 300ms ease" }} />
      <line x1="100" y1="100" x2="100" y2="30" stroke="#5b4bdb" strokeWidth="5" strokeLinecap="round" transform={`rotate(${minuteAngle} 100 100)`} style={{ transition: "transform 300ms ease" }} />
      <circle cx="100" cy="100" r="7" fill="#2b2a4c" />
    </svg>
  );
}

export function Clock({ items, play }: { items: ClockItem[]; play: Play }) {
  const [index, setIndex] = useState(0);
  const item = items[index] as ClockItem | undefined;
  const [picked, setPicked] = useState<string | null>(null);
  const [wrong, setWrong] = useState<string[]>([]);
  const [hour, setHour] = useState(12);
  const [minute, setMinute] = useState(0);
  const [verdict, setVerdict] = useState<"good" | "bad" | null>(null);
  const missed = useRef(false);

  const prompt = item ? (item.mode === "read" ? (play.lang === "it" ? "Che ore sono?" : "What time is it?") : play.lang === "it" ? `Metti le lancette: sono ${timeInWords(item.h, item.m, "it")}` : `Set the clock to ${timeInWords(item.h, item.m, "en")}`) : "";

  useEffect(() => {
    if (item && (play.readAloud || item.mode === "set")) play.say(prompt);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  // minuti disponibili nella partita: così chi è in seconda vede solo :00 e :30
  const minuteChoices = useMemo(() => {
    const set = new Set(items.map((i) => i.m));
    [0, 30].forEach((m) => set.add(m));
    if ([...set].some((m) => m % 15 !== 0)) return [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];
    if (set.has(15) || set.has(45)) return [0, 15, 30, 45];
    return [...set].sort((a, b) => a - b);
  }, [items]);

  const options = useMemo(() => {
    if (!item) return [];
    const good = digital(item.h, item.m);
    // gli errori tipici: lancette scambiate, un'ora in più o in meno, mezz'ora di differenza
    const swapped = digital(item.m === 0 ? 12 : Math.round(item.m / 5) || 12, (item.h % 12) * 5);
    const pool = [swapped, digital(item.h === 12 ? 1 : item.h + 1, item.m), digital(item.h === 1 ? 12 : item.h - 1, item.m), digital(item.h, (item.m + 30) % 60), digital(item.h, (item.m + 15) % 60)];
    const seed = item.h * 60 + item.m + index * 13;
    const wrongs = seededShuffle([...new Set(pool)].filter((o) => o !== good), seed).slice(0, 3);
    return seededShuffle([good, ...wrongs], seed + 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  if (!item) return null;

  function advance() {
    play.step(!missed.current);
    setTimeout(() => {
      setIndex((i) => i + 1);
      setPicked(null);
      setWrong([]);
      setHour(12);
      setMinute(0);
      setVerdict(null);
      missed.current = false;
    }, NEXT_MS);
  }

  function choose(o: string) {
    if (!item || picked || wrong.includes(o)) return;
    if (o === digital(item.h, item.m)) {
      setPicked(o);
      advance();
    } else {
      missed.current = true;
      setWrong((w) => [...w, o]);
      play.miss();
    }
  }

  function check() {
    if (!item || verdict === "good") return;
    if (hour === item.h && minute === item.m) {
      setVerdict("good");
      advance();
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
      {item.mode === "read" ? (
        <>
          <Face h={item.h} m={item.m} />
          <div className="grid w-full grid-cols-2 gap-3">
            {options.map((o) => (
              <button key={o} onClick={() => choose(o)} className={`tile min-h-20 text-4xl ${picked === o ? "tile-good" : wrong.includes(o) ? "tile-bad animate-shake opacity-60" : ""}`}>{o}</button>
            ))}
          </div>
        </>
      ) : (
        <>
          <div className={verdict === "bad" ? "animate-shake" : ""}>
            <Face h={hour} m={minute} onHour={(n) => { sfx.tap(); setHour(n); }} />
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {minuteChoices.map((m) => (
              <button key={m} onClick={() => { sfx.tap(); setMinute(m); }} className={`tile h-14 min-w-16 px-3 text-2xl ${minute === m ? "!bg-brand !text-white" : ""}`}>:{pad(m)}</button>
            ))}
            <button onClick={check} className={`tile h-14 px-6 text-2xl ${verdict === "good" ? "tile-good" : "!bg-coral !text-white"}`}>✔ {play.ui.ok}</button>
          </div>
        </>
      )}
    </section>
  );
}
