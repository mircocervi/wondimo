import type { Locale } from "@/config/app";
import type { Grade } from "@/config/grades";

// Un GIOCO = un argomento del programma scolastico (Skill) + un modo di giocarlo (Mechanic).
// Gli argomenti producono "materiale" in poche forme semplici (scelta, coppie, sequenze, cestini,
// numeri da scrivere); ogni meccanica sa giocare una di queste forme. Così un argomento nuovo
// diventa subito più giochi, e una meccanica nuova vale per tutti gli argomenti.

export type Subject = "math" | "italian" | "english" | "science" | "world" | "art" | "logic";

export const subjects: readonly Subject[] = ["math", "italian", "english", "science", "world", "art", "logic"];

/** Testo da pronunciare al posto della consegna (es. la parola inglese detta da Daisy). */
export type Say = { text: string; lang: "it" | "en" };

/** Domanda a scelta: quiz, palloncini, acchiappa, salto della rana. */
export type ChoiceItem = {
  /** Consegna (letta ad alta voce ai più piccoli). */
  prompt: string;
  /** Elemento grande al centro: emoji, numero, operazione, parola, frase con il buco. */
  visual?: string;
  /** 2–4 opzioni, tutte diverse tra loro. */
  options: string[];
  /** Indice dell'opzione giusta. */
  answer: number;
  /** Opzioni corte da mostrare grandi (emoji, numeri, lettere, sillabe). */
  big?: boolean;
  say?: Say;
  /** Mostra `visual` come ombra nera (gioco delle ombre). */
  silhouette?: boolean;
};

/** Coppia da abbinare: memory e collega. `a` e `b` sono corti (emoji, parola, numero). */
export type PairItem = { a: string; b: string };

/** Pezzi da mettere in ordine: sillabe di una parola, parole di una frase, numeri in fila. */
export type SequenceItem = {
  prompt: string;
  /** I pezzi NELL'ORDINE GIUSTO (il gioco li mescola). Da 2 a 7 pezzi. */
  tokens: string[];
  visual?: string;
  say?: Say;
};

/** Oggetti da mettere nel cestino giusto (2 o 3 cestini). */
export type SortRound = {
  prompt: string;
  bins: string[];
  items: { text: string; bin: number }[];
};

/** Risultato da scrivere sul tastierino. */
export type InputItem = { prompt: string; visual: string; answer: number };

export type Ctx = { grade: Grade; locale: Locale };

/** Giochi "speciali" con un materiale tutto loro. */
export type ClockItem = { h: number; m: number; mode: "read" | "set" };
export type ShopItem = { thing: string; name: string; cents: number; coins: number[] };
export type AbacusItem = { target: number; places: 2 | 3 | 4 };
export type PizzaItem = { num: number; den: number };
export type LineItem = { min: number; max: number; step: number; target: number };
export type PathItem = { size: number; start: [number, number]; goal: [number, number]; walls: [number, number][]; maxMoves: number };

// --- Arte e creatività: qui non ci sono risposte sbagliate (tranne dove c'è un modello da copiare) ---
/** Foglio da disegno: libero, a mandala (il tratto si ripete in cerchio) o con i timbri. */
export type CanvasItem = { mode: "free" | "mandala" | "stamps"; prompt: string; stamps?: string[]; paper?: string };
/** Mosaico: colori come indici della tavolozza, 0 = vuoto. `given` = tessere già messe e bloccate. */
export type MosaicItem = { prompt: string; size: number; palette: string[]; target: number[]; given?: number[] };
/** Mescola i colori: quali barattoli servono per ottenere il colore richiesto. */
export type MixerItem = { name: string; color: string; recipe: string[]; pots: string[] };
/** Musica: ripeti la sequenza di note oppure suona liberamente seguendo un'idea. */
export type MelodyItem = { mode: "repeat"; notes: number[] } | { mode: "free"; prompt: string };
/** Unisci i puntini: punti in ordine su un foglio 100×100. `by` = di quanto contano le etichette (1, 2, 5, 10). */
export type DotsItem = { name: string; emoji: string; points: [number, number][]; by: number };
export type MakerItem = { prompt: string };
export type StoryItem = { dice: string[]; opening: string };

