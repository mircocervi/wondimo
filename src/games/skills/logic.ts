import { gradeIndex, grades, type Grade } from "@/config/grades";
import type { ChoiceItem, Ctx, PairItem, PathItem, Skill } from "../types";
import { pick, rand, random, shuffle } from "../util";
import { options, quizBank, sample, skill } from "./helpers";

// LOGICA E MEMORIA — il mondo di Otto 🐙
// Giochi senza parole (o quasi): vanno bene in tutte le lingue e anche a chi non sa ancora leggere.

const gi = (ctx: Ctx) => gradeIndex(ctx.grade);
const span = (a: Grade, b: Grade = "m3") => grades.slice(gradeIndex(a), gradeIndex(b) + 1);
const L = (ctx: Ctx, it: string, en: string) => (ctx.locale === "it" ? it : en);

const groups = {
  fruit: ["🍎", "🍌", "🍇", "🍓", "🍊", "🍐", "🍒", "🍉"],
  animals: ["🐶", "🐱", "🐰", "🐻", "🦁", "🐸", "🐮", "🐷"],
  vehicles: ["🚗", "🚌", "🚲", "✈️", "🚂", "🚀", "🚁", "⛵"],
  music: ["🎸", "🥁", "🎺", "🎻", "🎹", "🎷", "🪗", "📯"],
  weather: ["☀️", "🌧️", "❄️", "🌈", "⛅", "🌪️", "⚡", "☁️"],
  clothes: ["👕", "👖", "🧦", "🧢", "👗", "🧤", "🧣", "👟"],
  sport: ["⚽", "🏀", "🎾", "🏐", "🏓", "🏸", "⛸️", "🥊"],
  sea: ["🐟", "🐙", "🦀", "🐬", "🦈", "🐳", "🐠", "🦞"],
} as const;
type GroupKey = keyof typeof groups;

const intruso = skill(
  { id: "log-intruso", subject: "logic", grades: span("pre3", "g3"), icon: "🧩", title: { it: "Trova l'intruso", en: "Odd one out" }, step: 1, modes: ["quiz", "whack"] },
  {
    choice: (ctx, n) =>
      Array.from({ length: n }, (): ChoiceItem => {
        const keys = shuffle(Object.keys(groups) as GroupKey[]);
        const same = shuffle(groups[keys[0]]).slice(0, gi(ctx) === 0 ? 2 : 3);
        const odd = pick(groups[keys[1]]);
        const opts = shuffle([...same, odd]);
        return { prompt: L(ctx, "Chi è l'intruso?", "Which one doesn't belong?"), options: opts, answer: opts.indexOf(odd), big: true };
      }),
  },
);

const colours: [string, string, string][] = [
  ["🔴", "il rosso", "red"], ["🟢", "il verde", "green"], ["🔵", "il blu", "blue"], ["🟡", "il giallo", "yellow"],
  ["🟠", "l'arancione", "orange"], ["🟣", "il viola", "purple"], ["🟤", "il marrone", "brown"], ["⚫", "il nero", "black"],
];

const colori = skill(
  { id: "log-colori", subject: "logic", grades: ["pre3", "pre4", "pre5"], icon: "🎨", title: { it: "I colori", en: "Colours" }, step: 2, modes: ["balloons", "quiz"] },
  {
    choice: (ctx, n) => {
      const pool = colours.slice(0, gi(ctx) === 0 ? 4 : gi(ctx) === 1 ? 6 : 8);
      return sample(pool, n).map(([e, it, en]): ChoiceItem => ({ prompt: L(ctx, `Dov'è ${it}?`, `Where is ${en}?`), ...options(e, pool.map((c) => c[0]), 3), big: true }));
    },
  },
);

const shapesForShadow = ["🐘", "🦒", "🐇", "🐈", "🦆", "🐢", "🦋", "🐟", "⭐", "🍎", "🚗", "✈️", "🚲", "☂️", "🌳", "🏠", "🎸", "🍌", "🦀", "🐙", "🦕", "🚀", "🐓", "🐍"];

