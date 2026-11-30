import type { Grade } from "@/config/grades";
import type { Skill, SkillMeta } from "../types";
import { gapBank, pairBank, quizBank, seqBank, skill, sortBank, syllableBank } from "./helpers";
import type { Gap, Pair, Q, Seq, Sorted, Word } from "./helpers";

// ITALIANO — dal gioco con i suoni (infanzia) all'analisi del periodo (medie).
// Ogni argomento segue il programma della scuola italiana ed è scritto come tabelle di dati.
// Regole: una sola risposta giusta, niente domande personali al bambino, parole di tutti i giorni.

// ---------------------------------------------------------------------------------------------
// Scorciatoie per scrivere le tabelle
// ---------------------------------------------------------------------------------------------

/** Dati di base di un argomento di italiano (esiste solo nell'app in italiano). */
const meta = (id: string, grades: readonly Grade[], step: number, icon: string, it: string, en: string): SkillMeta => ({
  id,
  subject: "italian",
  grades,
  locales: ["it"],
  icon,
  title: { it, en },
  step,
});

/** Domanda a scelta: domanda, risposta giusta, risposte sbagliate, elemento grande (facoltativo). */
const q = (question: string, a: string, wrong: readonly string[], visual?: string): Q => ({ q: question, a, wrong, visual });

/** Frase con il buco: frase con `___`, risposta giusta, risposte sbagliate. */
const gap = (s: string, a: string, ...wrong: string[]): Gap => ({ s, a, wrong });

/** Scelta tra forme fisse (es. È / E): in ogni riga le sbagliate sono le altre forme. */
const among = (forms: readonly string[], rows: readonly (readonly [s: string, a: string])[]): Gap[] =>
  rows.map(([s, a]) => ({ s, a, wrong: forms.filter((f) => f !== a) }));

/** Frase da riordinare: un pezzo per parola. */
const phrase = (text: string): Seq => ({ tokens: text.split(" ") });

/** Dalla tabella dei cestini alle domande "che cos'è?" (per unirle ad altre domande dello stesso argomento). */
const sortedQs = (bins: readonly string[], rows: readonly Sorted[], question: (text: string) => string): Q[] =>
  rows.map(([text, bin]) => q(question(text), bins[bin], bins.filter((_, i) => i !== bin)));

const VOWELS = ["A", "E", "I", "O", "U"];
const CONSONANTS = ["B", "C", "D", "F", "G", "L", "M", "N", "P", "R", "S", "T", "V", "Z"];

// =============================================================================================
// INFANZIA (3–5 anni) — tutto con i disegni; consegne brevissime, lette ad alta voce
// =============================================================================================

/** Parole illustrate: [nome con l'articolo, disegno]. Le prime 30 sono le più facili (3 anni). */
const pictureWords: Pair[] = [
  ["il gatto", "🐱"], ["il cane", "🐶"], ["il pesce", "🐟"], ["la mucca", "🐮"], ["il cavallo", "🐴"], ["la rana", "🐸"],
  ["il maiale", "🐷"], ["il coniglio", "🐰"], ["la gallina", "🐔"], ["la farfalla", "🦋"], ["la mela", "🍎"], ["la banana", "🍌"],
  ["il gelato", "🍦"], ["il pane", "🍞"], ["la pizza", "🍕"], ["il sole", "☀️"], ["la luna", "🌙"], ["la stella", "⭐"],
  ["il fiore", "🌸"], ["l'albero", "🌳"], ["la casa", "🏠"], ["la macchina", "🚗"], ["il treno", "🚂"], ["la palla", "⚽"],
  ["il libro", "📖"], ["il letto", "🛏️"], ["la scarpa", "👟"], ["l'ombrello", "☂️"], ["la mano", "✋"], ["il cuore", "❤️"],
  // da 4 anni
  ["l'elefante", "🐘"], ["il leone", "🦁"], ["la scimmia", "🐵"], ["l'orso", "🐻"], ["la tartaruga", "🐢"], ["l'ape", "🐝"],
  ["la lumaca", "🐌"], ["il pinguino", "🐧"], ["la giraffa", "🦒"], ["la balena", "🐳"], ["il gufo", "🦉"], ["il serpente", "🐍"],
  ["la pera", "🍐"], ["la fragola", "🍓"], ["la carota", "🥕"], ["l'uva", "🍇"], ["il formaggio", "🧀"], ["l'uovo", "🥚"],
  ["la nuvola", "☁️"], ["l'arcobaleno", "🌈"], ["l'aereo", "✈️"], ["la barca", "⛵"], ["la bicicletta", "🚲"], ["il razzo", "🚀"],
  ["la chiave", "🔑"], ["il cappello", "🎩"], ["il regalo", "🎁"], ["la chitarra", "🎸"], ["le forbici", "✂️"], ["la matita", "✏️"],
];
const touchQs = (rows: readonly Pair[]): Q[] => rows.map(([name, emoji]) => q(`Tocca ${name}!`, emoji, rows.map((r) => r[1])));
const touchEasy = touchQs(pictureWords.slice(0, 30));
const touchAll = touchQs(pictureWords);

/** Versi e rumori: [suono, chi lo fa]. */
const animalSounds: Pair[] = [
  ["miao", "🐱"], ["bau bau", "🐶"], ["muu", "🐮"], ["cip cip", "🐦"], ["qua qua", "🦆"], ["cra cra", "🐸"], ["bee", "🐑"],
  ["coccodè", "🐔"], ["chicchirichì", "🐓"], ["pio pio", "🐥"], ["oink oink", "🐷"], ["squit squit", "🐭"], ["uh uh", "🦉"], ["glu glu", "🦃"],
];
const thingSounds: Pair[] = [
  ["ciuf ciuf", "🚂"], ["brum brum", "🚗"], ["tic tac", "⏰"], ["din don", "🔔"], ["drin drin", "📞"],
  ["toc toc", "🚪"], ["bum bum", "🥁"], ["nino nino", "🚑"], ["clap clap", "👏"], ["bip bip", "🤖"],
];
/** Per i 5 anni: il nome del verso. */
const animalVerbs: Pair[] = [
  ["abbaia", "🐶"], ["miagola", "🐱"], ["ruggisce", "🦁"], ["nitrisce", "🐴"], ["ronza", "🐝"],
  ["cinguetta", "🐦"], ["muggisce", "🐮"], ["bela", "🐑"], ["gracida", "🐸"], ["ulula", "🐺"],
];
const soundQs: Q[] = [
  ...animalSounds.map(([s, e]) => q(`Chi fa «${s}»?`, e, animalSounds.map((r) => r[1]))),
  ...thingSounds.map(([s, e]) => q(`Che cosa fa «${s}»?`, e, thingSounds.map((r) => r[1]))),
];
const soundVerbQs: Q[] = animalVerbs.map(([v, e]) => q(`Chi ${v}?`, e, animalVerbs.map((r) => r[1])));

const groupBins = ["🐾 Animali", "🍎 Da mangiare", "🚗 Per viaggiare"];
const groupItems: Sorted[] = [
  ["🐶", 0], ["🐱", 0], ["🐰", 0], ["🐮", 0], ["🐷", 0], ["🐸", 0], ["🐴", 0], ["🐔", 0], ["🦁", 0], ["🐘", 0], ["🐟", 0], ["🦋", 0], ["🐢", 0], ["🐝", 0],
  ["🍎", 1], ["🍌", 1], ["🍞", 1], ["🧀", 1], ["🍕", 1], ["🍦", 1], ["🥕", 1], ["🍓", 1], ["🍪", 1], ["🥚", 1], ["🍐", 1], ["🍇", 1], ["🍰", 1], ["🍝", 1],
  ["🚗", 2], ["🚌", 2], ["🚂", 2], ["✈️", 2], ["🚲", 2], ["🚀", 2], ["⛵", 2], ["🚁", 2], ["🚜", 2], ["🚒", 2], ["🚚", 2], ["🛵", 2],
];

const oddOnes: Q[] = [
  q("Trova l'intruso: quale non è un animale?", "🚗", ["🐶", "🐱", "🐰", "🐮"]),
  q("Trova l'intruso: quale non è un animale?", "🍎", ["🐸", "🐴", "🐷", "🐔"]),
  q("Trova l'intruso: quale non è un animale?", "⚽", ["🦁", "🐘", "🐵", "🦒"]),
  q("Trova l'intruso: quale non è un animale?", "🏠", ["🐟", "🐢", "🐝", "🦋"]),
  q("Trova l'intruso: quale non è un frutto?", "🐟", ["🍎", "🍌", "🍐", "🍓"]),
  q("Trova l'intruso: quale non è un frutto?", "👟", ["🍇", "🍊", "🍒", "🍉"]),
  q("Trova l'intruso: quale non è un frutto?", "🚂", ["🍋", "🍑", "🍍", "🥝"]),
  q("Trova l'intruso: quale non si mangia?", "🔑", ["🍞", "🧀", "🍕", "🥚"]),
  q("Trova l'intruso: quale non si mangia?", "📖", ["🍦", "🍪", "🍰", "🍫"]),
  q("Trova l'intruso: quale non si mangia?", "🧦", ["🥕", "🍝", "🍌", "🍓"]),
  q("Trova l'intruso: con quale non si viaggia?", "🍌", ["🚗", "🚌", "🚂", "✈️"]),
  q("Trova l'intruso: con quale non si viaggia?", "🐱", ["🚲", "⛵", "🚁", "🚀"]),
  q("Trova l'intruso: con quale non si viaggia?", "🌸", ["🚜", "🚒", "🚚", "🛵"]),
  q("Trova l'intruso: quale non si indossa?", "🍕", ["👕", "👖", "🧦", "👟"]),
  q("Trova l'intruso: quale non si indossa?", "🐶", ["🧣", "🧤", "🎩", "👗"]),
  q("Trova l'intruso: quale non si indossa?", "🚗", ["🧥", "👢", "🧢", "👕"]),
  q("Trova l'intruso: quale non è uno strumento musicale?", "🍎", ["🎸", "🥁", "🎺", "🎹"]),
  q("Trova l'intruso: quale non è uno strumento musicale?", "🐟", ["🎻", "🎷", "🎸", "🥁"]),
  q("Trova l'intruso: quale non vola?", "🐢", ["🦋", "🐝", "🐦", "🦅"]),
  q("Trova l'intruso: quale non vola?", "🐟", ["🦉", "🦇", "🐞", "🦆"]),
  q("Trova l'intruso: quale non vive nell'acqua?", "🐔", ["🐟", "🐳", "🐙", "🐬"]),
  q("Trova l'intruso: quale non vive nell'acqua?", "🦁", ["🦈", "🐠", "🐙", "🐳"]),
  q("Trova l'intruso: quale non è un giocattolo?", "🥄", ["🧸", "🎈", "⚽", "🎲"]),
  q("Trova l'intruso: quale non è una parte del corpo?", "🏠", ["✋", "👃", "👂", "🦶"]),
  q("Trova l'intruso: quale non è una parte del corpo?", "🍰", ["👁️", "👄", "🦷", "🦵"]),
  q("Trova l'intruso: quale non sta nel cielo?", "🐠", ["☀️", "🌙", "⭐", "☁️"]),
  q("Trova l'intruso: quale non è un fiore?", "🚌", ["🌹", "🌻", "🌷", "🌼"]),
  q("Trova l'intruso: quale non si usa a scuola?", "🍦", ["✏️", "📖", "✂️", "🎒"]),
];

const usedFor: Q[] = [
  q("Che cosa serve per tagliare la carta?", "✂️", ["🥄", "🔑", "🧦"]),
  q("Con che cosa si mangia la minestra?", "🥄", ["✂️", "✏️", "🔨"]),
  q("Che cosa serve quando piove?", "☂️", ["🕶️", "🥄", "📖"]),
  q("Con che cosa si disegna?", "✏️", ["🥄", "🔑", "👟"]),
  q("Dove si dorme?", "🛏️", ["🚲", "🎒", "☂️"]),
  q("Che cosa si mette ai piedi?", "👟", ["🧤", "🎩", "🧣"]),
  q("Che cosa si mette sulle mani quando fa freddo?", "🧤", ["👟", "🎩", "👓"]),
  q("Che cosa si mette al collo quando fa freddo?", "🧣", ["👟", "🧦", "🕶️"]),
  q("Che cosa serve per aprire la porta?", "🔑", ["🥄", "✏️", "🧦"]),
  q("Che cosa serve per telefonare?", "📱", ["📖", "🔑", "🥄"]),
  q("Che cosa ci dice che ora è?", "⏰", ["🔑", "🥄", "👟"]),
  q("Che cosa serve per fare luce al buio?", "🔦", ["🔑", "🥄", "📖"]),
  q("Dove ci si siede?", "🪑", ["☂️", "📖", "🔦"]),
  q("Che cosa serve per lavarsi le mani?", "🧼", ["✏️", "🔑", "👟"]),
  q("Con che cosa si gioca a calcio?", "⚽", ["🎸", "📖", "🥄"]),
  q("Dove si leggono le storie?", "📖", ["⚽", "🥄", "👟"]),
  q("Che cosa serve per fare le fotografie?", "📷", ["🔨", "🥄", "🧦"]),
  q("Che cosa serve per vedere meglio?", "👓", ["🧤", "🥄", "🔑"]),
  q("Che cosa serve per piantare un chiodo?", "🔨", ["🥄", "✏️", "🧹"]),
  q("Che cosa serve per spazzare il pavimento?", "🧹", ["🔨", "✂️", "📖"]),
  q("Che cosa serve per portare i libri a scuola?", "🎒", ["🥄", "⚽", "🔦"]),
  q("Dove si fa il bagno?", "🛁", ["🛏️", "🚗", "📖"]),
  q("Che cosa serve per suonare una canzone?", "🎸", ["🔨", "🧹", "🥄"]),
  q("Che cosa serve per scivolare sulla neve?", "🎿", ["☂️", "🥄", "📖"]),
  q("Che cosa si mette sugli occhi quando c'è tanto sole?", "🕶️", ["🧤", "🧦", "🎒"]),
  q("Che cosa si mette in testa?", "🧢", ["🧦", "🧤", "👟"]),
  q("Che cosa serve per colorare?", "🖍️", ["🥄", "🔑", "🔨"]),
  q("Che cosa serve per pedalare?", "🚲", ["🛏️", "📖", "☂️"]),
];

/** Parola corta e parola lunga: [corta, disegno, lunga, disegno]. Attenzione: conta la parola, non la cosa! */
const shortLong: [string, string, string, string][] = [
  ["re", "🤴", "elefante", "🐘"], ["tè", "🍵", "tartaruga", "🐢"], ["sci", "🎿", "coccodrillo", "🐊"],
  ["tre", "3️⃣", "bicicletta", "🚲"], ["blu", "🔵", "arcobaleno", "🌈"], ["gru", "🏗️", "elicottero", "🚁"],
  ["ape", "🐝", "dinosauro", "🦖"], ["uva", "🍇", "pomodoro", "🍅"], ["treno", "🚂", "coccinella", "🐞"],
  ["orso", "🐻", "topolino", "🐭"], ["casa", "🏠", "caramella", "🍬"], ["luna", "🌙", "pipistrello", "🦇"],
  ["gatto", "🐱", "ippopotamo", "🦛"], ["pane", "🍞", "cioccolato", "🍫"], ["palla", "⚽", "palloncino", "🎈"],
  ["cane", "🐶", "pappagallo", "🦜"], ["sole", "☀️", "girasole", "🌻"], ["mela", "🍎", "mandarino", "🍊"],
  ["rana", "🐸", "rinoceronte", "🦏"], ["pera", "🍐", "melanzana", "🍆"], ["dado", "🎲", "televisione", "📺"],
  ["neve", "❄️", "temporale", "⛈️"], ["nave", "🚢", "motocicletta", "🏍️"], ["fiore", "🌸", "margherita", "🌼"],
];
const shortLongQs: Q[] = shortLong.flatMap(([s, es, l, el], i) => {
  // l'ordine in cui le due parole vengono dette cambia da riga a riga
  const both = i % 2 ? `«${s}» o «${l}»` : `«${l}» o «${s}»`;
  return [q(`Quale parola è più lunga: ${both}?`, el, [es]), q(`Quale parola è più corta: ${both}?`, es, [el])];
});

/** Sillabe da battere con le mani: [parola, disegno, numero di sillabe]. */
const clapWords: [string, string, number][] = [
  ["re", "🤴", 1], ["tè", "🍵", 1], ["sci", "🎿", 1], ["tre", "3️⃣", 1], ["blu", "🔵", 1], ["gru", "🏗️", 1],
  ["cane", "🐶", 2], ["gatto", "🐱", 2], ["mela", "🍎", 2], ["luna", "🌙", 2], ["sole", "☀️", 2], ["casa", "🏠", 2], ["pane", "🍞", 2],
  ["rana", "🐸", 2], ["nave", "🚢", 2], ["palla", "⚽", 2], ["torta", "🍰", 2], ["pera", "🍐", 2], ["orso", "🐻", 2], ["topo", "🐭", 2],
  ["treno", "🚂", 2], ["libro", "📖", 2], ["pizza", "🍕", 2],
  ["banana", "🍌", 3], ["farfalla", "🦋", 3], ["carota", "🥕", 3], ["limone", "🍋", 3], ["balena", "🐳", 3], ["giraffa", "🦒", 3],
  ["gelato", "🍦", 3], ["matita", "✏️", 3], ["lumaca", "🐌", 3], ["pinguino", "🐧", 3], ["cavallo", "🐴", 3], ["patata", "🥔", 3],
  ["castello", "🏰", 3], ["tamburo", "🥁", 3], ["chitarra", "🎸", 3], ["candela", "🕯️", 3], ["gallina", "🐔", 3],
  ["elefante", "🐘", 4], ["tartaruga", "🐢", 4], ["telefono", "📱", 4], ["coccodrillo", "🐊", 4], ["pomodoro", "🍅", 4],
  ["dinosauro", "🦖", 4], ["bicicletta", "🚲", 4], ["coccinella", "🐞", 4], ["caramella", "🍬", 4], ["pappagallo", "🦜", 4],
  ["pipistrello", "🦇", 4], ["margherita", "🌼", 4], ["girasole", "🌻", 4], ["semaforo", "🚦", 4],
];
const CLAPS = ["👏", "👏👏", "👏👏👏", "👏👏👏👏"];
const clapQs = (max: number): Q[] =>
  clapWords.filter((w) => w[2] <= max).map(([w, e, n]) => q(`Batti le mani: quante sillabe ha «${w}»?`, CLAPS[n - 1], CLAPS.slice(0, Math.max(3, max)), e));
const clapEasy = clapQs(3);
const clapAll = clapQs(4);

/** Rime: [parola, disegno, tre parole dette nella consegna (con il disegno), quale delle tre fa rima]. */
const rhymes: [string, string, [string, string][], number][] = [
  ["cane", "🐶", [["pane", "🍞"], ["luna", "🌙"], ["gatto", "🐱"]], 0],
  ["mela", "🍎", [["topo", "🐭"], ["candela", "🕯️"], ["sole", "☀️"]], 1],
  ["stella", "⭐", [["casa", "🏠"], ["pesce", "🐟"], ["caramella", "🍬"]], 2],
  ["farfalla", "🦋", [["palla", "⚽"], ["fiore", "🌸"], ["treno", "🚂"]], 0],
  ["treno", "🚂", [["gatto", "🐱"], ["arcobaleno", "🌈"], ["mela", "🍎"]], 1],
  ["serpente", "🐍", [["luna", "🌙"], ["cane", "🐶"], ["dente", "🦷"]], 2],
  ["mucca", "🐮", [["zucca", "🎃"], ["pane", "🍞"], ["fiore", "🌸"]], 0],
  ["nave", "🚢", [["sole", "☀️"], ["chiave", "🔑"], ["gatto", "🐱"]], 1],
  ["ragno", "🕷️", [["libro", "📖"], ["mela", "🍎"], ["bagno", "🛁"]], 2],
  ["rana", "🐸", [["banana", "🍌"], ["topo", "🐭"], ["stella", "⭐"]], 0],
  ["cavallo", "🐴", [["casa", "🏠"], ["gallo", "🐓"], ["pera", "🍐"]], 1],
  ["fata", "🧚", [["luna", "🌙"], ["treno", "🚂"], ["patata", "🥔"]], 2],
  ["drago", "🐉", [["mago", "🧙"], ["sole", "☀️"], ["pesce", "🐟"]], 0],
  ["mano", "✋", [["fiore", "🌸"], ["divano", "🛋️"], ["cane", "🐶"]], 1],
  ["bicicletta", "🚲", [["gatto", "🐱"], ["luna", "🌙"], ["maglietta", "👕"]], 2],
  ["pinguino", "🐧", [["panino", "🥪"], ["stella", "⭐"], ["nave", "🚢"]], 0],
  ["fiore", "🌸", [["topo", "🐭"], ["cuore", "❤️"], ["mela", "🍎"]], 1],
  ["gallina", "🐔", [["treno", "🚂"], ["sole", "☀️"], ["regina", "👸"]], 2],
  ["pera", "🍐", [["bandiera", "🚩"], ["cane", "🐶"], ["libro", "📖"]], 0],
  ["matita", "✏️", [["nave", "🚢"], ["margherita", "🌼"], ["orso", "🐻"]], 1],
  ["occhiali", "👓", [["pane", "🍞"], ["luna", "🌙"], ["stivali", "👢"]], 2],
  ["limone", "🍋", [["leone", "🦁"], ["casa", "🏠"], ["rana", "🐸"]], 0],
  ["cappello", "🎩", [["mela", "🍎"], ["castello", "🏰"], ["topo", "🐭"]], 1],
  ["torta", "🍰", [["gatto", "🐱"], ["sole", "☀️"], ["porta", "🚪"]], 2],
  ["fuoco", "🔥", [["cuoco", "👨‍🍳"], ["luna", "🌙"], ["pesce", "🐟"]], 0],
  ["ombrello", "☂️", [["rana", "🐸"], ["anello", "💍"], ["sole", "☀️"]], 1],
];
const rhymeQs: Q[] = rhymes.map(([w, e, opts, right]) =>
  q(
    `Che cosa fa rima con «${w}»: «${opts[0][0]}», «${opts[1][0]}» o «${opts[2][0]}»?`,
    opts[right][1],
    opts.filter((_, i) => i !== right).map((o) => o[1]),
    e,
  ),
);

/** Vocale iniziale: [parola, disegno, vocale]. */
const vowelStarts: [string, string, string][] = [
  ["ape", "🐝", "A"], ["albero", "🌳", "A"], ["aereo", "✈️", "A"], ["anatra", "🦆", "A"], ["arcobaleno", "🌈", "A"], ["ananas", "🍍", "A"],
  ["anguria", "🍉", "A"], ["aquila", "🦅", "A"], ["ancora", "⚓", "A"], ["arancia", "🍊", "A"], ["anello", "💍", "A"],
  ["elefante", "🐘", "E"], ["erba", "🌱", "E"], ["elicottero", "🚁", "E"],
  ["isola", "🏝️", "I"], ["insalata", "🥗", "I"],
  ["orso", "🐻", "O"], ["occhio", "👁️", "O"], ["orologio", "⏰", "O"], ["ombrello", "☂️", "O"], ["orecchio", "👂", "O"],
  ["occhiali", "👓", "O"], ["osso", "🦴", "O"], ["onda", "🌊", "O"],
  ["uva", "🍇", "U"], ["uovo", "🥚", "U"], ["uccello", "🐦", "U"], ["unicorno", "🦄", "U"], ["uno", "1️⃣", "U"],
];
const vowelStartQs: Q[] = vowelStarts.map(([w, e, v]) => q(`Con quale vocale inizia «${w}»?`, v, VOWELS, e));

/** Consonante iniziale: [parola, disegno]. Solo suoni "duri" e chiari. */
const letterStarts: Pair[] = [
  ["mela", "🍎"], ["pane", "🍞"], ["sole", "☀️"], ["luna", "🌙"], ["topo", "🐭"], ["cane", "🐶"], ["gatto", "🐱"], ["rana", "🐸"],
  ["nave", "🚢"], ["fiore", "🌸"], ["banana", "🍌"], ["dado", "🎲"], ["vaso", "🏺"], ["zebra", "🦓"], ["pizza", "🍕"], ["mucca", "🐮"],
  ["leone", "🦁"], ["pesce", "🐟"], ["torta", "🍰"], ["casa", "🏠"], ["sedia", "🪑"], ["farfalla", "🦋"], ["balena", "🐳"], ["nuvola", "☁️"],
  ["robot", "🤖"], ["valigia", "🧳"], ["delfino", "🐬"], ["zaino", "🎒"], ["gufo", "🦉"], ["tamburo", "🥁"], ["fungo", "🍄"], ["limone", "🍋"],
  ["moto", "🏍️"], ["vulcano", "🌋"], ["dinosauro", "🦖"], ["zucca", "🎃"],
];
const letterStartQs: Q[] = letterStarts.map(([w, e]) => q(`Con che lettera inizia «${w}»?`, w[0].toUpperCase(), CONSONANTS, e));

/** Stesso inizio: [parola, due parole dette nella consegna (con il disegno), quale delle due inizia allo stesso modo]. */
const sameStart: [string, [string, string], [string, string], number][] = [
  ["cane", ["casa", "🏠"], ["luna", "🌙"], 0], ["palla", ["sole", "☀️"], ["pane", "🍞"], 1],
  ["mano", ["matita", "✏️"], ["topo", "🐭"], 0], ["luna", ["fiore", "🌸"], ["lupo", "🐺"], 1],
  ["topo", ["torta", "🍰"], ["nave", "🚢"], 0], ["sedia", ["gatto", "🐱"], ["serpente", "🐍"], 1],
  ["foto", ["formica", "🐜"], ["mela", "🍎"], 0], ["banana", ["cane", "🐶"], ["balena", "🐳"], 1],
  ["pera", ["pesce", "🐟"], ["luna", "🌙"], 0], ["rana", ["sole", "☀️"], ["razzo", "🚀"], 1],
  ["naso", ["nave", "🚢"], ["libro", "📖"], 0], ["gatto", ["pera", "🍐"], ["gallina", "🐔"], 1],
  ["leone", ["letto", "🛏️"], ["casa", "🏠"], 0], ["tavolo", ["mela", "🍎"], ["tartaruga", "🐢"], 1],
  ["pizza", ["pinguino", "🐧"], ["treno", "🚂"], 0], ["corona", ["fiore", "🌸"], ["coccodrillo", "🐊"], 1],
  ["dito", ["dinosauro", "🦖"], ["pane", "🍞"], 0], ["vaso", ["luna", "🌙"], ["valigia", "🧳"], 1],
  ["telefono", ["televisione", "📺"], ["gatto", "🐱"], 0], ["biscotto", ["sole", "☀️"], ["bicicletta", "🚲"], 1],
  ["moto", ["montagna", "⛰️"], ["cane", "🐶"], 0], ["carota", ["topo", "🐭"], ["castello", "🏰"], 1],
  ["giraffa", ["girasole", "🌻"], ["pane", "🍞"], 0], ["candela", ["luna", "🌙"], ["cavallo", "🐴"], 1],
];
const sameStartQs: Q[] = sameStart.map(([w, a, b, right]) =>
  q(`Quale parola inizia come «${w}»: «${a[0]}» o «${b[0]}»?`, right === 0 ? a[1] : b[1], [right === 0 ? b[1] : a[1]]),
);

const infanzia: Skill[] = [
  skill(
    meta("it-inf-ascolta-tocca", ["pre3", "pre4", "pre5"], 1, "👆", "Ascolta e tocca", "Listen and tap"),
    quizBank((ctx) => (ctx.grade === "pre3" ? touchEasy : touchAll)),
  ),
  skill(
    meta("it-inf-versi", ["pre3", "pre4", "pre5"], 2, "🐮", "Chi fa così?", "Who makes this sound?"),
    quizBank((ctx) => (ctx.grade === "pre5" ? [...soundQs, ...soundVerbQs] : soundQs)),
  ),
  skill(
    meta("it-inf-gruppi", ["pre3", "pre4", "pre5"], 3, "🧺", "Ogni cosa al suo posto", "Everything in its place"),
    sortBank(groupBins, groupItems, {
      prompt: { it: "Metti ogni cosa nel cestino giusto", en: "Put each thing in the right basket" },
      ask: () => "Che cos'è? Scegli il gruppo giusto",
    }),
  ),
  skill(meta("it-inf-intruso", ["pre3", "pre4", "pre5"], 4, "🔍", "Trova l'intruso", "Odd one out"), quizBank(oddOnes)),
  skill(meta("it-inf-a-cosa-serve", ["pre3", "pre4", "pre5"], 5, "🔑", "A che cosa serve?", "What is it for?"), quizBank(usedFor)),
  skill(meta("it-inf-lunga-corta", ["pre4", "pre5"], 6, "📏", "Parola lunga o corta?", "Long word or short word?"), quizBank(shortLongQs)),
  skill(
    meta("it-inf-sillabe", ["pre4", "pre5"], 7, "👏", "Batti le sillabe", "Clap the syllables"),
    quizBank((ctx) => (ctx.grade === "pre4" ? clapEasy : clapAll)),
  ),
  skill(meta("it-inf-rime", ["pre4", "pre5"], 8, "🎵", "Le rime", "Rhymes"), quizBank(rhymeQs)),
  skill(meta("it-inf-vocali", ["pre4", "pre5"], 9, "🅰️", "Inizia con una vocale", "Starts with a vowel"), quizBank(vowelStartQs)),
  skill(meta("it-inf-iniziale", ["pre5"], 9, "🔤", "Con che lettera inizia?", "First letter"), quizBank(letterStartQs)),
  skill(meta("it-inf-stesso-inizio", ["pre5"], 10, "👂", "Inizia come…", "Starts like…"), quizBank(sameStartQs)),
];

// =============================================================================================
// CLASSE 1ª — lettere, sillabe, prime parole e prime frasi (parole in STAMPATO MAIUSCOLO)
// =============================================================================================

const letterBins = ["Vocale", "Consonante"];
const letterKinds: Sorted[] = [
  ...["A", "E", "I", "O", "U", "a", "e", "i", "o", "u"].map((l): Sorted => [l, 0]),
  ...["B", "C", "D", "F", "G", "L", "M", "N", "P", "R", "S", "T", "V", "Z", "b", "d", "f", "g", "m", "n", "p", "r", "s", "t"].map((l): Sorted => [l, 1]),
];

/** La vocale che manca: [disegno, parola con il buco, vocale]. Il disegno dice qual è la parola. */
const missingVowel: [string, string, string][] = [
  ["🐶", "C_NE", "A"], ["🌙", "L_NA", "U"], ["☀️", "S_LE", "O"], ["🍎", "M_LA", "E"], ["🐭", "T_PO", "O"], ["🍐", "P_RA", "E"],
  ["🚢", "N_VE", "A"], ["🐸", "R_NA", "A"], ["🍞", "P_NE", "A"], ["🏠", "CAS_", "A"], ["🐱", "GATT_", "O"], ["📖", "L_BRO", "I"],
  ["🐟", "P_SCE", "E"], ["🍇", "_VA", "U"], ["🐝", "_PE", "A"], ["🐻", "_RSO", "O"], ["🌸", "FI_RE", "O"], ["⭐", "ST_LLA", "E"],
  ["🚂", "TR_NO", "E"], ["🍕", "P_ZZA", "I"], ["🐮", "M_CCA", "U"], ["⚽", "P_LLA", "A"], ["🍰", "T_RTA", "O"], ["👃", "N_SO", "A"],
  ["✋", "M_NO", "A"], ["🦷", "D_NTE", "E"], ["🛏️", "L_TTO", "E"], ["🍋", "LIM_NE", "O"], ["🎲", "D_DO", "A"], ["🐺", "L_PO", "U"],
  ["🥛", "L_TTE", "A"], ["🌊", "M_RE", "A"], ["🪑", "S_DIA", "E"], ["🚪", "P_RTA", "O"], ["🦁", "LE_NE", "O"], ["🍄", "F_NGO", "U"],
];
const missingVowelQs: Q[] = missingVowel.map(([e, w, v]) => q("Quale vocale manca?", v, VOWELS, `${e} ${w}`));

/** Sillabe dirette: [disegno, parola, prima sillaba]. Ogni sillaba compare una volta sola. */
const firstSyllables: [string, string, string][] = [
  ["✋", "mano", "MA"], ["🍎", "mela", "ME"], ["🏍️", "moto", "MO"], ["🧱", "muro", "MU"],
  ["🦁", "leone", "LE"], ["🍋", "limone", "LI"], ["🌙", "luna", "LU"],
  ["🧂", "sale", "SA"], ["🪑", "sedia", "SE"], ["🧜‍♀️", "sirena", "SI"], ["☀️", "sole", "SO"],
  ["📱", "telefono", "TE"], ["🐯", "tigre", "TI"], ["🐭", "topo", "TO"], ["🌷", "tulipano", "TU"],
  ["🍞", "pane", "PA"], ["🍐", "pera", "PE"], ["🔋", "pila", "PI"], ["🍅", "pomodoro", "PO"],
  ["🚢", "nave", "NA"], ["❄️", "neve", "NE"], ["9️⃣", "nove", "NO"], ["☁️", "nuvola", "NU"],
  ["🐸", "rana", "RA"], ["🎁", "regalo", "RE"], ["🍚", "riso", "RI"], ["🤖", "robot", "RO"],
  ["🧚", "fata", "FA"], ["🧵", "filo", "FI"], ["📷", "foto", "FO"],
  ["🎲", "dado", "DA"], ["🦖", "dinosauro", "DI"], ["2️⃣", "due", "DU"],
  ["🏺", "vaso", "VA"], ["⛵", "vela", "VE"], ["🍌", "banana", "BA"], ["🚲", "bici", "BI"],
  ["🐶", "cane", "CA"], ["👑", "corona", "CO"], ["🧊", "cubo", "CU"], ["🦉", "gufo", "GU"],
];
const firstSyllableQs: Q[] = firstSyllables.map(([e, w, s]) => q(`Con quale sillaba inizia «${w}»?`, s, VOWELS.map((v) => s[0] + v), e));
const firstSyllablePairs: Pair[] = firstSyllables.map(([e, , s]) => [s, e]);

const twoSyllables: Word[] = [
  ["ca-ne", "🐶"], ["ca-sa", "🏠"], ["me-la", "🍎"], ["lu-na", "🌙"], ["so-le", "☀️"], ["pa-ne", "🍞"], ["ra-na", "🐸"], ["na-ve", "🚢"],
  ["to-po", "🐭"], ["pe-ra", "🍐"], ["ma-no", "✋"], ["na-so", "👃"], ["da-do", "🎲"], ["ne-ve", "❄️"], ["ma-re", "🌊"], ["lu-po", "🐺"],
  ["gu-fo", "🦉"], ["mo-to", "🏍️"], ["ri-so", "🍚"], ["sa-le", "🧂"], ["ve-la", "⛵"], ["va-so", "🏺"], ["fa-ta", "🧚"], ["pi-la", "🔋"],
  ["mu-ro", "🧱"], ["no-ve", "9️⃣"], ["ro-sa", "🌹"], ["pi-no", "🌲"], ["ma-go", "🧙"], ["fo-to", "📷"], ["a-pe", "🐝"], ["u-va", "🍇"],
  ["ti-gre", "🐯"], ["li-bro", "📖"], ["tre-no", "🚂"], ["fio-re", "🌸"], ["pie-de", "🦶"], ["uo-vo", "🥚"], ["ze-bra", "🦓"], ["ca-pra", "🐐"],
  ["gat-to", "🐱"], ["pal-la", "⚽"], ["tor-ta", "🍰"], ["por-ta", "🚪"], ["pon-te", "🌉"], ["den-te", "🦷"], ["pe-sce", "🐟"], ["pan-da", "🐼"],
  ["fun-go", "🍄"], ["or-so", "🐻"], ["piz-za", "🍕"], ["muc-ca", "🐮"], ["let-to", "🛏️"], ["lat-te", "🥛"], ["stel-la", "⭐"], ["scar-pa", "👟"],
  ["cuo-re", "❤️"], ["chia-ve", "🔑"],
];

