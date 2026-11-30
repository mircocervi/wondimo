import { gradeIndex, grades, type Grade } from "@/config/grades";
import type { ChoiceItem, Ctx, Generators, InputItem, PairItem, Skill, SkillMeta } from "../types";
import { pick, rand, random, shuffle } from "../util";
import { optionCount, options, sample, skill, sortBank, quizBank } from "./helpers";

// MATEMATICA — il mondo di Bo 🤖
// Quasi tutto è generato dai numeri: ogni partita è diversa. Gli intervalli seguono il programma
// della scuola italiana (1ª: entro il 20; 2ª: entro il 100 e tabelline; 3ª: entro il 1000; …).

const gi = (ctx: Ctx) => gradeIndex(ctx.grade); // 0 pre3 · 1 pre4 · 2 pre5 · 3 g1 · 4 g2 · 5 g3 · 6 g4 · 7 g5 · 8–10 medie
const G1 = 3, G2 = 4, G3 = 5, G4 = 6, G5 = 7;
const span = (a: Grade, b: Grade = "m3") => grades.slice(gradeIndex(a), gradeIndex(b) + 1);
const L = (ctx: Ctx, it: string, en: string) => (ctx.locale === "it" ? it : en);
const things = ["🍎", "⭐", "🐟", "🎈", "🍓", "🚗", "🐞", "🌼", "🧁", "⚽"];
const fmtNum = (n: number, ctx: Ctx) => (n >= 10000 ? n.toLocaleString(ctx.locale === "it" ? "it-IT" : "en-GB") : String(n));

/** `n` elementi diversi secondo tutte le chiavi date (se lo spazio è piccolo, ne restituisce meno). */
function uniq<T>(n: number, make: () => T, ...keys: ((x: T) => string)[]): T[] {
  const seen = keys.map(() => new Set<string>());
  const out: T[] = [];
  for (let tries = 0; out.length < n && tries < n * 40; tries++) {
    const x = make();
    const ks = keys.map((k) => k(x));
    if (ks.some((k, i) => seen[i].has(k))) continue;
    ks.forEach((k, i) => seen[i].add(k));
    out.push(x);
  }
  return out;
}
/** Come `uniq`, ma garantisce `n` elementi (ripetendo, se lo spazio è piccolo). */
function fill<T>(n: number, make: () => T, key: (x: T) => string): T[] {
  const u = uniq(n, make, key);
  return u.length ? sample(u, n) : [];
}

/** Opzioni numeriche vicine alla risposta giusta, mai negative. */
function numOptions(result: number, ctx: Ctx, extra: number[] = [], fmt: (n: number) => string = String) {
  const near = [result + 1, result - 1, result + 2, result - 2];
  if (result >= 20) near.push(result + 10, result - 10);
  if (result >= 200) near.push(result + 100, result - 100);
  const wrong = [...new Set([...extra, ...shuffle(near)])].filter((x) => x >= 0 && x !== result).slice(0, 6);
  return { ...options(fmt(result), wrong.map(fmt), optionCount(ctx)), big: true };
}

type Op = { text: string; result: number; near?: number[] };
const howMuch = (ctx: Ctx) => L(ctx, "Quanto fa?", "What is it?");

/** Argomento di calcolo: scelta, tastierino e coppie operazione–risultato. */
function arith(meta: SkillMeta, make: (ctx: Ctx) => Op, o: { pairs?: boolean; input?: boolean } = {}): Skill {
  const gen: Generators = {
    choice: (ctx, n) =>
      fill(n, () => make(ctx), (x) => x.text).map((op): ChoiceItem => ({ prompt: howMuch(ctx), visual: `${op.text} = ?`, ...numOptions(op.result, ctx, op.near) })),
  };
  if (o.input !== false) {
    gen.input = (ctx, n) => fill(n, () => make(ctx), (x) => x.text).map((op): InputItem => ({ prompt: howMuch(ctx), visual: `${op.text} = ?`, answer: op.result }));
  }
  if (o.pairs !== false) {
    gen.pairs = (ctx, n) => uniq(n, () => make(ctx), (x) => x.text, (x) => String(x.result)).map((op): PairItem => ({ a: op.text, b: String(op.result) }));
  }
  return skill(meta, gen);
}

// --- Contare e conoscere i numeri --------------------------------------------------------------

const countMax = (ctx: Ctx) => [3, 5, 10, 20][Math.min(3, gi(ctx))];

const conta = skill(
  { id: "mat-conta", subject: "math", grades: span("pre3", "g1"), icon: "🔢", title: { it: "Contiamo!", en: "Let's count!" }, step: 1, modes: ["balloons", "quiz", "frog"] },
  {
    choice: (ctx, n) =>
      fill(n, () => rand(1, countMax(ctx)), String).map((k): ChoiceItem => {
        const thing = pick(things);
        // oltre il 10 si conta a gruppi di cinque, più facili da vedere
        const visual = Array.from({ length: k }, (_, i) => thing + (i % 5 === 4 && i < k - 1 ? " " : "")).join("");
        return { prompt: L(ctx, "Quanti sono?", "How many?"), visual, ...numOptions(k, ctx, k > 1 ? [] : [2, 3]) };
      }),
  },
);

const numeriQuantita = skill(
  { id: "mat-numeri-quantita", subject: "math", grades: span("pre4", "g1"), icon: "🖐️", title: { it: "Numeri e quantità", en: "Numbers and amounts" }, step: 2, modes: ["memory", "match"] },
  {
    pairs: (ctx, n) => {
      const max = gi(ctx) <= 1 ? 5 : gi(ctx) === 2 ? 8 : 10;
      return shuffle(Array.from({ length: max }, (_, i) => i + 1)).slice(0, Math.min(n, max)).map((k): PairItem => ({ a: String(k), b: "●".repeat(k) }));
    },
  },
);

const diPiu = skill(
  { id: "mat-di-piu", subject: "math", grades: span("pre3", "g1"), icon: "⚖️", title: { it: "Di più o di meno?", en: "More or fewer?" }, step: 3, modes: ["quiz", "frog"] },
  {
    choice: (ctx, n) =>
      Array.from({ length: n }, (): ChoiceItem => {
        const max = gi(ctx) === 0 ? 4 : gi(ctx) <= 2 ? 6 : 9;
        const [a, b] = uniq(2, () => rand(1, max), String);
        const thing = pick(things);
        const more = random() < 0.5;
        const opts = shuffle([a, b]);
        const target = more ? Math.max(a, b) : Math.min(a, b);
        return {
          prompt: more ? L(ctx, "Dove ce ne sono di più?", "Which has more?") : L(ctx, "Dove ce ne sono di meno?", "Which has fewer?"),
          options: opts.map((k) => thing.repeat(k)),
          answer: opts.indexOf(target),
        };
      }),
  },
);

const range = (ctx: Ctx) => [5, 5, 10, 20, 100, 1000, 100000, 1000000][Math.min(7, gi(ctx))];

const primaDopo = skill(
  { id: "mat-prima-dopo", subject: "math", grades: span("g1", "g3"), icon: "↔️", title: { it: "Prima e dopo", en: "Before and after" }, step: 2, modes: ["frog", "rocket", "quiz"] },
  (() => {
    const make = (ctx: Ctx) => {
      const k = rand(1, range(ctx) - 1);
      const after = random() < 0.5;
      return {
        prompt: after ? L(ctx, `Quale numero viene dopo il ${k}?`, `Which number comes after ${k}?`) : L(ctx, `Quale numero viene prima del ${k}?`, `Which number comes before ${k}?`),
        k,
        result: after ? k + 1 : k - 1,
      };
    };
    return {
      choice: (ctx, n) => fill(n, () => make(ctx), (x) => x.prompt).map((q): ChoiceItem => ({ prompt: q.prompt, visual: String(q.k), ...numOptions(q.result, ctx, [q.k]) })),
      input: (ctx, n) => fill(n, () => make(ctx), (x) => x.prompt).map((q): InputItem => ({ prompt: q.prompt, visual: String(q.k), answer: q.result })),
    } satisfies Generators;
  })(),
);

const confronta = skill(
  { id: "mat-confronta", subject: "math", grades: span("g1", "g4"), icon: "🐊", title: { it: "Maggiore o minore?", en: "Greater or less?" }, step: 3, modes: ["quiz", "whack"] },
  {
    choice: (ctx, n) =>
      Array.from({ length: n }, (_, i): ChoiceItem => {
        const max = range(ctx);
        const a = rand(0, max);
        // ogni tanto numeri uguali o molto vicini, che sono i casi su cui si sbaglia
        const b = i % 5 === 4 ? a : random() < 0.4 ? Math.max(0, a + rand(-3, 3)) : rand(0, max);
        const sign = a > b ? ">" : a < b ? "<" : "=";
        return { prompt: L(ctx, "Quale segno ci vuole?", "Which sign fits?"), visual: `${fmtNum(a, ctx)}  ?  ${fmtNum(b, ctx)}`, options: [">", "<", "="], answer: [">", "<", "="].indexOf(sign), big: true };
      }),
  },
);