const ombre = skill(
  { id: "log-ombre", subject: "logic", grades: span("pre3", "g1"), icon: "👤", title: { it: "Di chi è l'ombra?", en: "Whose shadow?" }, step: 3, modes: ["quiz", "frog"] },
  {
    choice: (ctx, n) =>
      sample(shapesForShadow, n).map((e): ChoiceItem => ({
        prompt: L(ctx, "Di chi è questa ombra?", "Whose shadow is this?"),
        visual: e,
        silhouette: true,
        ...options(e, shapesForShadow, gi(ctx) === 0 ? 2 : 3),
        big: true,
      })),
  },
);

const sequenze = skill(
  { id: "log-sequenze", subject: "logic", grades: span("pre4", "g3"), icon: "🔁", title: { it: "Che cosa viene dopo?", en: "What comes next?" }, step: 4, modes: ["quiz", "balloons"] },
  {
    choice: (ctx, n) =>
      Array.from({ length: n }, (): ChoiceItem => {
        const palette = shuffle(pick([["🔴", "🔵", "🟡", "🟢"], ["🍎", "🍌", "🍇", "🍓"], ["⭐", "🌙", "☀️", "☁️"], ["🐶", "🐱", "🐭", "🐸"], ["🔺", "🟦", "🔵", "⭐"]]));
        const [A, B, C] = palette;
        const patterns = gi(ctx) <= 2 ? [[A, B]] : gi(ctx) <= 4 ? [[A, B], [A, A, B], [A, B, B], [A, B, C]] : [[A, B, C], [A, A, B, B], [A, B, A, C], [A, B, B, C]];
        const unit = pick(patterns);
        const shown = unit.length * 2 + rand(0, unit.length - 1);
        const row = Array.from({ length: shown }, (_, i) => unit[i % unit.length]);
        const next = unit[shown % unit.length];
        return {
          prompt: L(ctx, "Che cosa viene dopo?", "What comes next?"),
          visual: row.join(" ") + " ❓",
          ...options(next, palette, 3),
          big: true,
        };
      }),
  },
);

const memoryPool = ["🐶", "🐱", "🦊", "🐼", "🐸", "🦁", "🐵", "🐧", "🐢", "🦋", "🐙", "🦄", "🍎", "🍓", "🍕", "🚀", "⚽", "🎈", "🌈", "⭐", "🚗", "🎸", "🌻", "🍦"];

const memoria = skill(
  { id: "log-memoria", subject: "logic", grades: span("pre3", "m3"), icon: "🃏", title: { it: "Memory", en: "Memory" }, step: 1, modes: ["memory"] },
  { pairs: (_ctx, n) => shuffle(memoryPool).slice(0, Math.max(4, n)).map((e): PairItem => ({ a: e, b: e })) },
);

const coppie = skill(
  { id: "log-coppie", subject: "logic", grades: span("pre4", "g2"), icon: "🔗", title: { it: "Chi va con chi?", en: "What goes together?" }, step: 5, modes: ["match", "memory"] },
  {
    pairs: (_ctx, n) =>
      shuffle<[string, string]>([
        ["🐝", "🍯"], ["🐔", "🥚"], ["🐄", "🥛"], ["🌧️", "☂️"], ["🔑", "🚪"], ["🧦", "👟"], ["✏️", "📓"], ["🐟", "🌊"],
        ["🐦", "🌳"], ["🌙", "⭐"], ["🦷", "🪥"], ["🍞", "🧈"], ["🚂", "🛤️"], ["🧤", "🖐️"], ["🐒", "🍌"], ["🐇", "🥕"],
      ]).slice(0, n).map(([a, b]): PairItem => ({ a, b })),
  },
);