const threeSyllables: Word[] = [
  ["li-mo-ne", "🍋"], ["ca-ro-ta", "🥕"], ["ma-ti-ta", "✏️"], ["ge-la-to", "🍦"],
  ["ba-le-na", "🐳"], ["lu-ma-ca", "🐌"], ["nu-vo-la", "☁️"], ["re-ga-lo", "🎁"], ["co-ro-na", "👑"], ["si-re-na", "🧜‍♀️"],
  ["di-va-no", "🛋️"], ["sa-po-ne", "🧼"], ["me-lo-ne", "🍈"], ["i-so-la", "🏝️"], ["vul-ca-no", "🌋"], ["ca-val-lo", "🐴"],
  ["ca-stel-lo", "🏰"], ["gi-raf-fa", "🦒"], ["far-fal-la", "🦋"], ["pin-gui-no", "🐧"], ["tam-bu-ro", "🥁"], ["can-de-la", "🕯️"],
  ["gal-li-na", "🐔"], ["for-mi-ca", "🐜"], ["co-ni-glio", "🐰"], ["chi-tar-ra", "🎸"], ["om-brel-lo", "☂️"], ["cap-pel-lo", "🎩"],
  ["a-nel-lo", "💍"], ["al-be-ro", "🌳"], ["a-na-tra", "🦆"], ["fra-go-la", "🍓"], ["bi-scot-to", "🍪"], ["ser-pen-te", "🐍"],
  ["del-fi-no", "🐬"], ["o-rec-chio", "👂"], ["mon-ta-gna", "⛰️"], ["a-ran-cia", "🍊"], ["for-mag-gio", "🧀"], ["oc-chia-li", "👓"],
  ["can-gu-ro", "🦘"], ["au-to-bus", "🚌"],
];

const longWords: Word[] = [
  ["te-le-fo-no", "📱"], ["e-le-fan-te", "🐘"], ["tar-ta-ru-ga", "🐢"], ["po-mo-do-ro", "🍅"], ["coc-co-dril-lo", "🐊"],
  ["di-no-sau-ro", "🦖"], ["bi-ci-clet-ta", "🚲"], ["coc-ci-nel-la", "🐞"], ["ca-ra-mel-la", "🍬"], ["pap-pa-gal-lo", "🦜"],
  ["cioc-co-la-to", "🍫"], ["mar-ghe-ri-ta", "🌼"], ["gi-ra-so-le", "🌻"], ["se-ma-fo-ro", "🚦"],
  ["tu-li-pa-no", "🌷"], ["pal-lon-ci-no", "🎈"], ["a-stro-na-ve", "🛸"], ["am-bu-lan-za", "🚑"], ["sco-iat-to-lo", "🐿️"],
  ["in-sa-la-ta", "🥗"], ["pa-ta-ti-ne", "🍟"], ["tem-po-ra-le", "⛈️"], ["e-li-cot-te-ro", "🚁"], ["ar-co-ba-le-no", "🌈"],
  ["ri-no-ce-ron-te", "🦏"], ["te-le-vi-sio-ne", "📺"],
];

/** Prima e ultima lettera: [parola, disegno]. */
const firstLastWords: Pair[] = [
  ["mela", "🍎"], ["pane", "🍞"], ["sole", "☀️"], ["luna", "🌙"], ["topo", "🐭"], ["cane", "🐶"], ["gatto", "🐱"], ["rana", "🐸"],
  ["nave", "🚢"], ["fiore", "🌸"], ["banana", "🍌"], ["dado", "🎲"], ["vaso", "🏺"], ["zebra", "🦓"], ["pizza", "🍕"], ["leone", "🦁"],
  ["pesce", "🐟"], ["torta", "🍰"], ["casa", "🏠"], ["sedia", "🪑"], ["farfalla", "🦋"], ["balena", "🐳"], ["nuvola", "☁️"], ["albero", "🌳"],
  ["orso", "🐻"], ["uva", "🍇"], ["elefante", "🐘"], ["isola", "🏝️"], ["tigre", "🐯"], ["limone", "🍋"], ["dente", "🦷"], ["libro", "📖"],
  ["treno", "🚂"], ["fungo", "🍄"], ["mucca", "🐮"], ["gufo", "🦉"],
];
const firstLastQs: Q[] = firstLastWords.flatMap(([w, e]) => [
  q(`Con che lettera inizia «${w}»?`, w[0].toUpperCase(), [...VOWELS, ...CONSONANTS], e),
  q(`Con che lettera finisce «${w}»?`, w[w.length - 1].toUpperCase(), VOWELS, e),
]);

const letterCase: Pair[] = [
  ["A", "a"], ["B", "b"], ["C", "c"], ["D", "d"], ["E", "e"], ["F", "f"], ["G", "g"], ["H", "h"], ["I", "i"], ["L", "l"], ["M", "m"],
  ["N", "n"], ["O", "o"], ["P", "p"], ["Q", "q"], ["R", "r"], ["S", "s"], ["T", "t"], ["U", "u"], ["V", "v"], ["Z", "z"],
];

/** Suoni che si somigliano (F/V, D/T, P/B, C/G, S/Z, L/R, M/N): [disegno, parola giusta, parola sbagliata]. */
const similarSounds: [string, string, string][] = [
  ["🔥", "FUOCO", "VUOCO"], ["🏺", "VASO", "FASO"], ["⛵", "VELA", "FELA"], ["🧚", "FATA", "VATA"], ["🧵", "FILO", "VILO"],
  ["🍄", "FUNGO", "VUNGO"], ["🌋", "VULCANO", "FULCANO"], ["🧳", "VALIGIA", "FALIGIA"], ["🦋", "FARFALLA", "VARFALLA"],
  ["🌸", "FIORE", "VIORE"], ["🎻", "VIOLINO", "FIOLINO"],
  ["🎲", "DADO", "TADO"], ["🦷", "DENTE", "TENTE"], ["🍰", "TORTA", "DORTA"], ["🐬", "DELFINO", "TELFINO"], ["🥁", "TAMBURO", "DAMBURO"],
  ["🐢", "TARTARUGA", "DARTARUGA"], ["🦖", "DINOSAURO", "TINOSAURO"], ["🐭", "TOPO", "TOBO"],
  ["🍞", "PANE", "BANE"], ["🍌", "BANANA", "PANANA"], ["🍐", "PERA", "BERA"], ["🐳", "BALENA", "PALENA"], ["🐧", "PINGUINO", "BINGUINO"],
  ["🚪", "PORTA", "BORTA"], ["🐟", "PESCE", "BESCE"],
  ["🐱", "GATTO", "CATTO"], ["🐶", "CANE", "GANE"], ["🦉", "GUFO", "CUFO"], ["🥕", "CAROTA", "GAROTA"], ["🐔", "GALLINA", "CALLINA"],
  ["👑", "CORONA", "GORONA"],
  ["🦓", "ZEBRA", "SEBRA"], ["☀️", "SOLE", "ZOLE"], ["🎒", "ZAINO", "SAINO"], ["🧂", "SALE", "ZALE"], ["🎃", "ZUCCA", "SUCCA"],
  ["🐍", "SERPENTE", "ZERPENTE"],
  ["🍋", "LIMONE", "RIMONE"], ["🦁", "LEONE", "REONE"], ["🤖", "ROBOT", "LOBOT"],
  ["🍎", "MELA", "NELA"], ["🚢", "NAVE", "MAVE"], ["☁️", "NUVOLA", "MUVOLA"], ["❄️", "NEVE", "MEVE"], ["🧱", "MURO", "NURO"],
];
const rightWordQs = (rows: readonly (readonly [string, string, string])[]): Q[] =>
  rows.map(([e, right, wrong]) => q("Quale parola è scritta giusta?", right, [wrong], e));

/** Leggi e trova: le parole più semplici, in maiuscolo, con il loro disegno. */
const readAndFind: Pair[] = [...twoSyllables, ...threeSyllables.slice(0, 12)].map(([w, e]): Pair => [w.replaceAll("-", "").toUpperCase(), e]);

/** Sillaba che manca: [disegno, parola con il buco, sillaba]. */
type Missing = readonly [emoji: string, word: string, answer: string];
const missingQs = (rows: readonly Missing[], forms: readonly string[]): Q[] =>
  rows.map(([e, w, a]) => q("Quale pezzo manca?", a, forms, `${e} ${w}`));

const cSounds: Missing[] = [
  ["🐶", "__NE", "CA"], ["🥕", "__ROTA", "CA"], ["🐴", "__VALLO", "CA"], ["🕯️", "__NDELA", "CA"], ["🎩", "__PPELLO", "CA"],
  ["🏰", "__STELLO", "CA"], ["🐫", "__MMELLO", "CA"],
  ["👑", "__RONA", "CO"], ["🐰", "__NIGLIO", "CO"], ["🐊", "__CCODRILLO", "CO"], ["🐞", "__CCINELLA", "CO"],
  ["🧊", "__BO", "CU"], ["❤️", "__ORE", "CU"], ["👨‍🍳", "__OCO", "CU"], ["🥄", "__CCHIAIO", "CU"],
  ["🧺", "__STINO", "CE"], ["🦌", "__RVO", "CE"], ["🩹", "__ROTTO", "CE"], ["💯", "__NTO", "CE"], ["⭕", "__RCHIO", "CE"],
  ["🍒", "__LIEGIA", "CI"], ["🧅", "__POLLA", "CI"], ["🎬", "__NEMA", "CI"], ["🦢", "__GNO", "CI"], ["🍫", "__OCCOLATO", "CI"],
  ["5️⃣", "__NQUE", "CI"], ["🚲", "BI__", "CI"], ["🏙️", "__TTÀ", "CI"], ["🐣", "PUL__NO", "CI"], ["💋", "BA__O", "CI"],
];
const cBins = ["C dura come CASA", "C dolce come CENA"];
const cWords: Sorted[] = [
  ["CANE", 0], ["CUORE", 0], ["CODA", 0], ["CASA", 0], ["CORDA", 0], ["CUBO", 0], ["CAVALLO", 0], ["COLORE", 0], ["CAROTA", 0],
  ["CONIGLIO", 0], ["CUOCO", 0], ["AMICO", 0], ["OCA", 0], ["BARCA", 0], ["MUCCA", 0],
  ["CENA", 1], ["CIBO", 1], ["CIELO", 1], ["CINEMA", 1], ["CESTINO", 1], ["CIPOLLA", 1], ["CERVO", 1], ["CIGNO", 1], ["CILIEGIA", 1],
  ["CEROTTO", 1], ["CENTO", 1], ["BACIO", 1], ["LUCE", 1], ["NOCE", 1], ["VOCE", 1], ["PULCINO", 1],
];

const gSounds: Missing[] = [
  ["🐱", "__TTO", "GA"], ["🐔", "__LLINA", "GA"], ["🐓", "__LLO", "GA"], ["🦵", "__MBA", "GA"], ["🦐", "__MBERO", "GA"],
  ["🦍", "__RILLA", "GO"], ["👗", "__NNA", "GO"], ["💧", "__CCIA", "GO"], ["🍄", "FUN__", "GO"], ["🐉", "DRA__", "GO"], ["🍝", "SU__", "GO"],
  ["🦉", "__FO", "GU"], ["🧤", "__ANTI", "GU"],
  ["🍦", "__LATO", "GE"], ["👫", "__MELLI", "GE"],
  ["🦒", "__RAFFA", "GI"], ["🌻", "__RASOLE", "GI"], ["🎠", "__OSTRA", "GI"], ["🧥", "__ACCA", "GI"], ["📰", "__ORNALE", "GI"],
  ["👸", "RE__NA", "GI"], ["📄", "PA__NA", "GI"], ["🟡", "__ALLO", "GI"],
];
const gBins = ["G dura come GATTO", "G dolce come GELO"];
const gWords: Sorted[] = [
  ["GATTO", 0], ["GUFO", 0], ["GOMMA", 0], ["GALLO", 0], ["GONNA", 0], ["GAMBA", 0], ["LAGO", 0], ["MAGO", 0], ["DRAGO", 0],
  ["SUGO", 0], ["FUNGO", 0], ["RIGA", 0],
  ["GELATO", 1], ["GIRAFFA", 1], ["GIOSTRA", 1], ["GIRO", 1], ["GENTE", 1], ["GESSO", 1], ["PAGINA", 1], ["REGINA", 1], ["MAGIA", 1],
  ["VIGILE", 1], ["GEMELLI", 1], ["GIACCA", 1],
];

const chSounds: Missing[] = [
  ["🔑", "__AVE", "CHI"], ["🎸", "__TARRA", "CHI"], ["🐌", "__OCCIOLA", "CHI"], ["👀", "OC__", "CHI"], ["👓", "OC__ALI", "CHI"],
  ["🚗", "MAC__NA", "CHI"], ["🎮", "GIO__", "CHI"], ["🥄", "CUC__AIO", "CHI"], ["📦📦", "PAC__", "CHI"], ["🔥🔥", "FUO__", "CHI"],
  ["🍴", "FOR__TTA", "CHE"], ["🎭", "MAS__RA", "CHE"], ["🎾", "RAC__TTA", "CHE"], ["⛵⛵", "BAR__", "CHE"], ["🐜🐜", "FORMI__", "CHE"],
  ["🎃🎃", "ZUC__", "CHE"], ["🐮🐮", "MUC__", "CHE"],
  ["🧅", "__POLLA", "CI"], ["🦢", "__GNO", "CI"], ["🎬", "__NEMA", "CI"], ["🐣", "PUL__NO", "CI"], ["💋", "BA__O", "CI"], ["🍒", "__LIEGIA", "CI"],
  ["🧺", "__STINO", "CE"], ["🦌", "__RVO", "CE"], ["🩹", "__ROTTO", "CE"], ["💯", "__NTO", "CE"],
];
const chBins = ["CI CE (dolce)", "CHI CHE (dura)"];
const chWords: Sorted[] = [
  ["CIPOLLA", 0], ["CENA", 0], ["CIELO", 0], ["CIGNO", 0], ["CINEMA", 0], ["CESTINO", 0], ["BACIO", 0], ["LUCE", 0], ["NOCE", 0],
  ["PULCINO", 0], ["CERVO", 0], ["DIECI", 0],
  ["CHIAVE", 1], ["CHITARRA", 1], ["OCCHI", 1], ["OCHE", 1], ["FORCHETTA", 1], ["MASCHERA", 1], ["MACCHINA", 1], ["AMICHE", 1],
  ["ZUCCHERO", 1], ["PANCHINA", 1], ["BARCHE", 1], ["CHIODO", 1],
];

const ghSounds: Missing[] = [
  ["🍄🍄", "FUN__", "GHI"], ["🧊", "__ACCIO", "GHI"], ["🐉🐉", "DRA__", "GHI"], ["💅", "UN__E", "GHI"],
  ["🍝", "SPA__TTI", "GHE"], ["🌼", "MAR__RITA", "GHE"], ["🐢🐢", "TARTARU__", "GHE"], ["🐆", "__PARDO", "GHE"], ["📏📏", "RI__", "GHE"],
  ["🌾🌾", "SPI__", "GHE"],
  ["🦒", "__RAFFA", "GI"], ["🎠", "__OSTRA", "GI"], ["🌻", "__RASOLE", "GI"], ["👸", "RE__NA", "GI"], ["📄", "PA__NA", "GI"],
  ["🧥", "__ACCA", "GI"], ["📰", "__ORNALE", "GI"],
  ["🍦", "__LATO", "GE"], ["👫", "__MELLI", "GE"],
];
const ghBins = ["GI GE (dolce)", "GHI GHE (dura)"];
const ghWords: Sorted[] = [
  ["GELATO", 0], ["GIRAFFA", 0], ["GIOSTRA", 0], ["GENTE", 0], ["GESSO", 0], ["PAGINA", 0], ["REGINA", 0], ["MAGIA", 0], ["GEMELLI", 0],
  ["GIACCA", 0],
  ["FUNGHI", 1], ["GHIACCIO", 1], ["GHIANDA", 1], ["DRAGHI", 1], ["LAGHI", 1], ["SPAGHETTI", 1], ["MARGHERITA", 1], ["TARTARUGHE", 1],
  ["GHEPARDO", 1], ["RIGHE", 1], ["SPIGHE", 1], ["GHIRO", 1],
];

/** Prime doppie: [disegno, parola giusta, parola sbagliata]. Nelle ultime righe la doppia NON ci vuole. */
const firstDoubles: [string, string, string][] = [
  ["🐱", "GATTO", "GATO"], ["⚽", "PALLA", "PALA"], ["🐮", "MUCCA", "MUCA"], ["🍕", "PIZZA", "PIZA"], ["⭐", "STELLA", "STELA"],
  ["🛏️", "LETTO", "LETO"], ["🥛", "LATTE", "LATE"], ["👵", "NONNA", "NONA"], ["🦋", "FARFALLA", "FARFALA"], ["🦒", "GIRAFFA", "GIRAFA"],
  ["🐴", "CAVALLO", "CAVALO"], ["🎩", "CAPPELLO", "CAPELLO"], ["🏰", "CASTELLO", "CASTELO"], ["☂️", "OMBRELLO", "OMBRELO"],
  ["🍪", "BISCOTTO", "BISCOTO"], ["👓", "OCCHIALI", "OCHIALI"], ["🚗", "MACCHINA", "MACHINA"], ["🎃", "ZUCCA", "ZUCA"],
  ["☕", "TAZZA", "TAZA"], ["🧀", "FORMAGGIO", "FORMAGIO"], ["🐦", "UCCELLO", "UCELLO"], ["💍", "ANELLO", "ANELO"],
  ["🖊️", "PENNA", "PENA"], ["🥄", "CUCCHIAIO", "CUCHIAIO"], ["🐞", "COCCINELLA", "COCINELA"], ["🎈", "PALLONCINO", "PALONCINO"],
  ["🐶", "CANE", "CANNE"], ["🏠", "CASA", "CASSA"], ["🌹", "ROSA", "ROSSA"], ["🍎", "MELA", "MELLA"], ["🌊", "MARE", "MARRE"],
  ["☀️", "SOLE", "SOLLE"], ["🐭", "TOPO", "TOPPO"], ["🍐", "PERA", "PERRA"], ["🚢", "NAVE", "NAVVE"], ["🎲", "DADO", "DADDO"],
  ["🍋", "LIMONE", "LIMMONE"], ["🥕", "CAROTA", "CAROTTA"], ["🍌", "BANANA", "BANNANA"], ["🐳", "BALENA", "BALLENA"],
  ["✏️", "MATITA", "MATTITA"], ["🍦", "GELATO", "GELLATO"],
];
const doubleBins = ["Con la doppia", "Senza doppia"];
const doubleWords: Sorted[] = [
  ["GATTO", 0], ["PALLA", 0], ["MUCCA", 0], ["PIZZA", 0], ["STELLA", 0], ["LETTO", 0], ["LATTE", 0], ["NONNO", 0], ["PENNA", 0],
  ["TAZZA", 0], ["ZUCCA", 0], ["POLLO", 0],
  ["CANE", 1], ["CASA", 1], ["MELA", 1], ["SOLE", 1], ["TOPO", 1], ["PERA", 1], ["NAVE", 1], ["DADO", 1], ["LUNA", 1], ["RANA", 1],
  ["PANE", 1], ["FOTO", 1],
];

/** Articoli: [articolo giusto, nomi, articoli sbagliati]. */
const articlesG1: [string, string[], string[]][] = [
  ["il", ["gatto", "cane", "sole", "libro", "treno", "fiore", "pane", "mare", "letto", "naso"], ["lo", "la", "i"]],
  ["lo", ["zaino", "gnomo", "squalo", "scoiattolo", "specchio", "zucchero", "stivale", "zio", "struzzo", "scivolo"], ["il", "la", "gli"]],
  ["la", ["mela", "luna", "casa", "rana", "torta", "nave", "palla", "stella", "mucca", "scuola"], ["il", "lo", "le"]],
  ["i", ["gatti", "cani", "libri", "fiori", "treni", "pesci", "biscotti", "palloni", "topi", "denti"], ["il", "gli", "le"]],
  ["gli", ["zaini", "gnomi", "squali", "scoiattoli", "stivali", "zii", "alberi", "amici", "orsi", "uccelli"], ["i", "le", "lo"]],
  ["le", ["mele", "rane", "stelle", "case", "torte", "farfalle", "scarpe", "mani", "navi", "amiche"], ["la", "i", "gli"]],
];
const articleGapsG1: Gap[] = articlesG1.flatMap(([art, nouns, wrong]) => nouns.map((n) => gap(`___ ${n}`, art, ...wrong)));
const articleSortG1: Sorted[] = articlesG1.slice(0, 3).flatMap(([, nouns], bin) => nouns.map((n): Sorted => [n, bin]));

const sentencesG1: Seq[] = [
  "Il gatto dorme.", "La rana salta.", "Il sole splende.", "Il cane abbaia.", "La luna brilla.", "Il treno parte.",
  "La nonna legge.", "Il gallo canta.", "La farfalla vola.", "Il leone ruggisce.", "Le api volano.", "I bambini giocano.",
  "Gli uccelli cantano.", "Il pulcino pigola.", "Luca beve il latte.", "Sara mangia la mela.", "Il pesce nuota veloce.",
  "La mucca mangia l'erba.", "Anna ha un gatto.", "Il nonno guida l'auto.", "Marco lancia la palla.", "Il topo cerca la tana.",
  "La gallina fa l'uovo.", "Il vento soffia forte.", "Paolo apre la porta.", "Elena scrive una lettera.", "Il fiore è rosso.",
  "La neve è bianca.", "Il mare è blu.", "Gino ha una bici.", "Mia beve il succo.", "La torta è buona.", "Lo zaino è pesante.",
  "Piero mangia la pizza.", "Il lupo ulula forte.", "Dora lava i piatti.",
].map(phrase);

const nameBins = ["Persona", "Animale", "Cosa"];
const nameKinds: Sorted[] = [
  ["nonna", 0], ["maestro", 0], ["bambina", 0], ["dottoressa", 0], ["pompiere", 0], ["cuoca", 0], ["vigile", 0], ["zio", 0],
  ["mamma", 0], ["papà", 0], ["pittore", 0], ["amica", 0],
  ["gatto", 1], ["cane", 1], ["rana", 1], ["mucca", 1], ["leone", 1], ["farfalla", 1], ["pesce", 1], ["topo", 1], ["gallina", 1],
  ["cavallo", 1], ["lupo", 1], ["ape", 1],
  ["tavolo", 2], ["sedia", 2], ["libro", 2], ["matita", 2], ["palla", 2], ["zaino", 2], ["casa", 2], ["treno", 2], ["letto", 2],
  ["porta", 2], ["scarpa", 2], ["orologio", 2],
];

const singularPlural: Pair[] = [
  ["gatto", "gatti"], ["cane", "cani"], ["mela", "mele"], ["libro", "libri"], ["casa", "case"], ["fiore", "fiori"], ["stella", "stelle"],
  ["treno", "treni"], ["rana", "rane"], ["topo", "topi"], ["palla", "palle"], ["pesce", "pesci"], ["nave", "navi"], ["letto", "letti"],
  ["torta", "torte"], ["dente", "denti"], ["sedia", "sedie"], ["albero", "alberi"], ["porta", "porte"], ["lupo", "lupi"],
  ["matita", "matite"], ["bambino", "bambini"], ["farfalla", "farfalle"], ["leone", "leoni"],
];
const pluralQsG1: Q[] = singularPlural.map(([s, p]) => q(`Uno: «${s}». Tanti: …`, p, ["a", "e", "i", "o"].map((v) => s.slice(0, -1) + v)));
const oneManyBins = ["Uno solo", "Tanti"];
const oneMany: Sorted[] = [
  ["il gatto", 0], ["i gatti", 1], ["la mela", 0], ["le mele", 1], ["il libro", 0], ["i libri", 1], ["la casa", 0], ["le case", 1],
  ["il fiore", 0], ["i fiori", 1], ["la stella", 0], ["le stelle", 1], ["il treno", 0], ["i treni", 1], ["la rana", 0], ["le rane", 1],
  ["il topo", 0], ["i topi", 1], ["la nave", 0], ["le navi", 1], ["lo zaino", 0], ["gli zaini", 1], ["l'albero", 0], ["gli alberi", 1],
];

const SORT_WORDS = { it: "Metti ogni parola nel cestino giusto", en: "Put each word in the right basket" };
const ORDER_WORDS = { it: "Metti in ordine le parole e forma la frase", en: "Put the words in order to make a sentence" };

const prima: Skill[] = [
  skill(
    meta("it-vocali-consonanti", ["g1"], 1, "🔤", "Vocali e consonanti", "Vowels and consonants"),
    sortBank(letterBins, letterKinds, {
      prompt: { it: "Vocale o consonante? Metti ogni lettera nel cestino giusto", en: "Vowel or consonant?" },
      ask: (t) => `La lettera «${t}» è una…`,
    }),
  ),
  skill(meta("it-vocale-mancante", ["g1"], 1, "🕳️", "La vocale che manca", "The missing vowel"), quizBank(missingVowelQs)),
  skill(
    meta("it-sillabe-dirette", ["g1"], 2, "🧩", "Le sillabe: MA ME MI MO MU", "Syllables: MA ME MI MO MU"),
    quizBank(firstSyllableQs),
    pairBank(firstSyllablePairs),
  ),
  skill(meta("it-lettera-iniziale-finale", ["g1"], 2, "🔠", "Prima e ultima lettera", "First and last letter"), quizBank(firstLastQs)),
  skill(meta("it-parole-due-sillabe", ["g1"], 3, "✌️", "Parole di due sillabe", "Two-syllable words"), syllableBank(twoSyllables)),
  skill(
    meta("it-maiuscolo-minuscolo", ["g1"], 3, "🔡", "Maiuscolo e minuscolo", "Capital and small letters"),
    pairBank(letterCase, { ask: () => "Trova la stessa lettera scritta in minuscolo" }),
  ),
  skill(meta("it-suoni-simili", ["g1"], 4, "👂", "Suoni che si somigliano", "Similar sounds"), quizBank(rightWordQs(similarSounds))),
  skill(
    meta("it-leggi-e-trova", ["g1"], 4, "📖", "Leggi e trova", "Read and find"),
    pairBank(readAndFind, { ask: () => "Leggi la parola e tocca il disegno giusto" }),
  ),
  skill(meta("it-parole-tre-sillabe", ["g1"], 5, "🧱", "Parole di tre sillabe", "Three-syllable words"), syllableBank(threeSyllables)),
  skill(
    meta("it-c-dura-dolce", ["g1"], 5, "🐶", "CA CO CU, CI CE", "Hard and soft C"),
    quizBank(missingQs(cSounds, ["CA", "CO", "CU", "CI", "CE"])),
    sortBank(cBins, cWords, { prompt: { it: "Leggi ad alta voce: la C è dura o dolce?", en: "Hard C or soft C?" } }),
  ),
  skill(
    meta("it-g-dura-dolce", ["g1"], 6, "🐱", "GA GO GU, GI GE", "Hard and soft G"),
    quizBank(missingQs(gSounds, ["GA", "GO", "GU", "GI", "GE"])),
    sortBank(gBins, gWords, { prompt: { it: "Leggi ad alta voce: la G è dura o dolce?", en: "Hard G or soft G?" } }),
  ),
  skill(
    meta("it-chi-che", ["g1"], 6, "🔑", "CHI e CHE", "CHI and CHE"),
    quizBank(missingQs(chSounds, ["CHI", "CHE", "CI", "CE"])),
    sortBank(chBins, chWords, { prompt: { it: "Suono dolce o suono duro? Leggi e scegli il cestino", en: "Soft or hard sound?" } }),
  ),
  skill(
    meta("it-ghi-ghe", ["g1"], 7, "🍄", "GHI e GHE", "GHI and GHE"),
    quizBank(missingQs(ghSounds, ["GHI", "GHE", "GI", "GE"])),
    sortBank(ghBins, ghWords, { prompt: { it: "Suono dolce o suono duro? Leggi e scegli il cestino", en: "Soft or hard sound?" } }),
  ),
  skill(
    meta("it-prime-doppie", ["g1"], 7, "✌️", "Le prime doppie", "First double letters"),
    quizBank(rightWordQs(firstDoubles)),
    sortBank(doubleBins, doubleWords, { prompt: { it: "C'è una lettera doppia? Metti ogni parola nel cestino giusto", en: "Is there a double letter?" } }),
  ),
  skill(meta("it-parole-lunghe", ["g1"], 8, "🐊", "Parole lunghe", "Long words"), syllableBank(longWords)),
  skill(
    meta("it-articoli-prima", ["g1"], 8, "🏷️", "IL, LO, LA, I, GLI, LE", "The articles"),
    gapBank(articleGapsG1, { it: "Quale articolo ci vuole?", en: "Which article is right?" }),
    sortBank(["IL", "LO", "LA"], articleSortG1, { prompt: { it: "IL, LO oppure LA? Metti ogni nome nel cestino giusto", en: "IL, LO or LA?" } }),
  ),
  skill(meta("it-frasi-prima", ["g1"], 9, "🧩", "Riordina la frase", "Put the sentence in order"), seqBank(sentencesG1, ORDER_WORDS)),
  skill(
    meta("it-nomi-prima", ["g1"], 9, "🧒", "Persona, animale o cosa?", "Person, animal or thing?"),
    sortBank(nameBins, nameKinds, { prompt: SORT_WORDS, ask: (t) => `Che cosa indica il nome «${t}»?` }),
  ),
  skill(
    meta("it-uno-tanti", ["g1"], 10, "👥", "Uno o tanti?", "One or many?"),
    quizBank(pluralQsG1),
    pairBank(singularPlural),
    sortBank(oneManyBins, oneMany, { prompt: { it: "Uno solo o tanti? Metti ogni parola nel cestino giusto", en: "One or many?" } }),
  ),
];

// =============================================================================================
// CLASSE 2ª — ortografia, prime parti del discorso, la frase
// =============================================================================================

type Choice2 = readonly [s: string, a: string];
/** Parole con il buco per i cestini: "ra___o" diventa "ra…o", da mettere nel cestino del pezzo che manca. */
const holes = (forms: readonly string[], rows: readonly Choice2[]): Sorted[] =>
  rows.map(([s, a]): Sorted => [s.replace("___", "…"), forms.indexOf(a)]);
const COMPLETE = { it: "Completa la parola", en: "Complete the word" };
const WHICH_WORD = { it: "Quale parola va al posto dei trattini?", en: "Which word is missing?" };

// --- Suoni difficili --------------------------------------------------------------------------

const gnForms = ["gn", "ni", "gni"];
const gnWords: Choice2[] = [
  ["ra___o", "gn"], ["___omo", "gn"], ["ba___o", "gn"], ["ci___o", "gn"], ["lava___a", "gn"], ["monta___a", "gn"], ["casta___a", "gn"],
  ["pi___a", "gn"], ["si___ore", "gn"], ["a___ello", "gn"], ["spu___a", "gn"], ["so___o", "gn"], ["le___o", "gn"], ["pu___o", "gn"],
  ["pru___a", "gn"], ["cico___a", "gn"], ["lasa___e", "gn"], ["sta___o", "gn"], ["dise___o", "gn"], ["compa___o", "gn"],
  ["inse___ante", "gn"], ["fale___ame", "gn"], ["ca___olino", "gn"], ["ra___atela", "gn"],
  ["pa___ere", "ni"], ["___ente", "ni"], ["mi___era", "ni"], ["cri___era", "ni"], ["ge___o", "ni"], ["gera___o", "ni"],
  ["giardi___ere", "ni"], ["matrimo___o", "ni"], ["riu___one", "ni"], ["opi___one", "ni"], ["u___one", "ni"], ["cerimo___a", "ni"],
  ["colo___a", "ni"], ["Anto___o", "ni"],
];

const gliForms = ["gli", "li"];
const gliWords: Choice2[] = [
  ["fo___a", "gli"], ["a___o", "gli"], ["coni___o", "gli"], ["fami___a", "gli"], ["botti___a", "gli"], ["conchi___a", "gli"],
  ["sve___a", "gli"], ["tova___a", "gli"], ["fi___o", "gli"], ["gi___o", "gli"], ["pa___a", "gli"], ["lu___o", "gli"], ["mo___e", "gli"],
  ["me___o", "gli"], ["bi___etto", "gli"], ["ma___one", "gli"], ["venta___o", "gli"], ["pa___accio", "gli"], ["bersa___o", "gli"],
  ["meda___a", "gli"], ["portafo___o", "gli"], ["quadrifo___o", "gli"], ["germo___o", "gli"], ["ta___are", "gli"], ["sba___o", "gli"],
  ["consi___o", "gli"],
  ["o___o", "li"], ["Ita___a", "li"], ["Giu___a", "li"], ["mi___one", "li"], ["petro___o", "li"], ["cava___ere", "li"], ["ve___ero", "li"],
  ["cande___ere", "li"], ["gioco___ere", "li"], ["Sici___a", "li"], ["Emi___a", "li"], ["da___a", "li"], ["ci___egia", "li"],
  ["a___ante", "li"], ["sa___era", "li"], ["ita___ano", "li"],
];

const sciForms = ["sci", "sce", "schi", "sche"];
const sciWords: Choice2[] = [
  ["___arpa", "sci"], ["___mmia", "sci"], ["___volo", "sci"], ["___roppo", "sci"], ["a___ugamano", "sci"], ["u___ta", "sci"],
  ["cu___no", "sci"], ["pi___na", "sci"], ["bi___a", "sci"], ["fa___a", "sci"], ["pro___utto", "sci"], ["gu___o", "sci"], ["li___o", "sci"],
  ["___na", "sce"], ["___riffo", "sce"], ["a___nsore", "sce"], ["___lta", "sce"], ["ru___llo", "sce"], ["il pe___ rosso", "sce"],
  ["cre___re", "sce"], ["di___sa", "sce"], ["na___re", "sce"], ["cono___re", "sce"], ["mo___rino", "sce"],
  ["ma___ra", "sche"], ["___letro", "sche"], ["___rzo", "sche"], ["___rmo", "sche"], ["due mo___ volano", "sche"],
  ["le ta___ dei pantaloni", "sche"], ["___da", "sche"], ["pe___ria", "sche"],
  ["___ena", "schi"], ["___uma", "schi"], ["fi___o", "schi"], ["ma___o", "schi"], ["i bo___", "schi"], ["i di___", "schi"],
  ["ri___o", "schi"], ["___zzo", "schi"], ["fi___etto", "schi"], ["___acciare", "schi"], ["mu___o", "schi"],
];
const sciBins = ["SCI SCE (dolce)", "SCHI SCHE (dura)"];
const sciSort: Sorted[] = [
  ["sciarpa", 0], ["scimmia", 0], ["scivolo", 0], ["pesce", 0], ["scena", 0], ["cuscino", 0], ["piscina", 0], ["ruscello", 0],
  ["ascensore", 0], ["sceriffo", 0], ["sciroppo", 0], ["uscita", 0],
  ["maschera", 1], ["scheletro", 1], ["scherzo", 1], ["schermo", 1], ["mosche", 1], ["tasche", 1], ["schiena", 1], ["schiuma", 1],
  ["fischio", 1], ["boschi", 1], ["dischi", 1], ["scheda", 1],
];

const quForms = ["qu", "cu", "cqu"];
const quWords: Choice2[] = [
  ["___adro", "qu"], ["___aderno", "qu"], ["___attro", "qu"], ["___indici", "qu"], ["___ercia", "qu"], ["a___ila", "qu"],
  ["li___ido", "qu"], ["s___alo", "qu"], ["s___adra", "qu"], ["___ando", "qu"], ["___esto", "qu"], ["cin___e", "qu"],
  ["e___atore", "qu"], ["___adrifoglio", "qu"], ["li___irizia", "qu"], ["___adrato", "qu"], ["___alità", "qu"], ["___antità", "qu"],
  ["___aranta", "qu"], ["___attordici", "qu"], ["in___inare", "qu"],
  ["___ore", "cu"], ["___oco", "cu"], ["s___ola", "cu"], ["___oio", "cu"], ["___ocere", "cu"], ["s___otere", "cu"],
  ["ris___otere", "cu"], ["per___otere", "cu"], ["cir___ito", "cu"], ["tac___ino", "cu"], ["inno___o", "cu"], ["profi___o", "cu"],
  ["a___a", "cqu"], ["a___ario", "cqu"], ["a___azzone", "cqu"], ["a___erello", "cqu"], ["a___isto", "cqu"], ["a___istare", "cqu"],
  ["suba___eo", "cqu"], ["a___edotto", "cqu"], ["na___e", "cqu"], ["pia___e", "cqu"], ["a___olina", "cqu"], ["scia___are", "cqu"],
  ["anna___are", "cqu"],
];