const ordina = skill(
  { id: "mat-ordina", subject: "math", grades: span("g1", "g5"), icon: "🚂", title: { it: "Numeri in fila", en: "Numbers in order" }, step: 3, modes: ["builder"] },
  {
    sequence: (ctx, n) =>
      Array.from({ length: n }, (_, i) => {
        const count = gi(ctx) <= G1 ? 4 : 5;
        const nums = uniq(count, () => rand(0, Math.min(range(ctx), 9999)), String).sort((a, b) => a - b);
        const down = i % 2 === 1 && gi(ctx) >= G2;
        return {
          prompt: down ? L(ctx, "Dal più grande al più piccolo", "From biggest to smallest") : L(ctx, "Dal più piccolo al più grande", "From smallest to biggest"),
          tokens: (down ? [...nums].reverse() : nums).map(String),
        };
      }),
  },
);

const ordinali = skill(
  { id: "mat-ordinali", subject: "math", grades: ["pre5", "g1", "g2"], icon: "🥇", title: { it: "Primo, secondo, terzo…", en: "First, second, third…" }, step: 4, modes: ["quiz", "balloons"] },
  {
    choice: (ctx, n) => {
      const animals = ["🐶", "🐱", "🐭", "🐰", "🐸", "🐷", "🐮", "🐔", "🦊", "🐼"];
      const names = { it: ["primo", "secondo", "terzo", "quarto", "quinto", "sesto"], en: ["first", "second", "third", "fourth", "fifth", "sixth"] }[ctx.locale];
      return Array.from({ length: n }, (): ChoiceItem => {
        const len = gi(ctx) <= 2 ? 3 : gi(ctx) === G1 ? 5 : 6;
        const row = shuffle(animals).slice(0, len);
        const pos = rand(0, len - 1);
        return {
          prompt: L(ctx, `Chi è il ${names[pos]} della fila?`, `Who is ${names[pos]} in the line?`),
          visual: "🏁 " + row.join(" "),
          ...options(row[pos], row, optionCount(ctx)),
          big: true,
        };
      });
    },
  },
);

const pariDispari = skill(
  { id: "mat-pari-dispari", subject: "math", grades: span("g1", "g3"), icon: "🧦", title: { it: "Pari o dispari?", en: "Even or odd?" }, step: 6, modes: ["baskets", "whack"] },
  {
    sort: (ctx, n) => ({
      prompt: L(ctx, "Metti ogni numero nel cestino giusto", "Put each number in the right basket"),
      bins: [L(ctx, "Pari", "Even"), L(ctx, "Dispari", "Odd")],
      items: uniq(n, () => rand(1, gi(ctx) <= G1 ? 20 : gi(ctx) === G2 ? 100 : 1000), String).map((k) => ({ text: String(k), bin: k % 2 })),
    }),
    choice: (ctx, n) =>
      Array.from({ length: n }, (): ChoiceItem => {
        const even = random() < 0.5;
        const max = gi(ctx) <= G1 ? 20 : 100;
        const good = rand(1, max >> 1) * 2 - (even ? 0 : 1);
        const wrong = uniq(3, () => rand(1, max >> 1) * 2 - (even ? 1 : 0), String);
        return { prompt: even ? L(ctx, "Tocca il numero PARI", "Tap the EVEN number") : L(ctx, "Tocca il numero DISPARI", "Tap the ODD number"), ...options(String(good), wrong.map(String), 4), big: true };
      }),
  },
);

const lineaNumeri = skill(
  { id: "mat-linea-numeri", subject: "math", grades: span("g1", "m1"), icon: "📏", title: { it: "La linea dei numeri", en: "The number line" }, step: 2 },
  {
    special: {
      mechanic: "numberline",
      make: (ctx, n) => {
        const g = gi(ctx);
        const cfg = g <= G1 ? { min: 0, max: 20, step: 1 } : g === G2 ? { min: 0, max: 100, step: 5 } : g === G3 ? { min: 0, max: 1000, step: 50 } : g === G4 ? { min: 0, max: 2, step: 0.1 } : { min: -10, max: 10, step: 1 };
        const ticks = Math.round((cfg.max - cfg.min) / cfg.step);
        return fill(n, () => rand(1, ticks - 1), String).map((k) => ({ ...cfg, target: Math.round((cfg.min + k * cfg.step) * 10) / 10 }));
      },
    },
  },
);

const abaco = skill(
  { id: "mat-decine-unita", subject: "math", grades: span("g1", "g4"), icon: "🧮", title: { it: "Decine e unità", en: "Tens and ones" }, step: 5 },
  {
    special: {
      mechanic: "abacus",
      make: (ctx, n) => {
        const g = gi(ctx);
        const [lo, hi, places] = g <= G1 ? [10, 20, 2] : g === G2 ? [11, 99, 2] : g === G3 ? [101, 999, 3] : [1001, 9999, 4];
        return fill(n, () => rand(lo, hi), String).map((target) => ({ target, places: places as 2 | 3 | 4 }));
      },
    },
  },
);

const valoreCifre = skill(
  { id: "mat-valore-cifre", subject: "math", grades: span("g2", "g5"), icon: "🔍", title: { it: "Quanto vale la cifra?", en: "Digit value" }, step: 4, modes: ["quiz", "frog"] },
  {
    choice: (ctx, n) =>
      Array.from({ length: n }, (): ChoiceItem => {
        const digits = [2, 2, 2, 2, 2, 3, 5, 7, 7, 7, 7][gi(ctx)];
        const ds = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, digits);
        const number = Number(ds.join(""));
        const pos = rand(0, digits - 1); // 0 = cifra più a sinistra
        const value = ds[pos] * 10 ** (digits - 1 - pos);
        const wrong = Array.from({ length: digits + 1 }, (_, p) => ds[pos] * 10 ** p).filter((v) => v !== value);
        return {
          prompt: L(ctx, `Quanto vale la cifra ${ds[pos]}?`, `What is the value of the digit ${ds[pos]}?`),
          visual: fmtNum(number, ctx),
          ...options(fmtNum(value, ctx), wrong.map((v) => fmtNum(v, ctx)), 4),
        };
      }),
  },
);

// --- Addizioni e sottrazioni ---------------------------------------------------------------------

function addOp(ctx: Ctx): Op {
  const g = gi(ctx);
  if (g <= 2) { const a = rand(1, 4), b = rand(1, 5 - a); return { text: `${a} + ${b}`, result: a + b }; }
  if (g === G1) { const a = random() < 0.6 ? rand(1, 9) : rand(5, 15), b = rand(1, Math.min(9, 20 - a)); return { text: `${a} + ${b}`, result: a + b }; }
  if (g === G2) { const a = rand(11, 80), b = random() < 0.4 ? rand(1, 9) : rand(10, 99 - a); return { text: `${a} + ${b}`, result: a + b }; }
  if (g === G3) { const a = rand(100, 800), b = rand(10, 999 - a); return { text: `${a} + ${b}`, result: a + b }; }
  const a = rand(1000, g === G4 ? 5000 : 50000), b = rand(100, g === G4 ? 4999 : 49999);
  return { text: `${a} + ${b}`, result: a + b };
}
function subOp(ctx: Ctx): Op {
  const g = gi(ctx);
  if (g <= 2) { const a = rand(2, 5), b = rand(1, a - 1); return { text: `${a} − ${b}`, result: a - b }; }
  if (g === G1) { const a = random() < 0.6 ? rand(2, 10) : rand(11, 20), b = rand(1, Math.min(9, a)); return { text: `${a} − ${b}`, result: a - b }; }
  if (g === G2) { const a = rand(20, 99), b = random() < 0.4 ? rand(1, 9) : rand(10, a); return { text: `${a} − ${b}`, result: a - b }; }
  if (g === G3) { const a = rand(200, 999), b = rand(10, a - 1); return { text: `${a} − ${b}`, result: a - b }; }
  const a = rand(2000, g === G4 ? 9999 : 99999), b = rand(100, a - 1);
  return { text: `${a} − ${b}`, result: a - b };
}

const addizioni = arith(
  { id: "mat-addizioni", subject: "math", grades: span("pre5", "g5"), icon: "➕", title: { it: "Addizioni", en: "Additions" }, step: 3, modes: ["balloons", "rocket", "memory", "quiz"] },
  addOp,
);
const sottrazioni = arith(
  { id: "mat-sottrazioni", subject: "math", grades: span("g1", "g5"), icon: "➖", title: { it: "Sottrazioni", en: "Subtractions" }, step: 4, modes: ["whack", "rocket", "match", "quiz"] },
  subOp,
);