export type Special =
  | { mechanic: "canvas"; make: (ctx: Ctx, n: number) => CanvasItem[] }
  | { mechanic: "mosaic"; make: (ctx: Ctx, n: number) => MosaicItem[] }
  | { mechanic: "mixer"; make: (ctx: Ctx, n: number) => MixerItem[] }
  | { mechanic: "melody"; make: (ctx: Ctx, n: number) => MelodyItem[] }
  | { mechanic: "dots"; make: (ctx: Ctx, n: number) => DotsItem[] }
  | { mechanic: "maker"; make: (ctx: Ctx, n: number) => MakerItem[] }
  | { mechanic: "story"; make: (ctx: Ctx, n: number) => StoryItem[] }
  | { mechanic: "clock"; make: (ctx: Ctx, n: number) => ClockItem[] }
  | { mechanic: "shop"; make: (ctx: Ctx, n: number) => ShopItem[] }
  | { mechanic: "abacus"; make: (ctx: Ctx, n: number) => AbacusItem[] }
  | { mechanic: "pizza"; make: (ctx: Ctx, n: number) => PizzaItem[] }
  | { mechanic: "numberline"; make: (ctx: Ctx, n: number) => LineItem[] }
  | { mechanic: "path"; make: (ctx: Ctx, n: number) => PathItem[] };

export type Mechanic =
  | "quiz" | "balloons" | "whack" | "frog" // scelta
  | "memory" | "match" // coppie
  | "builder" // sequenze
  | "baskets" // cestini
  | "rocket" // tastierino
  | Special["mechanic"];

export const mechanics: readonly Mechanic[] = [
  "quiz", "balloons", "whack", "frog", "memory", "match", "builder", "baskets", "rocket",
  "clock", "shop", "abacus", "pizza", "numberline", "path",
  "canvas", "mosaic", "mixer", "melody", "dots", "maker", "story",
];

/** Le forme di materiale che un argomento può produrre. */
export type Generators = {
  choice?: (ctx: Ctx, n: number) => ChoiceItem[];
  pairs?: (ctx: Ctx, n: number) => PairItem[];
  sequence?: (ctx: Ctx, n: number) => SequenceItem[];
  sort?: (ctx: Ctx, n: number) => SortRound;
  input?: (ctx: Ctx, n: number) => InputItem[];
  special?: Special;
};

export type SkillMeta = {
  /** kebab-case, unico e STABILE: finisce nel database insieme ai risultati. */
  id: string;
  subject: Subject;
  /** Classi in cui l'argomento è nel programma. */
  grades: readonly Grade[];
  /** Lingue dell'app in cui l'argomento esiste (default: tutte). */
  locales?: readonly Locale[];
  icon: string;
  title: Record<Locale, string>;
  /** Posizione nel percorso dell'anno: 1 = inizio (settembre) … 10 = fine (giugno). */
  step: number;
  /** Meccaniche ammesse, in ordine di preferenza (default: scelte in automatico tra quelle compatibili). */
  modes?: readonly Mechanic[];
};

export type Skill = SkillMeta & Generators;

/** Voce del catalogo: un argomento giocato con una meccanica. */
export type Game = {
  /** `${skill.id}~${mechanic}` */
  id: string;
  skill: Skill;
  mechanic: Mechanic;
};

/** Una partita pronta da giocare. `steps` = numero di prove (ognuna vale una stella). */
export type Round =
  | { mechanic: "quiz" | "balloons" | "whack" | "frog"; steps: number; items: ChoiceItem[] }
  | { mechanic: "memory" | "match"; steps: number; pairs: PairItem[] }
  | { mechanic: "builder"; steps: number; items: SequenceItem[] }
  | { mechanic: "baskets"; steps: number; sort: SortRound }
  | { mechanic: "rocket"; steps: number; items: InputItem[] }
  | { mechanic: "clock"; steps: number; items: ClockItem[] }
  | { mechanic: "shop"; steps: number; items: ShopItem[] }
  | { mechanic: "abacus"; steps: number; items: AbacusItem[] }
  | { mechanic: "pizza"; steps: number; items: PizzaItem[] }
  | { mechanic: "numberline"; steps: number; items: LineItem[] }
  | { mechanic: "path"; steps: number; items: PathItem[] }
  | { mechanic: "canvas"; steps: number; items: CanvasItem[] }
  | { mechanic: "mosaic"; steps: number; items: MosaicItem[] }
  | { mechanic: "mixer"; steps: number; items: MixerItem[] }
  | { mechanic: "melody"; steps: number; items: MelodyItem[] }
  | { mechanic: "dots"; steps: number; items: DotsItem[] }
  | { mechanic: "maker"; steps: number; items: MakerItem[] }
  | { mechanic: "story"; steps: number; items: StoryItem[] };