const mnForms = ["m", "n"];
const mnWords: Choice2[] = [
  ["ba___bino", "m"], ["ba___bola", "m"], ["o___brello", "m"], ["tro___ba", "m"], ["ga___ba", "m"], ["colo___ba", "m"],
  ["nove___bre", "m"], ["sette___bre", "m"], ["dice___bre", "m"], ["a___bulanza", "m"], ["ta___buro", "m"], ["za___pa", "m"],
  ["la___pada", "m"], ["ca___pana", "m"], ["ca___po", "m"], ["te___po", "m"], ["la___po", "m"], ["co___pito", "m"], ["po___piere", "m"],
  ["ro___pere", "m"], ["co___pagno", "m"], ["co___prare", "m"], ["se___plice", "m"], ["te___porale", "m"], ["la___pone", "m"],
  ["ca___panello", "m"], ["te___pera", "m"], ["i___buto", "m"], ["o___bra", "m"], ["ti___bro", "m"], ["si___bolo", "m"],
  ["ca___tare", "n"], ["ve___to", "n"], ["i___verno", "n"], ["pia___ta", "n"], ["mo___do", "n"], ["te___da", "n"], ["o___da", "n"],
  ["ba___co", "n"], ["fu___go", "n"], ["po___te", "n"], ["de___te", "n"], ["li___gua", "n"], ["pa___cia", "n"], ["pa___da", "n"],
  ["pu___ta", "n"], ["fa___go", "n"], ["pe___sare", "n"], ["da___za", "n"], ["pra___zo", "n"], ["i___vito", "n"],
  ["co___chiglia", "n"], ["ma___giare", "n"], ["ca___zone", "n"],
];

// --- Doppie, accento, apostrofo, sillabe ---------------------------------------------------------

const doublesG2: Gap[] = [
  gap("Il ___ miagola sul tetto.", "gatto", "gato"),
  gap("Di ___ si vedono le stelle.", "notte", "note"),
  gap("Il musicista legge le ___ sullo spartito.", "note", "notte"),
  gap("Marta ha ___ anni.", "sette", "sete"),
  gap("Dopo la corsa Leo ha tanta ___.", "sete", "sette"),
  gap("Il ___ racconta una storia ai nipoti.", "nonno", "nono"),
  gap("Luca è arrivato ___ su dieci.", "nono", "nonno"),
  gap("La ___ rimbalza sul pavimento.", "palla", "pala"),
  gap("Con la ___ si spala la neve.", "pala", "palla"),
  gap("In testa ho un ___ di lana.", "cappello", "capello"),
  gap("Sulla spazzola c'è un ___ biondo.", "capello", "cappello"),
  gap("Il ___ è tirato da due cavalli.", "carro", "caro"),
  gap("Questo gioco è troppo ___: costa tanto!", "caro", "carro"),
  gap("La ___ è un fiore profumato.", "rosa", "rossa"),
  gap("Il semaforo ha la luce ___.", "rossa", "rosa"),
  gap("Scrivo con la ___ blu.", "penna", "pena"),
  gap("Alla ___ ceniamo tutti insieme.", "sera", "serra"),
  gap("Nella ___ le piantine crescono al caldo.", "serra", "sera"),
  gap("Il castello ha due ___ altissime.", "torri", "tori"),
  gap("Nel campo pascolano due ___.", "tori", "torri"),
  gap("Il ___ abbaia al postino.", "cane", "canne"),
  gap("Le ___ crescono vicino allo stagno.", "canne", "cane"),
  gap("La ___ di Marco è in via Roma.", "casa", "cassa"),
  gap("Si paga alla ___ del supermercato.", "cassa", "casa"),
  gap("Il fumo esce dal ___.", "camino", "cammino"),
  gap("Ogni giorno ___ fino a scuola.", "cammino", "camino"),
  gap("In montagna si sente l'___.", "eco", "ecco"),
  gap("Luca e Anna ballano in ___.", "coppia", "copia"),
  gap("Fai una ___ del disegno.", "copia", "coppia"),
  gap("La ___ è buonissima con il pomodoro.", "pizza", "piza"),
  gap("La ___ fa il latte.", "mucca", "muca"),
  gap("In cielo brilla una ___.", "stella", "stela"),
  gap("Il gattino beve il ___.", "latte", "late"),
  gap("La ___ ha il collo lunghissimo.", "giraffa", "girafa"),
  gap("Il ___ nitrisce nella stalla.", "cavallo", "cavalo"),
  gap("Sul ___ della casa c'è un comignolo.", "tetto", "teto"),
  gap("La ___ vola di fiore in fiore.", "farfalla", "farfala"),
  gap("Apro l'___ perché piove.", "ombrello", "ombrelo"),
  gap("Il tè si beve nella ___.", "tazza", "taza"),
  gap("Sette giorni fanno una ___.", "settimana", "setimana"),
  gap("La ___ è gialla e si sbuccia.", "banana", "bannana"),
  gap("Il ___ è un frutto giallo e aspro.", "limone", "limmone"),
  gap("Con la ___ disegno un fiore.", "matita", "mattita"),
  gap("D'estate è buono il ___ al cioccolato.", "gelato", "gellato"),
  gap("Il coniglio mangia la ___.", "carota", "carotta"),
];
const doubleSyllables: Word[] = [
  ["gat-to", "🐱"], ["pal-la", "⚽"], ["non-no", "👴"], ["taz-za", "☕"], ["piz-za", "🍕"], ["pen-na", "🖊️"], ["pol-lo", "🍗"],
  ["stel-la", "⭐"], ["muc-ca", "🐮"], ["let-to", "🛏️"], ["lat-te", "🥛"], ["zuc-ca", "🎃"], ["ros-so", "🔴"], ["gial-lo", "🟡"],
  ["piog-gia", "🌧️"], ["spiag-gia", "🏖️"], ["doc-cia", "🚿"], ["goc-cia", "💧"], ["son-no", "😴"],
  ["cap-pel-lo", "🎩"], ["far-fal-la", "🦋"], ["gi-raf-fa", "🦒"], ["uc-cel-lo", "🐦"], ["a-nel-lo", "💍"], ["bi-scot-to", "🍪"],
  ["ca-val-lo", "🐴"], ["ca-stel-lo", "🏰"], ["om-brel-lo", "☂️"], ["for-mag-gio", "🧀"], ["mac-chi-na", "🚗"], ["oc-chia-li", "👓"],
  ["gal-li-na", "🐔"], ["bot-ti-glia", "🍾"], ["ber-ret-to", "🧢"], ["mat-to-ne", "🧱"], ["cuc-chia-io", "🥄"],
  ["coc-ci-nel-la", "🐞"], ["pal-lon-ci-no", "🎈"], ["pap-pa-gal-lo", "🦜"], ["coc-co-dril-lo", "🐊"], ["ca-ra-mel-la", "🍬"],
];

const accentG2: Gap[] = [
  gap("Roma è una grande ___.", "città", "citta"),
  gap("Non esco ___ piove.", "perché", "perche"),
  gap("Il nonno beve il ___ al bar.", "caffè", "caffe"),
  gap("Vorrei giocare, ___ devo fare i compiti.", "però", "pero"),
  gap("Nell'orto c'è un ___ carico di frutti.", "pero", "però"),
  gap("Il gelato mi piace ___ della torta.", "più", "piu"),
  gap("Il gatto è sceso ___ dall'albero.", "giù", "giu"),
  gap("Sono le otto: è ___ ora di andare a scuola.", "già", "gia"),
  gap("Il primo giorno della settimana è ___.", "lunedì", "lunedi"),
  gap("Il sabato viene dopo il ___.", "venerdì", "venerdi"),
  gap("Il ___ guida le navi di notte con la sua luce.", "faro", "farò"),
  gap("Domani ___ una torta con la nonna.", "farò", "faro"),
  gap("Ho mangiato ___ mela.", "metà", "meta"),
  gap("Il ciclista ha raggiunto la ___.", "meta", "metà"),
  gap("La tartaruga cammina ___ piano!", "così", "cosi"),
  gap("Chi dice la ___ non dice bugie.", "verità", "verita"),
  gap("Domani il nonno ___ a trovarci.", "verrà", "verra"),
  gap("Ieri il vento ___ via il mio cappello.", "portò", "porto"),
  gap("La nave entra nel ___.", "porto", "portò"),
  gap("La ___ è il contrario della tristezza.", "felicità", "felicita"),
  gap("L'aquila vola ___ in alto.", "lassù", "lassu"),
  gap("In bici si mette il ___ in testa.", "casco", "cascò"),
  gap("Il vaso ___ dal tavolo e si ruppe.", "cascò", "casco"),
  gap("Io ___ nel lago con il nonno.", "pesco", "pescò"),
  gap("Ieri lo zio ___ una trota enorme.", "pescò", "pesco"),
  gap("Da grande Marta ___ una pilota.", "sarà", "sara"),
  gap("L'___ è la scuola dei grandi.", "università", "universita"),
  gap("Che ___ questa torta!", "bontà", "bonta"),
  gap("Vieni ___ vicino a me.", "qui", "quì"),
  gap("Metti lo zaino ___.", "qua", "quà"),
  gap("Il mare è ___.", "blu", "blù"),
  gap("Dopo il due viene il ___.", "tre", "trè"),
  gap("Dopo il ventidue viene il ___.", "ventitré", "ventitre"),
  gap("Il leone è il ___ della savana.", "re", "rè"),
  gap("Oggi lo zio ___ a casa.", "sta", "stà"),
  gap("Il treno ___ veloce.", "va", "và"),
  gap("Chi ___ la torta per la festa?", "fa", "fà"),
  gap("Io ___ la strada a memoria.", "so", "sò"),
  gap("Io ___ bene, grazie.", "sto", "stò"),
];
const accentBins = ["Ci vuole l'accento", "Niente accento"];
const accentSort: Sorted[] = [
  ["citta", 0], ["perche", 0], ["caffe", 0], ["cosi", 0], ["piu", 0], ["giu", 0], ["gia", 0], ["lunedi", 0], ["verita", 0],
  ["felicita", 0], ["lassu", 0], ["laggiu", 0], ["tribu", 0], ["bonta", 0], ["venerdi", 0], ["cioe", 0], ["liberta", 0],
  ["qui", 1], ["qua", 1], ["blu", 1], ["tre", 1], ["re", 1], ["sta", 1], ["va", 1], ["fa", 1], ["so", 1], ["sto", 1], ["fu", 1],
  ["tra", 1], ["fra", 1], ["su", 1], ["ma", 1], ["no", 1],
];

/** Apostrofo: [scritta giusta, scritte sbagliate]. */
const apostrophe: [string, string[]][] = [
  ["l'albero", ["lo albero", "la albero", "l albero"]], ["l'amica", ["la amica", "lamica", "l amica"]],
  ["l'elefante", ["lo elefante", "il elefante", "l elefante"]], ["l'isola", ["la isola", "lisola", "l isola"]],
  ["l'orso", ["lo orso", "il orso", "l orso"]], ["l'uva", ["la uva", "luva", "l uva"]], ["l'ape", ["la ape", "lape", "l ape"]],
  ["l'erba", ["la erba", "lerba", "l erba"]], ["l'aereo", ["lo aereo", "il aereo", "l aereo"]],
  ["l'acqua", ["la acqua", "lacqua", "l acqua"]], ["l'ombrello", ["lo ombrello", "il ombrello", "l ombrello"]],
  ["l'uccello", ["lo uccello", "il uccello", "l uccello"]], ["l'occhio", ["lo occhio", "il occhio", "locchio"]],
  ["l'oca", ["la oca", "loca", "l oca"]], ["l'estate", ["la estate", "lestate", "l estate"]],
  ["l'inverno", ["lo inverno", "il inverno", "linverno"]], ["l'arancia", ["la arancia", "larancia", "l arancia"]],
  ["l'uomo", ["lo uomo", "il uomo", "luomo"]],
  ["un'amica", ["un amica", "uno amica", "unamica"]], ["un'ape", ["un ape", "uno ape", "unape"]],
  ["un'isola", ["un isola", "uno isola", "unisola"]], ["un'oca", ["un oca", "uno oca", "unoca"]],
  ["un'arancia", ["un arancia", "uno arancia", "unarancia"]], ["un'aquila", ["un aquila", "uno aquila", "unaquila"]],
  ["un'idea", ["un idea", "uno idea", "unidea"]], ["un'ora", ["un ora", "uno ora", "unora"]],
  ["un'onda", ["un onda", "uno onda", "unonda"]], ["un'altalena", ["un altalena", "uno altalena", "unaltalena"]],
  ["un albero", ["un'albero", "uno albero", "una albero"]], ["un orso", ["un'orso", "uno orso", "una orso"]],
  ["un elefante", ["un'elefante", "uno elefante", "una elefante"]], ["un amico", ["un'amico", "uno amico", "una amico"]],
  ["un uccello", ["un'uccello", "uno uccello", "una uccello"]], ["un occhio", ["un'occhio", "uno occhio", "una occhio"]],
  ["un aereo", ["un'aereo", "uno aereo", "una aereo"]], ["un ombrello", ["un'ombrello", "uno ombrello", "una ombrello"]],
  ["un po'", ["un pò", "un po", "unpò"]], ["dell'acqua", ["della acqua", "dellacqua", "del acqua"]],
  ["all'ombra", ["alla ombra", "allombra", "al ombra"]], ["nell'aria", ["nella aria", "nellaria", "nel aria"]],
  ["sull'albero", ["sullo albero", "sullalbero", "sul albero"]], ["d'oro", ["doro", "d oro", "di'oro"]],
  ["dov'è", ["dovè", "dove'", "dov è"]], ["com'è", ["comè", "come'", "com è"]],
];
const apostropheQs: Q[] = apostrophe.map(([right, wrong]) => q("Quale è scritta nel modo giusto?", right, wrong));
const unBins = ["UN'", "UN"];
const unSort: Sorted[] = [
  ["amica", 0], ["ape", 0], ["isola", 0], ["oca", 0], ["arancia", 0], ["aquila", 0], ["idea", 0], ["ora", 0], ["onda", 0],
  ["altalena", 0], ["erba", 0], ["estate", 0], ["automobile", 0], ["unghia", 0],
  ["albero", 1], ["orso", 1], ["elefante", 1], ["amico", 1], ["uccello", 1], ["occhio", 1], ["aereo", 1], ["ombrello", 1],
  ["anello", 1], ["imbuto", 1], ["orologio", 1], ["asino", 1], ["uovo", 1], ["elicottero", 1],
];

/** Divisione in sillabe: [giusta, sbagliate]. */
const syllableSplit: [string, string, string][] = [
  ["ca-val-lo", "cav-al-lo", "ca-va-llo"], ["gat-to", "ga-tto", "gatt-o"], ["pal-la", "pa-lla", "pall-a"],
  ["ac-qua", "a-cqua", "acq-ua"], ["pa-sta", "pas-ta", "past-a"], ["fi-ne-stra", "fi-nes-tra", "fin-e-stra"],
  ["ma-e-stra", "mae-stra", "ma-es-tra"], ["al-be-ro", "a-lbe-ro", "alb-e-ro"], ["cam-po", "ca-mpo", "camp-o"],
  ["pon-te", "po-nte", "pont-e"], ["por-ta", "po-rta", "port-a"], ["li-bro", "lib-ro", "libr-o"], ["ca-pra", "cap-ra", "capr-a"],
  ["ra-gno", "rag-no", "ragn-o"], ["fo-glia", "fog-lia", "fogl-ia"], ["pe-sce", "pes-ce", "pesc-e"],
  ["scuo-la", "scu-o-la", "sc-uo-la"], ["fio-re", "fi-o-re", "fior-e"], ["pia-no", "pi-a-no", "pian-o"],
  ["le-o-ne", "leo-ne", "le-on-e"], ["po-e-ta", "poe-ta", "po-et-a"], ["pa-e-se", "pae-se", "pa-es-e"],
  ["te-a-tro", "tea-tro", "te-at-ro"], ["mo-sca", "mos-ca", "mosc-a"], ["a-stro-na-ve", "as-tro-na-ve", "ast-ro-na-ve"],
  ["bi-ci-clet-ta", "bi-ci-cle-tta", "bic-i-clet-ta"], ["om-brel-lo", "o-mbrel-lo", "om-bre-llo"],
  ["chi-tar-ra", "chi-ta-rra", "chit-ar-ra"], ["ve-spa", "ves-pa", "vesp-a"], ["qua-der-no", "qu-a-der-no", "qua-de-rno"],
  ["mon-ta-gna", "mon-tag-na", "mo-nta-gna"], ["co-ni-glio", "co-nig-lio", "con-i-glio"], ["sciar-pa", "sci-ar-pa", "scia-rpa"],
  ["tem-po-ra-le", "te-mpo-ra-le", "tem-por-a-le"], ["e-le-fan-te", "el-e-fan-te", "e-le-fa-nte"], ["i-so-la", "is-o-la", "i-sol-a"],
  ["a-mi-co", "am-i-co", "a-mic-o"], ["au-to", "a-u-to", "aut-o"], ["zai-no", "za-i-no", "zain-o"],
  ["cuc-chia-io", "cu-cchia-io", "cuc-chi-a-io"], ["maz-zo", "ma-zzo", "mazz-o"], ["bab-bo", "ba-bbo", "babb-o"],
];
const syllableSplitQs: Q[] = syllableSplit.map(([right, w1, w2]) =>
  q(`Come si divide in sillabe «${right.replaceAll("-", "")}»?`, right, [w1, w2]),
);
const syllablesG2: Word[] = [
  ["pa-sta", "🍝"], ["a-stro-na-ve", "🛸"], ["bi-ci-clet-ta", "🚲"], ["om-brel-lo", "☂️"], ["chi-tar-ra", "🎸"], ["qua-der-no", "📓"],
  ["mon-ta-gna", "⛰️"], ["co-ni-glio", "🐰"], ["sciar-pa", "🧣"], ["tem-po-ra-le", "⛈️"], ["e-le-fan-te", "🐘"], ["i-so-la", "🏝️"],
  ["zai-no", "🎒"], ["cuc-chia-io", "🥄"], ["scuo-la", "🏫"], ["fio-re", "🌸"], ["le-o-ne", "🦁"], ["pe-sce", "🐟"], ["ra-gno", "🕷️"],
  ["fo-glia", "🍃"], ["li-bro", "📖"], ["ca-pra", "🐐"], ["al-be-ro", "🌳"], ["pon-te", "🌉"], ["por-ta", "🚪"], ["ac-qua", "💧"],
  ["ca-val-lo", "🐴"], ["ma-e-stra", "👩‍🏫"], ["te-a-tro", "🎭"], ["stel-la", "⭐"], ["stra-da", "🛣️"], ["tre-no", "🚂"],
  ["fra-go-la", "🍓"], ["scim-mia", "🐒"], ["chioc-cio-la", "🐌"], ["ghiac-cio", "🧊"], ["for-chet-ta", "🍴"], ["con-chi-glia", "🐚"],
  ["a-qui-la", "🦅"], ["squa-lo", "🦈"], ["cin-que", "5️⃣"],
];

// --- Paroline che si confondono: È/E, HA/A, HO/O, HANNO/ANNO, HAI/AI, C'È --------------------------

const eForms = ["è", "e"];
const eGaps: Choice2[] = [
  ["Il gatto ___ sul divano.", "è"], ["La mela ___ rossa.", "è"], ["Oggi ___ una bella giornata.", "è"], ["La nonna ___ in cucina.", "è"],
  ["Il cielo ___ pieno di stelle.", "è"], ["Questo libro ___ di Marta.", "è"], ["Il cane ___ un animale fedele.", "è"],
  ["La torta ___ pronta.", "è"], ["Il treno ___ in ritardo.", "è"], ["Luca ___ più alto di Sara.", "è"], ["La neve ___ fredda.", "è"],
  ["Il mare ___ calmo.", "è"], ["La porta ___ aperta.", "è"], ["Il leone ___ il re della savana.", "è"], ["Che ora ___?", "è"],
  ["La scuola ___ chiusa la domenica.", "è"], ["Il sole ___ una stella.", "è"], ["Il gelato ___ freddo.", "è"],
  ["Luca ___ Sara giocano a palla.", "e"], ["Il cane ___ il gatto dormono.", "e"], ["Ho comprato pane ___ latte.", "e"],
  ["La bandiera è verde, bianca ___ rossa.", "e"], ["Il nonno cucina ___ la nonna legge.", "e"],
  ["Prendo la matita ___ disegno un fiore.", "e"], ["Mangio la pasta ___ poi la frutta.", "e"],
  ["Il mare ___ la montagna sono belli.", "e"], ["Tu ___ io siamo amici.", "e"], ["Apro lo zaino ___ prendo il quaderno.", "e"],
  ["Il gallo canta ___ il sole sorge.", "e"], ["Sul tavolo ci sono piatti ___ bicchieri.", "e"], ["Paolo corre ___ salta.", "e"],
  ["Le rane ___ i rospi vivono nello stagno.", "e"], ["Rosso ___ giallo insieme fanno arancione.", "e"],
  ["Anna suona ___ Marco canta.", "e"], ["Il lupo ___ la volpe vivono nel bosco.", "e"], ["Mi lavo i denti ___ vado a letto.", "e"],
];
const eBins = ["È (verbo essere)", "E (unisce)"];
const eSort: Sorted[] = [
  ["il cielo _ blu", 0], ["la mela _ rossa", 0], ["oggi _ festa", 0], ["il gatto _ nero", 0], ["Luca _ alto", 0],
  ["la porta _ chiusa", 0], ["il tè _ caldo", 0], ["chi _?", 0], ["la neve _ bianca", 0], ["il cane _ buono", 0],
  ["pane _ burro", 1], ["sale _ pepe", 1], ["Luca _ Sara", 1], ["cani _ gatti", 1], ["rosso _ blu", 1], ["mamma _ papà", 1],
  ["sole _ luna", 1], ["giorno _ notte", 1], ["mele _ pere", 1], ["carta _ penna", 1],
];

const haForms = ["ha", "a"];
const haGaps: Choice2[] = [
  ["Sara ___ un cane bianco.", "ha"], ["Il nonno ___ la barba.", "ha"], ["Luca ___ fame.", "ha"], ["Il gatto ___ sete.", "ha"],
  ["La zia ___ comprato il pane.", "ha"], ["Marco ___ perso il cappello.", "ha"], ["Il treno ___ dieci vagoni.", "ha"],
  ["La maestra ___ letto una storia.", "ha"], ["Il cane ___ quattro zampe.", "ha"], ["Chi ___ visto il mio libro?", "ha"],
  ["La rana ___ fatto un salto.", "ha"], ["Il bambino ___ sonno.", "ha"], ["Anna ___ sette anni.", "ha"],
  ["Il pittore ___ dipinto un quadro.", "ha"], ["La casa ___ il tetto rosso.", "ha"], ["Paolo ___ paura dei tuoni.", "ha"],
  ["Vado ___ scuola con lo zaino.", "a"], ["Torno ___ casa alle quattro.", "a"], ["Regalo un fiore ___ Marta.", "a"],
  ["Gioco ___ palla in cortile.", "a"], ["Il treno arriva ___ Roma.", "a"], ["Scrivo una lettera ___ Luca.", "a"],
  ["La domenica andiamo ___ pranzo dai nonni.", "a"], ["Comincio ___ leggere.", "a"], ["Vado ___ letto presto.", "a"],
  ["Il gatto gioca ___ nascondino.", "a"], ["Do un biscotto ___ Fido.", "a"], ["Imparo ___ nuotare.", "a"],
  ["La lezione finisce ___ mezzogiorno.", "a"], ["Dico grazie ___ tutti.", "a"], ["Vado ___ dormire.", "a"],
  ["Giochiamo ___ carte.", "a"],
];
const haBins = ["HA (verbo avere)", "A"];
const haSort: Sorted[] = [
  ["Luca _ fame", 0], ["Leo _ un gatto", 0], ["_ visto tutto", 0], ["Sara _ sete", 0], ["Mia _ sei anni", 0], ["il cane _ sonno", 0],
  ["_ mangiato", 0], ["Ugo _ paura", 0], ["chi _ vinto?", 0], ["_ dormito", 0],
  ["vado _ casa", 1], ["gioco _ palla", 1], ["penso _ te", 1], ["torno _ scuola", 1], ["dico _ Luca", 1], ["vado _ piedi", 1],
  ["arrivo _ Roma", 1], ["corro _ letto", 1], ["esco _ mezzogiorno", 1], ["scrivo _ Sara", 1],
];

const hoForms = ["ho", "o"];
const hoGaps: Choice2[] = [
  ["Io ___ un gatto nero.", "ho"], ["Oggi ___ mangiato la pasta.", "ho"], ["Ieri ___ visto un film.", "ho"], ["Io ___ sete.", "ho"],
  ["Non ___ capito la domanda.", "ho"], ["Stamattina ___ fatto colazione.", "ho"], ["Io ___ freddo.", "ho"],
  ["Oggi ___ letto dieci pagine.", "ho"], ["Non ___ sonno.", "ho"], ["Io ___ una bici rossa.", "ho"], ["Ieri ___ giocato a palla.", "ho"],
  ["Io ___ perso la gomma.", "ho"], ["Oggi ___ disegnato un drago.", "ho"], ["Io ___ fame.", "ho"],
  ["Marta non sa se prendere la mela ___ la pera.", "o"], ["Lo zio prende il treno ___ l'autobus?", "o"],
  ["Il gatto è dentro ___ fuori?", "o"], ["È giorno ___ notte?", "o"], ["Vince Luca ___ vince Sara?", "o"],
  ["Oggi ___ domani andremo al parco.", "o"], ["Uno ___ due biscotti bastano.", "o"], ["Vero ___ falso?", "o"],
  ["Testa ___ croce?", "o"], ["Dolce ___ salato?", "o"], ["Prima ___ poi arriverà l'estate.", "o"],
  ["Il semaforo è rosso ___ verde?", "o"], ["Sì ___ no?", "o"], ["Si scrive con la penna ___ con la matita.", "o"],
  ["È un cane ___ un lupo?", "o"], ["Più ___ meno.", "o"],
];
const hoBins = ["HO (verbo avere)", "O (oppure)"];
const hoSort: Sorted[] = [
  ["io _ fame", 0], ["_ capito", 0], ["non _ sonno", 0], ["_ visto", 0], ["io _ un cane", 0], ["_ mangiato", 0], ["_ paura", 0],
  ["io _ sete", 0], ["_ finito", 0], ["_ giocato", 0],
  ["mela _ pera", 1], ["sì _ no", 1], ["vero _ falso", 1], ["oggi _ domani", 1], ["dentro _ fuori", 1], ["testa _ croce", 1],
  ["prima _ poi", 1], ["più _ meno", 1], ["rosso _ blu", 1], ["tè _ latte", 1],
];

const hannoForms = ["hanno", "anno"];
const hannoGaps: Choice2[] = [
  ["I bambini ___ fame.", "hanno"], ["I gatti ___ la coda.", "hanno"], ["Le rane ___ saltato nello stagno.", "hanno"],
  ["I nonni ___ un orto.", "hanno"], ["Gli uccelli ___ le ali.", "hanno"], ["Luca e Sara ___ vinto la gara.", "hanno"],
  ["I vicini ___ un cane.", "hanno"], ["Le maestre ___ spiegato la lezione.", "hanno"], ["I ragni ___ otto zampe.", "hanno"],
  ["Gli alunni ___ finito il disegno.", "hanno"], ["Le mucche ___ mangiato l'erba.", "hanno"],
  ["I pompieri ___ spento il fuoco.", "hanno"], ["Gli zii ___ comprato una casa.", "hanno"],
  ["L'___ ha dodici mesi.", "anno"], ["Gennaio è il primo mese dell'___.", "anno"], ["Quest'___ l'estate è molto calda.", "anno"],
  ["Un ___ ha quattro stagioni.", "anno"], ["L'___ scorso siamo andati al mare.", "anno"], ["Dicembre è l'ultimo mese dell'___.", "anno"],
  ["Il prossimo ___ sarà speciale.", "anno"], ["Buon ___!", "anno"], ["Ogni ___ gli alberi perdono le foglie.", "anno"],
  ["Fra un ___ sarò più alto.", "anno"], ["Un ___ dura 365 giorni.", "anno"], ["Marta ha un ___ più di Luca.", "anno"],
  ["L'___ nuovo comincia a gennaio.", "anno"],
];
const hannoBins = ["HANNO (avere)", "ANNO (12 mesi)"];
const hannoSort: Sorted[] = [
  ["_ fame", 0], ["_ vinto", 0], ["_ un cane", 0], ["loro _ sete", 0], ["_ mangiato", 0], ["_ capito", 0], ["i gatti _ sonno", 0],
  ["_ giocato", 0], ["_ ragione", 0], ["_ finito", 0],
  ["un _ fa", 1], ["quest'_", 1], ["buon _!", 1], ["l'_ scorso", 1], ["l'_ nuovo", 1], ["ogni _", 1], ["tutto l'_", 1],
  ["un _ intero", 1], ["il primo _", 1], ["fra un _", 1],
];

const haiForms = ["hai", "ai", "ahi"];
const haiGaps: Gap[] = [
  ...among(haiForms, [
    ["Tu ___ un bel sorriso.", "hai"], ["Tu ___ mangiato tutta la pizza!", "hai"], ["Tu ___ ragione.", "hai"],
    ["Tu ___ letto un bel libro.", "hai"], ["Tu ___ fatto un bel disegno.", "hai"], ["Tu non ___ paura del buio.", "hai"],
    ["Tu ___ vinto la partita.", "hai"], ["Tu ___ le scarpe slacciate.", "hai"], ["Tu ___ corso velocissimo.", "hai"],
    ["Tu ___ già finito i compiti.", "hai"], ["Tu ___ una voce bellissima.", "hai"], ["Tu ___ dimenticato l'ombrello.", "hai"],
    ["Tu ___ trovato la mia gomma!", "hai"],
    ["Do da mangiare ___ gatti.", "ai"], ["Il nonno racconta una storia ___ nipoti.", "ai"], ["Vado ___ giardini con la zia.", "ai"],
    ["La maestra parla ___ bambini.", "ai"], ["Gioco ___ pirati con Luca.", "ai"], ["Regalo i fiori ___ nonni.", "ai"],
    ["Il cane fa le feste ___ padroni.", "ai"], ["Penso ___ giochi di domani.", "ai"], ["Scrivo una cartolina ___ miei cugini.", "ai"],
    ["Il vigile dice ___ pedoni di aspettare.", "ai"], ["Sara dà le briciole ___ passerotti.", "ai"],
    ["Luca partecipa ___ giochi della scuola.", "ai"], ["Il pane ___ cereali è buono.", "ai"],
  ]),
  gap("___! Mi sono punto con una spina.", "Ahi", "Hai", "Ai"),
  gap("___! Che male al ginocchio.", "Ahi", "Hai", "Ai"),
  gap("___! Ho sbattuto il gomito.", "Ahi", "Hai", "Ai"),
];
const haiBins = ["HAI (verbo avere)", "AI"];
const haiSort: Sorted[] = [
  ["tu _ fame", 0], ["_ visto?", 0], ["_ ragione", 0], ["tu _ sonno", 0], ["_ capito", 0], ["_ vinto tu", 0], ["_ un gatto", 0],
  ["_ mangiato", 0], ["tu _ sete", 0], ["_ finito?", 0],
  ["do il latte _ gatti", 1], ["vado _ giardini", 1], ["penso _ nonni", 1], ["gioco _ pirati", 1], ["parlo _ bambini", 1],
  ["scrivo _ cugini", 1], ["pane _ cereali", 1], ["dico _ compagni", 1], ["torno _ giochi", 1], ["bado _ fratellini", 1],
];

const ceGaps: Gap[] = [
  gap("Sul tavolo ___ un libro.", "c'è", "ci sono", "ce", "cè"),
  gap("Nel cielo ___ la luna.", "c'è", "ci sono", "ce", "cè"),
  gap("In giardino ___ un gatto.", "c'è", "ci sono", "ce", "cè"),
  gap("Nello zaino ___ la merenda.", "c'è", "ci sono", "ce", "cè"),
  gap("Oggi ___ il sole.", "c'è", "ci sono", "ce", "cè"),
  gap("Nel nido ___ un uccellino.", "c'è", "ci sono", "ce", "cè"),
  gap("Sul ramo ___ una mela.", "c'è", "ci sono", "ce", "cè"),
  gap("In classe ___ una lavagna.", "c'è", "ci sono", "ce", "cè"),
  gap("Nel prato ___ tanti fiori.", "ci sono", "c'è", "c'era", "ce"),
  gap("Sul tavolo ___ due bicchieri.", "ci sono", "c'è", "c'era", "ce"),
  gap("Nel cielo ___ le stelle.", "ci sono", "c'è", "c'era", "ce"),
  gap("In classe ___ venti banchi.", "ci sono", "c'è", "c'era", "ce"),
  gap("Nello stagno ___ le rane.", "ci sono", "c'è", "c'era", "ce"),
  gap("Sull'albero ___ tre nidi.", "ci sono", "c'è", "c'era", "ce"),
  gap("Nel mare ___ tanti pesci.", "ci sono", "c'è", "c'era", "ce"),
  gap("In cucina ___ quattro sedie.", "ci sono", "c'è", "c'era", "ce"),
  gap("Ieri ___ la nebbia.", "c'era", "c'è", "ci sono", "cera"),
  gap("Una volta qui ___ un castello.", "c'era", "c'è", "ci sono", "cera"),
  gap("Ieri in cortile ___ un cagnolino.", "c'era", "c'è", "ci sono", "cera"),
  gap("Tanto tempo fa ___ un re buono.", "c'era", "c'è", "ci sono", "cera"),
  gap("Ieri sera ___ la luna piena.", "c'era", "c'è", "ci sono", "cera"),
  gap("L'anno scorso qui ___ un prato.", "c'era", "c'è", "ci sono", "cera"),
  gap("Ieri al parco ___ tanti bambini.", "c'erano", "c'era", "ci sono", "c'è"),
  gap("Una volta qui ___ molti alberi.", "c'erano", "c'era", "ci sono", "c'è"),
  gap("Ieri in cielo ___ tante nuvole.", "c'erano", "c'era", "ci sono", "c'è"),
  gap("Tanto tempo fa ___ i dinosauri.", "c'erano", "c'era", "ci sono", "c'è"),
  gap("La candela è fatta di ___.", "cera", "c'era", "c'è"),
  gap("Luca non ___ la fa a salire.", "ce", "c'è", "cè"),
];
const ceBins = ["C'È (uno solo)", "CI SONO (tanti)"];
const ceSort: Sorted[] = [
  ["un gatto", 0], ["la luna", 0], ["il sole", 0], ["una mela", 0], ["un libro", 0], ["la maestra", 0], ["un fiore", 0],
  ["il nonno", 0], ["una nuvola", 0], ["lo zaino", 0],
  ["due gatti", 1], ["le stelle", 1], ["tanti fiori", 1], ["tre mele", 1], ["i libri", 1], ["le maestre", 1], ["molti bambini", 1],
  ["i nonni", 1], ["le nuvole", 1], ["gli zaini", 1],
];

// --- Articoli, nomi, qualità, azioni ---------------------------------------------------------------