const amici10 = skill(
  { id: "mat-amici-del-10", subject: "math", grades: ["g1", "g2"], icon: "🤝", title: { it: "Gli amici del 10", en: "Friends of 10" }, step: 5, modes: ["memory", "frog", "rocket"] },
  (() => {
    const total = (ctx: Ctx) => (gi(ctx) <= G1 ? 10 : 100);
    const unit = (ctx: Ctx) => (gi(ctx) <= G1 ? 1 : 10);
    return {
      pairs: (ctx) => shuffle([0, 1, 2, 3, 4]).map((k): PairItem => ({ a: String(k * unit(ctx)), b: String(total(ctx) - k * unit(ctx)) })),
      choice: (ctx, n) =>
        fill(n, () => rand(0, 10) * unit(ctx), String).map((a): ChoiceItem => ({
          prompt: L(ctx, `Quanto manca per arrivare a ${total(ctx)}?`, `How many more to make ${total(ctx)}?`),
          visual: `${a} + ? = ${total(ctx)}`,
          ...numOptions(total(ctx) - a, ctx, [total(ctx) - a + unit(ctx), total(ctx) - a - unit(ctx)]),
        })),
      input: (ctx, n) =>
        fill(n, () => rand(0, 10) * unit(ctx), String).map((a): InputItem => ({
          prompt: L(ctx, `Quanto manca per arrivare a ${total(ctx)}?`, `How many more to make ${total(ctx)}?`),
          visual: `${a} + ? = ${total(ctx)}`,
          answer: total(ctx) - a,
        })),
    } satisfies Generators;
  })(),
);

const calcoloVeloce = arith(
  { id: "mat-calcolo-veloce", subject: "math", grades: span("g2", "g4"), icon: "⚡", title: { it: "Calcolo veloce", en: "Quick maths" }, step: 6, modes: ["frog", "rocket"] },
  (ctx) => {
    const g = gi(ctx);
    const big = g === G2 ? 10 : g === G3 ? pick([10, 100]) : pick([100, 1000]);
    const d = pick([big, big - 1, big + 1]);
    const a = rand(big + 2, g === G2 ? 89 : g === G3 ? 890 : 8900);
    return random() < 0.5 ? { text: `${a} + ${d}`, result: a + d, near: [a + big, a + d + big] } : { text: `${a} − ${d}`, result: a - d, near: [a - big, a - d + big] };
  },
  { pairs: false },
);

// --- Moltiplicazioni e divisioni -----------------------------------------------------------------

const gruppi = skill(
  { id: "mat-gruppi-uguali", subject: "math", grades: ["g2"], icon: "🍒", title: { it: "Gruppi uguali", en: "Equal groups" }, step: 5, modes: ["quiz", "balloons"] },
  {
    choice: (ctx, n) =>
      fill(n, () => [rand(2, 4), rand(2, 5)] as const, (x) => x.join("x")).map(([groups, each]): ChoiceItem => {
        const thing = pick(things);
        return {
          prompt: L(ctx, `${groups} gruppi da ${each}: quanti in tutto?`, `${groups} groups of ${each}: how many in all?`),
          visual: Array(groups).fill(thing.repeat(each)).join("  "),
          ...numOptions(groups * each, ctx, [groups + each, groups * each + each]),
        };
      }),
  },
);

const tabellina = (t: number) =>
  arith(
    {
      id: `mat-tabellina-${t}`,
      subject: "math",
      grades: [2, 3, 4, 5, 10].includes(t) ? ["g2", "g3"] : ["g2", "g3", "g4"],
      icon: ["", "", "2️⃣", "3️⃣", "4️⃣", "5️⃣", "6️⃣", "7️⃣", "8️⃣", "9️⃣", "🔟"][t],
      title: { it: `Tabellina del ${t}`, en: `${t} times table` },
      step: [0, 0, 5, 7, 7, 6, 8, 9, 9, 10, 6][t],
      modes: [["balloons", "rocket"], ["whack", "memory"], ["frog", "match"]][t % 3] as SkillMeta["modes"],
    },
    () => {
      const b = rand(0, 10);
      return { text: `${t} × ${b}`, result: t * b, near: [t * b + t, t * b - t] };
    },
  );

const tabellineMiste = arith(
  { id: "mat-tabelline-miste", subject: "math", grades: span("g2", "m1"), icon: "✖️", title: { it: "Tutte le tabelline", en: "All times tables" }, step: 10, modes: ["rocket", "whack", "memory", "balloons"] },
  (ctx) => {
    const a = gi(ctx) === G2 ? pick([2, 3, 4, 5, 10]) : rand(2, 10), b = rand(2, 10);
    return { text: `${a} × ${b}`, result: a * b, near: [a * b + a, a * b - a, a * b + b] };
  },
);

const doppioMeta = arith(
  { id: "mat-doppio-meta", subject: "math", grades: ["g2", "g3"], icon: "🪞", title: { it: "Doppio e metà", en: "Double and half" }, step: 6, modes: ["frog", "rocket", "match"] },
  (ctx) => {
    const k = rand(1, gi(ctx) === G2 ? 25 : 250);
    return random() < 0.5
      ? { text: L(ctx, `doppio di ${k}`, `double ${k}`), result: k * 2, near: [k + 2, k * 2 + 2] }
      : { text: L(ctx, `metà di ${k * 2}`, `half of ${k * 2}`), result: k, near: [k * 2 - 2, k + 2] };
  },
);

const moltiplicazioni = arith(
  { id: "mat-moltiplicazioni", subject: "math", grades: span("g3", "m1"), icon: "🧱", title: { it: "Moltiplicazioni", en: "Multiplications" }, step: 5, modes: ["rocket", "quiz"] },
  (ctx) => {
    const g = gi(ctx);
    const a = g === G3 ? rand(11, 49) : g === G4 ? rand(11, 99) : rand(101, 499);
    const b = g === G3 ? rand(2, 5) : g === G4 ? rand(2, 9) : rand(2, 9);
    return { text: `${a} × ${b}`, result: a * b, near: [a * b + a, a * b - a, a * b + 10, a * b - 10] };
  },
  { pairs: false },
);

const per10 = arith(
  { id: "mat-per-10-100", subject: "math", grades: span("g3", "g5"), icon: "🔟", title: { it: "×10, ×100, ×1000", en: "×10, ×100, ×1000" }, step: 4, modes: ["frog", "rocket"] },
  (ctx) => {
    const g = gi(ctx);
    const m = g === G3 ? pick([10, 100]) : pick([10, 100, 1000]);
    const a = rand(2, g === G3 || m === 1000 ? 99 : 999);
    if (g >= G4 && random() < 0.4) return { text: `${a * m} : ${m}`, result: a, near: [a * 10, Math.floor(a / 10)] };
    return { text: `${a} × ${m}`, result: a * m, near: [a * m * 10, (a * m) / 10] };
  },
  { pairs: false },
);

const divisioni = arith(
  { id: "mat-divisioni", subject: "math", grades: span("g2", "m1"), icon: "➗", title: { it: "Divisioni", en: "Divisions" }, step: 8, modes: ["whack", "rocket", "match"] },
  (ctx) => {
    const g = gi(ctx);
    const d = g === G2 ? pick([2, 3, 5]) : g <= G4 ? rand(2, 10) : rand(2, 9);
    const q = g === G2 ? rand(1, 10) : g === G3 ? rand(1, 10) : g === G4 ? rand(2, 20) : rand(11, 99);
    return { text: `${d * q} : ${d}`, result: q, near: [q + d, q * 2] };
  },
);

const divisioniResto = skill(
  { id: "mat-divisioni-resto", subject: "math", grades: ["g3", "g4", "g5"], icon: "🍰", title: { it: "Divisioni con il resto", en: "Division with remainder" }, step: 8, modes: ["quiz"] },
  {
    choice: (ctx, n) =>
      fill(n, () => { const d = rand(2, 9), q = rand(1, 9), r = rand(1, d - 1); return { d, q, r }; }, (x) => `${x.d}-${x.q}-${x.r}`).map(({ d, q, r }): ChoiceItem => {
        const f = (qq: number, rr: number) => L(ctx, `${qq} resto ${rr}`, `${qq} r ${rr}`);
        return {
          prompt: L(ctx, "Quanto fa? Attento al resto!", "What is it? Mind the remainder!"),
          visual: `${d * q + r} : ${d} = ?`,
          ...options(f(q, r), [f(q + 1, r), f(q, r === 1 ? 2 : r - 1), f(q - 1 || q + 2, r), f(q, 0)], 4),
        };
      }),
  },
);

// --- Problemi --------------------------------------------------------------------------------------

