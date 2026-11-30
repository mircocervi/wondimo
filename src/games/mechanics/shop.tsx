"use client";

import { useEffect, useRef, useState } from "react";
import type { ShopItem } from "../types";
import { sfx } from "@/lib/sfx";
import { NEXT_MS, type Play } from "./play";

// Al mercato: si paga il prezzo esatto scegliendo monete e banconote in euro.

export function euros(cents: number, lang: string) {
  const whole = Math.floor(cents / 100), rest = cents % 100;
  return rest === 0 ? `${whole} €` : `${whole}${lang === "it" ? "," : "."}${String(rest).padStart(2, "0")} €`;
}

function Coin({ cents, small }: { cents: number; small?: boolean }) {
  const size = small ? "h-11 text-sm" : "h-16 text-lg";
  if (cents >= 500) {
    const color = { 500: "#B9C2B0", 1000: "#F2A0A0", 2000: "#9CC7F0", 5000: "#F5C27A" }[cents] ?? "#ddd";
    return (
      <span className={`flex items-center justify-center rounded-lg border-2 border-ink/25 font-display font-extrabold ${small ? "h-11 w-16 text-sm" : "h-16 w-24 text-xl"}`} style={{ background: color }}>
        {cents / 100} €
      </span>
    );
  }
  const euro = cents >= 100;
  const style =
    cents === 200 ? { background: "radial-gradient(circle, #f3d36b 0 52%, #c9cdd3 54%)" }
    : cents === 100 ? { background: "radial-gradient(circle, #c9cdd3 0 52%, #f3d36b 54%)" }
    : cents >= 10 ? { background: "#f3d36b" }
    : { background: "#d98a5a" };
  return (
    <span className={`flex aspect-square items-center justify-center rounded-full border-2 border-ink/25 font-display font-extrabold ${size}`} style={style}>
      {euro ? `${cents / 100}€` : `${cents}c`}
    </span>
  );
}

export function Shop({ items, play }: { items: ShopItem[]; play: Play }) {
  const [index, setIndex] = useState(0);
  const [tray, setTray] = useState<number[]>([]);
  const [verdict, setVerdict] = useState<"good" | "more" | "less" | null>(null);
  const missed = useRef(false);
  const item = items[index] as ShopItem | undefined;
  const it = play.lang === "it";

  const prompt = item ? (it ? `Paga ${item.name}: costa ${euros(item.cents, "it")}` : `Pay for ${item.name}: it costs ${euros(item.cents, "en")}`) : "";
  useEffect(() => {
    if (item) play.say(prompt.replace("€", it ? "euro" : "euros"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  if (!item) return null;
  const total = tray.reduce((s, c) => s + c, 0);

  function pay() {
    if (!item || verdict === "good" || !tray.length) return;
    if (total === item.cents) {
      setVerdict("good");
      play.step(!missed.current);
      setTimeout(() => {
        setIndex((i) => i + 1);
        setTray([]);
        setVerdict(null);
        missed.current = false;
      }, NEXT_MS);
    } else {
      missed.current = true;
      setVerdict(total > item.cents ? "less" : "more");
      play.miss();
    }
  }

  return (
    <section key={index} className="animate-pop flex flex-1 flex-col items-center gap-4">
      <div className="flex w-full items-center justify-center gap-5">
        <span className="text-8xl">{item.thing}</span>
        <div className="flex flex-col items-start gap-1">
          <span className="font-display text-xl font-bold text-ink-soft">{item.name}</span>
          <span className="-rotate-3 rounded-2xl bg-sun px-5 py-2 font-display text-4xl font-extrabold shadow-[0_4px_0_var(--color-sun-dark)]">{euros(item.cents, play.lang)}</span>
        </div>
      </div>

      <div className={`card flex min-h-28 w-full flex-col gap-2 p-4 ${verdict === "good" ? "bg-mint/20!" : verdict ? "animate-shake" : ""}`}>
        <div className="flex items-center justify-between font-display text-lg font-bold">
          <span>🧺 {play.ui.total}</span>
          <span className="text-2xl">{euros(total, play.lang)}</span>
        </div>
        <div className="flex min-h-12 flex-wrap items-center gap-2">
          {tray.map((c, i) => (
            <button key={i} onClick={() => { sfx.tap(); setVerdict(null); setTray((t) => t.filter((_, k) => k !== i)); }} aria-label={play.ui.undo}>
              <Coin cents={c} small />
            </button>
          ))}
        </div>
        {verdict === "more" && <p className="font-bold text-coral-dark">👆 {play.ui.tooLittle}</p>}
        {verdict === "less" && <p className="font-bold text-coral-dark">👇 {play.ui.tooMuch}</p>}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        {item.coins.map((c) => (
          <button key={c} onClick={() => { sfx.tap(); setVerdict(null); setTray((t) => (t.length >= 14 ? t : [...t, c])); }} className="transition active:scale-90">
            <Coin cents={c} />
          </button>
        ))}
      </div>
      <button onClick={pay} disabled={!tray.length} className="btn btn-coral !min-h-16 !px-10 !text-2xl">🛒 {play.ui.ok}</button>
    </section>
  );
}