/** Articoli: [articolo giusto, nomi, articoli sbagliati]. */
const articlesG2: [string, string[], string[]][] = [
  ["lo", ["gnomo", "zucchero", "scoiattolo", "sciatore", "specchio", "studente", "zoo", "yogurt"], ["il", "la", "i"]],
  ["il", ["quaderno", "giardino", "sapone", "serpente", "cestino", "pesce"], ["lo", "la", "i"]],
  ["gli", ["gnomi", "zaini", "studenti", "specchi", "amici", "orsi", "occhi"], ["i", "le", "lo"]],
  ["i", ["sassi", "serpenti", "quaderni", "giochi", "pesci"], ["gli", "le", "il"]],
  ["la", ["scuola", "strada", "chiave", "notte"], ["le", "il", "lo"]],
  ["le", ["scarpe", "chiavi", "amiche", "onde"], ["la", "i", "gli"]],
  ["uno", ["zaino", "gnomo", "scoiattolo", "specchio", "studente", "zio"], ["un", "una", "un'"]],
  ["un", ["cane", "libro", "sasso", "serpente", "gatto", "fiore"], ["uno", "una", "un'"]],
  ["una", ["mela", "zebra", "scarpa", "stella", "zia", "strada"], ["un", "uno", "un'"]],
];
const articleGapsG2: Gap[] = articlesG2.flatMap(([art, nouns, wrong]) => nouns.map((n) => gap(`___ ${n}`, art, ...wrong)));
const articleKindBins = ["Determinativo", "Indeterminativo"];
const articleKinds: Sorted[] = [
  ["il cane", 0], ["lo zaino", 0], ["la mela", 0], ["i gatti", 0], ["gli amici", 0], ["le rane", 0], ["l'amica", 0], ["l'orso", 0],
  ["il sole", 0], ["la luna", 0], ["gli zii", 0], ["le stelle", 0],
  ["un cane", 1], ["uno zaino", 1], ["una mela", 1], ["un'amica", 1], ["un orso", 1], ["uno zio", 1], ["una stella", 1], ["un gatto", 1],
  ["una rana", 1], ["un'isola", 1], ["uno gnomo", 1], ["un fiore", 1],
];

const properBins = ["Nome comune", "Nome proprio"];
const properNames: Sorted[] = [
  ["BAMBINO", 0], ["CITTÀ", 0], ["FIUME", 0], ["CANE", 0], ["MAESTRA", 0], ["MONTE", 0], ["PAESE", 0], ["GATTO", 0], ["LAGO", 0],
  ["NONNA", 0], ["MARE", 0], ["SCUOLA", 0], ["ISOLA", 0], ["PIANETA", 0], ["AMICO", 0], ["STRADA", 0],
  ["ROMA", 1], ["LUCA", 1], ["ITALIA", 1], ["SARA", 1], ["PO", 1], ["MILANO", 1], ["FIDO", 1], ["MARTA", 1], ["TEVERE", 1],
  ["SICILIA", 1], ["ETNA", 1], ["NAPOLI", 1], ["GIOVE", 1], ["PAOLO", 1], ["EUROPA", 1], ["ANNA", 1],
];

const genderBins = ["Maschile", "Femminile"];
const genderNouns: Sorted[] = [
  ["fiore", 0], ["sole", 0], ["mare", 0], ["latte", 0], ["ponte", 0], ["leone", 0], ["pesce", 0], ["pane", 0], ["problema", 0],
  ["cinema", 0], ["pigiama", 0], ["panda", 0], ["dente", 0], ["sale", 0], ["nome", 0], ["cane", 0], ["piede", 0], ["pianeta", 0],
  ["mano", 1], ["radio", 1], ["moto", 1], ["foto", 1], ["tigre", 1], ["neve", 1], ["notte", 1], ["chiave", 1], ["volpe", 1],
  ["nave", 1], ["luce", 1], ["pelle", 1], ["classe", 1], ["stagione", 1], ["canzone", 1], ["televisione", 1], ["ape", 1], ["nuvola", 1],
];
const genderPairs: Pair[] = [
  ["gatto", "gatta"], ["maestro", "maestra"], ["re", "regina"], ["leone", "leonessa"], ["attore", "attrice"], ["dottore", "dottoressa"],
  ["gallo", "gallina"], ["fratello", "sorella"], ["padre", "madre"], ["uomo", "donna"], ["marito", "moglie"], ["nonno", "nonna"],
  ["zio", "zia"], ["principe", "principessa"], ["pittore", "pittrice"], ["studente", "studentessa"], ["toro", "mucca"],
  ["maschio", "femmina"], ["papà", "mamma"], ["scrittore", "scrittrice"], ["cameriere", "cameriera"], ["infermiere", "infermiera"],
  ["cuoco", "cuoca"], ["bambino", "bambina"], ["amico", "amica"], ["lupo", "lupa"], ["orso", "orsa"], ["cavallo", "cavalla"],
  ["poeta", "poetessa"], ["eroe", "eroina"], ["campione", "campionessa"], ["elefante", "elefantessa"],
];

/** Plurali: [singolare, plurale, plurali sbagliati]. */
const plurals: [string, string, string[]][] = [
  ["uomo", "uomini", ["uomi", "uome", "uomo"]], ["uovo", "uova", ["uovi", "uove", "uovo"]], ["dito", "dita", ["diti", "dite", "dito"]],
  ["braccio", "braccia", ["braccie", "bracce", "braccio"]], ["ginocchio", "ginocchia", ["ginocchie", "ginoccia", "ginocchio"]],
  ["mano", "mani", ["mane", "manie", "mano"]], ["amico", "amici", ["amichi", "amice", "amico"]],
  ["amica", "amiche", ["amice", "amici", "amica"]], ["gioco", "giochi", ["gioci", "gioche", "gioco"]],
  ["fungo", "funghi", ["fungi", "funghe", "fungo"]], ["lago", "laghi", ["lagi", "laghe", "lago"]],
  ["medico", "medici", ["medichi", "medice", "medico"]], ["bosco", "boschi", ["bosci", "bosche", "bosco"]],
  ["banco", "banchi", ["banci", "banche", "banco"]], ["arancia", "arance", ["arancie", "aranci", "arancia"]],
  ["camicia", "camicie", ["camice", "camici", "camicia"]], ["spiaggia", "spiagge", ["spiaggie", "spiaggi", "spiaggia"]],
  ["doccia", "docce", ["doccie", "docci", "doccia"]], ["pioggia", "piogge", ["pioggie", "pioggi", "pioggia"]],
  ["goccia", "gocce", ["goccie", "gocci", "goccia"]], ["farmacia", "farmacie", ["farmace", "farmaci", "farmacia"]],
  ["bugia", "bugie", ["buge", "bugi", "bugia"]], ["zio", "zii", ["zi", "zie", "zio"]],
  ["formica", "formiche", ["formice", "formici", "formica"]], ["oca", "oche", ["oce", "oci", "oca"]],
  ["drago", "draghi", ["dragi", "drage", "drago"]], ["parco", "parchi", ["parci", "parche", "parco"]],
  ["cuoco", "cuochi", ["cuoci", "cuoche", "cuoco"]], ["nemico", "nemici", ["nemichi", "nemice", "nemico"]],
  ["bue", "buoi", ["bui", "buei", "bue"]], ["ala", "ali", ["ale", "alo", "ala"]], ["tigre", "tigri", ["tigra", "tigrie", "tigre"]],
  ["pesca", "pesche", ["pesce", "pesci", "pesca"]], ["barca", "barche", ["barce", "barci", "barca"]],
  ["pacco", "pacchi", ["pacci", "pacche", "pacco"]], ["riga", "righe", ["rige", "rigi", "riga"]],
  ["tartaruga", "tartarughe", ["tartaruge", "tartarugi", "tartaruga"]], ["albergo", "alberghi", ["albergi", "alberghe", "albergo"]],
  ["città", "città", ["citte", "citti", "cittadi"]], ["re", "re", ["ri", "rei", "regi"]], ["caffè", "caffè", ["caffi", "caffei", "caffèi"]],
  ["foto", "foto", ["fote", "foti", "fotoi"]], ["bar", "bar", ["bari", "bare", "barri"]], ["film", "film", ["filmi", "filme", "films"]],
  ["sport", "sport", ["sporti", "sporte", "sports"]],
];
const pluralQsG2: Q[] = plurals.map(([s, p, wrong]) => q(`Qual è il plurale di «${s}»?`, p, wrong));
const pluralPairsG2: Pair[] = plurals.filter(([s, p]) => s !== p).map(([s, p]): Pair => [s, p]);
const numberBins = ["Singolare", "Plurale"];
const numberNouns: Sorted[] = [
  ["fiore", 0], ["mare", 0], ["notte", 0], ["chiave", 0], ["pane", 0], ["ape", 0], ["nave", 0], ["tigre", 0], ["dente", 0],
  ["sole", 0], ["neve", 0], ["luce", 0],
  ["uomini", 1], ["dita", 1], ["uova", 1], ["mani", 1], ["mele", 1], ["case", 1], ["rane", 1], ["scarpe", 1], ["stelle", 1],
  ["braccia", 1], ["giochi", 1], ["ali", 1],
];

/** Qualità che si accorda con il nome: [frase, forma giusta, forme sbagliate]. */
const adjectiveAgree: Gap[] = [
  gap("La mela è ___.", "rossa", "rosso", "rossi", "rosse"),
  gap("Il cielo è ___.", "azzurro", "azzurra", "azzurri", "azzurre"),
  gap("Le rane sono ___.", "verdi", "verde", "verdo", "verda"),
  gap("I gattini sono ___.", "piccoli", "piccolo", "piccola", "piccole"),
  gap("La torta è ___.", "buona", "buono", "buoni", "buone"),
  gap("Le stelle sono ___.", "luminose", "luminosa", "luminosi", "luminoso"),
  gap("Il cavallo è ___.", "forte", "forti", "forta", "forto"),
  gap("Gli elefanti sono ___.", "grandi", "grande", "granda", "grando"),
  gap("La giraffa è ___.", "alta", "alto", "alti", "alte"),
  gap("I limoni sono ___.", "gialli", "giallo", "gialla", "gialle"),
  gap("Le fragole sono ___.", "dolci", "dolce", "dolca", "dolco"),
  gap("Il ghiaccio è ___.", "freddo", "fredda", "freddi", "fredde"),
  gap("La neve è ___.", "bianca", "bianco", "bianchi", "bianche"),
  gap("I cuscini sono ___.", "morbidi", "morbido", "morbida", "morbide"),
  gap("Le scarpe sono ___.", "nuove", "nuova", "nuovi", "nuovo"),
  gap("Il treno è ___.", "veloce", "veloci", "veloca", "veloco"),
  gap("La strada è ___.", "lunga", "lungo", "lunghi", "lunghe"),
  gap("I bambini sono ___.", "allegri", "allegro", "allegra", "allegre"),
  gap("Le zie sono ___.", "simpatiche", "simpatica", "simpatici", "simpatico"),
  gap("Il cane è ___.", "fedele", "fedeli", "fedela", "fedelo"),
];
/** Trova la qualità: [qualità, parole che non sono qualità]. */
const qualityAmong: [string, string[]][] = [
  ["morbido", ["cuscino", "dormire", "letto"]], ["veloce", ["treno", "correre", "strada"]], ["alto", ["albero", "salire", "monte"]],
  ["gentile", ["amico", "aiutare", "sorriso"]], ["luminoso", ["sole", "brillare", "lampada"]], ["profumato", ["fiore", "annusare", "sapone"]],
  ["rumoroso", ["tamburo", "suonare", "treno"]], ["coraggioso", ["pompiere", "salvare", "leone"]], ["pesante", ["zaino", "portare", "sasso"]],
  ["liscio", ["vetro", "toccare", "tavolo"]], ["affamato", ["lupo", "mangiare", "pranzo"]], ["pulito", ["bagno", "lavare", "sapone"]],
  ["felice", ["festa", "ridere", "amico"]], ["stretto", ["ponte", "passare", "strada"]], ["lungo", ["fiume", "correre", "treno"]],
  ["rotondo", ["palla", "rotolare", "ruota"]], ["pigro", ["gatto", "dormire", "divano"]], ["piccolo", ["topo", "squittire", "formica"]],
  ["saporito", ["sugo", "mangiare", "pizza"]],
];
const adjectiveQs: Q[] = [
  ...adjectiveAgree.map((g) => q("Scegli la qualità scritta nel modo giusto", g.a, g.wrong, g.s)),
  ...qualityAmong.map(([a, wrong]) => q("Quale parola è una qualità (dice com'è una cosa)?", a, wrong)),
];
const nameQualityBins = ["Nome", "Qualità"];
const nouns12 = ["gatto", "scuola", "fiore", "zaino", "nuvola", "treno", "matita", "finestra", "montagna", "coniglio", "orologio", "tavolo"];
const qualities12 = ["alto", "veloce", "morbido", "gentile", "luminoso", "stretto", "lungo", "felice", "pesante", "simpatico", "rotondo", "coraggioso"];
const actions12 = ["correre", "saltare", "leggere", "dormire", "scrivere", "cantare", "mangiare", "ridere", "nuotare", "disegnare", "giocare", "volare"];
const inBin = (words: readonly string[], bin: number): Sorted[] => words.map((w): Sorted => [w, bin]);

const animalVoices: Pair[] = [
  ["il cane", "abbaia"], ["il gatto", "miagola"], ["il cavallo", "nitrisce"], ["la pecora", "bela"], ["la mucca", "muggisce"],
  ["il leone", "ruggisce"], ["il lupo", "ulula"], ["l'asino", "raglia"], ["la rana", "gracida"], ["l'ape", "ronza"],
  ["il pulcino", "pigola"], ["il serpente", "sibila"], ["il maiale", "grugnisce"], ["l'elefante", "barrisce"], ["il topo", "squittisce"],
  ["il corvo", "gracchia"], ["la colomba", "tuba"], ["l'oca", "starnazza"], ["la cicala", "frinisce"], ["la gallina", "chioccia"],
];
const actionBins = ["Azione", "Non è un'azione"];

const tenseBinsG2 = ["Passato (ieri)", "Presente (oggi)", "Futuro (domani)"];
const tenseSortG2: Sorted[] = [
  ...inBin(["ho mangiato", "sono andato", "giocavo", "ho letto", "dormivo", "ho corso", "sei caduto", "abbiamo vinto", "cantava", "hanno riso"], 0),
  ...inBin(["mangio", "vado", "gioco", "leggo", "dormi", "corre", "cadiamo", "vincete", "cantano", "rido"], 1),
  ...inBin(["mangerò", "andrò", "giocherò", "leggerò", "dormirai", "correrà", "cadremo", "vincerete", "canteranno", "riderò"], 2),
];
const tenseGapsG2: Gap[] = [
  gap("Ieri Marco ___ al parco.", "è andato", "va", "andrà"),
  gap("Ieri la nonna ___ una torta.", "ha preparato", "prepara", "preparerà"),
  gap("L'anno scorso noi ___ al mare.", "siamo andati", "andiamo", "andremo"),
  gap("Ieri sera il gatto ___ sul divano.", "ha dormito", "dorme", "dormirà"),
  gap("Ieri Sara ___ un libro.", "ha letto", "legge", "leggerà"),
  gap("Ieri i bambini ___ a nascondino.", "hanno giocato", "giocano", "giocheranno"),
  gap("Due giorni fa ___ tantissimo.", "ha piovuto", "piove", "pioverà"),
  gap("Ieri il gallo ___ all'alba.", "ha cantato", "canta", "canterà"),
  gap("In questo momento il cane ___ in giardino.", "corre", "correrà", "correva"),
  gap("Adesso la maestra ___ la lezione.", "spiega", "spiegherà", "ha spiegato"),
  gap("In questo momento il gatto ___.", "dorme", "dormirà", "dormiva"),
  gap("Adesso Anna ___ un disegno.", "fa", "farà", "faceva"),
  gap("In questo momento noi ___ la pizza.", "mangiamo", "mangeremo", "mangiavamo"),
  gap("In questo momento gli uccelli ___.", "cantano", "canteranno", "cantavano"),
  gap("Ora i bambini ___ in classe.", "sono", "saranno", "erano"),
  gap("Adesso il treno ___ dalla stazione.", "parte", "partirà", "partiva"),
  gap("Domani Marco ___ dai nonni.", "andrà", "è andato", "andava"),
  gap("Domani la zia ___ una torta.", "preparerà", "ha preparato", "preparava"),
  gap("Fra un mese ___ l'estate.", "arriverà", "è arrivata", "arrivava"),
  gap("Domani noi ___ al mare.", "andremo", "siamo andati", "andavamo"),
  gap("Domani sera i nonni ___ a cena da noi.", "verranno", "sono venuti", "venivano"),
  gap("Dopodomani Sara ___ dieci anni.", "compirà", "ha compiuto", "compiva"),
  gap("La prossima settimana ___ la scuola.", "comincerà", "è cominciata", "cominciava"),
  gap("Domani il sole ___ alle sei.", "sorgerà", "è sorto", "sorgeva"),
];

// --- Le parole: ordine alfabetico, sinonimi, contrari, famiglie -----------------------------------

const alphabetSeqs: Seq[] = [
  "A B C D E", "F G H I L", "M N O P Q", "R S T U V Z", "B D F H", "A E I O U", "C G M R T", "D L P S Z", "B F N Q V", "E H O T",
  "ape cane dado elefante", "banana fiore gatto luna", "mela nave orso pane", "rana sole topo uva", "albero barca casa dente",
  "fata gufo isola lupo", "mare neve oca pera", "quadro rosa stella treno", "amico bosco cielo drago erba", "gioco hotel idea libro",
  "tigre uovo vento zaino", "cuoco fuoco luogo suono", "bici moto nave treno", "autunno estate inverno primavera",
  "blu giallo rosso verde", "gatto leone pantera tigre",
].map(phrase);
const alphabetQs: Q[] = [
  q("Quale lettera viene dopo la F nell'alfabeto?", "G", ["E", "H", "L"]),
  q("Quale lettera viene dopo la C nell'alfabeto?", "D", ["B", "E", "F"]),
  q("Quale lettera viene dopo la L nell'alfabeto?", "M", ["I", "N", "O"]),
  q("Quale lettera viene dopo la P nell'alfabeto?", "Q", ["O", "R", "S"]),
  q("Quale lettera viene dopo la S nell'alfabeto?", "T", ["R", "U", "V"]),
  q("Quale lettera viene dopo la U nell'alfabeto?", "V", ["T", "Z", "S"]),
  q("Quale lettera viene dopo la H nell'alfabeto?", "I", ["G", "L", "M"]),
  q("Quale lettera viene prima della D?", "C", ["E", "B", "F"]),
  q("Quale lettera viene prima della G?", "F", ["H", "E", "I"]),
  q("Quale lettera viene prima della N?", "M", ["O", "L", "P"]),
  q("Quale lettera viene prima della R?", "Q", ["S", "P", "T"]),
  q("Quale lettera viene prima della Z?", "V", ["U", "T", "S"]),
  q("Quale lettera viene prima della B?", "A", ["C", "D", "E"]),
  q("Qual è la prima lettera dell'alfabeto?", "A", ["B", "Z", "E"]),
  q("Qual è l'ultima lettera dell'alfabeto italiano?", "Z", ["V", "U", "A"]),
  q("Quale parola viene prima in ordine alfabetico?", "ape", ["cane", "mela", "sole"]),
  q("Quale parola viene prima in ordine alfabetico?", "banana", ["fiore", "luna", "rana"]),
  q("Quale parola viene prima in ordine alfabetico?", "casa", ["dado", "gatto", "topo"]),
  q("Quale parola viene prima in ordine alfabetico?", "albero", ["barca", "nave", "zaino"]),
  q("Quale parola viene prima in ordine alfabetico?", "drago", ["erba", "fata", "gufo"]),
  q("Quale parola viene prima in ordine alfabetico?", "luna", ["mare", "neve", "orso"]),
  q("Quale parola viene prima in ordine alfabetico?", "pane", ["rana", "sole", "uva"]),
  q("Quale parola viene per ultima in ordine alfabetico?", "zebra", ["ape", "mela", "sole"]),
  q("Quale parola viene per ultima in ordine alfabetico?", "uva", ["cane", "fiore", "pane"]),
  q("Quale parola viene per ultima in ordine alfabetico?", "topo", ["dado", "gatto", "rana"]),
  q("Quale parola viene per ultima in ordine alfabetico?", "sole", ["luna", "mare", "neve"]),
  q("Quale parola viene per ultima in ordine alfabetico?", "vento", ["barca", "isola", "orso"]),
];

const synonymsG2: Pair[] = [
  ["felice", "contento"], ["grande", "enorme"], ["piccolo", "minuscolo"], ["bello", "splendido"], ["veloce", "rapido"],
  ["casa", "abitazione"], ["regalo", "dono"], ["guardare", "osservare"], ["iniziare", "cominciare"], ["finire", "terminare"],
  ["sasso", "pietra"], ["strada", "via"], ["viso", "faccia"], ["urlare", "gridare"], ["calmo", "tranquillo"], ["stanco", "affaticato"],
  ["maestro", "insegnante"], ["dottore", "medico"], ["auto", "macchina"], ["sbaglio", "errore"], ["uguale", "identico"],
  ["gentile", "cortese"], ["vecchio", "anziano"], ["rompere", "spaccare"], ["saltare", "balzare"], ["zitto", "silenzioso"],
  ["furbo", "astuto"], ["buffo", "divertente"], ["paura", "timore"], ["bimbo", "bambino"],
];

const oppositesG2: Pair[] = [
  ["alto", "basso"], ["grande", "piccolo"], ["caldo", "freddo"], ["giorno", "notte"], ["aperto", "chiuso"], ["pieno", "vuoto"],
  ["veloce", "lento"], ["lungo", "corto"], ["dentro", "fuori"], ["sopra", "sotto"], ["bello", "brutto"], ["buono", "cattivo"],
  ["felice", "triste"], ["pulito", "sporco"], ["forte", "debole"], ["ricco", "povero"], ["giovane", "vecchio"], ["primo", "ultimo"],
  ["salire", "scendere"], ["entrare", "uscire"], ["accendere", "spegnere"], ["ridere", "piangere"], ["vincere", "perdere"],
  ["amico", "nemico"], ["dolce", "amaro"], ["duro", "morbido"], ["pesante", "leggero"], ["bagnato", "asciutto"], ["chiaro", "scuro"],
  ["largo", "stretto"], ["presto", "tardi"], ["tanto", "poco"], ["vicino", "lontano"], ["davanti", "dietro"],
  ["sveglio", "addormentato"], ["facile", "difficile"], ["vero", "falso"], ["ordinato", "disordinato"], ["iniziare", "finire"],
  ["comprare", "vendere"], ["domanda", "risposta"], ["sì", "no"],
];

/** Famiglie di parole: [capofamiglia, intruso, parole della famiglia]. */
const wordFamilies: [string, string, string[]][] = [
  ["mare", "martello", ["marinaio", "marea", "sottomarino"]], ["fiore", "fiocco", ["fioraio", "fiorire", "fiorellino"]],
  ["pane", "panda", ["panettiere", "panino", "panificio"]], ["carta", "carota", ["cartella", "cartoleria", "cartolina"]],
  ["libro", "libero", ["libreria", "libraio", "libretto"]], ["scuola", "scudo", ["scolaro", "scolastico", "scuolabus"]],
  ["gelato", "geloso", ["gelateria", "gelataio", "gelatiera"]], ["dente", "dentro", ["dentista", "dentiera", "dentifricio"]],
  ["latte", "lattina", ["lattaio", "latteria", "lattante"]], ["giardino", "giraffa", ["giardiniere", "giardinaggio", "giardinetto"]],
  ["pesce", "pesante", ["pescatore", "pescheria", "pesciolino"]], ["vento", "venerdì", ["ventaglio", "ventoso", "ventilatore"]],
  ["casa", "cassa", ["casetta", "casale", "casalinga"]], ["fuoco", "foca", ["focolare", "infuocato", "focoso"]],
  ["acqua", "aquila", ["acquario", "acquazzone", "acquedotto"]], ["terra", "terrore", ["terreno", "terrestre", "terremoto"]],
  ["sole", "soldi", ["solare", "soleggiato", "parasole"]], ["neve", "nervoso", ["nevicare", "nevicata", "nevoso"]],
  ["pioggia", "pioppo", ["piovere", "piovoso", "pioggerella"]], ["ombra", "ombelico", ["ombrello", "ombrellone", "ombroso"]],
  ["barca", "barba", ["barchetta", "barcaiolo", "imbarcare"]], ["colore", "collo", ["colorare", "colorato", "incolore"]],
  ["forno", "formica", ["fornaio", "infornare", "sfornare"]], ["cane", "canzone", ["canile", "cagnolino", "canino"]],
  ["campo", "campana", ["campagna", "campeggio", "campestre"]], ["bosco", "bocca", ["boscaiolo", "boschetto", "boscoso"]],
  ["giorno", "giostra", ["giornata", "giornale", "buongiorno"]],
];
const familyQs: Q[] = wordFamilies.map(([head, odd, family]) => q(`Quale parola non è della famiglia di «${head}»?`, odd, family));
const familyBins = ["Famiglia di MARE", "Famiglia di FIORE", "Famiglia di PANE"];
const familySort: Sorted[] = [
  ...inBin(["marinaio", "marea", "mareggiata", "marino", "sottomarino", "marittimo", "maremoto"], 0),
  ...inBin(["fioraio", "fiorire", "fioritura", "fiorellino", "fioriera", "fiorito", "sfiorire"], 1),
  ...inBin(["panettiere", "panino", "panificio", "paniere", "impanare", "panetteria", "pangrattato"], 2),
];

// --- La frase -----------------------------------------------------------------------------------

/** Punteggiatura: [frase senza il segno finale, segno giusto]. */
const endMarks: Choice2[] = [
  ["Che ore sono", "?"], ["Dove va il treno", "?"], ["Chi ha suonato alla porta", "?"], ["Quanti giorni ha una settimana", "?"],
  ["Perché il cielo è blu", "?"], ["Quando arriva la zia", "?"], ["Come si chiama il cane di Luca", "?"],
  ["Chi ha mangiato la torta", "?"], ["Chi viene al parco", "?"], ["Di che colore è la neve", "?"], ["Dov'è il gatto", "?"],
  ["Quanto costa il gelato", "?"],
  ["Evviva, abbiamo vinto", "!"], ["Che bella sorpresa", "!"], ["Aiuto, un ragno gigante", "!"],
  ["Attenzione, il pavimento è bagnato", "!"], ["Uffa, piove ancora", "!"], ["Ahi, che male", "!"], ["Che paura", "!"],
  ["Forza, corri", "!"], ["Bravissimo", "!"], ["Tanti auguri", "!"], ["Wow, che salto", "!"], ["Che buono questo gelato", "!"],
  ["La balena è un mammifero", "."], ["Il gatto dorme sul divano", "."], ["Marta legge un libro", "."],
  ["La settimana ha sette giorni", "."], ["Le api fanno il miele", "."], ["Il treno parte alle otto", "."], ["Oggi è martedì", "."],
  ["I pesci vivono nell'acqua", "."], ["In autunno cadono le foglie", "."], ["Il sole è una stella", "."], ["Luca beve il latte", "."],
  ["Il cane ha sete", "."], ["La neve è bianca", "."],
];
const MARKS = [".", "?", "!"];
const endMarkQs: Q[] = endMarks.map(([s, mark]) => q("Quale segno ci vuole alla fine della frase?", mark, MARKS, s));
const markBins = ["Punto .", "Domanda ?", "Esclamazione !"];
const endMarkSort: Sorted[] = endMarks.filter(([s]) => s.length <= 22).map(([s, mark]): Sorted => [s, MARKS.indexOf(mark)]);

const sentenceBins = ["È una frase", "Non è una frase"];
const sentenceOrNot: Sorted[] = [
  ...inBin(["Il cane abbaia.", "La rana salta.", "Mangio la mela.", "Il sole splende.", "Luca corre veloce.", "La zia legge.",
    "Il gatto beve.", "Piove forte.", "I pesci nuotano.", "Sara ride.", "Il treno parte.", "La luna brilla.", "Bevo il latte.",
    "Il gallo canta."], 0),
  ...inBin(["Cane il abbaia.", "La salta rana.", "Il gatto sul.", "Luca la con.", "Sole il splende.", "La zia di.", "Corre veloce il.",
    "Nuotano i nel.", "Il treno per.", "Luna la brilla.", "Sara e il.", "Latte il bevo.", "Un gallo sopra.", "Mela la rossa."], 1),
];

const sentencesG2: Seq[] = [
  "Il gatto dorme sul divano.", "La nonna prepara una torta.", "Luca gioca con il cane.", "Il treno arriva in stazione.",
  "Marta legge un libro nuovo.", "Il cane rincorre la palla.", "Oggi il sole splende.", "Le api volano sui fiori.",
  "Il pesce nuota nel mare.", "La maestra scrive alla lavagna.", "I bambini corrono nel prato.", "Paolo mangia un panino.",
  "La luna brilla nel cielo.", "Il nonno annaffia i fiori.", "Anna disegna una casa rossa.", "Il vento muove le foglie.",
  "Lo scoiattolo mangia una ghianda.", "Il pompiere spegne un incendio.", "La rana salta nello stagno.", "Giulia beve un succo fresco.",
  "Il gallo canta al mattino.", "Gli uccelli volano verso sud.", "La zia compra il pane.", "Il topo scappa dal gatto.",
  "La farfalla vola sul fiore.", "Il leone dorme sotto un albero.", "Sara porta lo zaino pesante.", "Le stelle brillano di notte.",
  "Il cuoco prepara la pasta.", "La neve copre i tetti.", "Tommaso suona la chitarra.", "Il fiume scorre verso valle.",
  "Elisa canta una bella canzone.", "Il coniglio mangia una carota.", "Dopo la pioggia spunta l'arcobaleno.",
].map(phrase);

/** Chi fa? Che cosa fa?: [frase, chi fa l'azione, azione, resto della frase]. */
const whoDoes: [string, string, string, string][] = [
  ["Il cane abbaia forte.", "Il cane", "abbaia", "forte"], ["Marta legge un libro.", "Marta", "legge", "un libro"],
  ["La rana salta nello stagno.", "La rana", "salta", "nello stagno"], ["Il nonno annaffia i fiori.", "Il nonno", "annaffia", "i fiori"],
  ["Luca mangia la pizza.", "Luca", "mangia", "la pizza"], ["Gli uccelli volano in cielo.", "Gli uccelli", "volano", "in cielo"],
  ["La maestra spiega la lezione.", "La maestra", "spiega", "la lezione"], ["Il gatto dorme sul divano.", "Il gatto", "dorme", "sul divano"],
  ["I bambini giocano in cortile.", "I bambini", "giocano", "in cortile"], ["Sara disegna un fiore.", "Sara", "disegna", "un fiore"],
  ["Il treno arriva in stazione.", "Il treno", "arriva", "in stazione"], ["La zia prepara la cena.", "La zia", "prepara", "la cena"],
  ["Il vento muove le foglie.", "Il vento", "muove", "le foglie"], ["Le api fanno il miele.", "Le api", "fanno", "il miele"],
  ["Paolo lava i piatti.", "Paolo", "lava", "i piatti"], ["Il sole scalda la terra.", "Il sole", "scalda", "la terra"],
  ["Il pompiere sale sulla scala.", "Il pompiere", "sale", "sulla scala"], ["La gallina cova le uova.", "La gallina", "cova", "le uova"],
  ["Anna suona il violino.", "Anna", "suona", "il violino"], ["Il fornaio impasta il pane.", "Il fornaio", "impasta", "il pane"],
];
const whoDoesQs: Q[] = whoDoes.flatMap(([s, who, action, rest]) => [
  q("Chi fa l'azione?", who, [action, rest], s),
  q("Che cosa fa? Trova l'azione", action, [who, rest], s),
]);
const jobActions: Pair[] = [
  ["il cuoco", "cucina"], ["la pittrice", "dipinge"], ["il medico", "cura"], ["la maestra", "insegna"], ["il sarto", "cuce"],
  ["il fornaio", "impasta"], ["la cantante", "canta"], ["il nuotatore", "nuota"], ["la ballerina", "danza"], ["lo scrittore", "scrive"],
  ["il pescatore", "pesca"], ["la postina", "consegna"], ["il muratore", "costruisce"], ["la fotografa", "fotografa"],
  ["il contadino", "semina"], ["il portiere", "para"], ["l'autista", "guida"], ["la giardiniera", "pota"], ["il pompiere", "spegne"],
  ["l'attrice", "recita"],
];