type Story = { e: string; it: (a: number, b: number, c: number) => string; en: (a: number, b: number, c: number) => string };
const stories: Record<"add" | "sub" | "mul" | "div" | "two", Story[]> = {
  add: [
    { e: "🍎", it: (a, b) => `Nel cesto ci sono ${a} mele. Ne aggiungo ${b}. Quante mele ci sono adesso?`, en: (a, b) => `There are ${a} apples in the basket. I add ${b}. How many apples now?` },
    { e: "🐦", it: (a, b) => `Sul ramo ci sono ${a} uccellini. Ne arrivano altri ${b}. Quanti sono in tutto?`, en: (a, b) => `${a} birds sit on a branch. ${b} more arrive. How many in all?` },
    { e: "🃏", it: (a, b) => `Luca ha ${a} figurine e ne compra ${b}. Quante figurine ha adesso?`, en: (a, b) => `Luca has ${a} stickers and buys ${b} more. How many has he now?` },
    { e: "🏫", it: (a, b) => `In palestra ci sono ${a} bambine e ${b} bambini. Quanti sono in tutto?`, en: (a, b) => `In the gym there are ${a} girls and ${b} boys. How many children in all?` },
    { e: "📖", it: (a, b) => `Sara legge ${a} pagine al mattino e ${b} la sera. Quante pagine legge in tutto?`, en: (a, b) => `Sara reads ${a} pages in the morning and ${b} at night. How many in all?` },
    { e: "🐟", it: (a, b) => `Nell'acquario ci sono ${a} pesci rossi e ${b} pesci blu. Quanti pesci ci sono?`, en: (a, b) => `The tank has ${a} red fish and ${b} blue fish. How many fish are there?` },
  ],
  sub: [
    { e: "🍪", it: (a, b) => `Nel vaso ci sono ${a} biscotti. Ne mangiamo ${b}. Quanti biscotti restano?`, en: (a, b) => `There are ${a} biscuits in the jar. We eat ${b}. How many are left?` },
    { e: "🚌", it: (a, b) => `Sul bus ci sono ${a} persone. Ne scendono ${b}. Quante persone restano?`, en: (a, b) => `There are ${a} people on the bus. ${b} get off. How many are left?` },
    { e: "🎈", it: (a, b) => `Marta ha ${a} palloncini. ${b} volano via. Quanti palloncini le restano?`, en: (a, b) => `Marta has ${a} balloons. ${b} fly away. How many has she left?` },
    { e: "🐸", it: (a, b) => `Nello stagno ci sono ${a} rane. ${b} saltano via. Quante rane restano?`, en: (a, b) => `There are ${a} frogs in the pond. ${b} hop away. How many are left?` },
    { e: "📕", it: (a, b) => `Un libro ha ${a} pagine. Ne ho lette ${b}. Quante pagine mancano?`, en: (a, b) => `A book has ${a} pages. I have read ${b}. How many pages are left?` },
    { e: "🖍️", it: (a, b) => `Nell'astuccio ci sono ${a} pastelli. Ne presto ${b}. Quanti pastelli mi restano?`, en: (a, b) => `My pencil case has ${a} crayons. I lend ${b}. How many have I left?` },
  ],
  mul: [
    { e: "🖍️", it: (a, b) => `Ci sono ${a} scatole con ${b} pastelli ciascuna. Quanti pastelli in tutto?`, en: (a, b) => `There are ${a} boxes with ${b} crayons each. How many crayons in all?` },
    { e: "🍬", it: (a, b) => `${a} bambini hanno ${b} caramelle ciascuno. Quante caramelle in tutto?`, en: (a, b) => `${a} children have ${b} sweets each. How many sweets in all?` },
    { e: "🌷", it: (a, b) => `I vasi sono ${a}. In ogni vaso ci sono ${b} fiori. Quanti fiori in tutto?`, en: (a, b) => `There are ${a} vases with ${b} flowers in each. How many flowers in all?` },
    { e: "🚲", it: (a) => `Una bicicletta ha 2 ruote. Quante ruote hanno ${a} biciclette?`, en: (a) => `A bike has 2 wheels. How many wheels have ${a} bikes?` },
    { e: "🥚", it: (a, b) => `In ogni confezione ci sono ${b} uova. Quante uova in ${a} confezioni?`, en: (a, b) => `Each box holds ${b} eggs. How many eggs in ${a} boxes?` },
  ],
  div: [
    { e: "🍪", it: (a, b) => `${a} biscotti divisi in parti uguali tra ${b} amici. Quanti biscotti a testa?`, en: (a, b) => `${a} biscuits shared equally between ${b} friends. How many each?` },
    { e: "🖊️", it: (a, b) => `${a} pennarelli in ${b} astucci uguali. Quanti pennarelli per astuccio?`, en: (a, b) => `${a} pens in ${b} equal pencil cases. How many pens in each?` },
    { e: "🌼", it: (a, b) => `${a} fiori in mazzi da ${b}. Quanti mazzi posso fare?`, en: (a, b) => `${a} flowers in bunches of ${b}. How many bunches can I make?` },
    { e: "🎒", it: (a, b) => `${a} bambini si mettono in file da ${b}. Quante file si formano?`, en: (a, b) => `${a} children stand in rows of ${b}. How many rows are there?` },
  ],
  two: [
    { e: "📓", it: (a, b, c) => `Compro ${a} quaderni da ${b} € l'uno e pago con ${c} €. Quanto ricevo di resto?`, en: (a, b, c) => `I buy ${a} notebooks at €${b} each and pay with €${c}. How much change?` },
    { e: "🍫", it: (a, b, c) => `Una scatola ha ${a} file da ${b} cioccolatini. Ne mangio ${c}. Quanti ne restano?`, en: (a, b, c) => `A box has ${a} rows of ${b} chocolates. I eat ${c}. How many are left?` },
    { e: "🎟️", it: (a, b, c) => `${a} biglietti costano ${b} € l'uno. Ho ${c} €. Quanti euro mi restano?`, en: (a, b, c) => `${a} tickets cost €${b} each. I have €${c}. How many euros are left?` },
  ],
};

function problem(ctx: Ctx): { text: string; e: string; result: number } {
  const g = gi(ctx);
  const kinds: (keyof typeof stories)[] = g <= G1 ? ["add", "sub"] : g === G2 ? ["add", "sub", "add", "sub", "mul"] : g === G3 ? ["add", "sub", "mul", "div"] : ["mul", "div", "two", "two"];
  const kind = pick(kinds);
  const s = pick(stories[kind]);
  const max = g <= G1 ? 20 : g === G2 ? 100 : g === G3 ? 500 : 1000;
  let a = 0, b = 0, c = 0, result = 0;
  if (kind === "add") { a = rand(2, max - 2); b = rand(1, Math.min(max - a, g <= G1 ? 9 : max)); result = a + b; }
  else if (kind === "sub") { a = rand(3, max); b = rand(1, Math.min(a - 1, g <= G1 ? 9 : a - 1)); result = a - b; }
  else if (kind === "mul") { a = rand(2, g === G2 ? 5 : 9); b = s.e === "🚲" ? 2 : rand(2, g === G2 ? 5 : 10); result = a * b; }
  else if (kind === "div") { b = rand(2, 9); result = rand(2, 10); a = b * result; }
  else { a = rand(2, 6); b = rand(2, 9); c = a * b + rand(1, 20); result = s.e === "🍫" ? a * b - (c = rand(1, a * b - 1)) : c - a * b; }
  return { text: s[ctx.locale](a, b, c), e: s.e, result };
}

const problemi = skill(
  { id: "mat-problemi", subject: "math", grades: span("g1", "g5"), icon: "🧠", title: { it: "Problemi", en: "Word problems" }, step: 7, modes: ["quiz", "rocket"] },
  {
    choice: (ctx, n) => fill(n, () => problem(ctx), (x) => x.text).map((p): ChoiceItem => ({ prompt: p.text, visual: p.e, ...numOptions(p.result, ctx) })),
    input: (ctx, n) => fill(n, () => problem(ctx), (x) => x.text).map((p): InputItem => ({ prompt: p.text, visual: p.e, answer: p.result })),
  },
);

// --- Misure, tempo, denaro ---------------------------------------------------------------------------

const orologio = skill(
  { id: "mat-orologio", subject: "math", grades: span("g1", "g5"), icon: "🕒", title: { it: "Che ore sono?", en: "What time is it?" }, step: 7 },
  {
    special: {
      mechanic: "clock",
      make: (ctx, n) => {
        const g = gi(ctx);
        const minutes = g <= G1 ? [0] : g === G2 ? [0, 30] : g === G3 ? [0, 15, 30, 45] : [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];
        return fill(n, () => ({ h: rand(1, 12), m: pick(minutes) }), (x) => `${x.h}:${x.m}`).map((t, i) => ({ ...t, mode: (g >= G2 && i % 2 === 1 ? "set" : "read") as "read" | "set" }));
      },
    },
  },
);