const categorie = skill(
  { id: "log-categorie", subject: "logic", grades: span("pre4", "g2"), icon: "🧺", title: { it: "Ogni cosa al suo posto", en: "Sort it out" }, step: 6, modes: ["baskets"] },
  {
    sort: (ctx, n) => {
      const keys = shuffle<GroupKey>(["fruit", "animals", "vehicles", "clothes", "music", "sea"]).slice(0, gi(ctx) <= 2 ? 2 : 3);
      const labels: Record<GroupKey, string> = { fruit: "🍽️", animals: "🐾", vehicles: "🛣️", clothes: "🧥", music: "🎵", sea: "🌊", weather: "🌤️", sport: "🏅" };
      const per = Math.ceil(n / keys.length);
      return {
        prompt: L(ctx, "Metti ogni cosa nel cestino giusto", "Put each thing in the right basket"),
        bins: keys.map((k) => labels[k]),
        items: shuffle(keys.flatMap((k, bin) => shuffle(groups[k]).slice(0, per).map((text) => ({ text, bin })))).slice(0, Math.max(6, n)),
      };
    },
  },
);

/** Labirinto risolvibile: cerca il percorso più breve tra partenza e stella evitando i sassi. */
function shortest(size: number, start: [number, number], goal: [number, number], walls: [number, number][]) {
  const blocked = new Set(walls.map(([x, y]) => `${x},${y}`));
  const seen = new Set([start.join(",")]);
  let frontier: [number, number, number][] = [[start[0], start[1], 0]];
  while (frontier.length) {
    const next: typeof frontier = [];
    for (const [x, y, d] of frontier) {
      if (x === goal[0] && y === goal[1]) return d;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy, key = `${nx},${ny}`;
        if (nx < 0 || ny < 0 || nx >= size || ny >= size || blocked.has(key) || seen.has(key)) continue;
        seen.add(key);
        next.push([nx, ny, d + 1]);
      }
    }
    frontier = next;
  }
  return -1;
}

function makePath(ctx: Ctx): PathItem {
  const g = gi(ctx);
  const size = g <= 3 ? 3 : g <= 5 ? 4 : 5;
  const wallCount = g <= 2 ? 0 : g === 3 ? 1 : g === 4 ? 2 : g === 5 ? 3 : 5;
  for (let tries = 0; tries < 200; tries++) {
    const cells = shuffle(Array.from({ length: size * size }, (_, i) => [i % size, Math.floor(i / size)] as [number, number]));
    const [start, goal, ...rest] = cells;
    const walls = rest.slice(0, wallCount);
    const d = shortest(size, start, goal, walls);
    if (d >= (g <= 2 ? 2 : 3) && d <= (g <= 3 ? 4 : 8)) return { size, start, goal, walls, maxMoves: d + 2 };
  }
  return { size: 3, start: [0, 0], goal: [2, 1], walls: [], maxMoves: 5 };
}

const percorso = skill(
  { id: "log-percorso", subject: "logic", grades: span("pre5", "m1"), icon: "🧭", title: { it: "Programma il percorso", en: "Code the path" }, step: 7 },
  { special: { mechanic: "path", make: (ctx, n) => Array.from({ length: n }, () => makePath(ctx)) } },
);