const seconda: Skill[] = [
  skill(
    meta("it-gn", ["g2"], 1, "🕷️", "GN oppure NI?", "GN or NI?"),
    gapBank(among(gnForms, gnWords), COMPLETE),
    sortBank(["GN", "NI"], holes(["gn", "ni"], gnWords), { prompt: { it: "Al posto dei puntini ci vuole GN o NI?", en: "GN or NI?" } }),
  ),
  skill(
    meta("it-gli", ["g2"], 1, "🍃", "GLI oppure LI?", "GLI or LI?"),
    gapBank(among(gliForms, gliWords), COMPLETE),
    sortBank(["GLI", "LI"], holes(gliForms, gliWords), { prompt: { it: "Al posto dei puntini ci vuole GLI o LI?", en: "GLI or LI?" } }),
  ),
  skill(
    meta("it-articoli-seconda", ["g2"], 2, "🏷️", "Gli articoli", "Articles"),
    gapBank(articleGapsG2, { it: "Quale articolo ci vuole?", en: "Which article is right?" }),
    sortBank(articleKindBins, articleKinds, { prompt: { it: "L'articolo è determinativo o indeterminativo?", en: "Definite or indefinite article?" } }),
  ),
  skill(
    meta("it-sci-sce", ["g2"], 2, "🧣", "SCI SCE, SCHI SCHE", "SCI SCE, SCHI SCHE"),
    gapBank(among(sciForms, sciWords), COMPLETE),
    sortBank(sciBins, sciSort, { prompt: { it: "Suono dolce o suono duro? Leggi e scegli il cestino", en: "Soft or hard sound?" } }),
  ),
  skill(
    meta("it-qu-cu-cqu", ["g2"], 3, "💧", "QU, CU oppure CQU?", "QU, CU or CQU?"),
    gapBank(among(quForms, quWords), COMPLETE),
    sortBank(["QU", "CU", "CQU"], holes(quForms, quWords), { prompt: { it: "Al posto dei puntini ci vuole QU, CU o CQU?", en: "QU, CU or CQU?" } }),
  ),
  skill(
    meta("it-mp-mb", ["g2"], 3, "🥁", "MP e MB: M oppure N?", "MP and MB: M or N?"),
    gapBank(among(mnForms, mnWords), { it: "M oppure N? Davanti a P e B ci vuole sempre la M", en: "M or N?" }),
    sortBank(["Manca M", "Manca N"], holes(mnForms, mnWords), { prompt: { it: "Quale lettera manca al posto dei puntini?", en: "Which letter is missing?" } }),
  ),
  skill(
    meta("it-nomi-comuni-propri", ["g2"], 3, "🗺️", "Nomi comuni e nomi propri", "Common and proper nouns"),
    sortBank(properBins, properNames, {
      prompt: { it: "Nome comune o nome proprio? (I nomi propri vogliono la maiuscola)", en: "Common or proper noun?" },
      ask: (t) => `«${t}» è un…`,
    }),
  ),
  skill(
    meta("it-ordine-alfabetico", ["g2"], 3, "🔤", "L'ordine alfabetico", "Alphabetical order"),
    seqBank(alphabetSeqs, { it: "Metti in ordine alfabetico", en: "Put in alphabetical order" }),
    quizBank(alphabetQs),
  ),
  skill(meta("it-doppie", ["g2"], 4, "✌️", "Le doppie", "Double letters"), gapBank(doublesG2, WHICH_WORD), syllableBank(doubleSyllables)),
  skill(
    meta("it-genere", ["g2"], 4, "🚻", "Maschile o femminile?", "Masculine or feminine?"),
    sortBank(genderBins, genderNouns, { prompt: SORT_WORDS, ask: (t) => `Il nome «${t}» è…` }),
    pairBank(genderPairs),
  ),
  skill(
    meta("it-numero", ["g2"], 4, "👥", "Singolare e plurale", "Singular and plural"),
    quizBank(pluralQsG2),
    pairBank(pluralPairsG2),
    sortBank(numberBins, numberNouns, { prompt: SORT_WORDS }),
  ),
  skill(
    meta("it-accento", ["g2"], 5, "🎯", "L'accento", "The accent"),
    gapBank(accentG2, WHICH_WORD),
    sortBank(accentBins, accentSort, { prompt: { it: "Queste parole sono scritte senza accento: quali lo vogliono?", en: "Which words need an accent?" } }),
  ),
  skill(
    meta("it-apostrofo", ["g2"], 5, "✂️", "L'apostrofo", "The apostrophe"),
    quizBank(apostropheQs),
    sortBank(unBins, unSort, { prompt: { it: "UN oppure UN'? (UN' solo davanti ai nomi femminili)", en: "UN or UN'?" } }),
  ),
  skill(
    meta("it-aggettivi-seconda", ["g2"], 5, "🎨", "Com'è? Le qualità", "What is it like? Adjectives"),
    quizBank(adjectiveQs),
    sortBank(nameQualityBins, [...inBin(nouns12, 0), ...inBin(qualities12, 1)], { prompt: SORT_WORDS }),
  ),
  skill(
    meta("it-sillabe-seconda", ["g2"], 6, "🧩", "Dividere in sillabe", "Splitting into syllables"),
    quizBank(syllableSplitQs),
    syllableBank(syllablesG2),
  ),
  skill(
    meta("it-e-con-accento", ["g2"], 6, "🤔", "È oppure E?", "È or E?"),
    gapBank(among(eForms, eGaps), { it: "È oppure E?", en: "È or E?" }),
    sortBank(eBins, eSort, { prompt: { it: "Al posto del trattino ci vuole È oppure E?", en: "È or E?" } }),
  ),
  skill(
    meta("it-verbi-azioni", ["g2"], 6, "🏃", "Le azioni: i verbi", "Actions: verbs"),
    pairBank(animalVoices, { ask: (a) => `Che verso fa ${a}? Scegli il verbo giusto`, visualA: false }),
    sortBank(actionBins, [...inBin(actions12, 0), ...inBin(nouns12.slice(0, 7), 1), ...inBin(qualities12.slice(0, 7), 1)], { prompt: SORT_WORDS }),
  ),
  skill(
    meta("it-ha-a", ["g2"], 7, "🤔", "HA oppure A?", "HA or A?"),
    gapBank(among(haForms, haGaps), { it: "HA oppure A?", en: "HA or A?" }),
    sortBank(haBins, haSort, { prompt: { it: "Al posto del trattino ci vuole HA oppure A?", en: "HA or A?" } }),
  ),
  skill(
    meta("it-ho-o", ["g2"], 7, "🤔", "HO oppure O?", "HO or O?"),
    gapBank(among(hoForms, hoGaps), { it: "HO oppure O?", en: "HO or O?" }),
    sortBank(hoBins, hoSort, { prompt: { it: "Al posto del trattino ci vuole HO oppure O?", en: "HO or O?" } }),
  ),
  skill(
    meta("it-sinonimi-seconda", ["g2"], 7, "🤝", "I sinonimi", "Synonyms"),
    pairBank(synonymsG2, { ask: (a) => `Quale parola ha lo stesso significato di «${a}»?` }),
  ),
  skill(
    meta("it-contrari-seconda", ["g2"], 7, "↔️", "I contrari", "Opposites"),
    pairBank(oppositesG2, { ask: (a) => `Qual è il contrario di «${a}»?` }),
  ),
  skill(
    meta("it-hanno-anno", ["g2"], 8, "🤔", "HANNO oppure ANNO?", "HANNO or ANNO?"),
    gapBank(among(hannoForms, hannoGaps), { it: "HANNO oppure ANNO?", en: "HANNO or ANNO?" }),
    sortBank(hannoBins, hannoSort, { prompt: { it: "Al posto del trattino ci vuole HANNO oppure ANNO?", en: "HANNO or ANNO?" } }),
  ),
  skill(
    meta("it-hai-ai", ["g2"], 8, "🤔", "HAI oppure AI?", "HAI or AI?"),
    gapBank(haiGaps, { it: "HAI, AI oppure AHI?", en: "HAI, AI or AHI?" }),
    sortBank(haiBins, haiSort, { prompt: { it: "Al posto del trattino ci vuole HAI oppure AI?", en: "HAI or AI?" } }),
  ),
  skill(
    meta("it-tempo-verbi", ["g2"], 8, "⏳", "Ieri, oggi, domani", "Yesterday, today, tomorrow"),
    gapBank(tenseGapsG2, { it: "Scegli il verbo al tempo giusto", en: "Choose the verb in the right tense" }),
    sortBank(tenseBinsG2, tenseSortG2, { prompt: { it: "Quando succede? Passato, presente o futuro?", en: "Past, present or future?" } }),
  ),
  skill(
    meta("it-punteggiatura-seconda", ["g2"], 8, "❗", "Punto, ? e !", "Full stop, ? and !"),
    quizBank(endMarkQs),
    sortBank(markBins, endMarkSort, { prompt: { it: "Quale segno ci vuole alla fine di ogni frase?", en: "Which mark ends each sentence?" } }),
  ),
  skill(
    meta("it-ce-ci-sono", ["g2"], 9, "👀", "C'È, CI SONO, C'ERA", "There is, there are, there was"),
    gapBank(ceGaps, { it: "Completa la frase nel modo giusto", en: "Complete the sentence" }),
    sortBank(ceBins, ceSort, { prompt: { it: "Sul tavolo, in cielo, in classe… C'È oppure CI SONO?", en: "There is or there are?" } }),
  ),
  skill(
    meta("it-frase-non-frase", ["g2"], 9, "✅", "Frase o non frase?", "Sentence or not?"),
    sortBank(sentenceBins, sentenceOrNot, {
      prompt: { it: "È una frase oppure no? Leggi bene", en: "Is it a sentence or not?" },
      ask: (t) => `«${t}» È una frase?`,
    }),
  ),
  skill(meta("it-frasi-seconda", ["g2"], 9, "🧩", "Riordina la frase", "Put the sentence in order"), seqBank(sentencesG2, ORDER_WORDS)),
  skill(
    meta("it-nome-qualita-azione", ["g2"], 9, "🗂️", "Nome, qualità o azione?", "Noun, adjective or verb?"),
    sortBank(["Nome", "Qualità", "Azione"], [...inBin(nouns12, 0), ...inBin(qualities12, 1), ...inBin(actions12, 2)], {
      prompt: SORT_WORDS,
      ask: (t) => `La parola «${t}» è…`,
    }),
  ),
  skill(
    meta("it-chi-fa-che-cosa-fa", ["g2"], 10, "🕵️", "Chi fa? Che cosa fa?", "Who does it? What do they do?"),
    quizBank(whoDoesQs),
    pairBank(jobActions),
  ),
  skill(
    meta("it-famiglie-di-parole", ["g2"], 10, "👪", "Famiglie di parole", "Word families"),
    quizBank(familyQs),
    sortBank(familyBins, familySort, { prompt: { it: "Metti ogni parola nella sua famiglia", en: "Put each word in its family" } }),
  ),
];

// =============================================================================================
// CLASSE 3ª — il nome, l'articolo, l'aggettivo, il verbo all'indicativo, la frase
// =============================================================================================

// --- Ortografia di ripasso -----------------------------------------------------------------------

const spellingG3: Gap[] = [
  gap("Il nonno ___ sempre ragione.", "ha", "a", "à"),
  gap("Sara ha una bici nuova: ___ ricevuta ieri.", "l'ha", "la", "l'a", "là"),
  gap("I bambini ___ visto un riccio in giardino.", "hanno", "anno", "hano"),
  gap("___ scorso ho imparato a nuotare.", "L'anno", "L'hanno", "Lanno"),
  gap("Il gelato? I bambini ___ mangiato tutto.", "l'hanno", "l'anno", "lanno", "l'hano"),
  gap("Nel ___ nuotano i cigni.", "lago", "l'ago", "l'hago"),
  gap("Per cucire servono il filo e ___.", "l'ago", "lago", "l'hago"),
  gap("La ___ splende nel cielo.", "luna", "l'una", "l'huna"),
  gap("Ci vediamo dopo pranzo, verso ___.", "l'una", "luna", "lu'na"),
  gap("Il pirata cerca ___ nel forziere.", "l'oro", "loro", "l'horo"),
  gap("I nonni portano a spasso il ___ cane.", "loro", "l'oro", "lo'ro"),
  gap("In cielo ___ il sole.", "c'è", "ce", "cè", "c'e"),
  gap("Non ___ la faccio a portare lo zaino.", "ce", "c'è", "cè"),
  gap("Ieri ___ un bel sole.", "c'era", "cera", "c'èra"),
  gap("Le api producono il miele e la ___.", "cera", "c'era", "cèra"),
  gap("___ una volta un re.", "C'era", "Cera", "C'èra"),
  gap("___ la capitale d'Italia?", "Qual è", "Qual'è", "Qualè", "Qual e"),
  gap("Aspetta ___, arrivo subito!", "un po'", "un pò", "un po"),
  gap("Vorrei ___ fetta di torta.", "un'altra", "un altra", "unaltra"),
  gap("Luca cerca ___ foglio.", "un altro", "un'altro", "unaltro"),
  gap("Mi piace giocare ___.", "all'aperto", "al aperto", "allaperto"),
  gap("È successo ___.", "all'improvviso", "al improvviso", "allimprovviso"),
  gap("Io e Marta andiamo sempre ___.", "d'accordo", "daccordo", "d'acordo"),
  gap("___ la squadra ha vinto il torneo.", "Quest'anno", "Questanno", "Quest anno"),
  gap("Mi piace ___ la pizza.", "soprattutto", "sopratutto", "sopprattutto"),
  gap("Sei ___ bravo!", "davvero", "davero", "d'avvero"),
  gap("L'___ decolla dalla pista.", "aeroplano", "aereoplano", "areoplano"),
  gap("La ___ comincia alle otto.", "lezione", "lezzione", "lezzone"),
  gap("Alla ___ dei treni c'è tanta gente.", "stazione", "stazzione", "stasione"),
  gap("Fai ___ quando attraversi la strada.", "attenzione", "attenzzione", "atenzione"),
  gap("A ___ mangio pane e marmellata.", "colazione", "colazzione", "collazione"),
  gap("Che bella ___!", "emozione", "emozzione", "emmozione"),
  gap("Il ___ è azzurro.", "cielo", "celo", "ciello"),
  gap("La ___ studia la natura.", "scienza", "scenza", "sciensa"),
  gap("Lo ___ fa esperimenti in laboratorio.", "scienziato", "scenziato", "scienzato"),
  gap("L'___ delle mani è importante.", "igiene", "igene", "iggiene"),
  gap("La ___ del lago è liscia.", "superficie", "superfice", "superfficie"),
  gap("Nell'armadio ci sono due ___ bianche.", "camicie", "camice", "camicce"),
  gap("Il cibo è ___ per tutti.", "sufficiente", "sufficente", "suficiente"),
  gap("La maestra ha una grande ___ degli animali.", "conoscenza", "conoscienza", "connoscenza"),
  gap("L'___ sale al quinto piano.", "ascensore", "ascensiore", "asciensore"),
  gap("Lo zio lavora in un ___ molto grande.", "ufficio", "uficio", "ufficcio"),
  gap("Il gatto ha ___ il topo.", "acchiappato", "achiappato", "acchiapato"),
];
const ieBins = ["Si scrive IE", "Si scrive E"];
const ieSort: Sorted[] = [
  ...inBin(["il c_lo blu", "soc_tà", "una spec_", "superfic_", "suffic_nte", "ig_ne", "sc_nza", "cosc_nza", "sc_nziato", "effic_nte"], 0),
  ...inBin(["c_na", "c_stino", "dolc_", "luc_", "pesc_", "sc_na", "conosc_nza", "asc_nsore", "cresc_re", "g_nte", "g_lato", "aranc_",
    "gocc_", "spiagg_"], 1),
];

const monosyllables: Gap[] = [
  gap("La nonna mi ___ un bacio.", "dà", "da"), gap("Il treno arriva ___ Milano.", "da", "dà"),
  gap("Chi ti ___ la merenda?", "dà", "da"), gap("Vado ___ Luca a giocare.", "da", "dà"),
  gap("Metti il libro ___ sopra.", "là", "la"), gap("Oggi ___ maestra spiega le frazioni.", "la", "là"),
  gap("Guarda ___ in fondo!", "là", "la"), gap("Prendo ___ palla e gioco.", "la", "là"),
  gap("Il gatto è ___ sul tetto.", "lì", "li"), gap("I biscotti? Io ___ ho mangiati.", "li", "lì"),
  gap("Resta ___ e non muoverti.", "lì", "li"), gap("Gli amici? Io ___ vedo domani.", "li", "lì"),
  gap("Hai detto ___ o no?", "sì", "si"), gap("Luca ___ lava le mani.", "si", "sì"),
  gap("Certo che ___, vengo anch'io!", "sì", "si"), gap("Il gatto ___ lecca il pelo.", "si", "sì"),
  gap("Non voglio ___ pane né pasta.", "né", "ne"), gap("Di biscotti ___ ho mangiati tre.", "ne", "né"),
  gap("Non è ___ alto né basso.", "né", "ne"), gap("Me ___ vado a casa.", "ne", "né"),
  gap("Lui pensa solo a ___.", "sé", "se"), gap("Resto a casa ___ piove.", "se", "sé"),
  gap("Chi fa da ___ fa per tre.", "sé", "se"), gap("Vengo ___ mi inviti.", "se", "sé"),
  gap("Vuoi il ___ o il latte?", "tè", "te"), gap("Questo regalo è per ___.", "te", "tè"),
  gap("La nonna beve il ___ con il limone.", "tè", "te"), gap("Vengo con ___ al parco.", "te", "tè"),
  gap("Il cane ___ in giardino.", "è", "e"), gap("Il cane ___ il gatto giocano.", "e", "è"),
];

// --- Il nome -------------------------------------------------------------------------------------

const concreteBins = ["Concreto", "Astratto"];
const concreteAbstract: Sorted[] = [
  ...inBin(["tavolo", "pioggia", "stella", "zaino", "gatto", "fiume", "martello", "biscotto", "montagna", "bicicletta", "sabbia",
    "finestra", "nuvola", "pane", "sasso"], 0),
  ...inBin(["amicizia", "paura", "gioia", "coraggio", "fantasia", "pace", "libertà", "bontà", "tristezza", "pazienza", "allegria",
    "fortuna", "giustizia", "curiosità", "gentilezza", "felicità", "onestà", "rabbia", "speranza", "noia"], 1),
];
const qualityNouns: Pair[] = [
  ["gentile", "gentilezza"], ["bello", "bellezza"], ["alto", "altezza"], ["triste", "tristezza"], ["felice", "felicità"],
  ["curioso", "curiosità"], ["buono", "bontà"], ["libero", "libertà"], ["allegro", "allegria"], ["pigro", "pigrizia"],
  ["furbo", "furbizia"], ["forte", "forza"], ["debole", "debolezza"], ["dolce", "dolcezza"], ["largo", "larghezza"],
  ["lungo", "lunghezza"], ["profondo", "profondità"], ["veloce", "velocità"], ["sincero", "sincerità"], ["onesto", "onestà"],
  ["paziente", "pazienza"], ["elegante", "eleganza"], ["amico", "amicizia"], ["coraggioso", "coraggio"], ["pauroso", "paura"],
  ["giusto", "giustizia"], ["povero", "povertà"], ["ricco", "ricchezza"], ["saggio", "saggezza"], ["stanco", "stanchezza"],
];

const derivedPairs: Pair[] = [
  ["pane", "panettiere"], ["fiore", "fioraio"], ["latte", "lattaio"], ["libro", "libreria"], ["dente", "dentista"],
  ["mare", "marinaio"], ["scarpa", "scarpiera"], ["sale", "saliera"], ["pesce", "pescatore"], ["cane", "canile"],
  ["bosco", "boscaiolo"], ["carta", "cartoleria"], ["forno", "fornaio"], ["vetro", "vetraio"], ["pino", "pineta"],
  ["giornale", "giornalaio"], ["gelato", "gelateria"], ["zucchero", "zuccheriera"], ["giardino", "giardiniere"],
  ["campana", "campanile"], ["orologio", "orologiaio"], ["farmaco", "farmacista"], ["barca", "barcaiolo"], ["pizza", "pizzeria"],
  ["arte", "artista"], ["benzina", "benzinaio"], ["pasta", "pastificio"], ["frutta", "frutteto"], ["oliva", "oliveto"],
  ["porta", "portiere"],
];
const derivedBins = ["Primitivo", "Derivato"];
const derivedSort: Sorted[] = derivedPairs.slice(0, 15).flatMap(([a, b]): Sorted[] => [[a, 0], [b, 1]]);

const alteredBins = ["Diminutivo", "Accrescitivo", "Dispregiativo"];
const alteredSort: Sorted[] = [
  ...inBin(["gattino", "tavolino", "casetta", "fiorellino", "stradina", "manina", "uccellino", "alberello", "libretto", "orsetto",
    "scarpina", "paesino", "nasino", "barchetta"], 0),
  ...inBin(["librone", "ragazzone", "nasone", "portone", "macchinone", "omone", "gattone", "piedone", "scatolone", "pentolone",
    "bottiglione", "dentone"], 1),
  ...inBin(["tempaccio", "parolaccia", "giornataccia", "ragazzaccio", "ventaccio", "lavoraccio", "cagnaccio", "tipaccio", "libraccio",
    "stradaccia", "cartaccia", "boccaccia", "gattaccio", "postaccio"], 2),
];
/** Falsi alterati: [falso alterato, veri alterati]. */
const fakeAltered: [string, string[]][] = [
  ["bottone", ["librone", "nasone", "gattone"]], ["mattone", ["scatolone", "omone", "piedone"]],
  ["burrone", ["macchinone", "ragazzone", "pentolone"]], ["limone", ["dentone", "librone", "nasone"]],
  ["tacchino", ["gattino", "tavolino", "uccellino"]], ["mulino", ["paesino", "nasino", "fiorellino"]],
  ["postino", ["gattino", "tavolino", "nasino"]], ["rapina", ["manina", "scarpina", "stradina"]],
  ["lampone", ["omone", "gattone", "portone"]], ["focaccia", ["parolaccia", "cartaccia", "boccaccia"]],
  ["merletto", ["libretto", "orsetto", "alberello"]], ["cavalletto", ["libretto", "orsetto", "casetta"]],
  ["torrone", ["nasone", "piedone", "librone"]], ["melone", ["gattone", "omone", "dentone"]],
  ["polpaccio", ["ventaccio", "tipaccio", "lavoraccio"]], ["laccio", ["tempaccio", "cagnaccio", "gattaccio"]],
  ["girino", ["uccellino", "gattino", "paesino"]], ["aquilone", ["librone", "scatolone", "pentolone"]],
  ["mattino", ["tavolino", "paesino", "nasino"]], ["fumetto", ["libretto", "orsetto", "barchetta"]],
];
const alteredQs: Q[] = [
  ...sortedQs(alteredBins, alteredSort, (t) => `«${t}» è un nome alterato: di che tipo?`),
  ...fakeAltered.map(([fake, real]) => q("Attenzione al falso alterato: quale NON è un nome alterato?", fake, real)),
];

const collectivePairs: Pair[] = [
  ["gregge", "pecore"], ["branco", "lupi"], ["sciame", "api"], ["stormo", "uccelli"], ["flotta", "navi"], ["squadra", "giocatori"],
  ["classe", "alunni"], ["pineta", "pini"], ["biblioteca", "libri"], ["orchestra", "musicisti"], ["coro", "cantanti"],
  ["mandria", "mucche"], ["costellazione", "stelle"], ["arcipelago", "isole"], ["pinacoteca", "quadri"], ["vigneto", "viti"],
  ["fogliame", "foglie"], ["equipaggio", "marinai"], ["pubblico", "spettatori"], ["cucciolata", "cuccioli"], ["abetaia", "abeti"],
  ["canneto", "canne"], ["clientela", "clienti"], ["tifoseria", "tifosi"], ["uliveto", "ulivi"], ["pollame", "polli"],
  ["roseto", "rose"], ["mobilia", "mobili"], ["scogliera", "scogli"], ["gradinata", "gradini"], ["dentatura", "denti"],
  ["capigliatura", "capelli"],
];
const collectiveBins = ["Nome collettivo", "Nome individuale"];
const collectiveSort: Sorted[] = [
  ...inBin(["gregge", "branco", "sciame", "stormo", "flotta", "squadra", "classe", "pineta", "biblioteca", "orchestra", "coro",
    "mandria", "folla", "arcipelago"], 0),
  ...inBin(["pecora", "lupo", "ape", "uccello", "nave", "giocatore", "alunno", "pino", "libro", "musicista", "cantante", "mucca",
    "persona", "isola"], 1),
];

/** Nomi composti: [primo pezzo, secondo pezzo, pezzi che non c'entrano]. */
const compounds: [string, string, string[]][] = [
  ["asciuga", "mano", ["neve", "stazione", "baleno"]], ["arco", "baleno", ["mano", "tappi", "cenere"]],
  ["gira", "sole", ["forte", "bollo", "tappi"]], ["pesce", "cane", ["bollo", "polvere", "tappi"]],
  ["ferro", "via", ["sole", "noci", "mano"]], ["cassa", "forte", ["sole", "cane", "libro"]],
  ["cava", "tappi", ["sole", "forte", "notte"]], ["apri", "scatole", ["baleno", "sole", "forte"]],
  ["lava", "stoviglie", ["baleno", "forte", "notte"]], ["passa", "porto", ["baleno", "noci", "sole"]],
  ["aspira", "polvere", ["sole", "forte", "libro"]], ["schiaccia", "noci", ["baleno", "porto", "notte"]],
  ["mezza", "notte", ["tappi", "polvere", "cane"]], ["franco", "bollo", ["sole", "noci", "mano"]],
  ["salva", "gente", ["baleno", "notte", "bollo"]], ["segna", "libro", ["baleno", "forte", "polvere"]],
  ["spazza", "neve", ["bollo", "porto", "libro"]], ["para", "cadute", ["bollo", "libro", "tappi"]],
  ["tosta", "pane", ["sole", "forte", "neve"]], ["taglia", "erba", ["baleno", "forte", "porto"]],
  ["stuzzica", "denti", ["sole", "bollo", "neve"]], ["porta", "foglio", ["baleno", "forte", "notte"]],
  ["dopo", "scuola", ["tappi", "noci", "polvere"]], ["sotto", "marino", ["baleno", "bollo", "noci"]],
  ["capo", "stazione", ["baleno", "polvere", "tappi"]], ["copri", "letto", ["baleno", "bollo", "noci"]],
  ["attacca", "panni", ["baleno", "notte", "bollo"]], ["banco", "nota", ["sole", "erba", "denti"]],
  ["auto", "strada", ["tappi", "noci", "denti"]], ["terre", "moto", ["tappi", "noci", "bollo"]],
  ["scalda", "bagno", ["sole", "noci", "libro"]], ["cento", "piedi", ["tappi", "bollo", "polvere"]],
  ["gratta", "cielo", ["tappi", "denti", "libro"]],
];
const compoundQs: Q[] = compounds.map(([first, second, wrong]) => q(`Quale parola forma un nome composto con «${first}»?`, second, wrong));
const compoundBins = ["Nome composto", "Non composto"];
const compoundSort: Sorted[] = [
  ...inBin(["arcobaleno", "pescecane", "girasole", "cavatappi", "asciugamano", "ferrovia", "cassaforte", "apriscatole", "lavastoviglie",
    "passaporto", "aspirapolvere", "schiaccianoci", "mezzanotte", "francobollo", "grattacielo", "portafoglio"], 0),
  ...inBin(["farfalla", "coccodrillo", "armadio", "montagna", "quaderno", "finestra", "ombrello", "pantaloni", "cioccolato",
    "tartaruga", "lavagna", "martello", "giardino", "elefante", "pagliaccio", "coniglio"], 1),
];

// --- Articoli, aggettivi, pronomi ------------------------------------------------------------------

const articlesG3: [string, string[], string[]][] = [
  ["lo", ["psicologo", "pneumatico", "xilofono", "yogurt", "sport", "scherzo"], ["il", "la", "i"]],
  ["gli", ["gnocchi", "zii", "pneumatici", "scienziati", "scoiattoli", "zoccoli", "stivali"], ["i", "le", "lo"]],
  ["le", ["zebre", "uova", "dita", "braccia", "mani"], ["i", "gli", "la"]],
  ["il", ["problema", "cinema", "poeta", "gorilla", "pigiama"], ["la", "lo", "le"]],
  ["la", ["radio", "foto", "moto"], ["il", "lo", "i"]],
  ["uno", ["specchio", "gnomo", "psicologo", "yogurt", "zaino", "sbaglio", "scherzo", "zio"], ["un", "una", "un'"]],
  ["un'", ["amica", "isola", "ora"], ["un", "uno", "il"]],
  ["un", ["elefante", "orologio", "albero"], ["un'", "uno", "una"]],
];
const articleGapsG3: Gap[] = articlesG3.flatMap(([art, nouns, wrong]) => nouns.map((n) => gap(`___ ${n}`, art, ...wrong)));
const articleFitBins = ["IL / UN", "LO / UNO", "L' / UN"];
const articleFit: Sorted[] = [
  ...inBin(["cane", "gatto", "libro", "fiore", "treno", "quaderno", "sapone", "giardino", "cestino", "problema"], 0),
  ...inBin(["zaino", "gnomo", "scoiattolo", "yogurt", "specchio", "studente", "sciatore", "zucchero", "psicologo", "pneumatico",
    "xilofono", "sbaglio", "stivale", "scivolo", "struzzo"], 1),
  ...inBin(["albero", "orso", "elefante", "amico", "uccello", "imbuto", "occhio", "aereo", "orologio", "ombrello"], 2),
];

/** Trova l'aggettivo: [frase, aggettivo qualificativo, altre parole della frase]. */
const findAdjective: [string, string, string[]][] = [
  ["Il cane veloce rincorre la palla.", "veloce", ["cane", "rincorre", "palla"]],
  ["Marta indossa una sciarpa rossa.", "rossa", ["Marta", "indossa", "sciarpa"]],
  ["Nel bosco vive un lupo solitario.", "solitario", ["bosco", "vive", "lupo"]],
  ["La nonna prepara una torta squisita.", "squisita", ["nonna", "prepara", "torta"]],
  ["Un vento gelido soffia da nord.", "gelido", ["vento", "soffia", "nord"]],
  ["Il piccolo scoiattolo raccoglie le noci.", "piccolo", ["scoiattolo", "raccoglie", "noci"]],
  ["Luca ha comprato uno zaino nuovo.", "nuovo", ["Luca", "comprato", "zaino"]],
  ["Sul prato brillano gocce trasparenti.", "trasparenti", ["prato", "brillano", "gocce"]],
  ["La maestra racconta una storia divertente.", "divertente", ["maestra", "racconta", "storia"]],
  ["Il vecchio ponte attraversa il fiume.", "vecchio", ["ponte", "attraversa", "fiume"]],
  ["Paolo abita in una casa luminosa.", "luminosa", ["Paolo", "abita", "casa"]],
  ["Le rondini costruiscono nidi robusti.", "robusti", ["rondini", "costruiscono", "nidi"]],
  ["Il gatto dorme su un cuscino morbido.", "morbido", ["gatto", "dorme", "cuscino"]],
  ["Un'alta montagna domina la valle.", "alta", ["montagna", "domina", "valle"]],
  ["I bambini ascoltano una musica allegra.", "allegra", ["bambini", "ascoltano", "musica"]],
  ["Il pagliaccio ha un naso buffo.", "buffo", ["pagliaccio", "ha", "naso"]],
  ["Sara legge un libro interessante.", "interessante", ["Sara", "legge", "libro"]],
  ["La strada stretta sale verso il paese.", "stretta", ["strada", "sale", "paese"]],
  ["Il pescatore lancia la lunga rete.", "lunga", ["pescatore", "lancia", "rete"]],
  ["Dal forno esce un profumo delizioso.", "delizioso", ["forno", "esce", "profumo"]],
  ["Il coraggioso pompiere salva il gattino.", "coraggioso", ["pompiere", "salva", "gattino"]],
  ["Una pioggia leggera bagna i tetti.", "leggera", ["pioggia", "bagna", "tetti"]],
  ["Il treno attraversa una galleria buia.", "buia", ["treno", "attraversa", "galleria"]],
  ["Giulia ha un cane affettuoso.", "affettuoso", ["Giulia", "ha", "cane"]],
];
const findAdjectiveQs: Q[] = findAdjective.map(([s, a, wrong]) => q("Trova l'aggettivo qualificativo", a, wrong, s));
const adjGenderBins = ["Maschile", "Femminile", "Tutti e due"];
const adjGender: Sorted[] = [
  ...inBin(["alto", "bello", "nuovo", "rosso", "piccolo", "buffo", "simpatico", "curioso"], 0),
  ...inBin(["alta", "bella", "nuova", "rossa", "piccola", "buffa", "simpatica", "curiosa"], 1),
  ...inBin(["veloce", "grande", "felice", "gentile", "forte", "dolce", "verde", "triste"], 2),
];

const possessiveGapsG3: Gap[] = [
  gap("Luca ha perso il ___ zaino.", "suo", "sua", "suoi", "sue"),
  gap("Marta gioca con la ___ amica.", "sua", "suo", "suoi", "sue"),
  gap("Io metto in ordine i ___ libri.", "miei", "mio", "mia", "mie"),
  gap("Tu porti sempre le ___ matite.", "tue", "tuo", "tua", "tuoi"),
  gap("Noi amiamo la ___ scuola.", "nostra", "nostro", "nostri", "nostre"),
  gap("Voi avete finito i ___ compiti.", "vostri", "vostro", "vostra", "vostre"),
  gap("I nonni curano il ___ orto.", "loro", "sua", "suoi", "sue"),
  gap("Gli uccelli tornano al ___ nido.", "loro", "sua", "suoi", "sue"),
  gap("Io ho dimenticato la ___ merenda.", "mia", "mio", "miei", "mie"),
  gap("Tu hai trovato il ___ cappello.", "tuo", "tua", "tuoi", "tue"),
  gap("Paolo saluta i ___ compagni.", "suoi", "suo", "sua", "sue"),
  gap("Anna pettina le ___ bambole.", "sue", "suo", "sua", "suoi"),
  gap("Noi laviamo i ___ piatti.", "nostri", "nostro", "nostra", "nostre"),
  gap("Voi aprite le ___ cartelle.", "vostre", "vostro", "vostra", "vostri"),
  gap("Io gioco con il ___ cane.", "mio", "mia", "miei", "mie"),
  gap("Tu parli con i ___ amici.", "tuoi", "tuo", "tua", "tue"),
  gap("Noi aspettiamo il ___ turno.", "nostro", "nostra", "nostri", "nostre"),
  gap("Voi amate la ___ città.", "vostra", "vostro", "vostri", "vostre"),
  gap("Io allaccio le ___ scarpe.", "mie", "mio", "mia", "miei"),
  gap("Tu rispetti la ___ maestra.", "tua", "tuo", "tuoi", "tue"),
  gap("I bambini mostrano i ___ disegni.", "loro", "suo", "sua", "sue"),
  gap("Sara abbraccia il ___ gatto.", "suo", "sua", "suoi", "sue"),
  gap("Noi coltiviamo le ___ piantine.", "nostre", "nostro", "nostra", "nostri"),
  gap("Voi chiamate il ___ cane.", "vostro", "vostra", "vostri", "vostre"),
];
const possessiveBins = ["Possessivo", "Qualificativo"];
const possessiveSort: Sorted[] = [
  ...inBin(["mio", "tua", "suoi", "nostro", "vostre", "loro", "miei", "tuo", "sua", "nostre", "vostri", "mie"], 0),
  ...inBin(["bello", "alta", "verdi", "simpatico", "lunghe", "piccolo", "nuova", "gentili", "rosso", "veloce", "buffa", "dolci"], 1),
];

const pronounQs: Q[] = [
  ...[
    gap("___ mangio la mela.", "Io", "Tu", "Noi", "Loro"), gap("___ giochiamo a palla.", "Noi", "Io", "Voi", "Loro"),
    gap("___ leggete un fumetto.", "Voi", "Noi", "Tu", "Loro"), gap("___ corrono nel prato.", "Loro", "Lui", "Noi", "Voi"),
    gap("___ canti molto bene.", "Tu", "Io", "Voi", "Lei"), gap("___ dorme sul divano.", "Lui", "Io", "Tu", "Loro"),
    gap("___ disegna un fiore.", "Lei", "Io", "Tu", "Noi"), gap("___ partiamo domani.", "Noi", "Voi", "Loro", "Io"),
    gap("___ studiate la lezione.", "Voi", "Tu", "Noi", "Loro"), gap("___ vado a scuola.", "Io", "Tu", "Lui", "Noi"),
    gap("___ hai un bel cappello.", "Tu", "Io", "Lui", "Voi"), gap("___ hanno due gatti.", "Loro", "Lui", "Noi", "Voi"),
    gap("___ sono arrivati tardi.", "Loro", "Voi", "Lui", "Tu"), gap("___ siete bravi.", "Voi", "Noi", "Loro", "Tu"),
    gap("___ è la mia maestra.", "Lei", "Io", "Tu", "Loro"), gap("___ sei il mio amico.", "Tu", "Io", "Lui", "Voi"),
  ].map((g) => q("Quale pronome personale ci vuole?", g.a, g.wrong, g.s)),
  ...[
    gap("MARCO E IO giochiamo.", "Noi", "Voi", "Loro", "Lui"), gap("SARA E LUCA cantano.", "Loro", "Noi", "Voi", "Lei"),
    gap("TU E ANNA correte.", "Voi", "Noi", "Loro", "Tu"), gap("IL NONNO legge.", "Lui", "Lei", "Loro", "Noi"),
    gap("LA MAESTRA spiega.", "Lei", "Lui", "Loro", "Voi"), gap("I GATTI dormono.", "Essi", "Esse", "Esso", "Noi"),
    gap("LE RONDINI volano.", "Esse", "Essi", "Essa", "Voi"), gap("IL CANE abbaia.", "Esso", "Essa", "Essi", "Noi"),
    gap("LA TARTARUGA cammina.", "Essa", "Esso", "Esse", "Voi"), gap("IO E TE andiamo.", "Noi", "Voi", "Loro", "Io"),
    gap("PAOLO E TU disegnate.", "Voi", "Noi", "Loro", "Lui"), gap("LE BAMBINE ridono.", "Loro", "Noi", "Voi", "Lei"),
  ].map((g) => q("Quale pronome può sostituire le parole in maiuscolo?", g.a, g.wrong, g.s)),
];
const personBins = ["1ª: io, noi", "2ª: tu, voi", "3ª: lui, loro"];
const personSort: Sorted[] = [
  ...inBin(["mangio", "mangiamo", "corro", "corriamo", "leggo", "dormiamo", "salto", "partiamo"], 0),
  ...inBin(["mangi", "mangiate", "corri", "correte", "leggi", "dormite", "salti", "partite"], 1),
  ...inBin(["mangia", "mangiano", "corre", "corrono", "legge", "dormono", "salta", "partono"], 2),
];

// --- Il verbo ------------------------------------------------------------------------------------