const goods: [string, string, string][] = [
  ["🍎", "la mela", "the apple"], ["🥖", "il pane", "the bread"], ["🧃", "il succo", "the juice"], ["🍪", "i biscotti", "the biscuits"],
  ["🎈", "il palloncino", "the balloon"], ["✏️", "la matita", "the pencil"], ["📓", "il quaderno", "the notebook"], ["⚽", "il pallone", "the ball"],
  ["🧸", "l'orsetto", "the teddy"], ["🍦", "il gelato", "the ice cream"], ["🚗", "la macchinina", "the toy car"], ["📚", "il libro", "the book"],
  ["🪁", "l'aquilone", "the kite"], ["🍓", "le fragole", "the strawberries"], ["🧩", "il puzzle", "the puzzle"],
];

const mercato = skill(
  { id: "mat-euro", subject: "math", grades: span("g1", "g5"), icon: "🛒", title: { it: "Al mercato con gli euro", en: "Shopping with euros" }, step: 8 },
  {
    special: {
      mechanic: "shop",
      make: (ctx, n) => {
        const g = gi(ctx);
        const coins = g <= G1 ? [100, 200, 500] : g === G2 ? [50, 100, 200, 500, 1000] : g === G3 ? [10, 20, 50, 100, 200, 500, 1000] : [5, 10, 20, 50, 100, 200, 500, 1000, 2000];
        const price = () => (g <= G1 ? rand(1, 10) * 100 : g === G2 ? rand(1, 20) * 100 + pick([0, 0, 50]) : g === G3 ? rand(1, 30) * 100 + rand(0, 9) * 10 : rand(1, 60) * 100 + rand(0, 19) * 5);
        return fill(n, price, String).map((cents) => {
          const [thing, it, en] = pick(goods);
          return { thing, name: ctx.locale === "it" ? it : en, cents, coins };
        });
      },
    },
  },
);

const strumenti = skill(
  { id: "mat-misure", subject: "math", grades: ["g2", "g3", "g4"], icon: "📐", title: { it: "Lunghezza, peso, capacità", en: "Length, weight, capacity" }, step: 9, modes: ["baskets", "quiz"] },
  sortBank(
    ["📏", "⚖️", "🥛"],
    (ctx) =>
      (ctx.locale === "it"
        ? [["3 metri", 0], ["20 centimetri", 0], ["5 chilometri", 0], ["8 millimetri", 0], ["12 cm", 0], ["4 m", 0], ["7 km", 0],
           ["1 chilo", 1], ["500 grammi", 1], ["3 etti", 1], ["2 kg", 1], ["250 g", 1], ["mezzo chilo", 1], ["10 chilogrammi", 1],
           ["1 litro", 2], ["mezzo litro", 2], ["5 decilitri", 2], ["200 ml", 2], ["2 l", 2], ["33 cl", 2], ["10 litri", 2]]
        : [["3 metres", 0], ["20 centimetres", 0], ["5 kilometres", 0], ["8 millimetres", 0], ["12 cm", 0], ["4 m", 0], ["7 km", 0],
           ["1 kilo", 1], ["500 grams", 1], ["2 kg", 1], ["250 g", 1], ["half a kilo", 1], ["10 kilograms", 1], ["1 tonne", 1],
           ["1 litre", 2], ["half a litre", 2], ["5 decilitres", 2], ["200 ml", 2], ["2 l", 2], ["33 cl", 2], ["10 litres", 2]]) as [string, number][],
    {
      prompt: { it: "Lunghezza 📏, peso ⚖️ o capacità 🥛?", en: "Length 📏, weight ⚖️ or capacity 🥛?" },
      ask: (t, ctx) => L(ctx, `«${t}» misura una lunghezza 📏, un peso ⚖️ o una capacità 🥛?`, `Is "${t}" a length 📏, a weight ⚖️ or a capacity 🥛?`),
    },
  ),
);

const equivalenze = skill(
  { id: "mat-equivalenze", subject: "math", grades: span("g3", "m1"), icon: "🔁", title: { it: "Equivalenze", en: "Unit conversions" }, step: 9, modes: ["rocket", "frog"] },
  (() => {
    const convs: [string, string, number][] = [["m", "cm", 100], ["km", "m", 1000], ["kg", "g", 1000], ["l", "ml", 1000], ["cm", "mm", 10], ["m", "dm", 10], ["dm", "cm", 10], ["hg", "g", 100], ["l", "dl", 10]];
    const make = (ctx: Ctx) => {
      const [big, small, f] = pick(gi(ctx) === G3 ? convs.slice(0, 5) : convs);
      const a = rand(1, 9);
      return random() < 0.7 || gi(ctx) === G3 ? { text: `${a} ${big} = ? ${small}`, result: a * f, f } : { text: `${a * f} ${small} = ? ${big}`, result: a, f };
    };
    return {
      choice: (ctx, n) => fill(n, () => make(ctx), (x) => x.text).map((q): ChoiceItem => ({ prompt: L(ctx, "Completa l'equivalenza", "Complete the conversion"), visual: q.text, ...numOptions(q.result, ctx, [q.result * 10, q.result / 10, q.result * 100].filter(Number.isInteger)) })),
      input: (ctx, n) => fill(n, () => make(ctx), (x) => x.text).map((q): InputItem => ({ prompt: L(ctx, "Completa l'equivalenza", "Complete the conversion"), visual: q.text, answer: q.result })),
    } satisfies Generators;
  })(),
);

// --- Geometria --------------------------------------------------------------------------------------

const forme = skill(
  { id: "mat-forme", subject: "math", grades: span("pre3", "g1"), icon: "🔺", title: { it: "Le forme", en: "Shapes" }, step: 4, modes: ["balloons", "quiz"] },
  {
    choice: (ctx, n) => {
      const shapes: [string, string, string][] = [["🔵", "il cerchio", "the circle"], ["🟦", "il quadrato", "the square"], ["🔺", "il triangolo", "the triangle"], ["⭐", "la stella", "the star"], ["❤️", "il cuore", "the heart"], ["🔶", "il rombo", "the diamond"]];
      const pool = shapes.slice(0, gi(ctx) === 0 ? 4 : 6);
      return sample(pool, n).map(([e, it, en]): ChoiceItem => ({ prompt: L(ctx, `Dov'è ${it}?`, `Where is ${en}?`), ...options(e, pool.map((s) => s[0]), 3), big: true }));
    },
  },
);

const solidi = skill(
  { id: "mat-solidi", subject: "math", grades: ["g1", "g2", "g3"], icon: "🎲", title: { it: "Le forme nelle cose", en: "Shapes around us" }, step: 9, modes: ["match", "quiz"] },
  (() => {
    const rows: [string, string, string][] = [
      ["🎲", "cubo", "cube"], ["⚽", "sfera", "sphere"], ["🥫", "cilindro", "cylinder"], ["🍦", "cono", "cone"], ["📦", "parallelepipedo", "cuboid"], ["⛺", "piramide", "pyramid"],
    ];
    return {
      pairs: (ctx) => shuffle(rows).map(([e, it, en]): PairItem => ({ a: e, b: ctx.locale === "it" ? it : en })),
      choice: (ctx, n) =>
        sample(rows, n).map(([e, it, en]): ChoiceItem => ({
          prompt: L(ctx, "Che forma ha?", "What shape is it?"),
          visual: e,
          ...options(ctx.locale === "it" ? it : en, rows.map((r) => (ctx.locale === "it" ? r[1] : r[2])), 4),
        })),
    } satisfies Generators;
  })(),
);

const poligoni = skill(
  { id: "mat-poligoni", subject: "math", grades: span("g3", "m1"), icon: "🔷", title: { it: "Poligoni e lati", en: "Polygons and sides" }, step: 8, modes: ["match", "quiz", "frog"] },
  (() => {
    const rows: [string, string, number][] = [["triangolo", "triangle", 3], ["quadrato", "square", 4], ["pentagono", "pentagon", 5], ["esagono", "hexagon", 6], ["ettagono", "heptagon", 7], ["ottagono", "octagon", 8], ["decagono", "decagon", 10]];
    return {
      pairs: (ctx) => shuffle(rows).slice(0, 6).map(([it, en, k]): PairItem => ({ a: ctx.locale === "it" ? it : en, b: L(ctx, `${k} lati`, `${k} sides`) })),
      choice: (ctx, n) => sample(rows, n).map(([it, en, k]): ChoiceItem => ({ prompt: L(ctx, `Quanti lati ha un ${it}?`, `How many sides has a ${en}?`), ...numOptions(k, ctx, [3, 4, 5, 6, 8]) })),
    } satisfies Generators;
  })(),
);

