import type { ChoiceItem, Ctx, Generators, PairItem, Say, SequenceItem, Skill, SkillMeta, SortRound } from "../types";
import { pick, shuffle } from "../util";

// Mattoncini per scrivere gli argomenti del programma come semplici tabelle di dati.
// Ogni mattoncino trasforma una tabella in una o più "forme" di gioco (scelta, coppie, sequenze, cestini).
// Regola: le tabelle contengono SOLO contenuti scolastici verificati, mai domande personali al bambino.

type Rows<T> = readonly T[] | ((ctx: Ctx) => readonly T[]);
const rowsOf = <T,>(rows: Rows<T>, ctx: Ctx) => (typeof rows === "function" ? rows(ctx) : rows);

const isIt = (ctx: Ctx) => ctx.locale === "it";

/** I più piccoli (fino alla prima) vedono 3 opzioni, gli altri 4. */
export const optionCount = (ctx: Ctx) => (["pre3", "pre4", "pre5", "g1"].includes(ctx.grade) ? 3 : 4);

/** Opzioni mescolate: la giusta più alcune sbagliate, tutte diverse. */
export function options(correct: string, wrong: readonly string[], count: number) {
  const unique = [...new Set(wrong.filter((w) => w !== correct))];
  const opts = shuffle([correct, ...shuffle(unique).slice(0, Math.max(1, count - 1))]);
  return { options: opts, answer: opts.indexOf(correct) };
}

/** Sceglie `n` righe a caso senza ripetizioni (se la tabella è corta, ricomincia). */
export function sample<T>(rows: readonly T[], n: number): T[] {
  if (!rows.length) return [];
  const out: T[] = [];
  while (out.length < n) out.push(...shuffle(rows));
  return out.slice(0, n);
}

const isShort = (texts: readonly string[]) => texts.every((t) => [...t].length <= 6);

/** Unisce i dati dell'argomento con le sue forme di gioco. */
export function skill(meta: SkillMeta, ...parts: Generators[]): Skill {
  return Object.assign({}, ...parts, meta);
}

// ---------------------------------------------------------------------------------------------
// 1) Domande a risposta multipla
// ---------------------------------------------------------------------------------------------

export type Q = {
  /** Domanda. */
  q: string;
  /** Risposta giusta. */
  a: string;
  /** Risposte sbagliate ma plausibili (almeno 2, meglio 3). */
  wrong: readonly string[];
  /** Emoji o parola grande mostrata sopra le opzioni. */
  visual?: string;
  say?: Say;
};

/** Banca di domande: produce la forma "scelta". */
export function quizBank(rows: Rows<Q>): Generators {
  return {
    choice: (ctx, n) =>
      sample(rowsOf(rows, ctx), n).map((r): ChoiceItem => {
        const o = options(r.a, r.wrong, optionCount(ctx));
        return { prompt: r.q, visual: r.visual, say: r.say, ...o, big: isShort(o.options) };
      }),
  };
}

// ---------------------------------------------------------------------------------------------
// 2) Frasi con il buco: "Il gatto ___ sul divano" → è / e
// ---------------------------------------------------------------------------------------------

export type Gap = {
  /** Frase con `___` al posto della parola mancante. */
  s: string;
  a: string;
  wrong: readonly string[];
};

export function gapBank(rows: Rows<Gap>, prompt?: { it: string; en: string }): Generators {
  return {
    choice: (ctx, n) =>
      sample(rowsOf(rows, ctx), n).map((r): ChoiceItem => {
        const o = options(r.a, r.wrong, optionCount(ctx));
        return {
          prompt: prompt ? prompt[ctx.locale] : isIt(ctx) ? "Quale parola manca?" : "Which word is missing?",
          visual: r.s,
          ...o,
          big: isShort(o.options),
        };
      }),
  };
}

// ---------------------------------------------------------------------------------------------
// 3) Coppie: memory, collega e (in automatico) domande "qual è la coppia di…?"
// ---------------------------------------------------------------------------------------------

export type Pair = readonly [a: string, b: string];

type PairOptions = {
  /** Domanda per la forma "scelta", dato `a`. Se manca, la forma "scelta" non viene creata. */
  ask?: (a: string, ctx: Ctx) => string;
  /** Mostra `a` come elemento grande nella domanda (default: sì se è corto). */
  visualA?: boolean;
  /** Pronuncia `b` (o `a`) in questa lingua quando la carta viene girata o la domanda compare. */
  say?: { side: "a" | "b"; lang: "it" | "en" };
};

export function pairBank(rows: Rows<Pair>, opts: PairOptions = {}): Generators {
  const out: Generators = {
    pairs: (ctx, n) => sample(rowsOf(rows, ctx), Math.min(n, rowsOf(rows, ctx).length)).map(([a, b]): PairItem => ({ a, b })),
  };
  if (opts.ask) {
    const ask = opts.ask;
    out.choice = (ctx, n) => {
      const all = rowsOf(rows, ctx);
      return sample(all, n).map(([a, b]): ChoiceItem => {
        const o = options(b, all.map((r) => r[1]), optionCount(ctx));
        const showA = opts.visualA ?? [...a].length <= 14;
        return {
          prompt: ask(a, ctx),
          visual: showA ? a : undefined,
          say: opts.say ? { text: opts.say.side === "a" ? a : b, lang: opts.say.lang } : undefined,
          ...o,
          big: isShort(o.options),
        };
      });
    };
  }
  return out;
}