const beHaveGaps: Gap[] = [
  gap("Noi ___ felici.", "siamo", "siete", "sono", "abbiamo"), gap("Voi ___ fame.", "avete", "abbiamo", "hanno", "siete"),
  gap("Io ___ un fratellino.", "ho", "ha", "hai", "sono"), gap("Tu ___ molto gentile.", "sei", "è", "sono", "hai"),
  gap("Luca ___ in giardino.", "è", "sei", "siamo", "ha"), gap("I gatti ___ sul tetto.", "sono", "è", "siamo", "hanno"),
  gap("Sara ___ i capelli ricci.", "ha", "è", "hai", "hanno"), gap("Io ___ stanco.", "sono", "è", "sei", "ho"),
  gap("Tu ___ una bella voce.", "hai", "ha", "ho", "sei"), gap("Noi ___ un cane.", "abbiamo", "avete", "hanno", "siamo"),
  gap("Voi ___ in ritardo.", "siete", "siamo", "sono", "avete"), gap("Le maestre ___ pazienza.", "hanno", "ha", "abbiamo", "sono"),
  gap("Il cielo ___ sereno.", "è", "sono", "sei", "ha"), gap("Tu e Marco ___ amici.", "siete", "siamo", "sono", "avete"),
  gap("Io e Anna ___ sete.", "abbiamo", "avete", "hanno", "siamo"), gap("I nonni ___ un orto.", "hanno", "ha", "avete", "sono"),
  gap("Io ___ otto anni.", "ho", "sono", "ha", "hai"), gap("Tu ___ sonno.", "hai", "sei", "ha", "ho"),
  gap("Noi ___ a scuola.", "siamo", "siete", "sono", "abbiamo"), gap("Loro ___ paura.", "hanno", "sono", "ha", "avete"),
  gap("Voi ___ ragione.", "avete", "siete", "hanno", "abbiamo"), gap("La zia ___ freddo.", "ha", "è", "hai", "hanno"),
  gap("Ieri io ___ a casa.", "ero", "eri", "era", "avevo"), gap("Da piccolo Leo ___ un triciclo.", "aveva", "avevo", "era", "avevi"),
  gap("Ieri noi ___ stanchi.", "eravamo", "eravate", "erano", "avevamo"), gap("Ieri voi ___ fame.", "avevate", "avevamo", "avevano", "eravate"),
  gap("Domani io ___ al mare.", "sarò", "sarai", "sarà", "avrò"), gap("Domani tu ___ un regalo.", "avrai", "avrò", "avrà", "sarai"),
];
const auxBins = ["Senso proprio", "Ausiliare"];
const auxSort: Sorted[] = [
  ...inBin(["Ho un gatto.", "Sono felice.", "Hai sete.", "È a casa.", "Abbiamo fame.", "Siete bravi.", "Hanno un cane.", "Sei alto.",
    "Ha tre anni.", "Siamo in sei."], 0),
  ...inBin(["Ho mangiato.", "Sono partito.", "Hai dormito.", "È caduto.", "Abbiamo vinto.", "Siete arrivati.", "Hanno giocato.",
    "Sei uscito.", "Ha piovuto.", "Siamo tornati."], 1),
];

const conjugationBins = ["1ª: -ARE", "2ª: -ERE", "3ª: -IRE"];
const conjugationSort: Sorted[] = [
  ...inBin(["mangiare", "cantare", "giocare", "saltare", "parlare", "camminare", "studiare", "disegnare", "lavare", "guardare",
    "ascoltare", "volare"], 0),
  ...inBin(["leggere", "scrivere", "correre", "vedere", "prendere", "ridere", "cadere", "bere", "vincere", "chiudere", "mettere",
    "credere"], 1),
  ...inBin(["dormire", "partire", "aprire", "sentire", "finire", "capire", "salire", "uscire", "pulire", "venire", "costruire",
    "offrire"], 2),
];
const irregularForms: Pair[] = [
  ["siamo", "essere"], ["hanno", "avere"], ["vado", "andare"], ["faccio", "fare"], ["dico", "dire"], ["vengo", "venire"],
  ["esco", "uscire"], ["bevo", "bere"], ["tengo", "tenere"], ["salgo", "salire"], ["voglio", "volere"], ["posso", "potere"],
  ["devo", "dovere"], ["so", "sapere"], ["sto", "stare"], ["do", "dare"], ["rimango", "rimanere"], ["scelgo", "scegliere"],
  ["tolgo", "togliere"], ["spengo", "spegnere"], ["piaccio", "piacere"], ["siedo", "sedere"],
];

const presentGaps: Gap[] = [
  gap("Noi ___ la pizza. (mangiare)", "mangiamo", "mangiate", "mangiano", "mangio"),
  gap("Tu ___ un libro. (leggere)", "leggi", "legge", "leggo", "leggete"),
  gap("I bambini ___ in cortile. (giocare)", "giocano", "gioca", "giochiamo", "giocate"),
  gap("Io ___ fino a tardi. (dormire)", "dormo", "dorme", "dormi", "dormono"),
  gap("Voi ___ una canzone. (cantare)", "cantate", "cantiamo", "cantano", "canti"),
  gap("Sara ___ una lettera. (scrivere)", "scrive", "scrivo", "scrivi", "scrivono"),
  gap("Io ___ a scuola. (andare)", "vado", "va", "vai", "ando"),
  gap("Tu ___ al parco. (andare)", "vai", "va", "vado", "andi"),
  gap("Noi ___ i compiti. (fare)", "facciamo", "fate", "fanno", "faciamo"),
  gap("Loro ___ una torta. (fare)", "fanno", "fa", "facciamo", "facono"),
  gap("Io ___ la verità. (dire)", "dico", "dice", "dici", "dicio"),
  gap("Voi ___ sempre grazie. (dire)", "dite", "dicete", "dicono", "diciamo"),
  gap("Io ___ dalla stanza. (uscire)", "esco", "esce", "usco", "esci"),
  gap("Noi ___ alle otto. (uscire)", "usciamo", "esciamo", "uscite", "escono"),
  gap("Tu ___ con noi? (venire)", "vieni", "viene", "vengo", "veni"),
  gap("Loro ___ domani. (venire)", "vengono", "viene", "veniamo", "venono"),
  gap("Io ___ l'acqua. (bere)", "bevo", "beve", "bevi", "bero"),
  gap("Tu ___ nuotare. (sapere)", "sai", "sa", "so", "sapi"),
  gap("Io ___ giocare? (potere)", "posso", "può", "puoi", "poto"),
  gap("Loro ___ un gelato. (volere)", "vogliono", "vuole", "vogliamo", "volono"),
  gap("Tu ___ studiare. (dovere)", "devi", "deve", "devo", "dovi"),
  gap("Io ___ in piedi. (stare)", "sto", "sta", "stai", "stano"),
  gap("Il gatto ___ sull'albero. (salire)", "sale", "salgo", "sali", "salgono"),
  gap("Io ___ sull'autobus. (salire)", "salgo", "sale", "sali", "salo"),
  gap("Noi ___ la merenda. (finire)", "finiamo", "finite", "finiscono", "finisciamo"),
  gap("Tu ___ la lezione? (capire)", "capisci", "capisce", "capi", "capisco"),
  gap("Loro ___ la stanza. (pulire)", "puliscono", "pulisce", "puliamo", "pulono"),
  gap("Il treno ___ alle nove. (partire)", "parte", "parto", "parti", "partono"),
  gap("Voi ___ la finestra. (aprire)", "aprite", "apriamo", "aprono", "apri"),
  gap("Io ___ un regalo a Leo. (dare)", "do", "dà", "dai", "dao"),
  gap("Marta e Luca ___ a casa. (rimanere)", "rimangono", "rimane", "rimaniamo", "rimanono"),
  gap("Io ___ il gioco. (scegliere)", "scelgo", "sceglie", "scegli", "sceglio"),
];
const presentPairs: Pair[] = [
  ["noi + fare", "facciamo"], ["voi + dire", "dite"], ["loro + andare", "vanno"], ["tu + venire", "vieni"], ["io + uscire", "esco"],
  ["loro + bere", "bevono"], ["noi + essere", "siamo"], ["voi + avere", "avete"], ["tu + sapere", "sai"], ["io + potere", "posso"],
  ["loro + volere", "vogliono"], ["tu + dovere", "devi"], ["io + stare", "sto"], ["loro + dare", "danno"], ["voi + fare", "fate"],
  ["io + salire", "salgo"], ["tu + finire", "finisci"], ["loro + capire", "capiscono"], ["noi + uscire", "usciamo"],
  ["io + rimanere", "rimango"], ["tu + essere", "sei"], ["loro + avere", "hanno"],
];

const imperfectGaps: Gap[] = [
  gap("Da piccolo io ___ paura del buio. (avere)", "avevo", "aveva", "avevi", "avrò"),
  gap("Ieri, mentre tu ___, è suonato il telefono. (leggere)", "leggevi", "leggevo", "leggeva", "leggerai"),
  gap("Una volta questo paese ___ molto piccolo. (essere)", "era", "ero", "eri", "sarà"),
  gap("Quando ___ piccoli, giocavamo sempre insieme. (essere)", "eravamo", "eravate", "erano", "saremo"),
  gap("L'estate scorsa noi ___ ogni giorno al mare. (andare)", "andavamo", "andavate", "andavano", "andremo"),
  gap("Mentre la nonna ___, il gatto dormiva. (cucinare)", "cucinava", "cucinavo", "cucinavi", "cucinerà"),
  gap("Da bambini voi ___ sempre a nascondino. (giocare)", "giocavate", "giocavamo", "giocavano", "giocherete"),
  gap("I dinosauri ___ milioni di anni fa. (vivere)", "vivevano", "viveva", "vivevamo", "vivranno"),
  gap("Tanti anni fa i nonni non ___ la televisione. (avere)", "avevano", "aveva", "avevamo", "avranno"),
  gap("Da piccolo, ogni sera il nonno mi ___ una storia. (raccontare)", "raccontava", "raccontavo", "raccontavi", "raccontavano"),
  gap("Mentre io ___, fuori pioveva. (studiare)", "studiavo", "studiava", "studiavi", "studierò"),
  gap("Ieri a quest'ora tu ___ ancora. (dormire)", "dormivi", "dormivo", "dormiva", "dormirai"),
  gap("Una volta le strade ___ senza macchine. (essere)", "erano", "era", "eravamo", "saranno"),
  gap("Da piccola Anna ___ sempre il latte. (bere)", "beveva", "bevevo", "bevevi", "berrà"),
  gap("Mentre noi ___, è arrivata la zia. (mangiare)", "mangiavamo", "mangiavate", "mangiavano", "mangeremo"),
  gap("Tanto tempo fa il nonno ___ il contadino. (fare)", "faceva", "facevo", "facevi", "farà"),
  gap("Da piccoli voi ___ spesso i capricci. (fare)", "facevate", "facevamo", "facevano", "farete"),
  gap("Quando ero piccolo, ___ con le macchinine. (giocare)", "giocavo", "giocava", "giocavi", "giocherò"),
  gap("Ieri i bambini ___ mentre nevicava. (cantare)", "cantavano", "cantava", "cantavamo", "canteranno"),
  gap("L'anno scorso tu ___ in un'altra classe. (essere)", "eri", "ero", "era", "sarai"),
  gap("Una volta io non ___ nuotare. (sapere)", "sapevo", "sapeva", "sapevi", "saprò"),
  gap("Da bambina la nonna ___ in campagna. (abitare)", "abitava", "abitavo", "abitavi", "abiterà"),
  gap("Mentre voi ___, noi apparecchiavamo. (cucinare)", "cucinavate", "cucinavamo", "cucinavano", "cucinerete"),
  gap("Il sole ___ e gli uccelli cantavano. (splendere)", "splendeva", "splendevo", "splendevano", "splenderà"),
  gap("Un tempo i treni ___ a vapore. (andare)", "andavano", "andava", "andavamo", "andranno"),
  gap("Ieri sera, mentre tu ___, io leggevo. (disegnare)", "disegnavi", "disegnavo", "disegnava", "disegnerai"),
];
const imperfectPairs: Pair[] = [
  ["io gioco", "io giocavo"], ["tu leggi", "tu leggevi"], ["lui dorme", "lui dormiva"], ["noi siamo", "noi eravamo"],
  ["voi avete", "voi avevate"], ["loro fanno", "loro facevano"], ["io dico", "io dicevo"], ["tu bevi", "tu bevevi"],
  ["lei è", "lei era"], ["noi andiamo", "noi andavamo"], ["voi venite", "voi venivate"], ["loro sono", "loro erano"],
  ["io ho", "io avevo"], ["tu sei", "tu eri"], ["lui fa", "lui faceva"], ["noi diciamo", "noi dicevamo"],
  ["voi siete", "voi eravate"], ["loro hanno", "loro avevano"],
];

const pastGaps: Gap[] = [
  gap("Ieri Sara ___ al parco. (andare)", "è andata", "ha andato", "è andato", "ha andata"),
  gap("I bambini ___ la torta. (mangiare)", "hanno mangiato", "sono mangiati", "ha mangiato", "hanno mangiati"),
  gap("Io ___ una lettera. (scrivere)", "ho scritto", "ho scrivuto", "sono scritto", "ha scritto"),
  gap("Luca ___ la finestra. (aprire)", "ha aperto", "ha aprito", "è aperto", "ho aperto"),
  gap("Noi ___ un bel film. (vedere)", "abbiamo visto", "siamo visto", "avete visto", "abbiamo vedato"),
  gap("Tu ___ il libro? (leggere)", "hai letto", "hai leggiuto", "sei letto", "ha letto"),
  gap("Marco ___ dalla bici. (cadere)", "è caduto", "ha caduto", "è caduta", "ha cadato"),
  gap("Le rondini ___ ieri. (partire)", "sono partite", "hanno partito", "sono partiti", "è partite"),
  gap("Io ___ la verità. (dire)", "ho detto", "ho dicuto", "sono detto", "ho dito"),
  gap("La nonna ___ una torta. (fare)", "ha fatto", "ha faciuto", "è fatta", "ha facito"),
  gap("Voi ___ la porta? (chiudere)", "avete chiuso", "avete chiuduto", "siete chiusi", "avete chiudato"),
  gap("Paolo ___ il bicchiere. (rompere)", "ha rotto", "ha romputo", "è rotto", "ha rompito"),
  gap("Noi ___ la partita. (vincere)", "abbiamo vinto", "abbiamo vinciuto", "siamo vinti", "abbiamo vincito"),
  gap("Anna ___ a casa. (rimanere)", "è rimasta", "ha rimasto", "è rimanuta", "è rimasto"),
  gap("Tu ___ lo zaino sul banco. (mettere)", "hai messo", "hai mettuto", "sei messo", "hai mettito"),
  gap("Io ___ un gelato. (prendere)", "ho preso", "ho prenduto", "sono preso", "ho prendito"),
  gap("I nonni ___ ieri. (arrivare)", "sono arrivati", "hanno arrivato", "sono arrivato", "è arrivati"),
  gap("Giulia ___ tutto il latte. (bere)", "ha bevuto", "ha beruto", "è bevuta", "ha bevito"),
  gap("Voi ___ alla domanda? (rispondere)", "avete risposto", "avete risponduto", "siete risposti", "avete rispondito"),
  gap("Leo ___ la luce. (accendere)", "ha acceso", "ha accenduto", "è acceso", "ha accendito"),
  gap("Io ___ la luce. (spegnere)", "ho spento", "ho spegnuto", "sono spento", "ho spegnito"),
  gap("Marta ___ un regalo. (scegliere)", "ha scelto", "ha sceglito", "è scelta", "ha scegliuto"),
  gap("I bambini ___ tanto. (ridere)", "hanno riso", "hanno riduto", "sono risi", "hanno ridato"),
  gap("Tu ___ aiuto alla maestra. (chiedere)", "hai chiesto", "hai chieduto", "sei chiesto", "hai chiedito"),
  gap("Il bambino ___ tutta la notte. (dormire)", "ha dormito", "è dormito", "ha dormato", "ha dormuto"),
  gap("Le amiche ___ insieme. (uscire)", "sono uscite", "hanno uscito", "sono usciti", "è uscite"),
  gap("Luca e Sara ___ presto. (tornare)", "sono tornati", "hanno tornato", "sono tornate", "è tornati"),
  gap("Il fiore ___ in primavera. (nascere)", "è nato", "ha nato", "è nasciuto", "è nata"),
  gap("Io ___ una mela dall'albero. (cogliere)", "ho colto", "ho cogliuto", "sono colto", "ho coglito"),
  gap("Noi ___ un castello di sabbia. (costruire)", "abbiamo costruito", "siamo costruiti", "abbiamo costrutto", "avete costruito"),
];
const participles: Pair[] = [
  ["fare", "fatto"], ["dire", "detto"], ["leggere", "letto"], ["scrivere", "scritto"], ["vedere", "visto"], ["prendere", "preso"],
  ["mettere", "messo"], ["aprire", "aperto"], ["chiudere", "chiuso"], ["rompere", "rotto"], ["correre", "corso"], ["vincere", "vinto"],
  ["perdere", "perso"], ["bere", "bevuto"], ["venire", "venuto"], ["rimanere", "rimasto"], ["nascere", "nato"], ["scendere", "sceso"],
  ["accendere", "acceso"], ["spegnere", "spento"], ["rispondere", "risposto"], ["chiedere", "chiesto"], ["cuocere", "cotto"],
  ["piangere", "pianto"], ["ridere", "riso"], ["scegliere", "scelto"], ["togliere", "tolto"], ["offrire", "offerto"],
  ["scoprire", "scoperto"], ["essere", "stato"], ["vivere", "vissuto"], ["dipingere", "dipinto"], ["decidere", "deciso"],
  ["dividere", "diviso"],
];

const futureGaps: Gap[] = [
  gap("Domani noi ___ al mare. (andare)", "andremo", "anderemo", "andrete", "andranno"),
  gap("Domani io ___ presto. (partire)", "partirò", "partirà", "partirai", "parterò"),
  gap("Fra un anno tu ___ in quarta. (essere)", "sarai", "sarò", "sarà", "esserai"),
  gap("Domani Luca ___ un regalo. (avere)", "avrà", "averà", "avrò", "avrai"),
  gap("Sabato voi ___ una torta. (fare)", "farete", "faremo", "faranno", "facerete"),
  gap("Domani i nonni ___ da noi. (venire)", "verranno", "veniranno", "verrà", "verremo"),
  gap("Io ti ___ tutto domani. (dire)", "dirò", "dirà", "dicerò", "dirai"),
  gap("Domani noi ___ un bel film. (vedere)", "vedremo", "vederemo", "vedrete", "vedranno"),
  gap("Da grande io ___ viaggiare. (potere)", "potrò", "poterò", "potrà", "potrai"),
  gap("Domani tu ___ alzarti presto. (dovere)", "dovrai", "doverai", "dovrò", "dovrà"),
  gap("Presto voi ___ la risposta. (sapere)", "saprete", "saperete", "sapremo", "sapranno"),
  gap("Stasera io ___ tanta acqua. (bere)", "berrò", "berò", "berrà", "berrai"),
  gap("Domani Sara ___ a casa. (rimanere)", "rimarrà", "rimanerà", "rimarrò", "rimarrai"),
  gap("Io ___ sempre il tuo segreto. (tenere)", "terrò", "tenerò", "terrà", "terrai"),
  gap("Domani io ___ a calcio. (giocare)", "giocherò", "giocerò", "giocherà", "giocarò"),
  gap("Tu ___ il conto. (pagare)", "pagherai", "pagerai", "pagherò", "pagarai"),
  gap("Stasera noi ___ la pizza. (mangiare)", "mangeremo", "mangieremo", "mangerete", "mangiaremo"),
  gap("Lunedì la scuola ___ alle otto. (cominciare)", "comincerà", "comincierà", "comincerò", "cominciarà"),
  gap("Domani io ___ un libro nuovo. (leggere)", "leggerò", "leggerà", "leggierò", "leggerai"),
  gap("In estate le rondini ___ qui. (tornare)", "torneranno", "tornerà", "torneremo", "tornaranno"),
  gap("Domani tu ___ con me? (venire)", "verrai", "venirai", "verrà", "verrò"),
  gap("Fra poco il treno ___ in stazione. (arrivare)", "arriverà", "arriverò", "arrivarà", "arriverai"),
  gap("Domani voi ___ felici. (essere)", "sarete", "saremo", "saranno", "esserete"),
  gap("Un giorno io ___ in un'altra città. (vivere)", "vivrò", "viverò", "vivrà", "vivrai"),
  gap("Se corri sul ghiaccio, tu ___. (cadere)", "cadrai", "caderai", "cadrò", "cadrà"),
  gap("Domani noi ___ dai nonni. (stare)", "staremo", "starete", "staranno", "steremo"),
  gap("Io ti ___ un regalo. (dare)", "darò", "darà", "derò", "darai"),
  gap("Stanotte i bambini ___ bene. (dormire)", "dormiranno", "dormirà", "dormiremo", "dormeranno"),
];
const futurePairs: Pair[] = [
  ["essere", "sarò"], ["avere", "avrò"], ["andare", "andrò"], ["fare", "farò"], ["dire", "dirò"], ["venire", "verrò"],
  ["vedere", "vedrò"], ["potere", "potrò"], ["dovere", "dovrò"], ["sapere", "saprò"], ["volere", "vorrò"], ["bere", "berrò"],
  ["rimanere", "rimarrò"], ["tenere", "terrò"], ["vivere", "vivrò"], ["cadere", "cadrò"], ["stare", "starò"], ["dare", "darò"],
  ["giocare", "giocherò"], ["pagare", "pagherò"], ["mangiare", "mangerò"], ["cominciare", "comincerò"],
];

const TENSES_G3 = ["presente", "imperfetto", "passato prossimo", "futuro semplice"];
/** Che tempo è?: quattro tempi, otto voci per tempo. */
const tenseFormsG3: string[][] = [
  ["io mangio", "tu corri", "noi siamo", "loro hanno", "voi partite", "lei legge", "io vado", "tu fai"],
  ["io mangiavo", "tu correvi", "noi eravamo", "loro avevano", "voi partivate", "lei leggeva", "io andavo", "tu facevi"],
  ["io ho mangiato", "tu hai corso", "noi siamo stati", "loro hanno avuto", "voi siete partiti", "lei ha letto", "io sono andato", "tu hai fatto"],
  ["io mangerò", "tu correrai", "noi saremo", "loro avranno", "voi partirete", "lei leggerà", "io andrò", "tu farai"],
];
const tenseQsG3: Q[] = tenseFormsG3.flatMap((forms, t) => forms.map((f) => q(`Che tempo è «${f}»?`, TENSES_G3[t], TENSES_G3)));
const tenseBinsG3 = ["Imperfetto", "Passato prossimo", "Futuro semplice"];
const tenseSortG3: Sorted[] = tenseFormsG3.slice(1).flatMap((forms, bin) => inBin(forms, bin));

// --- Preposizioni, frase, discorso diretto, parole ---------------------------------------------------

const prepositionGaps: Gap[] = [
  gap("Questo è il libro ___ Marco.", "di", "a", "in", "tra"),
  gap("Vado ___ scuola a piedi.", "a", "di", "tra", "su"),
  gap("Il gatto dorme ___ una cesta.", "in", "di", "a", "per"),
  gap("Gioco ___ i miei amici.", "con", "di", "a", "su"),
  gap("Questo regalo è ___ te.", "per", "in", "tra", "su"),
  gap("Vengo ___ Milano e vado a Roma.", "da", "di", "in", "con"),
  gap("La sedia è ___ legno.", "di", "a", "da", "con"),
  gap("Abito ___ Roma.", "a", "in", "di", "su"),
  gap("Vivo ___ Italia.", "in", "a", "di", "da"),
  gap("La farfalla vola ___ fiore in fiore.", "di", "a", "su", "per"),
  gap("La palla è finita ___ due alberi.", "tra", "di", "a", "con"),
  gap("Scrivo ___ la penna blu.", "con", "di", "a", "tra"),
  gap("Parto ___ le vacanze.", "per", "di", "a", "tra"),
  gap("Lo zaino ___ Sara è rosso.", "di", "a", "in", "tra"),
  gap("Regalo un fiore ___ Marta.", "a", "di", "in", "su"),
  gap("Il nonno legge ___ poltrona.", "in", "di", "a", "per"),
  gap("Mangio la pasta ___ il sugo.", "con", "di", "a", "tra"),
  gap("Vado ___ bicicletta.", "in", "a", "di", "per"),
  gap("Vado ___ piedi.", "a", "in", "di", "su"),
  gap("Un panino ___ il formaggio.", "con", "di", "a", "tra"),
  gap("Torno a casa ___ autobus.", "in", "a", "di", "su"),
  gap("Ho una maglia ___ lana.", "di", "a", "da", "per"),
  gap("Studio ___ imparare.", "per", "di", "in", "su"),
  gap("Comincia ___ piovere.", "a", "di", "per", "in"),
  gap("Finisco ___ mangiare.", "di", "a", "in", "su"),
  gap("Un cucchiaio ___ legno.", "di", "a", "tra", "per"),
  gap("Passeggio ___ Luca.", "con", "di", "in", "a"),
  gap("Telefono ___ Sara.", "a", "di", "in", "su"),
  gap("Tremo ___ freddo.", "di", "a", "in", "su"),
  gap("Il nido è ___ i rami.", "tra", "di", "a", "per"),
  gap("Penso ___ te.", "a", "di", "in", "su"),
];
const smallWordBins = ["Articolo", "Preposizione", "Congiunzione"];
const smallWords: Sorted[] = [
  ...inBin(["il", "lo", "la", "i", "gli", "le", "un", "uno", "una"], 0),
  ...inBin(["di", "a", "da", "in", "con", "su", "per", "tra", "fra"], 1),
  ...inBin(["e", "o", "ma", "però", "anche", "perché", "quindi", "oppure", "se"], 2),
];

/** Soggetto, predicato, espansione: [frase, soggetto, predicato, espansione]. */
const sentenceParts: [string, string, string, string][] = [
  ["Il gatto dorme sul divano.", "Il gatto", "dorme", "sul divano"], ["Marta legge in biblioteca.", "Marta", "legge", "in biblioteca"],
  ["I bambini giocano nel cortile.", "I bambini", "giocano", "nel cortile"], ["Il treno parte alle otto.", "Il treno", "parte", "alle otto"],
  ["La rana salta nello stagno.", "La rana", "salta", "nello stagno"], ["Luca corre con il cane.", "Luca", "corre", "con il cane"],
  ["Le rondini volano verso sud.", "Le rondini", "volano", "verso sud"], ["Il nonno riposa in giardino.", "Il nonno", "riposa", "in giardino"],
  ["La neve cade sui tetti.", "La neve", "cade", "sui tetti"], ["Sara nuota in piscina.", "Sara", "nuota", "in piscina"],
  ["Il sole splende nel cielo.", "Il sole", "splende", "nel cielo"], ["Gli alunni entrano in classe.", "Gli alunni", "entrano", "in classe"],
  ["La zia arriva domani.", "La zia", "arriva", "domani"], ["Il vento soffia da nord.", "Il vento", "soffia", "da nord"],
  ["Paolo ride di gusto.", "Paolo", "ride", "di gusto"], ["Le foglie cadono in autunno.", "Le foglie", "cadono", "in autunno"],
  ["Il cane abbaia di notte.", "Il cane", "abbaia", "di notte"], ["La nave arriva in porto.", "La nave", "arriva", "in porto"],
];
const sentencePartQs: Q[] = sentenceParts.flatMap(([s, subj, pred, exp]) => [
  q("Qual è il soggetto?", subj, [pred, exp], s),
  q("Qual è il predicato?", pred, [subj, exp], s),
  q("Qual è l'espansione?", exp, [subj, pred], s),
]);
const minimalBins = ["Frase minima", "Frase espansa"];
const minimalSort: Sorted[] = [
  ...inBin(["Il sole splende.", "Luca corre.", "Piove.", "La nonna riposa.", "Il gallo canta.", "Anna ride.", "Il treno parte.",
    "I bambini giocano.", "Nevica.", "Il gatto dorme."], 0),
  ...inBin(["Luca corre nel prato.", "Piove da ieri.", "Anna ride di gusto.", "Il treno parte ora.", "Il gallo canta presto.",
    "Il gatto dorme qui.", "Nevica sui monti.", "La nonna riposa oggi.", "Il sole splende alto.", "Giocano in cortile."], 1),
];

const speechKinds = ["Discorso diretto", "Discorso indiretto"];
const directSpeech: string[] = [
  "La maestra dice: «Aprite il libro».", "Luca chiede: «Posso uscire?»", "«Che bella giornata!» esclama Anna.",
  "Il nonno risponde: «Arrivo subito».", "Sara grida: «Evviva!»", "– Vieni a giocare? – domanda Paolo.",
  "Il vigile ordina: «Fermatevi!»", "«Ho fame» dice il lupo.",
];
const indirectSpeech: string[] = [
  "La maestra dice di aprire il libro.", "Luca chiede se può uscire.", "Anna esclama che è una bella giornata.",
  "Il nonno risponde che arriva subito.", "Paolo domanda a Leo se vuole giocare.", "Il vigile ordina di fermarsi.",
  "Il lupo dice che ha fame.", "Sara racconta che ha vinto.",
];
const speechQs: Q[] = [
  ...directSpeech.map((s) => q("È discorso diretto o indiretto?", speechKinds[0], [speechKinds[1]], s)),
  ...indirectSpeech.map((s) => q("È discorso diretto o indiretto?", speechKinds[1], [speechKinds[0]], s)),
  q("Trasforma in discorso indiretto", "Sara dice che ha sete.", ["Sara dice che ho sete.", "Sara dice: che ha sete.", "Sara dice «che ha sete»."], "Sara dice: «Ho sete»."),
  q("Trasforma in discorso indiretto", "Luca dice che è stanco.", ["Luca dice che sono stanco.", "Luca dice: che è stanco.", "Luca dice «che è stanco»."], "Luca dice: «Sono stanco»."),
  q("Trasforma in discorso indiretto", "Anna dice che ha freddo.", ["Anna dice che ho freddo.", "Anna dice: che ha freddo.", "Anna dice «che ha freddo»."], "Anna dice: «Ho freddo»."),
  q("Trasforma in discorso indiretto", "Il gatto pensa di avere sonno.", ["Il gatto pensa che ho sonno.", "Il gatto pensa: di avere sonno.", "Il gatto pensa «di avere sonno»."], "Il gatto pensa: «Ho sonno»."),
  q("Trasforma in discorso indiretto", "La zia dice che è pronto.", ["La zia dice: che è pronto.", "La zia dice «che è pronto».", "La zia dice che sono pronto."], "La zia dice: «È pronto!»"),
  q("Trasforma in discorso indiretto", "Paolo chiede che ore sono.", ["Paolo chiede: che ore sono.", "Paolo chiede «che ore sono».", "Paolo chiede che ore sei."], "Paolo chiede: «Che ore sono?»"),
  q("Quale segno introduce il discorso diretto?", ":", [",", ".", "?"], "Luca chiede___ «Che ore sono?»"),
  q("Quale segno introduce il discorso diretto?", ":", [",", ".", "!"], "La maestra dice___ «Buongiorno!»"),
  q("Quale segno introduce il discorso diretto?", ":", [";", ".", "?"], "Il nonno risponde___ «Volentieri!»"),
  q("Quali segni racchiudono le parole dette da qualcuno?", "le virgolette « »", ["le parentesi ( )", "i due punti :", "il punto e virgola ;"]),
];
const speechBins = ["Diretto", "Indiretto"];
const speechSort: Sorted[] = [
  ...inBin(["Dice: «Vieni!»", "Chiede: «Chi è?»", "Grida: «Evviva!»", "Risponde: «Sì!»", "Dice: «Ho fame».", "Domanda: «Dove vai?»",
    "Esclama: «Che bello!»", "Sussurra: «Zitti!»", "Urla: «Attenti!»"], 0),
  ...inBin(["Dice che viene.", "Chiede chi è.", "Grida che ha vinto.", "Risponde di sì.", "Dice di avere fame.", "Domanda dove vai.",
    "Dice che è bello.", "Dice di stare zitti.", "Dice di fare piano."], 1),
];

const synAntBins = ["Sinonimi", "Contrari"];
const synAntSort: Sorted[] = [
  ...inBin(["felice / contento", "veloce / rapido", "casa / abitazione", "bello / grazioso", "iniziare / cominciare", "gridare / urlare",
    "calmo / tranquillo", "paura / timore", "dono / regalo", "viso / volto", "pietra / sasso", "enorme / gigantesco",
    "stanco / affaticato", "furbo / astuto", "allegro / gioioso"], 0),
  ...inBin(["alto / basso", "pieno / vuoto", "aperto / chiuso", "salire / scendere", "ridere / piangere", "giorno / notte",
    "ricco / povero", "duro / morbido", "amico / nemico", "vincere / perdere", "presto / tardi", "dolce / amaro", "pulito / sporco",
    "forte / debole", "accendere / spegnere"], 1),
];
const prefixOpposites: Pair[] = [
  ["felice", "infelice"], ["utile", "inutile"], ["fortunato", "sfortunato"], ["ordinato", "disordinato"], ["possibile", "impossibile"],
  ["visibile", "invisibile"], ["onesto", "disonesto"], ["contento", "scontento"], ["comodo", "scomodo"], ["attento", "disattento"],
  ["capace", "incapace"], ["leggibile", "illeggibile"], ["regolare", "irregolare"], ["paziente", "impaziente"],
  ["corretto", "scorretto"], ["gradevole", "sgradevole"], ["abitato", "disabitato"], ["piacevole", "spiacevole"],
  ["maturo", "immaturo"], ["probabile", "improbabile"], ["educato", "maleducato"], ["simpatico", "antipatico"], ["certo", "incerto"],
  ["sicuro", "insicuro"], ["giusto", "ingiusto"], ["cucire", "scucire"], ["fare", "disfare"], ["coprire", "scoprire"],
  ["caricare", "scaricare"], ["montare", "smontare"], ["gonfiare", "sgonfiare"], ["legare", "slegare"], ["apparire", "scomparire"],
  ["allacciare", "slacciare"],
];

const dictionarySeqs: Seq[] = [
  "cane casa cavallo cena", "mare mela miele mosca", "palla pane pera pino", "sale sedia sole sugo", "albero amico ape arancia",
  "barca bello bici bosco", "fata festa fiore fumo", "gatto gelato giallo gomma", "lago letto libro luna", "nave neve nido nuvola",
  "rana rete riso rosa", "tavolo tetto topo treno", "vaso vela vento viola", "dado dente dito dono", "mano mare matita mattone",
  "pera perla pesce petalo", "carta casa cassa castello", "fiore fiume foglia formica", "scala scarpa scuola sedia",
  "banana banco barca basso", "luce luglio luna lupo", "gallo gamba gatto gazza", "monte mora mosca moto", "cielo cigno cima cinema",
].map(phrase);
/** Sotto quale parola si cerca sul dizionario: [parola nel testo, voce del dizionario, risposte sbagliate]. */
const lemmas: [string, string, string[]][] = [
  ["mangiavamo", "mangiare", ["mangio", "mangiato", "mangiavo"]], ["gatte", "gatto", ["gatta", "gatti", "gatte"]],
  ["belle", "bello", ["bella", "belli", "belle"]], ["andrò", "andare", ["andato", "vado", "andrò"]],
  ["uomini", "uomo", ["uomi", "uomini", "umano"]], ["uova", "uovo", ["uova", "uove", "ovale"]], ["dita", "dito", ["dita", "diti", "ditale"]],
  ["corsero", "correre", ["corso", "corsa", "corro"]], ["fece", "fare", ["fece", "fatto", "faccio"]],
  ["vide", "vedere", ["vide", "visto", "vedo"]], ["buoi", "bue", ["buoi", "bui", "bovino"]],
  ["altissimo", "alto", ["altissimo", "alta", "altezza"]], ["felici", "felice", ["felici", "felicità", "felicemente"]],
  ["scrissi", "scrivere", ["scritto", "scrissi", "scrivo"]], ["leggevo", "leggere", ["leggo", "letto", "leggevo"]],
  ["migliori", "migliore", ["migliori", "meglio", "buono"]], ["dormirò", "dormire", ["dormo", "dormito", "dormirò"]],
  ["pesci", "pesce", ["pesci", "pesca", "pescare"]],
];
const dictionaryQs: Q[] = [
  ...lemmas.map(([word, lemma, wrong]) => q(`Sul dizionario, sotto quale parola cerchi «${word}»?`, lemma, wrong)),
  q("Sul dizionario quale parola trovi tra «mela» e «mora»?", "miele", ["mare", "muro", "nave"]),
  q("Sul dizionario quale parola trovi tra «cane» e «casa»?", "carta", ["cena", "bosco", "cubo"]),
  q("Sul dizionario quale parola trovi tra «luna» e «mare»?", "lupo", ["lago", "mela", "nave"]),
  q("Sul dizionario quale parola trovi tra «pane» e «pesce»?", "pera", ["palla", "pino", "rana"]),
  q("Sul dizionario quale parola trovi tra «fata» e «fiore»?", "festa", ["fumo", "erba", "gatto"]),
  q("Sul dizionario quale parola trovi tra «sale» e «sole»?", "sedia", ["sugo", "rana", "topo"]),
  q("Quale parola viene prima sul dizionario?", "casa", ["cassa", "castello", "cena"]),
  q("Quale parola viene prima sul dizionario?", "pera", ["perla", "pesce", "petalo"]),
  q("Quale parola viene prima sul dizionario?", "mano", ["mare", "matita", "mattone"]),
  q("Quale parola viene prima sul dizionario?", "banana", ["banco", "barca", "basso"]),
  q("Sul dizionario le parole sono in ordine…", "alfabetico", ["di lunghezza", "di importanza", "casuale"]),
  q("Sul dizionario i verbi si trovano…", "all'infinito", ["al presente", "al passato", "al futuro"]),
  q("Sul dizionario i nomi si trovano di solito…", "al singolare", ["al plurale", "al femminile", "in maiuscolo"]),
];