const angoli = skill(
  { id: "mat-angoli", subject: "math", grades: span("g3", "m1"), icon: "📐", title: { it: "Gli angoli", en: "Angles" }, step: 8, modes: ["baskets", "quiz"] },
  {
    sort: (ctx, n) => ({
      prompt: L(ctx, "Che angolo è?", "Which angle is it?"),
      bins: [L(ctx, "Acuto", "Acute"), L(ctx, "Retto", "Right"), L(ctx, "Ottuso", "Obtuse")],
      items: shuffle([...uniq(Math.ceil(n * 0.4), () => rand(2, 17) * 5, String), 90, ...uniq(Math.ceil(n * 0.4), () => rand(19, 35) * 5, String)]).slice(0, n).map((d) => ({ text: `${d}°`, bin: d < 90 ? 0 : d === 90 ? 1 : 2 })),
    }),
    choice: (ctx, n) =>
      Array.from({ length: n }, (_, i): ChoiceItem => {
        const d = i % 4 === 3 ? 90 : random() < 0.5 ? rand(2, 17) * 5 : rand(19, 35) * 5;
        return { prompt: L(ctx, `Un angolo di ${d}° è…`, `An angle of ${d}° is…`), options: [L(ctx, "Acuto", "Acute"), L(ctx, "Retto", "Right"), L(ctx, "Ottuso", "Obtuse")], answer: d < 90 ? 0 : d === 90 ? 1 : 2 };
      }),
  },
);

const perimetro = skill(
  { id: "mat-perimetro", subject: "math", grades: span("g3", "m1"), icon: "🔲", title: { it: "Il perimetro", en: "Perimeter" }, step: 9, modes: ["rocket", "quiz"] },
  (() => {
    const make = (ctx: Ctx) => {
      const k = rand(0, 2);
      if (k === 0) { const l = rand(2, 12); return { text: L(ctx, `Un quadrato ha il lato di ${l} cm. Quanto misura il perimetro?`, `A square has sides of ${l} cm. What is its perimeter?`), result: l * 4, e: "🟦", near: [l * l, l * 2] }; }
      if (k === 1) { const a = rand(3, 12), b = rand(2, a - 1); return { text: L(ctx, `Un rettangolo ha i lati di ${a} cm e ${b} cm. Quanto misura il perimetro?`, `A rectangle has sides of ${a} cm and ${b} cm. What is its perimeter?`), result: 2 * (a + b), e: "▭", near: [a + b, a * b] }; }
      const l = rand(2, 12); return { text: L(ctx, `Un triangolo equilatero ha il lato di ${l} cm. Quanto misura il perimetro?`, `An equilateral triangle has sides of ${l} cm. What is its perimeter?`), result: l * 3, e: "🔺", near: [l * 2, l * 4] };
    };
    return {
      choice: (ctx, n) => fill(n, () => make(ctx), (x) => x.text).map((q): ChoiceItem => ({ prompt: q.text, visual: q.e, ...numOptions(q.result, ctx, q.near, (v) => `${v} cm`) })),
      input: (ctx, n) => fill(n, () => make(ctx), (x) => x.text).map((q): InputItem => ({ prompt: q.text, visual: q.e, answer: q.result })),
    } satisfies Generators;
  })(),
);

const area = skill(
  { id: "mat-area", subject: "math", grades: span("g4", "m2"), icon: "🟩", title: { it: "L'area", en: "Area" }, step: 10, modes: ["rocket", "quiz"] },
  (() => {
    const make = (ctx: Ctx) => {
      const k = rand(0, 2);
      if (k === 0) { const l = rand(2, 12); return { text: L(ctx, `Un quadrato ha il lato di ${l} cm. Quanto misura l'area (in cm²)?`, `A square has sides of ${l} cm. What is its area (in cm²)?`), result: l * l, near: [l * 4, l * 2] }; }
      if (k === 1) { const a = rand(3, 12), b = rand(2, 9); return { text: L(ctx, `Un rettangolo ha base ${a} cm e altezza ${b} cm. Quanto misura l'area (in cm²)?`, `A rectangle has base ${a} cm and height ${b} cm. What is its area (in cm²)?`), result: a * b, near: [2 * (a + b), a + b] }; }
      const b = rand(2, 10) * 2, h = rand(2, 9); return { text: L(ctx, `Un triangolo ha base ${b} cm e altezza ${h} cm. Quanto misura l'area (in cm²)?`, `A triangle has base ${b} cm and height ${h} cm. What is its area (in cm²)?`), result: (b * h) / 2, near: [b * h, b + h] };
    };
    return {
      choice: (ctx, n) => fill(n, () => make(ctx), (x) => x.text).map((q): ChoiceItem => ({ prompt: q.text, ...numOptions(q.result, ctx, q.near, (v) => `${v} cm²`) })),
      input: (ctx, n) => fill(n, () => make(ctx), (x) => x.text).map((q): InputItem => ({ prompt: q.text, visual: "📐", answer: q.result })),
    } satisfies Generators;
  })(),
);

// --- Frazioni, decimali, percentuali -------------------------------------------------------------------

const pizza = skill(
  { id: "mat-frazioni", subject: "math", grades: span("g3", "m1"), icon: "🍕", title: { it: "Le frazioni", en: "Fractions" }, step: 7 },
  {
    special: {
      mechanic: "pizza",
      make: (ctx, n) => {
        const dens = gi(ctx) === G3 ? [2, 3, 4] : gi(ctx) === G4 ? [2, 3, 4, 5, 6, 8] : [3, 4, 5, 6, 8, 10, 12];
        return fill(n, () => { const den = pick(dens); return { num: rand(1, den - 1), den }; }, (x) => `${x.num}/${x.den}`);
      },
    },
  },
);

const frazioneDiNumero = arith(
  { id: "mat-frazione-di-numero", subject: "math", grades: span("g4", "m1"), icon: "🧩", title: { it: "La frazione di un numero", en: "Fraction of a number" }, step: 8, modes: ["rocket", "frog"] },
  (ctx) => {
    const den = pick([2, 3, 4, 5, 10]), num = gi(ctx) === G4 && random() < 0.5 ? 1 : rand(1, den - 1), k = rand(2, 12);
    return { text: L(ctx, `${num}/${den} di ${den * k}`, `${num}/${den} of ${den * k}`), result: num * k, near: [k, den * k - num * k, num * k + k] };
  },
  { pairs: false },
);

const frazioniEquivalenti = skill(
  { id: "mat-frazioni-equivalenti", subject: "math", grades: span("g4", "m1"), icon: "⚖️", title: { it: "Frazioni equivalenti", en: "Equivalent fractions" }, step: 9, modes: ["memory", "match"] },
  {
    pairs: (_ctx, n) => {
      const base: [number, number][] = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5]];
      return shuffle(base).slice(0, n).map(([a, b]): PairItem => { const k = rand(2, 4); return { a: `${a}/${b}`, b: `${a * k}/${b * k}` }; });
    },
  },
);

const dec = (n: number, ctx: Ctx) => (Math.round(n * 100) / 100).toString().replace(".", ctx.locale === "it" ? "," : ".");

const decimali = skill(
  { id: "mat-decimali", subject: "math", grades: span("g4", "m1"), icon: "🔸", title: { it: "Numeri decimali", en: "Decimals" }, step: 6, modes: ["quiz", "builder", "frog"] },
  {
    choice: (ctx, n) =>
      Array.from({ length: n }, (_, i): ChoiceItem => {
        if (i % 2 === 0) {
          const a = rand(1, 99) / 10, b = random() < 0.5 ? rand(1, 999) / 100 : rand(1, 99) / 10;
          const sign = a > b ? ">" : a < b ? "<" : "=";
          return { prompt: L(ctx, "Quale segno ci vuole?", "Which sign fits?"), visual: `${dec(a, ctx)}  ?  ${dec(b, ctx)}`, options: [">", "<", "="], answer: [">", "<", "="].indexOf(sign), big: true };
        }
        const a = rand(1, 90) / 10, b = rand(1, 90) / 10, r = Math.round((a + b) * 10) / 10;
        const wrong = [r + 0.1, r - 0.1, r + 1, r - 1, r * 10].filter((x) => x > 0).map((x) => dec(x, ctx));
        return { prompt: L(ctx, "Quanto fa?", "What is it?"), visual: `${dec(a, ctx)} + ${dec(b, ctx)} = ?`, ...options(dec(r, ctx), wrong, 4), big: true };
      }),
    sequence: (ctx, n) =>
      Array.from({ length: n }, () => ({
        prompt: L(ctx, "Dal più piccolo al più grande", "From smallest to biggest"),
        tokens: uniq(4, () => rand(1, 300) / 100, String).sort((a, b) => a - b).map((x) => dec(x, ctx)),
      })),
  },
);

const percentuali = arith(
  { id: "mat-percentuali", subject: "math", grades: span("g5", "m3"), icon: "💯", title: { it: "Le percentuali", en: "Percentages" }, step: 9, modes: ["rocket", "frog"] },
  (ctx) => {
    const p = pick([10, 20, 25, 50, 75, 5, 30]), base = (p === 25 || p === 75 ? rand(1, 20) * 4 : p === 5 ? rand(1, 10) * 20 : rand(1, 20) * 10);
    return { text: L(ctx, `${p}% di ${base}`, `${p}% of ${base}`), result: (p * base) / 100, near: [base - (p * base) / 100, p, base / 10] };
  },
  { pairs: false },
);

