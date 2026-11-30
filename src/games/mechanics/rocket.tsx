"use client";

import { useEffect, useRef, useState } from "react";
import type { InputItem } from "../types";
import { sfx } from "@/lib/sfx";
import { Prompt } from "./choice";
import { NEXT_MS, type Play } from "./play";

// Razzo: si scrive il risultato sul tastierino; ogni risposta giusta è carburante e il razzo sale.

export function Rocket({ items, play }: { items: InputItem[]; play: Play }) {
  const [index, setIndex] = useState(0);
  const [value, setValue] = useState("");
  const [state, setState] = useState<"typing" | "good" | "bad" | "shown">("typing");
  const misses = useRef(0);
  const item = items[index] as InputItem | undefined;

  useEffect(() => {
    if (item && play.readAloud) play.say(item.prompt);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  if (!item) return null;
  const long = [...item.prompt].length > 40;

  function next(firstTry: boolean) {
    play.step(firstTry);
    setTimeout(() => {
      setIndex((i) => i + 1);
      setValue("");
      setState("typing");
      misses.current = 0;
    }, NEXT_MS);
  }

  function press(key: string) {
    if (state === "good" || state === "shown") return;
    sfx.tap();
    setState("typing");
    if (key === "⌫") return setValue((v) => v.slice(0, -1));
    setValue((v) => (v.length >= 6 ? v : v === "0" ? key : v + key));
  }

  function confirm() {
    if (!item || !value || state === "good" || state === "shown") return;
    if (Number(value) === item.answer) {
      setState("good");
      next(misses.current === 0);
    } else {
      misses.current += 1;
      play.miss();
      // dopo tre tentativi la risposta viene mostrata: si impara guardandola, senza restare bloccati
      if (misses.current >= 3) {
        setValue(String(item.answer));
        setState("shown");
        next(false);
      } else {
        setState("bad");
        setTimeout(() => {
          setValue("");
          setState("typing");
        }, 600);
      }
    }
  }

  const height = (index + (state === "good" || state === "shown" ? 1 : 0)) / items.length;
  return (
    <section className="flex flex-1 gap-4">
      <div className="relative hidden w-16 shrink-0 rounded-full bg-ink/90 sm:block" aria-hidden>
        <span className="absolute top-2 left-1/2 -translate-x-1/2 text-2xl">🌙</span>
        <span className="absolute left-1/2 -translate-x-1/2 text-4xl transition-all duration-700" style={{ bottom: `calc(${height * 86}% + 0.25rem)` }}>🚀</span>
        <span className="absolute bottom-1 left-1/2 -translate-x-1/2 text-xl">🌍</span>
      </div>
      <div key={index} className="animate-pop flex flex-1 flex-col items-center justify-center gap-5">
        <Prompt q={item} play={play} />
        <div className={`card flex min-h-24 items-center justify-center px-6 py-3 text-center font-display font-extrabold ${long || [...item.visual].length <= 2 ? "text-6xl" : [...item.visual].length > 16 ? "text-3xl sm:text-4xl" : "text-5xl sm:text-6xl"}`}>
          {item.visual}
        </div>
        <div
          className={`flex h-20 w-56 items-center justify-center rounded-3xl border-4 font-display text-5xl font-extrabold transition ${state === "good" ? "border-mint bg-mint text-white" : state === "bad" ? "animate-shake border-coral bg-coral/15" : state === "shown" ? "border-sun bg-sun/30" : "border-line bg-paper"}`}
        >
          {value || <span className="text-ink/20">?</span>}
        </div>
        <div className="grid w-full max-w-xs grid-cols-3 gap-2.5">
          {["1", "2", "3", "4", "5", "6", "7", "8", "9", "⌫", "0"].map((k) => (
            <button key={k} onClick={() => press(k)} className="tile h-16 text-3xl">{k}</button>
          ))}
          <button onClick={confirm} disabled={!value} className="tile tile-good h-16 text-3xl disabled:opacity-40" aria-label={play.ui.ok}>✔</button>
        </div>
      </div>
    </section>
  );
}