const terza: Skill[] = [
  skill(
    meta("it-ortografia-terza", ["g3"], 1, "✍️", "Ortografia: ripasso", "Spelling review"),
    gapBank(spellingG3, WHICH_WORD),
    sortBank(ieBins, ieSort, { prompt: { it: "Al posto del trattino ci vuole IE oppure solo E?", en: "IE or just E?" } }),
  ),
  skill(
    meta("it-articoli-terza", ["g3"], 1, "🏷️", "Articoli difficili", "Tricky articles"),
    gapBank(articleGapsG3, { it: "Quale articolo ci vuole?", en: "Which article is right?" }),
    sortBank(articleFitBins, articleFit, { prompt: { it: "Quali articoli vuole ogni nome maschile?", en: "Which articles fit each noun?" } }),
  ),
  skill(
    meta("it-essere-avere", ["g3"], 2, "🤝", "Essere e avere", "To be and to have"),
    gapBank(beHaveGaps, { it: "Scegli la voce giusta di essere o avere", en: "Choose the right form of to be or to have" }),
    sortBank(auxBins, auxSort, { prompt: { it: "Essere e avere: hanno un senso proprio o aiutano un altro verbo?", en: "Main verb or auxiliary?" } }),
  ),
  skill(
    meta("it-nomi-concreti-astratti", ["g3"], 2, "💭", "Nomi concreti e astratti", "Concrete and abstract nouns"),
    sortBank(concreteBins, concreteAbstract, { prompt: SORT_WORDS, ask: (t) => `Il nome «${t}» è…` }),
    pairBank(qualityNouns),
  ),
  skill(
    meta("it-nomi-primitivi-derivati", ["g3"], 3, "🌱", "Nomi primitivi e derivati", "Root and derived nouns"),
    sortBank(derivedBins, derivedSort, { prompt: SORT_WORDS, ask: (t) => `Il nome «${t}» è…` }),
    pairBank(derivedPairs),
  ),
  skill(
    meta("it-nomi-alterati", ["g3"], 3, "🔎", "Nomi alterati", "Altered nouns"),
    quizBank(alteredQs),
    sortBank(alteredBins, alteredSort, { prompt: SORT_WORDS }),
  ),
  skill(
    meta("it-coniugazioni", ["g3"], 3, "🚦", "Le tre coniugazioni", "The three conjugations"),
    sortBank(conjugationBins, conjugationSort, { prompt: SORT_WORDS, ask: (t) => `Di quale coniugazione è il verbo «${t}»?` }),
    pairBank(irregularForms),
  ),
  skill(
    meta("it-nomi-collettivi", ["g3"], 4, "🐑", "Nomi collettivi", "Collective nouns"),
    pairBank(collectivePairs, { ask: (a) => `«${a}» è un insieme di…`, visualA: false }),
    sortBank(collectiveBins, collectiveSort, { prompt: SORT_WORDS }),
  ),
  skill(
    meta("it-nomi-composti", ["g3"], 4, "🧩", "Nomi composti", "Compound nouns"),
    quizBank(compoundQs),
    sortBank(compoundBins, compoundSort, { prompt: SORT_WORDS }),
  ),
  skill(
    meta("it-presente", ["g3"], 4, "▶️", "Indicativo presente", "Present tense"),
    gapBank(presentGaps, { it: "Coniuga il verbo al presente", en: "Put the verb in the present tense" }),
    pairBank(presentPairs),
  ),
  skill(
    meta("it-aggettivi-qualificativi", ["g3"], 5, "🎨", "Aggettivi qualificativi", "Descriptive adjectives"),
    quizBank(findAdjectiveQs),
    sortBank(adjGenderBins, adjGender, { prompt: { it: "L'aggettivo è maschile, femminile o va bene per tutti e due?", en: "Masculine, feminine or both?" } }),
  ),
  skill(
    meta("it-possessivi-terza", ["g3"], 5, "🎒", "Aggettivi possessivi", "Possessive adjectives"),
    gapBank(possessiveGapsG3, { it: "Scegli l'aggettivo possessivo giusto", en: "Choose the right possessive" }),
    sortBank(possessiveBins, possessiveSort, { prompt: SORT_WORDS }),
  ),
  skill(
    meta("it-pronomi-personali", ["g3"], 5, "🙋", "Pronomi personali", "Personal pronouns"),
    quizBank(pronounQs),
    sortBank(personBins, personSort, { prompt: { it: "Chi fa l'azione? Metti ogni verbo vicino alla sua persona", en: "Who does the action?" } }),
  ),
  skill(
    meta("it-imperfetto", ["g3"], 6, "⏪", "Indicativo imperfetto", "Imperfect tense"),
    gapBank(imperfectGaps, { it: "Coniuga il verbo all'imperfetto", en: "Put the verb in the imperfect tense" }),
    pairBank(imperfectPairs),
  ),
  skill(
    meta("it-passato-prossimo", ["g3"], 6, "✅", "Passato prossimo", "Present perfect"),
    gapBank(pastGaps, { it: "Coniuga il verbo al passato prossimo", en: "Put the verb in the present perfect" }),
    pairBank(participles),
  ),
  skill(
    meta("it-preposizioni-semplici", ["g3"], 7, "🔗", "Preposizioni semplici", "Simple prepositions"),
    gapBank(prepositionGaps, { it: "Quale preposizione ci vuole?", en: "Which preposition is right?" }),
    sortBank(smallWordBins, smallWords, { prompt: { it: "Piccole parole: articolo, preposizione o congiunzione?", en: "Article, preposition or conjunction?" } }),
  ),
  skill(
    meta("it-futuro", ["g3"], 7, "⏩", "Futuro semplice", "Future tense"),
    gapBank(futureGaps, { it: "Coniuga il verbo al futuro", en: "Put the verb in the future tense" }),
    pairBank(futurePairs),
  ),
  skill(
    meta("it-sinonimi-contrari-terza", ["g3"], 7, "↔️", "Sinonimi e contrari", "Synonyms and opposites"),
    sortBank(synAntBins, synAntSort, { prompt: { it: "Le due parole sono sinonimi o contrari?", en: "Synonyms or opposites?" }, ask: (t) => `Le parole «${t}» sono…` }),
    pairBank(prefixOpposites),
  ),
  skill(
    meta("it-tempi-terza", ["g3"], 8, "⏳", "Che tempo è?", "Which tense is it?"),
    quizBank(tenseQsG3),
    sortBank(tenseBinsG3, tenseSortG3, { prompt: { it: "Metti ogni verbo nel cestino del suo tempo", en: "Put each verb in the basket of its tense" } }),
  ),
  skill(meta("it-monosillabi-accento", ["g3"], 8, "🎯", "Dà o da? Sì o si?", "Accent on short words"), gapBank(monosyllables, WHICH_WORD)),
  skill(
    meta("it-soggetto-predicato", ["g3"], 9, "🕵️", "Soggetto e predicato", "Subject and predicate"),
    quizBank(sentencePartQs),
    sortBank(minimalBins, minimalSort, { prompt: { it: "Frase minima o frase con un'espansione?", en: "Minimal or expanded sentence?" } }),
  ),
  skill(
    meta("it-dizionario", ["g3"], 9, "📚", "Usare il dizionario", "Using the dictionary"),
    seqBank(dictionarySeqs, { it: "Metti le parole in ordine alfabetico, come sul dizionario", en: "Put the words in dictionary order" }),
    quizBank(dictionaryQs),
  ),
  skill(
    meta("it-discorso-diretto", ["g3"], 10, "💬", "Discorso diretto e indiretto", "Direct and reported speech"),
    quizBank(speechQs),
    sortBank(speechBins, speechSort, { prompt: { it: "Discorso diretto o indiretto?", en: "Direct or reported speech?" } }),
  ),
];

// =============================================================================================
// CLASSE 4ª — tutti i tempi dell'indicativo, aggettivi e pronomi, parti invariabili, prima analisi logica
// =============================================================================================

// --- Le parole: prefissi, suffissi, modi di dire ---------------------------------------------------

const affixQs: Q[] = [
  q("Quale prefisso forma il contrario di «felice»?", "in-", ["s-", "dis-", "ri-"]),
  q("Quale prefisso forma il contrario di «utile»?", "in-", ["s-", "ri-", "pre-"]),
  q("Quale prefisso forma il contrario di «fortunato»?", "s-", ["dis-", "ri-", "pre-"]),
  q("Quale prefisso forma il contrario di «ordinato»?", "dis-", ["in-", "s-", "anti-"]),
  q("Quale prefisso forma il contrario di «possibile»?", "im-", ["dis-", "s-", "ri-"]),
  q("Quale prefisso forma il contrario di «leggibile»?", "il-", ["dis-", "s-", "ri-"]),
  q("Quale prefisso forma il contrario di «regolare»?", "ir-", ["dis-", "s-", "in-"]),
  q("Quale prefisso forma il contrario di «onesto»?", "dis-", ["in-", "s-", "ri-"]),
  q("Quale prefisso forma il contrario di «comodo»?", "s-", ["in-", "dis-", "ri-"]),
  q("Quale prefisso forma il contrario di «capace»?", "in-", ["s-", "dis-", "ri-"]),
  q("Quale prefisso forma il contrario di «visibile»?", "in-", ["s-", "dis-", "ri-"]),
  q("Quale prefisso forma il contrario di «contento»?", "s-", ["in-", "dis-", "ri-"]),
  q("Quale prefisso forma il contrario di «abitato»?", "dis-", ["s-", "ri-", "pre-"]),
  q("Quale prefisso forma il contrario di «maturo»?", "im-", ["dis-", "s-", "ri-"]),
  q("Che cosa significa il prefisso «ri-» in «rifare»?", "di nuovo", ["prima", "contro", "sotto"]),
  q("Che cosa significa il prefisso «pre-» in «prevedere»?", "prima", ["dopo", "di nuovo", "contro"]),
  q("Che cosa significa il prefisso «anti-» in «antifurto»?", "contro", ["prima", "sotto", "due volte"]),
  q("Che cosa significa il prefisso «bis-» in «bisnonno»?", "due volte", ["contro", "prima", "sotto"]),
  q("Che cosa significa il prefisso «tri-» in «triciclo»?", "tre", ["due", "quattro", "molti"]),
  q("Che cosa significa il prefisso «bi-» in «bipede»?", "due", ["tre", "uno", "molti"]),
  q("Che cosa significa il prefisso «semi-» in «semicerchio»?", "metà", ["doppio", "sopra", "contro"]),
  q("Che cosa significa il prefisso «stra-» in «stracotto»?", "moltissimo", ["poco", "di nuovo", "contro"]),
  q("Che cosa significa il prefisso «in-» in «infelice»?", "non", ["molto", "di nuovo", "prima"]),
  q("Che cosa significa il prefisso «inter-» in «internazionale»?", "tra", ["contro", "sotto", "prima"]),
  q("Che cosa significa il prefisso «multi-» in «multicolore»?", "molti", ["due", "nessuno", "mezzo"]),
  q("Che cosa indica il suffisso «-aio» in «fornaio»?", "un mestiere", ["un luogo", "una qualità", "un'azione"]),
  q("Che cosa indica il suffisso «-eria» in «gelateria»?", "un negozio", ["un mestiere", "una qualità", "un animale"]),
  q("Che cosa indica il suffisso «-ista» in «dentista»?", "un mestiere", ["un negozio", "un attrezzo", "una qualità"]),
  q("Che cosa indica il suffisso «-oso» in «nevoso»?", "pieno di", ["senza", "piccolo", "contro"]),
  q("Che cosa indica il suffisso «-abile» in «lavabile»?", "che si può", ["che non si può", "pieno di", "piccolo"]),
  q("Che cosa indica il suffisso «-ino» in «gattino»?", "piccolo", ["grande", "brutto", "pieno di"]),
  q("Che cosa indica il suffisso «-one» in «librone»?", "grande", ["piccolo", "brutto", "senza"]),
  q("Che cosa indica il suffisso «-accio» in «tempaccio»?", "brutto", ["piccolo", "grande", "bello"]),
  q("Che cosa indica il suffisso «-eto» in «frutteto»?", "un luogo con piante", ["un mestiere", "una qualità", "un attrezzo"]),
  q("Che cosa indica il suffisso «-mente» in «dolcemente»?", "in modo", ["senza", "contro", "pieno di"]),
  q("Che cosa indica il suffisso «-tore» in «pescatore»?", "chi fa l'azione", ["un luogo", "una qualità", "un oggetto piccolo"]),
  q("Che cosa indica il suffisso «-ezza» in «bellezza»?", "una qualità", ["un mestiere", "un luogo", "un attrezzo"]),
];
const affixBins = ["Con prefisso", "Con suffisso"];
const affixSort: Sorted[] = [
  ...inBin(["rifare", "infelice", "sfortunato", "disordine", "prevedere", "bisnonno", "triciclo", "sottopassaggio", "straricco",
    "antifurto", "impossibile", "preistoria"], 0),
  ...inBin(["fioraio", "gelateria", "dentista", "pescatore", "nevoso", "lavabile", "dolcemente", "bellezza", "pineta", "libreria",
    "giornalaio", "coraggioso"], 1),
];

/** Modi di dire: [modo di dire, significato, significati sbagliati]. */
const idioms: [string, string, string[]][] = [
  ["avere le mani bucate", "spendere troppo", ["avere le mani ferite", "non saper cucire", "lavorare poco"]],
  ["essere al settimo cielo", "essere felicissimi", ["volare in aereo", "abitare in alto", "essere molto stanchi"]],
  ["piove a catinelle", "piove moltissimo", ["piove pochissimo", "sta per nevicare", "c'è il sole"]],
  ["avere la testa tra le nuvole", "essere distratti", ["essere molto alti", "viaggiare in aereo", "avere mal di testa"]],
  ["in bocca al lupo", "buona fortuna", ["attento al lupo", "ho molta fame", "stai zitto"]],
  ["acqua in bocca", "non dirlo a nessuno", ["ho molta sete", "bevi piano", "parla più forte"]],
  ["toccare il cielo con un dito", "essere felicissimi", ["essere molto alti", "salire su una scala", "indicare le stelle"]],
  ["cadere dalle nuvole", "essere molto sorpresi", ["farsi male cadendo", "volare basso", "avere sonno"]],
  ["avere una fame da lupo", "avere moltissima fame", ["mangiare carne", "avere paura dei lupi", "non avere appetito"]],
  ["dormire come un ghiro", "dormire profondamente", ["dormire pochissimo", "dormire su un albero", "russare forte"]],
  ["rimanere a bocca aperta", "essere stupiti", ["avere fame", "sbadigliare", "dover andare dal dentista"]],
  ["avere il pollice verde", "essere bravi con le piante", ["avere un dito sporco", "essere malati", "saper dipingere"]],
  ["costare un occhio della testa", "costare moltissimo", ["costare poco", "fare male agli occhi", "essere gratis"]],
  ["essere in alto mare", "essere lontani dalla fine", ["fare una gita in barca", "saper nuotare bene", "essere arrivati"]],
  ["fare il passo più lungo della gamba", "fare più di quanto si può", ["camminare veloci", "avere le gambe lunghe", "inciampare"]],
  ["cercare un ago in un pagliaio", "cercare una cosa introvabile", ["cucire in campagna", "pungersi un dito", "lavorare in fattoria"]],
  ["essere una buona forchetta", "mangiare molto e volentieri", ["apparecchiare bene", "mangiare poco", "saper cucinare"]],
  ["perdere il filo", "dimenticare che cosa si diceva", ["smettere di cucire", "perdere una gara", "rompere un aquilone"]],
  ["avere le ali ai piedi", "correre velocissimi", ["saper volare", "avere scarpe nuove", "camminare piano"]],
  ["chiudere un occhio", "far finta di non vedere", ["fare l'occhiolino", "dormire poco", "avere sonno"]],
  ["tagliare la corda", "scappare via", ["fare un nodo", "saltare la corda", "costruire un'altalena"]],
  ["sudare sette camicie", "fare una gran fatica", ["avere molto caldo", "cambiarsi spesso", "fare il bucato"]],
  ["non vedere l'ora", "aspettare con impazienza", ["essere in ritardo", "avere l'orologio rotto", "non sapere che ore sono"]],
  ["essere al verde", "non avere più soldi", ["essere in un prato", "amare la natura", "sentirsi male"]],
  ["prendere due piccioni con una fava", "ottenere due cose in una volta", ["andare a caccia", "dare da mangiare agli uccelli", "cucinare i legumi"]],
  ["mettere il carro davanti ai buoi", "fare le cose nell'ordine sbagliato", ["lavorare nei campi", "guidare un carro", "andare troppo piano"]],
  ["avere un cuore d'oro", "essere molto buoni", ["essere molto ricchi", "portare una collana", "avere il cuore malato"]],
  ["andare a gonfie vele", "andare benissimo", ["andare in barca", "andare malissimo", "correre col vento"]],
  ["fare orecchie da mercante", "far finta di non sentire", ["vendere al mercato", "avere orecchie grandi", "ascoltare con attenzione"]],
  ["essere un libro aperto", "non avere segreti", ["leggere tanto", "essere a scuola", "dimenticare tutto"]],
  ["avere la luna storta", "essere di cattivo umore", ["guardare il cielo", "avere sonno", "essere molto allegri"]],
  ["rompere il ghiaccio", "cominciare a parlare con qualcuno", ["pattinare male", "avere molto freddo", "bere una bibita"]],
];
const idiomQs: Q[] = idioms.map(([idiom, meaning, wrong]) => q(`Che cosa significa «${idiom}»?`, meaning, wrong));
const idiomSeqs: Seq[] = [
  "In bocca al lupo!", "Acqua in bocca!", "Piove a catinelle.", "Essere al settimo cielo.", "Cadere dalle nuvole.",
  "Avere il pollice verde.", "Dormire come un ghiro.", "Avere una fame da lupo.", "Rimanere a bocca aperta.",
  "Toccare il cielo con un dito.", "Avere la testa tra le nuvole.", "Costare un occhio della testa.", "Essere in alto mare.",
  "Cercare un ago nel pagliaio.", "Perdere il filo del discorso.", "Avere le ali ai piedi.", "Chiudere un occhio.",
  "Tagliare la corda.", "Sudare sette camicie.", "Non vedere l'ora.", "Andare a gonfie vele.", "Rompere il ghiaccio.",
  "Avere un cuore d'oro.", "Essere una buona forchetta.", "Fare orecchie da mercante.", "Avere la luna storta.",
].map(phrase);

// --- Il verbo: tutti i tempi dell'indicativo --------------------------------------------------------

const TENSES_G4 = [
  "presente", "imperfetto", "passato remoto", "futuro semplice",
  "passato prossimo", "trapassato prossimo", "trapassato remoto", "futuro anteriore",
];
/** Otto tempi (quattro semplici e quattro composti), cinque voci per tempo. */
const tenseFormsG4: string[][] = [
  ["io parlo", "tu vedi", "egli parte", "noi siamo", "essi hanno"],
  ["io parlavo", "tu vedevi", "egli partiva", "noi eravamo", "essi avevano"],
  ["io parlai", "tu vedesti", "egli partì", "noi fummo", "essi ebbero"],
  ["io parlerò", "tu vedrai", "egli partirà", "noi saremo", "essi avranno"],
  ["io ho parlato", "tu hai visto", "egli è partito", "noi siamo stati", "essi hanno avuto"],
  ["io avevo parlato", "tu avevi visto", "egli era partito", "noi eravamo stati", "essi avevano avuto"],
  ["io ebbi parlato", "tu avesti visto", "egli fu partito", "noi fummo stati", "essi ebbero avuto"],
  ["io avrò parlato", "tu avrai visto", "egli sarà partito", "noi saremo stati", "essi avranno avuto"],
];
const tenseQsG4: Q[] = tenseFormsG4.flatMap((forms, t) => forms.map((f) => q(`Che tempo dell'indicativo è «${f}»?`, TENSES_G4[t], TENSES_G4)));
const simpleCompoundBins = ["Tempo semplice", "Tempo composto"];
const simpleCompound: Sorted[] = tenseFormsG4.flatMap((forms, t) => inBin(forms, t < 4 ? 0 : 1));

const remoteGaps: Gap[] = [
  gap("Tanto tempo fa un re ___ in un castello. (vivere)", "visse", "vissero", "vivrà", "vissi"),
  gap("Nel 1492 Colombo ___ in America. (arrivare)", "arrivò", "arrivarono", "arriverà", "arrivai"),
  gap("Molti anni fa i Romani ___ strade e ponti. (costruire)", "costruirono", "costruì", "costruiranno", "costruimmo"),
  gap("Quel giorno io ___ una grande paura. (avere)", "ebbi", "ebbe", "avrò", "ebbero"),
  gap("Leonardo da Vinci ___ un grande inventore. (essere)", "fu", "fui", "furono", "sarà"),
  gap("Quel giorno noi ___ presto. (partire)", "partimmo", "partirono", "partiremo", "partiste"),
  gap("Cappuccetto Rosso ___ il lupo nel bosco. (incontrare)", "incontrò", "incontrai", "incontrarono", "incontrerà"),
  gap("I tre porcellini ___ tre casette. (fare)", "fecero", "fece", "faranno", "facemmo"),
  gap("Pinocchio ___ a casa di corsa. (correre)", "corse", "corsi", "corsero", "correrà"),
  gap("La volpe ___ l'uva e se ne andò. (vedere)", "vide", "vidi", "videro", "vedrà"),
  gap("Quella sera io ___ la finestra. (chiudere)", "chiusi", "chiuse", "chiusero", "chiuderò"),
  gap("La squadra ___ la coppa nel 1982. (vincere)", "vinse", "vinsi", "vinsero", "vincerà"),
  gap("I miei bisnonni ___ in un piccolo paese. (nascere)", "nacquero", "nacque", "nasceranno", "nacqui"),
  gap("Quella volta tu ___ la strada giusta. (prendere)", "prendesti", "prese", "presi", "prenderai"),
  gap("Il gatto con gli stivali ___ dal re. (andare)", "andò", "andai", "andarono", "andrà"),
  gap("Molti secoli fa qui ___ un castello. (sorgere)", "sorse", "sorsi", "sorsero", "sorgerà"),
  gap("Quel giorno voi ___ una bella sorpresa. (fare)", "faceste", "fecero", "facemmo", "farete"),
  gap("Geppetto ___ un burattino di legno. (costruire)", "costruì", "costruii", "costruirono", "costruirà"),
  gap("Biancaneve ___ nel bosco. (fuggire)", "fuggì", "fuggii", "fuggirono", "fuggirà"),
  gap("Quell'estate noi ___ tanti amici. (conoscere)", "conoscemmo", "conobbero", "conosceremo", "conosceste"),
  gap("Tanti anni fa il contadino ___ i semi nel campo. (mettere)", "mise", "misi", "misero", "metterà"),
  gap("Allora la fata ___: «Ti aiuterò io». (rispondere)", "rispose", "risposi", "risposero", "risponderà"),
  gap("Garibaldi ___ nel 1807. (nascere)", "nacque", "nacqui", "nacquero", "nascerà"),
  gap("Quel giorno i bambini ___ fino al tramonto. (giocare)", "giocarono", "giocò", "giocammo", "giocheranno"),
  gap("Dante ___ la Divina Commedia. (scrivere)", "scrisse", "scrissi", "scrissero", "scriverà"),
  gap("Quel pomeriggio io ___ un libro intero. (leggere)", "lessi", "lesse", "lessero", "leggerò"),
  gap("Marco Polo ___ fino in Cina. (viaggiare)", "viaggiò", "viaggiai", "viaggiarono", "viaggerà"),
];
const remotePairs: Pair[] = [
  ["essere", "fu"], ["avere", "ebbe"], ["fare", "fece"], ["dire", "disse"], ["vedere", "vide"], ["venire", "venne"],
  ["prendere", "prese"], ["mettere", "mise"], ["scrivere", "scrisse"], ["leggere", "lesse"], ["correre", "corse"], ["vincere", "vinse"],
  ["cadere", "cadde"], ["sapere", "seppe"], ["volere", "volle"], ["tenere", "tenne"], ["nascere", "nacque"], ["rimanere", "rimase"],
  ["rispondere", "rispose"], ["chiedere", "chiese"], ["bere", "bevve"], ["dare", "diede"], ["stare", "stette"],
  ["conoscere", "conobbe"], ["rompere", "ruppe"], ["piangere", "pianse"], ["ridere", "rise"], ["scendere", "scese"],
  ["decidere", "decise"], ["vivere", "visse"],
];

const COMPOUND_TENSES = ["passato prossimo", "trapassato prossimo", "trapassato remoto", "futuro anteriore"];
/** Tempi composti: [voce al presente, passato prossimo, trapassato prossimo, trapassato remoto, futuro anteriore]. */
const compoundForms: string[][] = [
  ["io mangio", "io ho mangiato", "io avevo mangiato", "io ebbi mangiato", "io avrò mangiato"],
  ["tu parti", "tu sei partito", "tu eri partito", "tu fosti partito", "tu sarai partito"],
  ["egli legge", "egli ha letto", "egli aveva letto", "egli ebbe letto", "egli avrà letto"],
  ["noi andiamo", "noi siamo andati", "noi eravamo andati", "noi fummo andati", "noi saremo andati"],
  ["voi scrivete", "voi avete scritto", "voi avevate scritto", "voi aveste scritto", "voi avrete scritto"],
  ["essi vengono", "essi sono venuti", "essi erano venuti", "essi furono venuti", "essi saranno venuti"],
  ["io vedo", "io ho visto", "io avevo visto", "io ebbi visto", "io avrò visto"],
  ["tu fai", "tu hai fatto", "tu avevi fatto", "tu avesti fatto", "tu avrai fatto"],
  ["ella cade", "ella è caduta", "ella era caduta", "ella fu caduta", "ella sarà caduta"],
  ["noi diciamo", "noi abbiamo detto", "noi avevamo detto", "noi avemmo detto", "noi avremo detto"],
];
const compoundQsG4: Q[] = compoundForms.flatMap(([base, ...forms]) =>
  forms.map((f, t) => q(`Come diventa «${base}» al ${COMPOUND_TENSES[t]}?`, f, forms)),
);
const compoundPairs: Pair[] = [
  ["io vedo", "io ho visto"], ["tu vedevi", "tu avevi visto"], ["egli vide", "egli ebbe visto"], ["noi vedremo", "noi avremo visto"],
  ["io parto", "io sono partito"], ["tu partivi", "tu eri partito"], ["egli partì", "egli fu partito"], ["io partirò", "io sarò partito"],
  ["io dico", "io ho detto"], ["tu dicevi", "tu avevi detto"], ["egli disse", "egli ebbe detto"], ["noi diremo", "noi avremo detto"],
  ["io vado", "io sono andato"], ["tu andavi", "tu eri andato"], ["egli andò", "egli fu andato"], ["io andrò", "io sarò andato"],
];

// --- Aggettivi e pronomi ---------------------------------------------------------------------------

/** Aggettivo o pronome possessivo?: [frase, possessivo aggettivo, possessivo pronome]. */
const possessiveUse: [string, string, string][] = [
  ["Il mio zaino è rosso, il tuo è blu.", "mio", "tuo"],
  ["La nostra casa è piccola, la vostra è grande.", "nostra", "vostra"],
  ["Ho perso la mia penna: mi presti la tua?", "mia", "tua"],
  ["I miei nonni vivono a Roma, i suoi a Napoli.", "miei", "suoi"],
  ["Questo è il loro cane; il nostro è più piccolo.", "loro", "nostro"],
  ["Le tue scarpe sono nuove, le mie no.", "tue", "mie"],
  ["Il suo disegno è bello, ma preferisco il vostro.", "suo", "vostro"],
  ["La vostra squadra ha vinto, la loro ha perso.", "vostra", "loro"],
  ["I nostri compiti sono finiti; e i tuoi?", "nostri", "tuoi"],
  ["Mia sorella gioca con la tua.", "Mia", "tua"],
  ["Il tuo gatto dorme, il mio gioca.", "tuo", "mio"],
  ["Le nostre biciclette sono vecchie, le sue sono nuove.", "nostre", "sue"],
];
const POSSESSIVE_KINDS = ["aggettivo possessivo", "pronome possessivo", "pronome personale", "aggettivo qualificativo"];
const possessiveQsG4: Q[] = possessiveUse.flatMap(([s, adj, pron]) => [
  q(`In questa frase «${adj}» è…`, POSSESSIVE_KINDS[0], POSSESSIVE_KINDS, s),
  q(`In questa frase «${pron}» è…`, POSSESSIVE_KINDS[1], POSSESSIVE_KINDS, s),
]);
const adjPronBins = ["Aggettivo", "Pronome"];
const possessiveSortG4: Sorted[] = [
  ...inBin(["la tua penna", "i miei amici", "il nostro cane", "le sue scarpe", "il vostro turno", "la loro casa", "mio fratello",
    "le tue idee", "i suoi libri", "la nostra aula"], 0),
  ...inBin(["prendo la tua", "arrivano i miei", "il nostro è qui", "preferisco le sue", "ecco il vostro", "la loro è grande",
    "uso il mio", "mi piacciono le tue", "ho letto i suoi", "la nostra è nuova"], 1),
];
const ADJ_OR_PRON = { it: "La parola accompagna un nome (aggettivo) o lo sostituisce (pronome)?", en: "Adjective or pronoun?" };

const demonstrativeGaps: Gap[] = [
  gap("___ libro che ho in mano è nuovo.", "Questo", "Quello", "Questa", "Questi"),
  gap("___ montagna laggiù è altissima.", "Quella", "Questa", "Quello", "Quelle"),
  gap("___ scarpe che indosso sono comode.", "Queste", "Quelle", "Questi", "Questa"),
  gap("___ nuvole lassù sembrano pecore.", "Quelle", "Queste", "Quelli", "Quella"),
  gap("Vedi ___ zaino laggiù?", "quello", "quel", "quell'", "quei"),
  gap("Vedi ___ albero in fondo al prato?", "quell'", "quel", "quello", "quegli"),
  gap("Guarda ___ cane dall'altra parte della strada.", "quel", "quello", "quell'", "quei"),
  gap("Mi piacciono ___ fiori lassù sul balcone.", "quei", "quegli", "quelli", "quel"),
  gap("Chi sono ___ studenti in fondo al corridoio?", "quegli", "quei", "quelli", "quello"),
  gap("Conosci ___ uomini laggiù?", "quegli", "quei", "quelli", "quell'"),
  gap("Passami ___ scatola lassù.", "quella", "quello", "quelle", "quell'"),
  gap("Ricordi ___ estate al mare?", "quell'", "quel", "quello", "quei"),
  gap("___ zio laggiù è il fratello di Marta.", "Quello", "Quel", "Quell'", "Quei"),
  gap("___ gnomi del giardino sono buffi.", "Quegli", "Quei", "Quelli", "Quel"),
  gap("___ scoiattolo sull'albero è velocissimo.", "Quello", "Quel", "Quell'", "Quei"),
  gap("___ amico di cui ti parlavo è arrivato.", "Quell'", "Quel", "Quello", "Quei"),
  gap("___ libri sullo scaffale in alto sono vecchi.", "Quei", "Quegli", "Quelli", "Quel"),
  gap("___ gatto che ho in braccio fa le fusa.", "Questo", "Quello", "Questa", "Questi"),
  gap("___ mattina mi sono alzato presto.", "Questa", "Questo", "Queste", "Quelle"),
  gap("In ___ momento sto leggendo.", "questo", "questa", "quello", "questi"),
  gap("___ anno andrò in quinta.", "Quest'", "Questa", "Questi", "Queste"),
  gap("Prendi ___ penna qui vicino a me.", "questa", "quella", "questo", "queste"),
  gap("___ ragazzi laggiù giocano a calcio.", "Quei", "Quegli", "Quelli", "Quel"),
  gap("___ stivali in vetrina sono cari.", "Quegli", "Quei", "Quelli", "Quel"),
  gap("___ orologio sul campanile è fermo.", "Quell'", "Quel", "Quello", "Quegli"),
  gap("___ psicologo è molto bravo.", "Quello", "Quel", "Quell'", "Quei"),
];
const demonstrativeSort: Sorted[] = [
  ...inBin(["questo libro", "quella casa", "quei fiori", "questa mela", "quegli alberi", "quel cane", "queste scarpe", "quell'amico",
    "questi giochi", "quelle nuvole"], 0),
  ...inBin(["voglio questo", "preferisco quella", "prendo quelli", "mangio questa", "guarda quelli", "chi è quello?", "compro queste",
    "non è quella", "scelgo questi", "vedi quelle?"], 1),
];

/** Trova l'indefinito: [frase, indefinito, altre parole della frase]. */
const findIndefinite: [string, string, string[]][] = [
  ["Alcuni bambini giocano in cortile.", "Alcuni", ["bambini", "giocano", "cortile"]],
  ["Ogni mattina il gallo canta.", "Ogni", ["mattina", "gallo", "canta"]],
  ["Nessuno ha risposto alla domanda.", "Nessuno", ["ha", "risposto", "domanda"]],
  ["Ho letto molti libri sugli animali.", "molti", ["letto", "libri", "animali"]],
  ["Qualcuno bussa alla porta.", "Qualcuno", ["bussa", "alla", "porta"]],
  ["In frigo c'è poco latte.", "poco", ["frigo", "c'è", "latte"]],
  ["Tutti i gatti amano dormire.", "Tutti", ["gatti", "amano", "dormire"]],
  ["Vorrei qualche biscotto.", "qualche", ["Vorrei", "biscotto"]],
  ["Ciascuno ha il suo zaino.", "Ciascuno", ["ha", "suo", "zaino"]],
  ["Hai troppi giochi sul letto.", "troppi", ["Hai", "giochi", "letto"]],
  ["Ognuno porta la propria merenda.", "Ognuno", ["porta", "propria", "merenda"]],
  ["Nel prato ci sono tante margherite.", "tante", ["prato", "sono", "margherite"]],
  ["Qualcosa si muove tra i cespugli.", "Qualcosa", ["muove", "tra", "cespugli"]],
  ["Parecchi alunni hanno la tosse.", "Parecchi", ["alunni", "hanno", "tosse"]],
  ["Non c'è nessun problema.", "nessun", ["Non", "c'è", "problema"]],
  ["Altri amici arriveranno dopo.", "Altri", ["amici", "arriveranno", "dopo"]],
  ["Chiunque può partecipare alla gara.", "Chiunque", ["può", "partecipare", "gara"]],
  ["Certe sere il cielo è rosa.", "Certe", ["sere", "cielo", "rosa"]],
  ["Non ho mangiato niente.", "niente", ["Non", "ho", "mangiato"]],
  ["Diversi uccelli volano verso sud.", "Diversi", ["uccelli", "volano", "sud"]],
  ["Luca ha vari amici in città.", "vari", ["Luca", "amici", "città"]],
  ["Qualunque gioco va bene.", "Qualunque", ["gioco", "va", "bene"]],
  ["Ho bevuto tanta acqua.", "tanta", ["Ho", "bevuto", "acqua"]],
];
const indefiniteQs: Q[] = findIndefinite.map(([s, a, wrong]) => q("Trova l'aggettivo o il pronome indefinito", a, wrong, s));
const indefiniteSort: Sorted[] = [
  ...inBin(["alcuni libri", "ogni giorno", "qualche mela", "nessun dubbio", "molti amici", "tutti i giorni", "poche parole",
    "tanta neve", "altri giochi", "parecchi errori", "certe sere"], 0),
  ...inBin(["alcuni dormono", "ognuno sa", "qualcuno bussa", "nessuno parla", "molti ridono", "tutti cantano", "pochi lo sanno",
    "qualcosa bolle", "niente si muove", "chiunque può", "troppi parlano"], 1),
];