// --- Numeri speciali ------------------------------------------------------------------------------------

function roman(n: number) {
  const map: [number, string][] = [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
  let out = "";
  for (const [v, s] of map) while (n >= v) { out += s; n -= v; }
  return out;
}

const numeriRomani = skill(
  { id: "mat-numeri-romani", subject: "math", grades: ["g4", "g5", "m1"], icon: "🏛️", title: { it: "I numeri romani", en: "Roman numerals" }, step: 5, modes: ["memory", "frog", "rocket"] },
  (() => {
    const pickN = (ctx: Ctx) => rand(1, gi(ctx) === G4 ? 39 : gi(ctx) === G5 ? 399 : 2026);
    return {
      pairs: (ctx, n) => uniq(n, () => pickN(ctx), String).map((k): PairItem => ({ a: roman(k), b: String(k) })),
      choice: (ctx, n) => fill(n, () => pickN(ctx), String).map((k): ChoiceItem => ({ prompt: L(ctx, "Che numero è?", "Which number is it?"), visual: roman(k), ...numOptions(k, ctx, [k + 5, k - 5]) })),
      input: (ctx, n) => fill(n, () => pickN(ctx), String).map((k): InputItem => ({ prompt: L(ctx, "Che numero è?", "Which number is it?"), visual: roman(k), answer: k })),
    } satisfies Generators;
  })(),
);

const multipli = skill(
  { id: "mat-multipli", subject: "math", grades: span("g4", "m1"), icon: "🪜", title: { it: "Multipli e divisori", en: "Multiples and factors" }, step: 7, modes: ["baskets", "whack"] },
  {
    sort: (ctx, n) => {
      const t = pick([3, 4, 6, 7, 8, 9]);
      const yes = uniq(Math.ceil(n / 2), () => t * rand(2, 12), String), no = uniq(Math.floor(n / 2), () => t * rand(2, 12) + rand(1, t - 1), String);
      return { prompt: L(ctx, `È un multiplo di ${t}?`, `Is it a multiple of ${t}?`), bins: [L(ctx, `Multiplo di ${t}`, `Multiple of ${t}`), L(ctx, "Non lo è", "It is not")], items: shuffle([...yes.map((k) => ({ text: String(k), bin: 0 })), ...no.map((k) => ({ text: String(k), bin: 1 }))]) };
    },
    choice: (ctx, n) =>
      Array.from({ length: n }, (): ChoiceItem => {
        const t = pick([3, 4, 6, 7, 8, 9]), good = t * rand(2, 12);
        const wrong = uniq(3, () => t * rand(2, 12) + rand(1, t - 1), String).map(String);
        return { prompt: L(ctx, `Tocca il multiplo di ${t}`, `Tap the multiple of ${t}`), ...options(String(good), wrong, 4), big: true };
      }),
  },
);

const isPrime = (k: number) => { if (k < 2) return false; for (let d = 2; d * d <= k; d++) if (k % d === 0) return false; return true; };

const numeriPrimi = skill(
  { id: "mat-numeri-primi", subject: "math", grades: ["g5", "m1", "m2"], icon: "💎", title: { it: "I numeri primi", en: "Prime numbers" }, step: 6, modes: ["baskets", "whack"] },
  {
    sort: (ctx, n) => ({
      prompt: L(ctx, "È un numero primo?", "Is it a prime number?"),
      bins: [L(ctx, "Primo", "Prime"), L(ctx, "Non primo", "Not prime")],
      items: shuffle([...uniq(Math.ceil(n / 2), () => pick([2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47]), String), ...uniq(Math.floor(n / 2), () => pick([4, 6, 8, 9, 10, 12, 15, 21, 25, 27, 33, 35, 39, 49, 51]), String)]).map((k) => ({ text: String(k), bin: isPrime(k) ? 0 : 1 })),
    }),
    choice: (ctx, n) =>
      Array.from({ length: n }, (): ChoiceItem => {
        const good = pick([2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47]);
        const wrong = uniq(3, () => pick([4, 6, 8, 9, 10, 12, 15, 21, 25, 27, 33, 35, 39, 49, 51]), String).map(String);
        return { prompt: L(ctx, "Tocca il numero primo", "Tap the prime number"), ...options(String(good), wrong, 4), big: true };
      }),
  },
);

const potenze = arith(
  { id: "mat-potenze", subject: "math", grades: ["g5", "m1", "m2"], icon: "🚀", title: { it: "Le potenze", en: "Powers" }, step: 5, modes: ["rocket", "memory", "frog"] },
  () => {
    const sup = ["⁰", "¹", "²", "³", "⁴", "⁵"];
    const base = rand(2, 10), exp = base <= 3 ? rand(2, 4) : base <= 5 ? rand(2, 3) : 2;
    return { text: `${base}${sup[exp]}`, result: base ** exp, near: [base * exp, base ** exp + base] };
  },
);

const espressioni = arith(
  { id: "mat-espressioni", subject: "math", grades: ["g5", "m1", "m2"], icon: "🧮", title: { it: "Le espressioni", en: "Order of operations" }, step: 7, modes: ["rocket", "quiz"] },
  () => {
    const a = rand(2, 9), b = rand(2, 9), c = rand(2, 9);
    return pick([
      { text: `${a} + ${b} × ${c}`, result: a + b * c, near: [(a + b) * c] },
      { text: `${a} × ${b} − ${Math.min(c, a * b - 1)}`, result: a * b - Math.min(c, a * b - 1), near: [a * b, a * b + c] },
      { text: `(${a} + ${b}) × ${c}`, result: (a + b) * c, near: [a + b * c] },
      { text: `${a * c} : ${c} + ${b}`, result: a + b, near: [a * c + b] },
    ]);
  },
  { pairs: false },
);

const media = arith(
  { id: "mat-media", subject: "math", grades: ["g5", "m1"], icon: "📊", title: { it: "La media", en: "The mean" }, step: 10, modes: ["rocket", "quiz"] },
  (ctx) => {
    const count = pick([2, 3, 4]), mean = rand(3, 12);
    const nums = Array.from({ length: count - 1 }, () => rand(1, mean * 2 - 1));
    const last = mean * count - nums.reduce((s, x) => s + x, 0);
    if (last < 1) return { text: L(ctx, `media di ${mean} e ${mean}`, `mean of ${mean} and ${mean}`), result: mean };
    const all = shuffle([...nums, last]);
    return { text: L(ctx, `media di ${all.join(", ")}`, `mean of ${all.join(", ")}`), result: mean, near: [all.reduce((s, x) => s + x, 0), Math.max(...all)] };
  },
  { pairs: false },
);

const neg = (k: number) => (k < 0 ? `−${-k}` : `+${k}`);

const relativi = skill(
  { id: "mat-numeri-relativi", subject: "math", grades: ["g5", "m1", "m2", "m3"], icon: "🌡️", title: { it: "I numeri relativi", en: "Negative numbers" }, step: 8, modes: ["quiz", "builder", "frog"] },
  {
    choice: (ctx, n) =>
      Array.from({ length: n }, (_, i): ChoiceItem => {
        if (gi(ctx) <= G5 || i % 2 === 0) {
          const a = rand(-12, 12), b = i % 5 === 4 ? a : rand(-12, 12);
          const sign = a > b ? ">" : a < b ? "<" : "=";
          return { prompt: L(ctx, "Quale segno ci vuole?", "Which sign fits?"), visual: `${neg(a)}  ?  ${neg(b)}`, options: [">", "<", "="], answer: [">", "<", "="].indexOf(sign), big: true };
        }
        const a = rand(-12, 12), b = rand(-12, 12), r = a + b;
        return { prompt: L(ctx, "Quanto fa?", "What is it?"), visual: `(${neg(a)}) + (${neg(b)}) = ?`, ...options(neg(r), [neg(-r || 1), neg(a - b), neg(r + 2), neg(r - 2)], 4), big: true };
      }),
    sequence: (ctx, n) =>
      Array.from({ length: n }, () => ({ prompt: L(ctx, "Dal più piccolo al più grande", "From smallest to biggest"), tokens: uniq(5, () => rand(-15, 15), String).sort((a, b) => a - b).map(neg) })),
  },
);

// --- Scuola media -----------------------------------------------------------------------------------------

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);

const mcdMcm = skill(
  { id: "mat-mcd-mcm", subject: "math", grades: ["m1", "m2"], icon: "🔗", title: { it: "MCD e mcm", en: "GCD and LCM" }, step: 6, modes: ["rocket", "quiz"] },
  (() => {
    const make = () => {
      const [a, b] = uniq(2, () => pick([4, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30]), String);
      const g = gcd(a, b);
      return random() < 0.5 ? { text: `MCD(${a}, ${b})`, result: g, near: [(a * b) / g, Math.min(a, b), 1, 2, 3] } : { text: `mcm(${a}, ${b})`, result: (a * b) / g, near: [g, a * b, Math.max(a, b)] };
    };
    return {
      choice: (ctx, n) => fill(n, make, (x) => x.text).map((q): ChoiceItem => ({ prompt: L(ctx, "Quanto vale?", "What is it?"), visual: `${q.text} = ?`, ...numOptions(q.result, ctx, q.near) })),
      input: (ctx, n) => fill(n, make, (x) => x.text).map((q): InputItem => ({ prompt: L(ctx, "Quanto vale?", "What is it?"), visual: `${q.text} = ?`, answer: q.result })),
    } satisfies Generators;
  })(),
);

