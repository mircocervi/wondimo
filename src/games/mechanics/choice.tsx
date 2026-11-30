"use client";

import { useEffect, useState } from "react";
import type { ChoiceItem } from "../types";
import { NEXT_MS, seededShuffle, type Play } from "./play";

// Quattro giochi sulla stessa "forma" (una domanda, più opzioni): quiz, palloncini, acchiappa, rana.

type Props = { items: ChoiceItem[]; play: Play };

function useChoice({ items, play }: Props) {
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [wrong, setWrong] = useState<number[]>([]);
  const q = items[index] as ChoiceItem | undefined;

  useEffect(() => {
    if (!q) return;
    if (q.say) play.say(q.say.text, q.say.lang);
    else if (play.readAloud) play.say(q.prompt);
    // la consegna si dice una volta, quando compare la domanda
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  function choose(i: number) {
    if (!q || picked !== null || wrong.includes(i)) return;
    if (i === q.answer) {
      setPicked(i);
      play.step(wrong.length === 0);
      setTimeout(() => {
        setIndex((x) => x + 1);
        setPicked(null);
        setWrong([]);
      }, NEXT_MS);
    } else {
      setWrong((w) => [...w, i]);
      play.miss();
    }
  }
  return { q, index, picked, wrong, choose };
}

export function Prompt({ q, play }: { q: Pick<ChoiceItem, "prompt" | "say">; play: Play }) {
  return (
    <button
      onClick={() => (q.say ? play.say(q.say.text, q.say.lang) : play.say(q.prompt))}
      className="flex items-center justify-center gap-3 text-center font-display text-2xl leading-tight font-bold sm:text-3xl"
      aria-label={play.ui.tapToHear}
    >
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-paper text-xl shadow-[inset_0_0_0_2px_var(--color-line)]">🔊</span>
      <span>{q.prompt}</span>
    </button>
  );
}

export function Visual({ q }: { q: ChoiceItem }) {
  if (!q.visual) return null;
  const long = [...q.visual].length > 22;
  // Per "ascolta e tocca" la parola resta nascosta: si deve ascoltare, non leggere.
  const hidden = !!q.say && q.say.text === q.visual;
  return (
    <div
      className={`card flex min-h-28 max-w-full items-center justify-center px-6 py-4 text-center font-display leading-tight font-extrabold break-words ${long ? "text-3xl sm:text-4xl" : "text-5xl sm:text-6xl"}`}
    >
      {hidden ? <span className="text-6xl">👂</span> : <span className={q.silhouette ? "silhouette text-8xl" : ""}>{q.visual}</span>}
    </div>
  );
}

const optionSize = (q: ChoiceItem) => (q.big ? "text-4xl sm:text-5xl" : Math.max(...q.options.map((o) => [...o].length)) > 18 ? "text-lg sm:text-xl" : "text-2xl sm:text-3xl");

export function Quiz(props: Props) {
  const { q, index, picked, wrong, choose } = useChoice(props);
  if (!q) return null;
  return (
    <section key={index} className="animate-pop flex flex-1 flex-col items-center justify-center gap-6">
      <Prompt q={q} play={props.play} />
      <Visual q={q} />
      <div className={`grid w-full gap-4 ${q.options.length === 3 && !q.big ? "grid-cols-1 sm:grid-cols-3" : q.options.length === 3 ? "grid-cols-3" : "grid-cols-2"}`}>
        {q.options.map((opt, i) => (
          <button
            key={i}
            onClick={() => choose(i)}
            className={`tile min-h-24 px-3 py-4 ${optionSize(q)} ${picked === i ? "tile-good scale-105" : wrong.includes(i) ? "tile-bad animate-shake opacity-60" : ""}`}
          >
            {opt}
          </button>
        ))}
      </div>
    </section>
  );
}

const balloonColors = ["#FF7A59", "#4AB3F4", "#FFCF4A", "#2BB673", "#B58BFF", "#FF9EC4"];

export function Balloons(props: Props) {
  const { q, index, picked, wrong, choose } = useChoice(props);
  if (!q) return null;
  return (
    <section key={index} className="flex flex-1 flex-col items-center gap-5">
      <Prompt q={q} play={props.play} />
      <Visual q={q} />
      <div className="flex flex-1 flex-wrap items-center justify-center gap-x-5 gap-y-8 pt-2">
        {q.options.map((opt, i) => {
          const color = balloonColors[(i + index) % balloonColors.length];
          const gone = wrong.includes(i);
          return (
            <button key={i} onClick={() => choose(i)} disabled={gone} className="relative flex flex-col items-center" style={{ animationDelay: `${i * 0.5}s` }}>
              <span
                className={`flex h-32 w-28 items-center justify-center rounded-[50%] px-2 text-center font-display font-extrabold text-white shadow-[inset_-10px_-12px_0_rgba(0,0,0,0.12)] sm:h-40 sm:w-36 ${picked === i ? "animate-burst" : gone ? "animate-wiggle scale-75 opacity-30" : "animate-float"} ${q.big ? "text-4xl sm:text-5xl" : "text-xl sm:text-2xl"}`}
                style={{ background: color, animationDelay: `${i * 0.4}s` }}
              >
                <span className="drop-shadow-[0_2px_0_rgba(0,0,0,0.18)]">{picked === i ? "🎉" : opt}</span>
              </span>
              <span className="h-0 w-0 border-x-8 border-b-[12px] border-x-transparent" style={{ borderBottomColor: color }} />
              <span className="h-10 w-0.5 bg-ink/25" />
            </button>
          );
        })}
      </div>
    </section>
  );
}

export function Whack(props: Props) {
  const { q, index, picked, wrong, choose } = useChoice(props);
  // ogni opzione spunta da una tana diversa, che cambia a ogni domanda
  const holes = seededShuffle([0, 1, 2, 3, 4, 5], index + props.items.length * 7).slice(0, q?.options.length ?? 0);
  if (!q) return null;
  return (
    <section key={index} className="flex flex-1 flex-col items-center gap-5">
      <Prompt q={q} play={props.play} />
      <Visual q={q} />
      <div className="grid w-full flex-1 grid-cols-3 content-center gap-x-3 gap-y-5">
        {[0, 1, 2, 3, 4, 5].map((hole) => {
          const i = holes.indexOf(hole);
          const down = i < 0 || wrong.includes(i);
          return (
            <div key={hole} className="relative flex h-36 flex-col items-center justify-end overflow-hidden sm:h-44">
              {i >= 0 && (
                <button
                  onClick={() => choose(i)}
                  disabled={down}
                  className={`flex flex-col items-center transition-transform duration-300 ${down ? "translate-y-[85%]" : "animate-rise"} ${picked === i ? "animate-hop" : ""}`}
                  style={{ animationDelay: `${i * 90}ms` }}
                >
                  <span
                    className={`tile min-h-12 min-w-16 px-2 py-1 ${picked === i ? "tile-good" : ""} ${q.big ? "text-3xl sm:text-4xl" : "text-base sm:text-xl"}`}
                  >
                    {opt(q, i)}
                  </span>
                  <span className="-mt-1 text-6xl sm:text-7xl">{picked === i ? "🤩" : "🐹"}</span>
                </button>
              )}
              <span className="absolute bottom-0 h-7 w-[92%] rounded-[50%] bg-[#8a5a3c] shadow-[inset_0_6px_0_rgba(0,0,0,0.25)]" />
            </div>
          );
        })}
      </div>
    </section>
  );
}

const opt = (q: ChoiceItem, i: number) => q.options[i];

export function Frog(props: Props) {
  const { q, index, picked, wrong, choose } = useChoice(props);
  if (!q) return null;
  const n = q.options.length;
  // posizione orizzontale del centro di ogni ninfea, in percentuale
  const centre = (i: number) => ((i + 0.5) / n) * 100;
  return (
    <section key={index} className="flex flex-1 flex-col items-center gap-5">
      <Prompt q={q} play={props.play} />
      <Visual q={q} />
      <div className="relative w-full flex-1 overflow-hidden rounded-[2rem] bg-sky/25 shadow-[inset_0_0_0_3px_rgba(74,179,244,0.35)]" style={{ minHeight: "15rem" }}>
        <span className="absolute top-2 left-4 text-2xl opacity-60">〰️</span>
        <span className="absolute top-10 right-6 text-2xl opacity-60">〰️</span>
        <div className="absolute inset-x-2 top-5 flex">
          {q.options.map((o, i) => (
            <button key={i} onClick={() => choose(i)} disabled={wrong.includes(i)} className="flex flex-1 justify-center px-1">
              <span
                className={`flex aspect-square w-full max-w-32 items-center justify-center rounded-[50%] px-1 text-center font-display font-extrabold shadow-[0_6px_0_#1f9159] transition ${wrong.includes(i) ? "animate-wiggle scale-75 bg-sky/40 text-ink/30 shadow-none" : "bg-mint text-white"} ${q.big ? "text-3xl sm:text-5xl" : "text-base sm:text-2xl"}`}
              >
                {wrong.includes(i) ? "💦" : o}
              </span>
            </button>
          ))}
        </div>
        <span
          className="absolute -translate-x-1/2 transition-all duration-500 ease-out"
          style={{ left: `${picked !== null ? centre(picked) : 50}%`, bottom: picked !== null ? "38%" : "6%" }}
        >
          <span className={`block text-6xl sm:text-7xl ${picked !== null ? "animate-hop" : "animate-bob"}`}>🐸</span>
        </span>
      </div>
    </section>
  );
}