const analogie = skill(
  { id: "log-analogie", subject: "logic", grades: ["g3", "g4", "g5", "m1"], locales: ["it"], icon: "💡", title: { it: "Sta a… come…", en: "Analogies" }, step: 8, modes: ["quiz", "frog"] },
  quizBank([
    { q: "Giorno sta a sole come notte sta a…", a: "luna", wrong: ["nuvola", "pioggia", "vento"] },
    { q: "Pesce sta ad acqua come uccello sta a…", a: "cielo", wrong: ["terra", "tana", "grotta"] },
    { q: "Mano sta a guanto come piede sta a…", a: "scarpa", wrong: ["cappello", "sciarpa", "cintura"] },
    { q: "Caldo sta a estate come freddo sta a…", a: "inverno", wrong: ["primavera", "agosto", "mezzogiorno"] },
    { q: "Ape sta a miele come mucca sta a…", a: "latte", wrong: ["lana", "uova", "erba"] },
    { q: "Libro sta a leggere come penna sta a…", a: "scrivere", wrong: ["mangiare", "correre", "dormire"] },
    { q: "Occhio sta a vedere come orecchio sta a…", a: "sentire", wrong: ["annusare", "toccare", "gustare"] },
    { q: "Cucciolo sta a cane come gattino sta a…", a: "gatto", wrong: ["topo", "leone", "coniglio"] },
    { q: "Ruota sta a bicicletta come ala sta a…", a: "aereo", wrong: ["treno", "nave", "automobile"] },
    { q: "Lunedì sta a martedì come sabato sta a…", a: "domenica", wrong: ["venerdì", "lunedì", "giovedì"] },
    { q: "Alto sta a basso come lungo sta a…", a: "corto", wrong: ["largo", "grande", "pesante"] },
    { q: "Pittore sta a pennello come cuoco sta a…", a: "mestolo", wrong: ["martello", "stetoscopio", "rastrello"] },
    { q: "Albero sta a bosco come fiore sta a…", a: "prato", wrong: ["mare", "deserto", "nuvola"] },
    { q: "Dito sta a mano come foglia sta a…", a: "ramo", wrong: ["fiume", "sasso", "nuvola"] },
    { q: "Treno sta a binari come nave sta a…", a: "mare", wrong: ["strada", "cielo", "ponte"] },
    { q: "Neve sta a bianco come erba sta a…", a: "verde", wrong: ["rosso", "blu", "nero"] },
    { q: "Ieri sta a passato come domani sta a…", a: "futuro", wrong: ["presente", "oggi", "adesso"] },
    { q: "Insegnante sta a scuola come medico sta a…", a: "ospedale", wrong: ["teatro", "stadio", "fattoria"] },
    { q: "Fame sta a mangiare come sete sta a…", a: "bere", wrong: ["dormire", "correre", "leggere"] },
    { q: "Primo sta a ultimo come inizio sta a…", a: "fine", wrong: ["mezzo", "centro", "partenza"] },
    { q: "2 sta a 4 come 5 sta a…", a: "10", wrong: ["7", "8", "25"] },
    { q: "Pulcino sta a gallina come vitello sta a…", a: "mucca", wrong: ["pecora", "cavalla", "capra"] },
    { q: "Pagina sta a libro come petalo sta a…", a: "fiore", wrong: ["albero", "frutto", "radice"] },
    { q: "Forno sta a cuocere come frigorifero sta a…", a: "raffreddare", wrong: ["scaldare", "lavare", "asciugare"] },
  ]),
);

const direzioni = skill(
  { id: "log-direzioni", subject: "logic", grades: ["pre5", "g1", "g2"], icon: "↗️", title: { it: "Destra o sinistra?", en: "Left or right?" }, step: 5, modes: ["quiz", "frog"] },
  {
    choice: (ctx, n) => {
      const dirs: [string, string, string][] = [["⬆️", "in alto", "up"], ["⬇️", "in basso", "down"], ["⬅️", "a sinistra", "left"], ["➡️", "a destra", "right"]];
      return sample(dirs, n).map(([e, it, en]): ChoiceItem => (random() < 0.5
        ? { prompt: L(ctx, `Quale freccia va ${it}?`, `Which arrow points ${en}?`), ...options(e, dirs.map((d) => d[0]), 4), big: true }
        : { prompt: L(ctx, "Dove va la freccia?", "Where does the arrow point?"), visual: e, ...options(ctx.locale === "it" ? it : en, dirs.map((d) => (ctx.locale === "it" ? d[1] : d[2])), 4) }));
    },
  },
);

export const logicSkills: Skill[] = [memoria, intruso, colori, ombre, sequenze, coppie, direzioni, categorie, percorso, analogie];
