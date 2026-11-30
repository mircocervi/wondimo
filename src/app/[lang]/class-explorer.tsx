"use client";

import { useState } from "react";
import { Buddy } from "@/components/buddy";

export type ClassData = {
  grade: string;
  label: string;
  games: number;
  topics: number;
  subjects: { id: string; host: string; label: string; color: string; games: number; examples: string[]; more: number }[];
};

type Props = { classes: ClassData[]; initial: string; t: { games: string; topics: string; more: string } };

const fill = (text: string, n: number) => text.replace("{n}", String(n));

/** "In che classe è?": si sceglie la classe e si vede che cosa c'è dentro, materia per materia. */
export function ClassExplorer({ classes, initial, t }: Props) {
  const [grade, setGrade] = useState(initial);
  const current = classes.find((c) => c.grade === grade) ?? classes[0];
  return (
    <div className="flex flex-col gap-5">
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0" role="tablist">
        {classes.map((c) => (
          <button
            key={c.grade}
            role="tab"
            aria-selected={c.grade === grade}
            onClick={() => setGrade(c.grade)}
            className={`shrink-0 rounded-full px-4 py-2.5 font-display text-base font-bold transition ${c.grade === grade ? "bg-brand text-white shadow-[0_4px_0_var(--color-brand-dark)]" : "bg-paper shadow-[inset_0_0_0_2px_var(--color-line)]"}`}
          >
            {c.label}
          </button>
        ))}
      </div>
      <p className="font-display text-2xl font-extrabold">
        {current.label}: <span className="text-brand">{fill(t.games, current.games)}</span> · {fill(t.topics, current.topics)}
      </p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {current.subjects.map((s) => (
          <div key={s.id} className="flex flex-col gap-3 rounded-[1.75rem] p-5 shadow-[0_5px_0_rgba(0,0,0,0.1)]" style={{ background: s.color }}>
            <div className="flex items-center gap-3">
              <Buddy id={s.host} size={64} still />
              <div className="flex flex-col">
                <span className="font-display text-xl leading-tight font-extrabold">{s.label}</span>
                <span className="text-sm font-bold opacity-75">{fill(t.games, s.games)}</span>
              </div>
            </div>
            <ul className="flex flex-wrap gap-1.5">
              {s.examples.map((e) => (
                <li key={e} className="rounded-full bg-white/75 px-3 py-1 text-sm font-bold">{e}</li>
              ))}
              {s.more > 0 && <li className="rounded-full px-2 py-1 text-sm font-bold opacity-70">{fill(t.more, s.more)}</li>}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