const numeralBins = ["Cardinale", "Ordinale", "Moltiplicativo"];
const numeralSort: Sorted[] = [
  ...inBin(["tre", "dodici", "cento", "mille", "ventuno", "sette", "quaranta", "nove", "sedici", "un milione"], 0),
  ...inBin(["primo", "terzo", "decimo", "ventesimo", "centesimo", "sesto", "undicesimo", "millesimo", "quarto", "nono"], 1),
  ...inBin(["doppio", "triplo", "quadruplo", "quintuplo", "duplice", "triplice"], 2),
];
const ordinalPairs: Pair[] = [
  ["uno", "primo"], ["due", "secondo"], ["tre", "terzo"], ["quattro", "quarto"], ["cinque", "quinto"], ["sei", "sesto"],
  ["sette", "settimo"], ["otto", "ottavo"], ["nove", "nono"], ["dieci", "decimo"], ["undici", "undicesimo"], ["dodici", "dodicesimo"],
  ["venti", "ventesimo"], ["trenta", "trentesimo"], ["cento", "centesimo"], ["mille", "millesimo"],
];

const gradeNames = [
  "grado positivo", "comparativo di maggioranza", "comparativo di minoranza", "comparativo di uguaglianza",
  "superlativo relativo", "superlativo assoluto",
];
const gradeSentences: string[][] = [
  ["Il mio gatto è pigro.", "La torta è dolce.", "Marta è una bambina gentile.", "Oggi il mare è calmo."],
  ["Luca è più alto di Marco.", "La lepre è più veloce della tartaruga.", "L'elefante è più grande del topo.",
    "L'oro è più prezioso dell'argento.", "Questo libro è migliore dell'altro."],
  ["Marco è meno alto di Luca.", "L'autunno è meno caldo dell'estate.", "Il gatto è meno rumoroso del cane.",
    "La bici è meno veloce del treno."],
  ["Sara è alta come Anna.", "Il limone è giallo quanto la banana.", "Leo è tanto simpatico quanto Ugo.", "La neve è bianca come il latte."],
  ["Luca è il più alto della classe.", "Il ghepardo è il più veloce degli animali.", "Questa è la torta più buona del mondo.",
    "Sara è la meno timida del gruppo.", "Il Po è il fiume più lungo d'Italia."],
  ["Luca è altissimo.", "La torta è molto buona.", "Il mare è calmissimo.", "Questo film è assai noioso.", "La nonna è stanca morta.",
    "Il gelato è ottimo.", "Leo è arcicontento.", "Il viaggio è stato lunghissimo."],
];
const gradeQs: Q[] = gradeSentences.flatMap((rows, g) => rows.map((s) => q("Che grado ha l'aggettivo in questa frase?", gradeNames[g], gradeNames, s)));
const gradeBins = ["Positivo", "Comparativo", "Superlativo"];
const gradeSort: Sorted[] = [
  ...inBin(["bello", "veloce", "gentile", "simpatico", "dolce", "buono", "alto"], 0),
  ...inBin(["più bello di", "meno alto di", "alto come", "migliore", "peggiore", "maggiore", "minore", "più veloce di"], 1),
  ...inBin(["bellissimo", "il più bello", "altissimo", "molto alto", "ottimo", "pessimo", "massimo", "minimo", "stanco morto",
    "arcicontento"], 2),
];

// --- Preposizioni articolate, congiunzioni, avverbi --------------------------------------------------

const articulatedPairs: Pair[] = [["di", "de"], ["a", "a"], ["da", "da"], ["in", "ne"], ["su", "su"]].flatMap(([prep, stem]) =>
  [["il", "l"], ["lo", "llo"], ["la", "lla"], ["i", "i"], ["gli", "gli"], ["le", "lle"]].map(([art, end]): Pair => [`${prep} + ${art}`, stem + end]),
);
const articulatedGaps: Gap[] = [
  gap("Il gatto dorme ___ divano.", "sul", "sulla", "sullo", "sui"),
  gap("Vado ___ zoo con i nonni.", "allo", "al", "alla", "agli"),
  gap("Il colore ___ occhi di Sara è verde.", "degli", "dei", "delle", "dello"),
  gap("L'astuccio ___ zio è sul tavolo.", "dello", "del", "della", "dei"),
  gap("Torno ___ amici dopo cena.", "dagli", "dai", "dalle", "dallo"),
  gap("Il nido è ___albero.", "sull'", "sul", "sullo", "sulla"),
  gap("I libri sono ___ zaino.", "nello", "nel", "nella", "nei"),
  gap("Le chiavi sono ___ borsa.", "nella", "nel", "nello", "nelle"),
  gap("La festa ___ bambini comincia alle tre.", "dei", "degli", "delle", "del"),
  gap("Il profumo ___ rose riempie il giardino.", "delle", "dei", "degli", "della"),
  gap("Vado ___ mare in estate.", "al", "allo", "alla", "ai"),
  gap("Scrivo una cartolina ___ nonni.", "ai", "agli", "alle", "al"),
  gap("Do da mangiare ___ uccellini.", "agli", "ai", "alle", "allo"),
  gap("Il treno arriva ___ stazione.", "alla", "al", "allo", "alle"),
  gap("La luce entra ___ finestra.", "dalla", "dal", "dallo", "dalle"),
  gap("Il gatto scende ___ tetto.", "dal", "dallo", "dalla", "dai"),
  gap("Le rondini tornano ___ paesi caldi.", "dai", "dagli", "dalle", "dal"),
  gap("Lo scoiattolo salta ___ rami.", "sui", "sugli", "sulle", "sul"),
  gap("La neve cade ___ alberi.", "sugli", "sui", "sulle", "sullo"),
  gap("Le briciole sono ___ tovaglia.", "sulla", "sul", "sullo", "sulle"),
  gap("I pesci nuotano ___acqua.", "nell'", "nel", "nello", "nella"),
  gap("Metto i giochi ___ scatole.", "nelle", "nei", "negli", "nella"),
  gap("Ci sono tanti fiori ___ prati.", "nei", "negli", "nelle", "nel"),
  gap("Le rane vivono ___ stagni.", "negli", "nei", "nelle", "nello"),
  gap("La casa ___ nonna è in campagna.", "della", "del", "dello", "delle"),
  gap("Il libro ___ maestro è sulla cattedra.", "del", "dello", "della", "dei"),
  gap("Vado ___ specchio per pettinarmi.", "allo", "al", "alla", "agli"),
  gap("Parlo ___ amiche di Giulia.", "alle", "ai", "agli", "alla"),
  gap("Prendo il latte ___ frigorifero.", "dal", "dallo", "dalla", "dai"),
  gap("Esco ___ scuola alle quattro.", "dalla", "dal", "dallo", "dalle"),
  gap("Il pallone è finito ___ siepe.", "nella", "nel", "nello", "nelle"),
  gap("Il miele ___ api è dolcissimo.", "delle", "dei", "degli", "della"),
  gap("Lo zaino ___ studente è pesante.", "dello", "del", "della", "degli"),
  gap("All'ora di pranzo vado ___ zii.", "dagli", "dai", "dalle", "dallo"),
];
const prepositionKindBins = ["Semplice", "Articolata"];
const prepositionKinds: Sorted[] = [
  ...inBin(["di", "a", "da", "in", "con", "su", "per", "tra", "fra"], 0),
  ...inBin(["del", "alla", "dallo", "nei", "sugli", "delle", "al", "dai", "nella", "sul", "negli", "dell'"], 1),
];

const conjunctionGaps: Gap[] = [
  gap("Volevo uscire, ___ pioveva.", "ma", "oppure", "né", "cioè"),
  gap("Prendo l'ombrello ___ piove.", "perché", "né", "oppure", "cioè"),
  gap("Vuoi il gelato ___ la torta?", "o", "ma", "perché", "quindi"),
  gap("Ho studiato tanto, ___ ho preso un bel voto.", "quindi", "oppure", "né", "sebbene"),
  gap("Non mangio né carne ___ pesce.", "né", "ma", "perché", "quindi"),
  gap("Luca ___ Marta sono fratelli.", "e", "ma", "perché", "quindi"),
  gap("Sono stanco, ___ continuo a giocare.", "ma", "oppure", "né", "cioè"),
  gap("Resto a casa ___ ho la febbre.", "perché", "né", "oppure", "quindi"),
  gap("___ piove, non andiamo al parco.", "Se", "Ma", "O", "Né"),
  gap("Ti aspetto ___ non arrivi.", "finché", "perché", "oppure", "ma"),
  gap("Parlo piano ___ il bambino dorme.", "perché", "oppure", "né", "cioè"),
  gap("Il delfino non è un pesce, ___ un mammifero.", "ma", "oppure", "perché", "quindi"),
  gap("Corri, ___ perdi l'autobus!", "altrimenti", "quindi", "ma", "né"),
  gap("Ho fame, ___ mangio un panino.", "quindi", "ma", "oppure", "né"),
  gap("Il ragno ha otto zampe, ___ non è un insetto.", "quindi", "oppure", "né", "se"),
  gap("Dimmi ___ vieni alla festa.", "se", "ma", "oppure", "né"),
  gap("Studio ___ voglio imparare.", "perché", "ma", "oppure", "né"),
  gap("Non è venuto ___ era malato.", "perché", "oppure", "né", "quindi"),
  gap("Fa freddo, ___ metto la sciarpa.", "perciò", "ma", "oppure", "né"),
  gap("È piccolo, ___ è molto forte.", "ma", "oppure", "né", "quindi"),
  gap("Leggo un libro ___ guardo un film: non ho deciso.", "oppure", "ma", "perché", "quindi"),
  gap("Sara è brava ___ in italiano sia in matematica.", "sia", "né", "o", "ma"),
  gap("Ti telefono ___ arrivo a casa.", "quando", "ma", "oppure", "né"),
  gap("Era tardi, ___ siamo tornati a casa.", "così", "oppure", "né", "se"),
  gap("Il gatto miagola ___ ha fame.", "perché", "oppure", "né", "quindi"),
  gap("Mi piace il mare, ___ preferisco la montagna.", "però", "né", "cioè", "quindi"),
];
const invariableBins = ["Congiunzione", "Preposizione", "Avverbio"];
const invariableSort: Sorted[] = [
  ...inBin(["e", "ma", "però", "oppure", "perché", "quindi", "infatti", "né", "dunque", "eppure", "perciò", "cioè"], 0),
  ...inBin(["di", "a", "da", "in", "con", "su", "per", "tra", "fra"], 1),
  ...inBin(["ieri", "oggi", "domani", "sempre", "mai", "qui", "bene", "male", "lentamente", "spesso", "subito", "volentieri"], 2),
];

const adverbBins = ["Modo (come?)", "Tempo (quando?)", "Luogo (dove?)"];
const adverbSort: Sorted[] = [
  ...inBin(["lentamente", "bene", "male", "volentieri", "velocemente", "piano", "insieme", "così", "dolcemente", "facilmente"], 0),
  ...inBin(["ieri", "oggi", "domani", "sempre", "mai", "spesso", "subito", "presto", "tardi", "adesso", "poi", "stasera"], 1),
  ...inBin(["qui", "qua", "lì", "là", "sopra", "sotto", "dentro", "fuori", "vicino", "lontano", "laggiù", "lassù", "ovunque",
    "dappertutto"], 2),
];
/** Trova l'avverbio: [frase, avverbio, altre parole della frase]. */
const findAdverb: [string, string, string[]][] = [
  ["Il treno arriva sempre in orario.", "sempre", ["treno", "arriva", "orario"]],
  ["La tartaruga cammina lentamente.", "lentamente", ["tartaruga", "cammina", "La"]],
  ["Ieri ho visto un arcobaleno.", "Ieri", ["ho", "visto", "arcobaleno"]],
  ["Il gatto dorme qui.", "qui", ["gatto", "dorme", "Il"]],
  ["Marta canta bene.", "bene", ["Marta", "canta"]],
  ["Domani andremo al mare.", "Domani", ["andremo", "al", "mare"]],
  ["Luca mangia volentieri la frutta.", "volentieri", ["Luca", "mangia", "frutta"]],
  ["Fuori soffia il vento.", "Fuori", ["soffia", "il", "vento"]],
  ["Non ho mai visto un canguro.", "mai", ["ho", "visto", "canguro"]],
  ["Il nonno parla piano.", "piano", ["nonno", "parla", "Il"]],
  ["Spesso gioco con mia cugina.", "Spesso", ["gioco", "con", "cugina"]],
  ["La lumaca è molto lenta.", "molto", ["lumaca", "è", "lenta"]],
  ["Vieni subito a tavola!", "subito", ["Vieni", "a", "tavola"]],
  ["Gli uccelli volano lassù.", "lassù", ["uccelli", "volano", "Gli"]],
  ["Oggi il cielo è sereno.", "Oggi", ["cielo", "è", "sereno"]],
  ["Forse domenica nevicherà.", "Forse", ["domenica", "nevicherà"]],
];
const ADVERB_KINDS = ["modo", "tempo", "luogo", "quantità", "dubbio", "negazione", "affermazione"];
const adverbKinds: Choice2[] = [
  ["molto", "quantità"], ["poco", "quantità"], ["troppo", "quantità"], ["abbastanza", "quantità"], ["forse", "dubbio"],
  ["probabilmente", "dubbio"], ["non", "negazione"], ["neppure", "negazione"], ["sì", "affermazione"], ["certamente", "affermazione"],
  ["sicuramente", "affermazione"], ["lentamente", "modo"], ["domani", "tempo"], ["laggiù", "luogo"],
];
const adverbQs: Q[] = [
  ...findAdverb.map(([s, a, wrong]) => q("Trova l'avverbio", a, wrong, s)),
  ...adverbKinds.map(([adv, kind]) => q(`«${adv}» è un avverbio di…`, kind, ADVERB_KINDS)),
];

// --- Analisi grammaticale e prima analisi logica -----------------------------------------------------

const PARTS_OF_SPEECH = ["nome", "articolo", "aggettivo", "pronome", "verbo", "avverbio", "preposizione", "congiunzione", "esclamazione"];
/** Che parte del discorso è?: [frase, parola, parte del discorso]. */
const speechParts: [string, string, string][] = [
  ["Il gatto dorme sul divano.", "gatto", "nome"], ["Il gatto dorme sul divano.", "dorme", "verbo"],
  ["Il gatto dorme sul divano.", "sul", "preposizione"], ["Il gatto dorme sul divano.", "Il", "articolo"],
  ["Marta legge un libro interessante.", "interessante", "aggettivo"], ["Marta legge un libro interessante.", "un", "articolo"],
  ["Marta legge un libro interessante.", "legge", "verbo"],
  ["Ieri abbiamo giocato insieme.", "Ieri", "avverbio"], ["Ieri abbiamo giocato insieme.", "insieme", "avverbio"],
  ["Luca e Sara corrono nel parco.", "e", "congiunzione"], ["Luca e Sara corrono nel parco.", "parco", "nome"],
  ["Noi andiamo a scuola con l'autobus.", "Noi", "pronome"], ["Noi andiamo a scuola con l'autobus.", "con", "preposizione"],
  ["Noi andiamo a scuola con l'autobus.", "a", "preposizione"],
  ["Evviva! Domani arriva la nonna.", "Evviva", "esclamazione"], ["Evviva! Domani arriva la nonna.", "Domani", "avverbio"],
  ["Evviva! Domani arriva la nonna.", "arriva", "verbo"],
  ["Tu canti molto bene.", "Tu", "pronome"], ["Tu canti molto bene.", "bene", "avverbio"],
  ["Il vento freddo soffia da nord.", "freddo", "aggettivo"], ["Il vento freddo soffia da nord.", "da", "preposizione"],
  ["Il vento freddo soffia da nord.", "vento", "nome"],
  ["Ahi! Mi sono punto con una spina.", "Ahi", "esclamazione"], ["Ahi! Mi sono punto con una spina.", "spina", "nome"],
  ["Resto a casa perché ho la febbre.", "perché", "congiunzione"], ["Resto a casa perché ho la febbre.", "febbre", "nome"],
  ["Lei ha comprato una sciarpa rossa.", "Lei", "pronome"], ["Lei ha comprato una sciarpa rossa.", "rossa", "aggettivo"],
  ["Lei ha comprato una sciarpa rossa.", "una", "articolo"],
  ["Gli uccelli volano sempre in alto.", "Gli", "articolo"], ["Gli uccelli volano sempre in alto.", "sempre", "avverbio"],
  ["Gli uccelli volano sempre in alto.", "volano", "verbo"],
  ["Paolo è felice perché ha vinto.", "felice", "aggettivo"], ["Paolo è felice perché ha vinto.", "Paolo", "nome"],
  ["Non piove più, quindi usciamo.", "quindi", "congiunzione"], ["Non piove più, quindi usciamo.", "usciamo", "verbo"],
  ["Uffa! Il treno è ancora in ritardo.", "Uffa", "esclamazione"], ["Uffa! Il treno è ancora in ritardo.", "ancora", "avverbio"],
  ["Uffa! Il treno è ancora in ritardo.", "in", "preposizione"],
  ["Essi giocano nel parco della città.", "Essi", "pronome"], ["Essi giocano nel parco della città.", "nel", "preposizione"],
  ["Essi giocano nel parco della città.", "città", "nome"],
];
const speechPartQs: Q[] = speechParts.map(([s, w, part]) => q(`Che parte del discorso è «${w}»?`, part, PARTS_OF_SPEECH, s));
const variableBins = ["Variabile", "Invariabile"];
const variableSort: Sorted[] = [
  ...inBin(["gatto", "bello", "correre", "il", "noi", "casa", "questo", "mangiare", "alto", "una", "loro", "fiore"], 0),
  ...inBin(["ieri", "di", "ma", "ahi!", "sempre", "con", "perché", "evviva!", "bene", "per", "quindi", "qui"], 1),
];

/** Trova il soggetto: [frase, soggetto, risposte sbagliate]. */
const findSubject: [string, string, string[]][] = [
  ["Nel cielo brillano le stelle.", "le stelle", ["Nel cielo", "brillano", "è sottinteso"]],
  ["Domani andremo al mare.", "noi (sottinteso)", ["Domani", "il mare", "andremo"]],
  ["Ho mangiato una mela.", "io (sottinteso)", ["una mela", "Ho mangiato", "tu (sottinteso)"]],
  ["Dal forno esce un buon profumo.", "un buon profumo", ["Dal forno", "esce", "è sottinteso"]],
  ["Arriva il treno!", "il treno", ["Arriva", "è sottinteso"]],
  ["A Luca piace il gelato.", "il gelato", ["Luca", "piace", "è sottinteso"]],
  ["Sul tetto dorme un gatto.", "un gatto", ["Sul tetto", "dorme", "è sottinteso"]],
  ["Hai finito i compiti?", "tu (sottinteso)", ["i compiti", "Hai finito", "io (sottinteso)"]],
  ["Corrono veloci nel prato.", "loro (sottinteso)", ["nel prato", "veloci", "noi (sottinteso)"]],
  ["Marta e Luca giocano a carte.", "Marta e Luca", ["a carte", "giocano", "è sottinteso"]],
  ["Stasera guardate un film?", "voi (sottinteso)", ["un film", "Stasera", "noi (sottinteso)"]],
  ["Leggere è divertente.", "Leggere", ["divertente", "è", "è sottinteso"]],
  ["In giardino è fiorita la rosa.", "la rosa", ["In giardino", "è fiorita", "è sottinteso"]],
  ["Ieri ha telefonato la zia.", "la zia", ["Ieri", "ha telefonato", "è sottinteso"]],
  ["Canta sempre sotto la doccia.", "lui o lei (sottinteso)", ["la doccia", "sempre", "io (sottinteso)"]],
  ["Dormiamo fino a tardi.", "noi (sottinteso)", ["fino a tardi", "Dormiamo", "voi (sottinteso)"]],
  ["Dietro la collina tramonta il sole.", "il sole", ["la collina", "tramonta", "è sottinteso"]],
  ["Sei molto gentile.", "tu (sottinteso)", ["molto", "gentile", "io (sottinteso)"]],
  ["Nel bosco vivono molti animali.", "molti animali", ["Nel bosco", "vivono", "è sottinteso"]],
  ["Mi piacciono le ciliegie.", "le ciliegie", ["Mi", "piacciono", "io (sottinteso)"]],
  ["Chi ha rotto il vaso?", "Chi", ["il vaso", "ha rotto", "è sottinteso"]],
  ["Sono arrivati i nonni.", "i nonni", ["Sono arrivati", "è sottinteso"]],
  ["Ti scriverò presto.", "io (sottinteso)", ["Ti", "presto", "tu (sottinteso)"]],
  ["Dalla finestra entra il sole.", "il sole", ["Dalla finestra", "entra", "è sottinteso"]],
  ["Questo libro mi piace molto.", "Questo libro", ["mi", "molto", "è sottinteso"]],
];
const subjectQs: Q[] = findSubject.map(([s, a, wrong]) => q("Qual è il soggetto della frase?", a, wrong, s));
const subjectBins = ["Soggetto espresso", "Sottinteso"];
const subjectSort: Sorted[] = [
  ...inBin(["Luca mangia.", "Il cane corre.", "Arriva la zia.", "Tu ridi.", "Le api volano.", "Piange il bimbo.", "Noi cantiamo.",
    "Il sole splende.", "Sara dorme.", "Loro giocano."], 0),
  ...inBin(["Mangio una mela.", "Corriamo veloci.", "Arrivate tardi.", "Ridi sempre.", "Volano in alto.", "Dormo poco.",
    "Cantiamo insieme.", "Leggi un libro?", "Giocano a palla.", "Parto domani."], 1),
];

const predicateBins = ["Predicato verbale", "Predicato nominale"];
const predicateSort: Sorted[] = [
  ...inBin(["Il cane abbaia.", "Marta legge un libro.", "Il gatto è sul letto.", "La nonna è arrivata.", "Luca ha un cane.",
    "I nonni sono a Roma.", "Il treno parte.", "Sara è caduta.", "Piove.", "Le chiavi sono qui.", "Il sole splende.",
    "Paolo è in cucina.", "Ho mangiato.", "Siamo partiti presto."], 0),
  ...inBin(["Il cane è buono.", "Sara è un'atleta.", "Il cielo è sereno.", "Luca è mio cugino.", "La torta è squisita.",
    "I nonni sono gentili.", "Il leone è feroce.", "Marta è una pittrice.", "Le rose sono fiori.", "Tu sei simpatico.",
    "Il mare è calmo.", "Io sono stanco.", "Roma è una città.", "Il gatto è nero."], 1),
];

/** Complemento oggetto: [frase, complemento oggetto (o "non c'è"), risposte sbagliate]. */
const findObject: [string, string, string[]][] = [
  ["Marta mangia una mela.", "una mela", ["Marta", "mangia", "non c'è"]],
  ["Il gatto insegue il topo.", "il topo", ["Il gatto", "insegue", "non c'è"]],
  ["Luca legge un fumetto in camera.", "un fumetto", ["Luca", "in camera", "non c'è"]],
  ["La nonna prepara la cena.", "la cena", ["La nonna", "prepara", "non c'è"]],
  ["Ieri ho visto un arcobaleno.", "un arcobaleno", ["Ieri", "ho visto", "non c'è"]],
  ["I bambini cantano una canzone.", "una canzone", ["I bambini", "cantano", "non c'è"]],
  ["Il vento muove le foglie.", "le foglie", ["Il vento", "muove", "non c'è"]],
  ["Sara regala un fiore alla zia.", "un fiore", ["alla zia", "Sara", "non c'è"]],
  ["Il cane dorme sul tappeto.", "non c'è", ["Il cane", "sul tappeto", "dorme"]],
  ["Domani arriva la zia.", "non c'è", ["la zia", "Domani", "arriva"]],
  ["Paolo va a scuola.", "non c'è", ["Paolo", "a scuola", "va"]],
  ["Nel cielo brillano le stelle.", "non c'è", ["le stelle", "Nel cielo", "brillano"]],
  ["Il pittore dipinge un quadro.", "un quadro", ["Il pittore", "dipinge", "non c'è"]],
  ["Anna scrive una lettera a Leo.", "una lettera", ["a Leo", "Anna", "non c'è"]],
  ["Il fornaio impasta il pane di notte.", "il pane", ["di notte", "Il fornaio", "non c'è"]],
  ["Giulia suona il violino.", "il violino", ["Giulia", "suona", "non c'è"]],
  ["Il treno parte alle otto.", "non c'è", ["Il treno", "alle otto", "parte"]],
  ["Ho perso le chiavi.", "le chiavi", ["Ho perso", "non c'è"]],
  ["La maestra corregge i compiti.", "i compiti", ["La maestra", "corregge", "non c'è"]],
  ["Le api producono il miele.", "il miele", ["Le api", "producono", "non c'è"]],
  ["Il bambino ride di gusto.", "non c'è", ["Il bambino", "di gusto", "ride"]],
  ["Luca lancia la palla al cane.", "la palla", ["al cane", "Luca", "non c'è"]],
  ["Sul ramo canta un uccellino.", "non c'è", ["un uccellino", "Sul ramo", "canta"]],
  ["Mio fratello colleziona francobolli.", "francobolli", ["Mio fratello", "colleziona", "non c'è"]],
  ["Il giardiniere annaffia le rose.", "le rose", ["Il giardiniere", "annaffia", "non c'è"]],
  ["La gatta lecca i suoi cuccioli.", "i suoi cuccioli", ["La gatta", "lecca", "non c'è"]],
];
const objectQs: Q[] = findObject.map(([s, a, wrong]) => q("Qual è il complemento oggetto? (Chi? Che cosa?)", a, wrong, s));
const objectBins = ["Ha l'oggetto", "Non ha l'oggetto"];
const objectSort: Sorted[] = [
  ...inBin(["Leggo un libro.", "Mangia la pizza.", "Canta una canzone.", "Guardo le stelle.", "Apre la porta.", "Bevo il latte.",
    "Lancia la palla.", "Scrivo una lettera.", "Compra il pane.", "Lavo i piatti."], 0),
  ...inBin(["Vado a scuola.", "Dorme sul divano.", "Arriva la zia.", "Canta benissimo.", "Brillano le stelle.", "Corre nel prato.",
    "Parte il treno.", "Ride di gusto.", "Nuota in piscina.", "Torna domani."], 1),
];

const QUESTIONS = ["di chi? di che cosa?", "a chi?", "dove?", "quando?", "con chi?", "con che cosa?"];
/** Complementi indiretti: [frase, parte della frase, indice della domanda a cui risponde]. */
const indirectParts: [string, string, number][] = [
  ["Regalo un libro a Marta.", "a Marta", 1], ["Lo zaino di Luca è rosso.", "di Luca", 0], ["Il gatto dorme sul divano.", "sul divano", 2],
  ["Domani andremo al mare.", "Domani", 3], ["Gioco con mia cugina.", "con mia cugina", 4], ["Scrivo con la penna.", "con la penna", 5],
  ["Il profumo dei fiori è intenso.", "dei fiori", 0], ["Telefono alla nonna.", "alla nonna", 1],
  ["I bambini giocano in cortile.", "in cortile", 2], ["A mezzogiorno pranziamo.", "A mezzogiorno", 3],
  ["Vado al parco con il nonno.", "con il nonno", 4], ["Taglio la carta con le forbici.", "con le forbici", 5],
  ["La bici di Sara è nuova.", "di Sara", 0], ["Do un biscotto al cane.", "al cane", 1],
  ["Le rondini fanno il nido sotto il tetto.", "sotto il tetto", 2], ["D'estate andiamo in montagna.", "D'estate", 3],
  ["Passeggio con gli amici.", "con gli amici", 4], ["Mangio la minestra con il cucchiaio.", "con il cucchiaio", 5],
  ["La porta della classe è aperta.", "della classe", 0], ["Il nonno racconta una fiaba ai nipoti.", "ai nipoti", 1],
  ["Il libro è nello zaino.", "nello zaino", 2], ["Ieri sera ho visto un film.", "Ieri sera", 3], ["Studio con Paolo.", "con Paolo", 4],
  ["Disegno con i pennarelli.", "con i pennarelli", 5], ["Il nido del merlo è sull'albero.", "del merlo", 0],
  ["Il nido del merlo è sull'albero.", "sull'albero", 2], ["Alle otto suona la campanella.", "Alle otto", 3],
  ["Scrivo una cartolina agli zii.", "agli zii", 1],
];
const indirectQs: Q[] = indirectParts.map(([s, part, i]) => q(`A quale domanda risponde «${part}»?`, QUESTIONS[i], QUESTIONS, s));
const whereWhenBins = ["Dove?", "Quando?", "Con chi?"];
const whereWhenSort: Sorted[] = [
  ...inBin(["in giardino", "a scuola", "sul tavolo", "sotto il letto", "al mare", "in montagna", "dietro la porta", "nel bosco"], 0),
  ...inBin(["ieri", "domani mattina", "alle otto", "d'estate", "a mezzanotte", "la settimana scorsa", "dopo cena", "nel 2020"], 1),
  ...inBin(["con Luca", "con la nonna", "con i miei amici", "insieme a Sara", "con il cane", "con la maestra", "con mio cugino",
    "con i compagni"], 2),
];

const quarta: Skill[] = [
  skill(
    meta("it-prefissi-suffissi", ["g4"], 1, "🧱", "Prefissi e suffissi", "Prefixes and suffixes"),
    quizBank(affixQs),
    sortBank(affixBins, affixSort, { prompt: { it: "La parola è formata con un prefisso (davanti) o con un suffisso (in fondo)?", en: "Prefix or suffix?" } }),
  ),
  skill(
    meta("it-indicativo-tempi", ["g4"], 2, "⏳", "I tempi dell'indicativo", "Tenses of the indicative"),
    quizBank(tenseQsG4),
    sortBank(simpleCompoundBins, simpleCompound, { prompt: { it: "Tempo semplice (una parola) o composto (due parole)?", en: "Simple or compound tense?" } }),
  ),
  skill(
    meta("it-passato-remoto", ["g4"], 3, "🏰", "Il passato remoto", "The remote past"),
    gapBank(remoteGaps, { it: "Coniuga il verbo al passato remoto", en: "Put the verb in the remote past" }),
    pairBank(remotePairs),
  ),
  skill(
    meta("it-preposizioni-articolate", ["g4"], 3, "🔗", "Preposizioni articolate", "Articulated prepositions"),
    gapBank(articulatedGaps, { it: "Quale preposizione articolata ci vuole?", en: "Which articulated preposition is right?" }),
    pairBank(articulatedPairs),
    sortBank(prepositionKindBins, prepositionKinds, { prompt: { it: "Preposizione semplice o articolata?", en: "Simple or articulated preposition?" } }),
  ),
  skill(
    meta("it-tempi-composti", ["g4"], 4, "🧩", "I tempi composti", "Compound tenses"),
    quizBank(compoundQsG4),
    pairBank(compoundPairs),
  ),
  skill(
    meta("it-modi-di-dire", ["g4"], 4, "🐺", "Modi di dire", "Idioms"),
    quizBank(idiomQs),
    seqBank(idiomSeqs, { it: "Metti in ordine le parole e forma il modo di dire", en: "Put the words in order to make the idiom" }),
  ),
  skill(
    meta("it-possessivi-quarta", ["g4"], 5, "🎒", "Mio: aggettivo o pronome?", "Possessives: adjective or pronoun?"),
    quizBank(possessiveQsG4),
    sortBank(adjPronBins, possessiveSortG4, { prompt: ADJ_OR_PRON }),
  ),
  skill(
    meta("it-dimostrativi", ["g4"], 5, "👉", "Questo e quello", "This and that"),
    gapBank(demonstrativeGaps, { it: "Scegli il dimostrativo giusto", en: "Choose the right demonstrative" }),
    sortBank(adjPronBins, demonstrativeSort, { prompt: ADJ_OR_PRON }),
  ),
  skill(
    meta("it-indefiniti", ["g4"], 6, "🌫️", "Gli indefiniti", "Indefinites"),
    quizBank(indefiniteQs),
    sortBank(adjPronBins, indefiniteSort, { prompt: ADJ_OR_PRON }),
  ),
  skill(
    meta("it-numerali", ["g4"], 6, "🔢", "I numerali", "Numerals"),
    sortBank(numeralBins, numeralSort, { prompt: SORT_WORDS, ask: (t) => `Il numerale «${t}» è…` }),
    pairBank(ordinalPairs),
  ),
  skill(
    meta("it-congiunzioni", ["g4"], 7, "🪢", "Le congiunzioni", "Conjunctions"),
    gapBank(conjunctionGaps, { it: "Quale congiunzione lega bene la frase?", en: "Which conjunction fits?" }),
    sortBank(invariableBins, invariableSort, { prompt: SORT_WORDS }),
  ),
  skill(
    meta("it-avverbi", ["g4"], 7, "🐢", "Gli avverbi", "Adverbs"),
    quizBank(adverbQs),
    sortBank(adverbBins, adverbSort, { prompt: { it: "Come? Quando? Dove? Metti ogni avverbio nel cestino giusto", en: "How? When? Where?" } }),
  ),
  skill(
    meta("it-gradi-aggettivo", ["g4"], 8, "📶", "I gradi dell'aggettivo", "Degrees of the adjective"),
    quizBank(gradeQs),
    sortBank(gradeBins, gradeSort, { prompt: SORT_WORDS }),
  ),
  skill(
    meta("it-analisi-grammaticale-quarta", ["g4"], 8, "🔬", "Che parte del discorso è?", "Which part of speech?"),
    quizBank(speechPartQs),
    sortBank(variableBins, variableSort, { prompt: { it: "Parti variabili (cambiano forma) o invariabili (non cambiano mai)?", en: "Variable or invariable?" } }),
  ),
  skill(
    meta("it-soggetto-quarta", ["g4"], 9, "🕵️", "Il soggetto", "The subject"),
    quizBank(subjectQs),
    sortBank(subjectBins, subjectSort, { prompt: { it: "Il soggetto è scritto nella frase oppure è sottinteso?", en: "Is the subject expressed or implied?" } }),
  ),
  skill(
    meta("it-predicato", ["g4"], 9, "⚙️", "Predicato verbale e nominale", "Verbal and nominal predicate"),
    sortBank(predicateBins, predicateSort, {
      prompt: { it: "Predicato verbale o nominale?", en: "Verbal or nominal predicate?" },
      ask: (t) => `«${t}» Che predicato c'è?`,
    }),
  ),
  skill(
    meta("it-complemento-oggetto", ["g4"], 10, "🎯", "Il complemento oggetto", "The direct object"),
    quizBank(objectQs),
    sortBank(objectBins, objectSort, { prompt: { it: "Nella frase c'è un complemento oggetto (chi? che cosa?)", en: "Is there a direct object?" } }),
  ),
  skill(
    meta("it-complementi-indiretti", ["g4"], 10, "❓", "I complementi indiretti", "Indirect complements"),
    quizBank(indirectQs),
    sortBank(whereWhenBins, whereWhenSort, { prompt: { it: "A quale domanda risponde? Dove, quando o con chi?", en: "Where, when or with whom?" } }),
  ),
];

// @@CONTINUA@@

export const italianSkills: Skill[] = [...infanzia, ...prima, ...seconda, ...terza, ...quarta];