const proporzioni = arith(
  { id: "mat-proporzioni", subject: "math", grades: ["m2", "m3"], icon: "⚖️", title: { it: "Le proporzioni", en: "Proportions" }, step: 5, modes: ["rocket", "quiz"] },
  () => {
    const a = rand(2, 9), k = rand(2, 6), c = rand(2, 9);
    return { text: `${a} : ${a * k} = ${c} : x → x`, result: c * k, near: [c + k, a * k, c * a] };
  },
  { pairs: false },
);

const equazioni = arith(
  { id: "mat-equazioni", subject: "math", grades: ["m2", "m3"], icon: "🕵️", title: { it: "Trova la x", en: "Find x" }, step: 8, modes: ["rocket", "quiz"] },
  () => {
    const x = rand(1, 12), a = rand(2, 9), b = rand(1, 20);
    return random() < 0.5 ? { text: `${a}x + ${b} = ${a * x + b} → x`, result: x, near: [a * x, x + b] } : { text: `${a}x − ${b} = ${a * x - b} → x`, result: x, near: [a * x, x + a] };
  },
  { pairs: false },
);

const pitagora = arith(
  { id: "mat-pitagora", subject: "math", grades: ["m2", "m3"], icon: "📐", title: { it: "Il teorema di Pitagora", en: "Pythagoras' theorem" }, step: 9, modes: ["rocket", "quiz"] },
  (ctx) => {
    const [a, b, c] = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]);
    const k = rand(1, 4);
    return random() < 0.6
      ? { text: L(ctx, `cateti ${a * k} e ${b * k}: ipotenusa`, `legs ${a * k} and ${b * k}: hypotenuse`), result: c * k, near: [a * k + b * k, b * k + 1] }
      : { text: L(ctx, `ipotenusa ${c * k}, cateto ${a * k}: altro cateto`, `hypotenuse ${c * k}, leg ${a * k}: other leg`), result: b * k, near: [c * k - a * k, c * k + a * k] };
  },
  { pairs: false },
);

// --- Le parole della matematica (piccolo quiz bilingue) -----------------------------------------------------

const parole = skill(
  { id: "mat-parole", subject: "math", grades: ["g2", "g3", "g4"], icon: "💬", title: { it: "Le parole dei numeri", en: "Maths words" }, step: 5, modes: ["quiz", "frog"] },
  quizBank((ctx) =>
    ctx.locale === "it"
      ? [
          { q: "Come si chiama il risultato dell'addizione?", a: "Somma", wrong: ["Differenza", "Prodotto", "Quoziente"] },
          { q: "Come si chiama il risultato della sottrazione?", a: "Differenza", wrong: ["Somma", "Prodotto", "Quoziente"] },
          { q: "Come si chiama il risultato della moltiplicazione?", a: "Prodotto", wrong: ["Somma", "Differenza", "Quoziente"] },
          { q: "Come si chiama il risultato della divisione?", a: "Quoziente", wrong: ["Somma", "Differenza", "Prodotto"] },
          { q: "Quante unità ci sono in una decina?", a: "10", wrong: ["1", "100", "5"] },
          { q: "Quante decine ci sono in un centinaio?", a: "10", wrong: ["1", "100", "50"] },
          { q: "Quante unità ci sono in un centinaio?", a: "100", wrong: ["10", "1000", "50"] },
          { q: "Una dozzina di uova: quante sono?", a: "12", wrong: ["10", "6", "20"] },
          { q: "Una coppia di calzini: quanti sono?", a: "2", wrong: ["1", "3", "4"] },
          { q: "Il doppio di un numero si trova…", a: "moltiplicando per 2", wrong: ["dividendo per 2", "aggiungendo 2", "togliendo 2"] },
          { q: "La metà di un numero si trova…", a: "dividendo per 2", wrong: ["moltiplicando per 2", "aggiungendo 2", "togliendo 2"] },
          { q: "I numeri dell'addizione si chiamano…", a: "addendi", wrong: ["fattori", "dividendi", "resti"] },
          { q: "I numeri della moltiplicazione si chiamano…", a: "fattori", wrong: ["addendi", "resti", "sottraendi"] },
          { q: "Quale numero, moltiplicato, dà sempre zero?", a: "0", wrong: ["1", "10", "2"] },
          { q: "Quale numero, moltiplicato, non cambia l'altro?", a: "1", wrong: ["0", "10", "2"] },
          { q: "Quanti lati ha un quadrato?", a: "4", wrong: ["3", "5", "6"] },
        ]
      : [
          { q: "What is the result of an addition called?", a: "Sum", wrong: ["Difference", "Product", "Quotient"] },
          { q: "What is the result of a subtraction called?", a: "Difference", wrong: ["Sum", "Product", "Quotient"] },
          { q: "What is the result of a multiplication called?", a: "Product", wrong: ["Sum", "Difference", "Quotient"] },
          { q: "What is the result of a division called?", a: "Quotient", wrong: ["Sum", "Difference", "Product"] },
          { q: "How many ones are there in a ten?", a: "10", wrong: ["1", "100", "5"] },
          { q: "How many tens are there in a hundred?", a: "10", wrong: ["1", "100", "50"] },
          { q: "A dozen eggs: how many?", a: "12", wrong: ["10", "6", "20"] },
          { q: "A pair of socks: how many?", a: "2", wrong: ["1", "3", "4"] },
          { q: "To double a number you…", a: "multiply by 2", wrong: ["divide by 2", "add 2", "take away 2"] },
          { q: "To halve a number you…", a: "divide by 2", wrong: ["multiply by 2", "add 2", "take away 2"] },
          { q: "Any number times this is always zero:", a: "0", wrong: ["1", "10", "2"] },
          { q: "How many sides has a square?", a: "4", wrong: ["3", "5", "6"] },
        ],
  ),
);

// --- Serie di numeri ------------------------------------------------------------------------------------

const numerazioni = skill(
  { id: "mat-numerazioni", subject: "math", grades: span("g1", "g4"), icon: "🐸", title: { it: "Conta a salti", en: "Skip counting" }, step: 5, modes: ["frog", "balloons", "rocket"] },
  (() => {
    const make = (ctx: Ctx) => {
      const g = gi(ctx);
      const jump = g <= G1 ? pick([1, 2]) : g === G2 ? pick([2, 3, 5, 10]) : g === G3 ? pick([3, 4, 6, 10, 50, 100]) : pick([6, 7, 8, 9, 25, 100, 250]);
      const down = g >= G2 && random() < 0.3;
      const start = down ? jump * rand(6, 12) : jump * rand(0, 6) + (g >= G3 ? rand(0, 2) : 0);
      const seq = Array.from({ length: 4 }, (_, i) => start + (down ? -1 : 1) * jump * i);
      return { text: seq.join(", ") + ", ?", result: start + (down ? -1 : 1) * jump * 4, jump };
    };
    const prompt = (ctx: Ctx) => L(ctx, "Quale numero viene dopo?", "Which number comes next?");
    return {
      choice: (ctx, n) => fill(n, () => make(ctx), (x) => x.text).map((q): ChoiceItem => ({ prompt: prompt(ctx), visual: q.text, ...numOptions(q.result, ctx, [q.result + q.jump, q.result - q.jump]) })),
      input: (ctx, n) => fill(n, () => make(ctx), (x) => x.text).map((q): InputItem => ({ prompt: prompt(ctx), visual: q.text, answer: q.result })),
    } satisfies Generators;
  })(),
);

export const mathSkills: Skill[] = [
  conta, numeriQuantita, diPiu, forme, ordinali,
  primaDopo, lineaNumeri, confronta, ordina, addizioni, sottrazioni, amici10, numerazioni, abaco, pariDispari,
  valoreCifre, gruppi, calcoloVeloce, doppioMeta, parole,
  ...[2, 5, 10, 3, 4, 6, 7, 8, 9].map(tabellina), tabellineMiste,
  problemi, orologio, mercato, divisioni, solidi, strumenti,
  moltiplicazioni, per10, divisioniResto, pizza, poligoni, angoli, perimetro, equivalenze,
  decimali, frazioneDiNumero, frazioniEquivalenti, numeriRomani, multipli, area,
  potenze, espressioni, numeriPrimi, relativi, percentuali, media,
  mcdMcm, proporzioni, equazioni, pitagora,
];