// ---------------------------------------------------------------------------------------------
// 4) Classificazioni: cestini e (in automatico) domande "che cos'è…?"
// ---------------------------------------------------------------------------------------------

export type Sorted = readonly [text: string, bin: number];

type SortOptions = {
  /** Consegna dei cestini, es. "Metti ogni parola nel cestino giusto". */
  prompt: { it: string; en: string };
  /** Domanda per la forma "scelta", dato l'oggetto: es. (t) => `«${t}» è un…`. */
  ask?: (text: string, ctx: Ctx) => string;
};

export function sortBank(bins: readonly string[], rows: Rows<Sorted>, opts: SortOptions): Generators {
  const out: Generators = {
    sort: (ctx, n): SortRound => ({
      prompt: opts.prompt[ctx.locale],
      bins: [...bins],
      items: sample(rowsOf(rows, ctx), Math.min(n, rowsOf(rows, ctx).length)).map(([text, bin]) => ({ text, bin })),
    }),
  };
  if (opts.ask) {
    const ask = opts.ask;
    out.choice = (ctx, n) =>
      sample(rowsOf(rows, ctx), n).map(([text, bin]): ChoiceItem => {
        // i cestini restano nell'ordine dato: sono categorie, non distrattori da mescolare
        return { prompt: ask(text, ctx), visual: [...text].length <= 18 ? text : undefined, options: [...bins], answer: bin };
      });
  }
  return out;
}

// ---------------------------------------------------------------------------------------------
// 5) Sequenze: frasi da riordinare, parole da costruire con le sillabe, cose in fila
// ---------------------------------------------------------------------------------------------

export type Seq = {
  /** Pezzi nell'ordine giusto, da 2 a 7. */
  tokens: readonly string[];
  /** Consegna specifica (altrimenti quella generale del mattoncino). */
  prompt?: string;
  visual?: string;
  say?: Say;
};

export function seqBank(rows: Rows<Seq>, prompt: { it: string; en: string }): Generators {
  return {
    sequence: (ctx, n) =>
      sample(rowsOf(rows, ctx), n).map((r): SequenceItem => ({
        prompt: r.prompt ?? prompt[ctx.locale],
        tokens: [...r.tokens],
        visual: r.visual,
        say: r.say,
      })),
  };
}

/** Parole divise in sillabe ("ca-sa") con il loro disegno: da ricostruire sillaba per sillaba. */
export type Word = readonly [syllables: string, emoji: string];

export function syllableBank(rows: Rows<Word>): Generators {
  return {
    sequence: (ctx, n) =>
      sample(rowsOf(rows, ctx), n).map(([w, e]): SequenceItem => ({
        prompt: isIt(ctx) ? "Metti in ordine le sillabe" : "Put the syllables in order",
        tokens: w.split("-").map((s) => s.toUpperCase()),
        visual: e,
        say: { text: w.replaceAll("-", ""), lang: "it" },
      })),
  };
}

/** Parole inglesi da comporre lettera per lettera (spelling), con il disegno. */
export function spellingBank(rows: Rows<Word>): Generators {
  return {
    sequence: (ctx, n) =>
      sample(rowsOf(rows, ctx).filter(([w]) => w.length <= 7), n).map(([w, e]): SequenceItem => ({
        prompt: isIt(ctx) ? "Scrivi la parola in inglese" : "Spell the word",
        tokens: w.toUpperCase().split(""),
        visual: e,
        say: { text: w, lang: "en" },
      })),
  };
}

/** Vocabolario illustrato in inglese: [parola inglese, emoji, parola italiana]. */
export type Vocab = readonly [en: string, emoji: string, it: string];

/**
 * Da una lista di parole inglesi illustrate crea: ascolta e tocca il disegno (scelta),
 * memory parola–disegno (coppie) e spelling (sequenze, solo parole corte).
 */
export function vocabBank(rows: Rows<Vocab>, opts: { spelling?: boolean } = {}): Generators {
  const out: Generators = {
    choice: (ctx, n) => {
      const all = rowsOf(rows, ctx);
      return sample(all, n).map(([en, emoji], i): ChoiceItem => {
        // metà "ascolta e tocca il disegno", metà "come si dice?"
        if (i % 2 === 0) {
          const o = options(emoji, all.map((r) => r[1]), optionCount(ctx));
          return { prompt: isIt(ctx) ? "Ascolta e tocca!" : "Listen and tap!", visual: en, say: { text: en, lang: "en" }, ...o, big: true };
        }
        const o = options(en, all.map((r) => r[0]), optionCount(ctx));
        return { prompt: isIt(ctx) ? "Come si dice in inglese?" : "What is it in English?", visual: emoji, ...o };
      });
    },
    pairs: (ctx, n) => sample(rowsOf(rows, ctx), Math.min(n, rowsOf(rows, ctx).length)).map(([en, emoji]): PairItem => ({ a: emoji, b: en })),
  };
  if (opts.spelling) {
    out.sequence = (ctx, n) =>
      sample(rowsOf(rows, ctx).filter(([w]) => w.length <= 6 && !w.includes(" ")), n).map(([w, e]): SequenceItem => ({
        prompt: isIt(ctx) ? "Scrivi la parola in inglese" : "Spell the word",
        tokens: w.toUpperCase().split(""),
        visual: e,
        say: { text: w, lang: "en" },
      }));
  }
  return out;
}

export { pick, shuffle };
