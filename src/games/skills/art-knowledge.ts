import type { Grade } from "@/config/grades";
import type { Skill, SkillMeta } from "../types";
import { pairBank, quizBank, seqBank, skill, sortBank } from "./helpers";
import type { Pair, Q, Seq, Sorted } from "./helpers";

// ARTE E IMMAGINE + MUSICA — le conoscenze "di programma" del mondo di Iris 🦎 (la camaleonte).
// Qui ci sono solo quiz, coppie, cestini e sequenze: i giochi creativi veri (disegno, mosaico,
// melodie…) stanno altrove. Ogni argomento segue la scuola italiana ed è scritto come tabelle di dati.
// Regole: fatti verificati, una sola risposta giusta, mai domande personali al bambino.
// Teoria del colore: quella scolastica (primari rosso, giallo, blu; secondari arancione, verde, viola).

// ---------------------------------------------------------------------------------------------
// Scorciatoie per scrivere le tabelle
// ---------------------------------------------------------------------------------------------

/** Dati di base di un argomento (arte e musica stanno nella stessa materia e solo nell'app in italiano). */
const meta = (id: string, grades: readonly Grade[], step: number, icon: string, it: string, en: string): SkillMeta => ({
  id,
  subject: "art",
  grades,
  locales: ["it"],
  icon,
  title: { it, en },
  step,
});

/** Domanda a scelta: domanda, risposta giusta, risposte sbagliate, elemento grande (facoltativo). */
const q = (question: string, a: string, wrong: readonly string[], visual?: string): Q => ({ q: question, a, wrong, visual });

/** Dalle coppie alle domande: la risposta giusta è il lato B, le sbagliate sono gli altri lati B. */
const pairQs = (rows: readonly Pair[], ask: (a: string) => string): Q[] =>
  rows.map(([a, b]) => q(ask(a), b, rows.map((r) => r[1]).filter((x) => x !== b)));

/** Dai cestini alle domande: la risposta giusta è il nome del cestino, le sbagliate sono gli altri cestini. */
const sortedQs = (bins: readonly string[], rows: readonly Sorted[], ask: (text: string) => string): Q[] =>
  rows.map(([text, bin]) => q(ask(text), bins[bin], bins.filter((_, i) => i !== bin)));

/** Sequenza con la sua consegna. */
const seq = (prompt: string, ...tokens: string[]): Seq => ({ prompt, tokens });

const PRE: readonly Grade[] = ["pre3", "pre4", "pre5"];
const G12: readonly Grade[] = ["g1", "g2"];
const G345: readonly Grade[] = ["g3", "g4", "g5"];
const MEDIE: readonly Grade[] = ["m1", "m2", "m3"];

const SORT = { it: "Metti ogni cosa nel cestino giusto", en: "Put each thing in the right basket" };
const ORDER = { it: "Metti in ordine", en: "Put them in order" };

// =============================================================================================
// ARTE — INFANZIA (3–5 anni): tutto con disegni e pallini colorati, consegne brevissime
// =============================================================================================

/** I pallini colorati: [nome del colore, pallino]. */
const colourDots: Pair[] = [
  ["rosso", "🔴"], ["giallo", "🟡"], ["blu", "🔵"], ["verde", "🟢"], ["arancione", "🟠"],
  ["viola", "🟣"], ["marrone", "🟤"], ["nero", "⚫"], ["bianco", "⚪"],
];
const dots = colourDots.map((d) => d[1]);

const findColour: Q[] = colourDots.flatMap(([name, dot]) => [
  q(`Tocca il colore ${name}`, dot, dots),
  q(`Qual è il ${name}?`, dot, dots),
]);

/** Di che colore è? Le risposte sbagliate sono colori che quella cosa non ha di sicuro. */
const colourOfThings: Q[] = [
  q("Di che colore è la banana?", "🟡", ["🔴", "🔵", "🟣"], "🍌"),
  q("Di che colore è la fragola?", "🔴", ["🟡", "🔵", "🟢"], "🍓"),
  q("Di che colore è la rana?", "🟢", ["🔴", "🟡", "🟣"], "🐸"),
  q("Di che colore è l'arancia?", "🟠", ["🔵", "🟢", "🟣"], "🍊"),
  q("Di che colore è quest'uva?", "🟣", ["🟡", "🟠", "⚪"], "🍇"),
  q("Di che colore è l'orso?", "🟤", ["🔵", "🟢", "🟡"], "🐻"),
  q("Di che colore è la nuvola?", "⚪", ["🔴", "🟢", "🟠"], "☁️"),
  q("Di che colore è la balena?", "🔵", ["🔴", "🟡", "🟠"], "🐳"),
  q("Di che colore è questo ragno?", "⚫", ["🟡", "🟠", "⚪"], "🕷️"),
  q("Di che colore è il pomodoro?", "🔴", ["🔵", "🟣", "⚪"], "🍅"),
  q("Di che colore è il limone?", "🟡", ["🔴", "🔵", "🟣"], "🍋"),
  q("Di che colore è la carota?", "🟠", ["🔵", "🟣", "⚪"], "🥕"),
  q("Di che colore è il broccolo?", "🟢", ["🔴", "🟠", "🔵"], "🥦"),
  q("Di che colore è la melanzana?", "🟣", ["🟡", "🟠", "🔴"], "🍆"),
  q("Di che colore è la castagna?", "🟤", ["🔵", "🟢", "⚪"], "🌰"),
  q("Di che colore è il pupazzo di neve?", "⚪", ["🔴", "🟢", "🟣"], "⛄"),
  q("Di che colore sono le ciliegie?", "🔴", ["🔵", "🟡", "⚪"], "🍒"),
  q("Di che colore è il pulcino?", "🟡", ["🔵", "🟢", "🟣"], "🐥"),
  q("Di che colore è il quadrifoglio?", "🟢", ["🔴", "🟠", "🟣"], "🍀"),
  q("Di che colore è questo cioccolato?", "🟤", ["🔵", "🟢", "🟡"], "🍫"),
  q("Di che colore è il latte?", "⚪", ["🔴", "🟢", "🔵"], "🥛"),
  q("Di che colore è la goccia d'acqua?", "🔵", ["🔴", "🟠", "🟤"], "💧"),
  q("Di che colore è la zucca?", "🟠", ["🔵", "🟣", "⚪"], "🎃"),
  q("Di che colore è la coccinella?", "🔴", ["🔵", "🟢", "🟣"], "🐞"),
  q("Di che colore è il girasole?", "🟡", ["🔵", "🟣", "🔴"], "🌻"),
  q("Di che colore è il coccodrillo?", "🟢", ["🔴", "🟠", "🟣"], "🐊"),
];

/** Memory: ogni cosa con il pallino del suo colore. */
const thingAndDot: Pair[] = [
  ["🍌", "🟡"], ["🍓", "🔴"], ["🐸", "🟢"], ["🍊", "🟠"], ["🍇", "🟣"], ["🐻", "🟤"], ["☁️", "⚪"], ["🐳", "🔵"], ["🕷️", "⚫"],
];

/** Mescolanze con i pallini: rosso + giallo = arancione, giallo + blu = verde, rosso + blu = viola. */
const dotMixes: Q[] = [
  q("Che colore nasce?", "🟠", ["🟢", "🟣", "🔵"], "🔴 + 🟡"),
  q("Che colore nasce?", "🟠", ["🟢", "🟣", "🔵"], "🟡 + 🔴"),
  q("Che colore nasce?", "🟢", ["🟠", "🟣", "🔴"], "🟡 + 🔵"),
  q("Che colore nasce?", "🟢", ["🟠", "🟣", "🔴"], "🔵 + 🟡"),
  q("Che colore nasce?", "🟣", ["🟠", "🟢", "🟡"], "🔴 + 🔵"),
  q("Che colore nasce?", "🟣", ["🟠", "🟢", "🟡"], "🔵 + 🔴"),
  q("Quali colori fanno l'arancione?", "🔴 + 🟡", ["🔵 + 🟡", "🔴 + 🔵"], "🟠"),
  q("Quali colori fanno il verde?", "🟡 + 🔵", ["🔴 + 🟡", "🔴 + 🔵"], "🟢"),
  q("Quali colori fanno il viola?", "🔴 + 🔵", ["🔴 + 🟡", "🟡 + 🔵"], "🟣"),
  q("Che cosa manca per fare l'arancione?", "🟡", ["🔵", "🟢"], "🔴 + ❓ = 🟠"),
  q("Che cosa manca per fare l'arancione?", "🔴", ["🔵", "🟢"], "🟡 + ❓ = 🟠"),
  q("Che cosa manca per fare il verde?", "🔵", ["🔴", "🟠"], "🟡 + ❓ = 🟢"),
  q("Che cosa manca per fare il verde?", "🟡", ["🔴", "🟣"], "🔵 + ❓ = 🟢"),
  q("Che cosa manca per fare il viola?", "🔵", ["🟡", "🟢"], "🔴 + ❓ = 🟣"),
  q("Che cosa manca per fare il viola?", "🔴", ["🟡", "🟢"], "🔵 + ❓ = 🟣"),
  q("Mescoli rosso e giallo. Nasce il colore di…", "🍊", ["🍇", "🐸"], "🔴 + 🟡"),
  q("Mescoli giallo e rosso. Nasce il colore di…", "🥕", ["🍆", "🥦"], "🟡 + 🔴"),
  q("Mescoli giallo e blu. Nasce il colore di…", "🐸", ["🍊", "🍇"], "🟡 + 🔵"),
  q("Mescoli blu e giallo. Nasce il colore di…", "🥦", ["🥕", "🍆"], "🔵 + 🟡"),
  q("Mescoli rosso e blu. Nasce il colore di…", "🍇", ["🍊", "🐸"], "🔴 + 🔵"),
  q("Mescoli blu e rosso. Nasce il colore di…", "🍆", ["🥕", "🥦"], "🔵 + 🔴"),
];

const bigSmall: Q[] = [
  q("Chi è il più grande?", "🐘", ["🐭", "🐱", "🐰"]),
  q("Chi è il più grande?", "🐋", ["🐟", "🦀", "🐸"]),
  q("Chi è il più grande?", "🦒", ["🐶", "🐔", "🐢"]),
  q("Chi è il più grande?", "🦁", ["🐱", "🐭", "🐞"]),
  q("Chi è il più grande?", "🐄", ["🐔", "🐇", "🐥"]),
  q("Che cosa è più grande?", "🏠", ["🚗", "🚲", "⚽"]),
  q("Che cosa è più grande?", "🚌", ["🚲", "👟", "🎈"]),
  q("Che cosa è più grande?", "🌳", ["🌷", "🍄", "🍀"]),
  q("Che cosa è più grande?", "⛰️", ["🏠", "🌳", "🚗"]),
  q("Che cosa è più grande?", "✈️", ["🚗", "🚲", "🐦"]),
  q("Chi è il più piccolo?", "🐜", ["🐶", "🐴", "🐘"]),
  q("Chi è il più piccolo?", "🐭", ["🐘", "🦁", "🐄"]),
  q("Chi è il più piccolo?", "🐞", ["🐈", "🐕", "🐖"]),
  q("Chi è il più piccolo?", "🐝", ["🐔", "🐑", "🐻"]),
  q("Chi è il più piccolo?", "🐌", ["🐰", "🐷", "🐴"]),
  q("Chi è il più piccolo?", "🐥", ["🐔", "🐄", "🐖"]),
  q("Che cosa è più piccolo?", "🍒", ["🍉", "🍍", "🎃"]),
  q("Che cosa è più piccolo?", "🔑", ["🚪", "🏠", "🚗"]),
  q("Che cosa è più piccolo?", "✏️", ["🎒", "🚲", "🛏️"]),
  q("Che cosa è più piccolo?", "🍓", ["🍉", "🍍", "🍌"]),
];
const bigSmallBins = ["Grande 🐘", "Piccolo 🐜"];
const bigSmallThings: Sorted[] = [
  ["🐋", 0], ["🦒", 0], ["🏠", 0], ["🚌", 0], ["🌳", 0], ["⛰️", 0], ["✈️", 0], ["🚂", 0], ["🚢", 0],
  ["🐞", 1], ["🐭", 1], ["🍒", 1], ["🔑", 1], ["🐝", 1], ["🐌", 1], ["✏️", 1], ["🍓", 1], ["🌰", 1],
];

/** Le forme per disegnare: cerchio 🔵, quadrato 🟦, triangolo 🔺. */
const CIRCLE = "🔵", SQUARE = "🟦", TRIANGLE = "🔺";
const shape = (text: string, visual: string, a: string): Q => q(text, a, [CIRCLE, SQUARE, TRIANGLE, "⭐"], visual);
const shapesInDrawings: Q[] = [
  shape("Per disegnare la palla serve un…", "⚽", CIRCLE),
  shape("Per disegnare il biscotto serve un…", "🍪", CIRCLE),
  shape("Per disegnare l'orologio serve un…", "🕐", CIRCLE),
  shape("Per disegnare la ciambella serve un…", "🍩", CIRCLE),
  shape("Per disegnare la luna piena serve un…", "🌕", CIRCLE),
  shape("Per disegnare l'arancia serve un…", "🍊", CIRCLE),
  shape("Per disegnare la faccina serve un…", "🙂", CIRCLE),
  shape("Per disegnare la ruota serve un…", "🚲", CIRCLE),
  shape("Per disegnare il tetto della casa serve un…", "🏠", TRIANGLE),
  shape("Per disegnare la tenda serve un…", "⛺", TRIANGLE),
  shape("Per disegnare l'albero di Natale serve un…", "🎄", TRIANGLE),
  shape("Per disegnare la vela della barca serve un…", "⛵", TRIANGLE),
  shape("Per disegnare la fetta di pizza serve un…", "🍕", TRIANGLE),
  shape("Per disegnare la montagna serve un…", "⛰️", TRIANGLE),
  shape("Per disegnare il cono del gelato serve un…", "🍦", TRIANGLE),
  shape("Per disegnare la faccia del dado serve un…", "🎲", SQUARE),
  shape("Per disegnare la scatola serve un…", "📦", SQUARE),
  shape("Per disegnare la cornice del quadro serve un…", "🖼️", SQUARE),
  shape("Per disegnare il cubetto di ghiaccio serve un…", "🧊", SQUARE),
  shape("Per disegnare il pacco regalo serve un…", "🎁", SQUARE),
];

const artPreschool: Skill[] = [
  skill(meta("art-colori-pallini", PRE, 1, "🎨", "Trova il colore", "Find the colour"), quizBank(findColour)),
  skill(meta("art-di-che-colore", PRE, 3, "🍌", "Di che colore è?", "What colour is it?"), quizBank(colourOfThings), pairBank(thingAndDot)),
  skill(meta("art-grande-piccolo", PRE, 4, "🐘", "Grande e piccolo", "Big and small"), quizBank(bigSmall), sortBank(bigSmallBins, bigSmallThings, { prompt: { it: "Grande o piccolo?", en: "Big or small?" } })),
  skill(meta("art-mescola-pallini", ["pre4", "pre5"], 6, "🧪", "Mescola i colori", "Mix the colours"), quizBank(dotMixes)),
  skill(meta("art-forme-disegni", ["pre4", "pre5"], 8, "🔺", "Le forme nei disegni", "Shapes in drawings"), quizBank(shapesInDrawings)),
];

// =============================================================================================
// ARTE — PRIMA E SECONDA: i colori, le linee, gli strumenti del disegno
// =============================================================================================

const primarySecondary: Q[] = [
  q("Quali sono i tre colori primari?", "rosso, giallo e blu", ["verde, viola e arancione", "bianco, nero e grigio", "rosa, azzurro e marrone"]),
  q("Quali sono i tre colori secondari?", "arancione, verde e viola", ["rosso, giallo e blu", "bianco, nero e grigio", "rosa, celeste e marrone"]),
  q("Un colore primario…", "non si ottiene mescolandone altri", ["nasce da due colori mescolati", "è sempre un colore scuro", "si trova solo nei pennarelli"]),
  q("Un colore secondario nasce…", "mescolando due colori primari", ["mescolando bianco e nero", "aggiungendo tanta acqua", "mescolando tutti i colori"]),
  q("Il rosso è un colore…", "primario", ["secondario", "né primario né secondario"], "🔴"),
  q("Il giallo è un colore…", "primario", ["secondario", "né primario né secondario"], "🟡"),
  q("Il blu è un colore…", "primario", ["secondario", "né primario né secondario"], "🔵"),
  q("L'arancione è un colore…", "secondario", ["primario", "né primario né secondario"], "🟠"),
  q("Il verde è un colore…", "secondario", ["primario", "né primario né secondario"], "🟢"),
  q("Il viola è un colore…", "secondario", ["primario", "né primario né secondario"], "🟣"),
  q("Quale di questi è un colore primario?", "giallo", ["verde", "viola", "arancione"]),
  q("Quale di questi è un colore primario?", "blu", ["verde", "arancione", "rosa"]),
  q("Quale di questi è un colore primario?", "rosso", ["viola", "marrone", "verde"]),
  q("Quale di questi è un colore secondario?", "verde", ["rosso", "giallo", "blu"]),
  q("Quale di questi è un colore secondario?", "viola", ["rosso", "blu", "giallo"]),
  q("Quale di questi è un colore secondario?", "arancione", ["giallo", "rosso", "blu"]),
  q("Quale di questi NON è un colore primario?", "verde", ["rosso", "giallo", "blu"]),
  q("Quale di questi NON è un colore secondario?", "blu", ["verde", "viola", "arancione"]),
  q("Quanti sono i colori primari?", "3", ["2", "4", "7"]),
  q("Quanti sono i colori secondari?", "3", ["2", "5", "6"]),
  q("Con quali colori primari si fa il verde?", "giallo e blu", ["rosso e giallo", "rosso e blu"], "🟢"),
  q("Con quali colori primari si fa l'arancione?", "rosso e giallo", ["giallo e blu", "rosso e blu"], "🟠"),
  q("Con quali colori primari si fa il viola?", "rosso e blu", ["rosso e giallo", "giallo e blu"], "🟣"),
  q("Rosso e giallo sono primari. Mescolati danno…", "un colore secondario", ["un altro colore primario", "il bianco", "il nero"]),
];

/** Mescolanze: [colori mescolati, risultato]. */
const mixes: Pair[] = [
  ["rosso + giallo", "arancione"], ["giallo + blu", "verde"], ["rosso + blu", "viola"], ["rosso + bianco", "rosa"],
  ["nero + bianco", "grigio"], ["blu + bianco", "azzurro"], ["rosso + nero", "rosso scuro"], ["blu + nero", "blu scuro"],
];
const mixQuiz: Q[] = [
  ...pairQs(mixes, (a) => `Che colore ottieni mescolando ${a}?`),
  q("Per fare il rosa mescoli il bianco con il…", "rosso", ["blu", "verde", "giallo"]),
  q("Per fare il grigio mescoli il bianco con il…", "nero", ["rosso", "giallo", "blu"]),
  q("Per fare l'azzurro mescoli il blu con il…", "bianco", ["nero", "rosso", "giallo"]),
  q("Per fare l'arancione mescoli il giallo con il…", "rosso", ["blu", "verde", "bianco"]),
  q("Per fare il verde mescoli il giallo con il…", "blu", ["rosso", "bianco", "arancione"]),
  q("Per fare il viola mescoli il blu con il…", "rosso", ["giallo", "verde", "bianco"]),
  q("Per rendere un colore più chiaro aggiungi il…", "bianco", ["nero", "marrone", "viola"]),
  q("Per rendere un colore più scuro aggiungi il…", "nero", ["bianco", "giallo", "rosa"]),
  q("Dove si mescolano i colori a tempera?", "sulla tavolozza", ["sul righello", "nell'astuccio", "sulla gomma"]),
  q("Che cosa succede se mescoli due colori primari?", "nasce un colore secondario", ["i colori spariscono", "nasce sempre il bianco", "nasce sempre il nero"]),
];

const warmColdBins = ["Colori caldi 🔥", "Colori freddi ❄️"];
const warmCold: Sorted[] = [
  ["rosso 🔴", 0], ["arancione 🟠", 0], ["giallo 🟡", 0], ["rosso del fuoco", 0], ["giallo del sole", 0],
  ["arancione del tramonto", 0], ["giallo della sabbia", 0], ["rosso della lava", 0],
  ["blu 🔵", 1], ["verde 🟢", 1], ["viola 🟣", 1], ["azzurro del cielo", 1], ["blu del mare", 1],
  ["verde del prato", 1], ["blu della notte", 1], ["azzurro del ghiaccio", 1], ["verde delle foglie", 1],
];
const warmColdQuiz: Q[] = [
  q("Quali sono i colori caldi?", "rosso, arancione e giallo", ["blu, verde e viola", "bianco, nero e grigio", "blu, azzurro e verde"]),
  q("Quali sono i colori freddi?", "blu, verde e viola", ["rosso, arancione e giallo", "giallo, rosa e rosso", "arancione, rosso e giallo"]),
  q("I colori caldi fanno pensare…", "al sole e al fuoco", ["al ghiaccio e alla neve", "al mare profondo", "alla notte"]),
  q("I colori freddi fanno pensare…", "all'acqua, al ghiaccio, all'ombra", ["al fuoco", "al sole di mezzogiorno", "alla sabbia calda"]),
  q("Il rosso è un colore…", "caldo", ["freddo"], "🔴"),
  q("L'arancione è un colore…", "caldo", ["freddo"], "🟠"),
  q("Il giallo è un colore…", "caldo", ["freddo"], "🟡"),
  q("Il blu è un colore…", "freddo", ["caldo"], "🔵"),
  q("L'azzurro è un colore…", "freddo", ["caldo"]),
  q("Il verde è un colore…", "freddo", ["caldo"], "🟢"),
  q("Il viola è un colore…", "freddo", ["caldo"], "🟣"),
  q("Per dipingere un fuoco userai soprattutto…", "colori caldi", ["colori freddi", "solo il blu"], "🔥"),
  q("Per dipingere un paesaggio di ghiaccio userai soprattutto…", "colori freddi", ["colori caldi", "solo il rosso"], "🧊"),
  q("Quale di questi è un colore caldo?", "arancione", ["blu", "verde", "viola"]),
  q("Quale di questi è un colore freddo?", "blu", ["rosso", "giallo", "arancione"]),
  q("Quale colore NON è caldo?", "azzurro", ["rosso", "giallo", "arancione"]),
  q("Quale colore NON è freddo?", "giallo", ["blu", "verde", "viola"]),
  q("Un tramonto infuocato si dipinge con…", "rosso, arancione e giallo", ["blu, verde e viola", "bianco e grigio", "solo azzurro"], "🌅"),
  q("Il mare d'inverno si dipinge con…", "blu, azzurro e verde", ["rosso, arancione e giallo", "solo giallo", "rosa e arancione"], "🌊"),
];

const lightDarkBins = ["Chiaro ☀️", "Scuro 🌙"];
const lightDark: Sorted[] = [
  ["bianco", 0], ["giallo chiaro", 0], ["rosa", 0], ["azzurro", 0], ["celeste", 0], ["beige", 0], ["verde chiaro", 0], ["grigio chiaro", 0],
  ["nero", 1], ["blu notte", 1], ["marrone scuro", 1], ["verde scuro", 1], ["grigio scuro", 1], ["viola scuro", 1], ["rosso scuro", 1], ["blu scuro", 1],
];
const LIGHT_TO_DARK = "Metti in ordine dal più chiaro al più scuro";
const lightDarkSeqs: Seq[] = [
  seq(LIGHT_TO_DARK, "bianco", "grigio", "nero"),
  seq(LIGHT_TO_DARK, "rosa", "rosso", "rosso scuro"),
  seq(LIGHT_TO_DARK, "verde chiaro", "verde", "verde scuro"),
  seq(LIGHT_TO_DARK, "azzurro", "blu", "blu scuro"),
  seq(LIGHT_TO_DARK, "bianco", "grigio chiaro", "grigio scuro", "nero"),
  seq(LIGHT_TO_DARK, "lilla", "viola", "viola scuro"),
  seq(LIGHT_TO_DARK, "bianco", "rosa", "rosso"),
  seq("Metti in ordine dal più scuro al più chiaro", "nero", "grigio", "bianco"),
];
const lightDarkQuiz: Q[] = [
  q("Se a un colore aggiungi il bianco, diventa…", "più chiaro", ["più scuro", "nero", "uguale a prima"]),
  q("Se a un colore aggiungi il nero, diventa…", "più scuro", ["più chiaro", "bianco", "trasparente"]),
  q("Qual è il colore più chiaro di tutti?", "il bianco", ["il nero", "il marrone", "il blu"]),
  q("Qual è il colore più scuro di tutti?", "il nero", ["il bianco", "il giallo", "il rosa"]),
  q("Il rosa è un rosso reso più…", "chiaro", ["scuro", "ruvido"]),
  q("L'azzurro è un blu reso più…", "chiaro", ["scuro", "ruvido"]),
  q("Quale colore è più chiaro?", "giallo", ["marrone", "viola", "blu"]),
  q("Quale colore è più chiaro?", "rosa", ["rosso", "marrone", "nero"]),
  q("Quale colore è più scuro?", "blu notte", ["azzurro", "rosa", "giallo"]),
  q("Quale colore è più scuro?", "marrone", ["beige", "giallo", "bianco"]),
  q("Con i pastelli: per avere un colore più scuro…", "premi di più sul foglio", ["premi di meno", "usi la gomma", "bagni il foglio"]),
  q("Con i pastelli: per avere un colore più chiaro…", "premi di meno sul foglio", ["premi di più", "passi due volte", "usi il nero"]),
  q("Con gli acquerelli: per schiarire un colore aggiungi…", "più acqua", ["più colore", "il nero", "la colla"]),
  q("Di notte i colori delle cose sembrano…", "più scuri", ["più chiari", "più gialli", "più brillanti"]),
  q("In pieno sole i colori sembrano…", "più chiari e luminosi", ["più scuri", "tutti neri", "tutti grigi"]),
  q("Mescolando bianco e nero ottieni…", "il grigio", ["il marrone", "il viola", "il blu"]),
  q("Per un grigio più scuro aggiungi…", "più nero", ["più bianco", "più giallo", "più rosa"]),
];

/** I sette colori dell'arcobaleno, dal bordo esterno a quello interno. */
const RAINBOW = "Ordina come nell'arcobaleno: il rosso viene per primo, il violetto per ultimo";
const rainbowSeqs: Seq[] = [
  seq("Metti in ordine i sette colori dell'arcobaleno, partendo dal rosso", "rosso", "arancione", "giallo", "verde", "azzurro", "indaco", "violetto"),
  seq("I primi quattro colori dell'arcobaleno, partendo dal rosso", "rosso", "arancione", "giallo", "verde"),
  seq("Gli ultimi quattro colori dell'arcobaleno, dal verde al violetto", "verde", "azzurro", "indaco", "violetto"),
  seq(RAINBOW, "rosso", "giallo", "azzurro", "violetto"),
  seq(RAINBOW, "arancione", "verde", "indaco"),
  seq(RAINBOW, "rosso", "arancione", "giallo"),
  seq(RAINBOW, "giallo", "verde", "azzurro", "indaco"),
  seq(RAINBOW, "arancione", "giallo", "verde", "azzurro", "indaco"),
];
const rainbowQuiz: Q[] = [
  q("Quanti sono i colori dell'arcobaleno?", "7", ["5", "6", "10"], "🌈"),
  q("Qual è il primo colore dell'arcobaleno, sul bordo esterno?", "rosso", ["violetto", "verde", "giallo"]),
  q("Qual è l'ultimo colore dell'arcobaleno, sul bordo interno?", "violetto", ["rosso", "giallo", "arancione"]),
  q("Nell'arcobaleno, dopo il rosso viene…", "l'arancione", ["il verde", "l'indaco", "il violetto"]),
  q("Nell'arcobaleno, dopo l'arancione viene…", "il giallo", ["il rosso", "l'azzurro", "il violetto"]),
  q("Nell'arcobaleno, dopo il giallo viene…", "il verde", ["il rosso", "l'indaco", "il violetto"]),
  q("Nell'arcobaleno, dopo il verde viene…", "l'azzurro", ["il rosso", "l'arancione", "il giallo"]),
  q("Nell'arcobaleno, dopo l'azzurro viene…", "l'indaco", ["il rosso", "il giallo", "il verde"]),
  q("Nell'arcobaleno, dopo l'indaco viene…", "il violetto", ["il rosso", "il giallo", "il verde"]),
  q("Quale colore sta proprio in mezzo all'arcobaleno?", "verde", ["rosso", "violetto", "arancione"]),
  q("Nell'arcobaleno, tra il rosso e il giallo c'è…", "l'arancione", ["il verde", "l'azzurro", "l'indaco"]),
  q("Nell'arcobaleno, tra il giallo e l'azzurro c'è…", "il verde", ["il rosso", "l'arancione", "il violetto"]),
  q("Nell'arcobaleno, l'indaco sta tra…", "l'azzurro e il violetto", ["il rosso e il giallo", "il giallo e il verde", "il rosso e l'arancione"]),
  q("Quando compare l'arcobaleno?", "quando piove e c'è il sole", ["solo di notte", "solo quando nevica", "quando c'è la nebbia"]),
  q("Che cosa fa nascere i colori dell'arcobaleno?", "la luce del sole nelle gocce", ["il vento forte", "il freddo", "le nuvole nere"]),
  q("Quale colore NON c'è nell'arcobaleno?", "marrone", ["verde", "giallo", "azzurro"]),
  q("Quale colore NON c'è nell'arcobaleno?", "grigio", ["rosso", "arancione", "indaco"]),
  q("Che forma ha l'arcobaleno?", "un arco", ["una linea dritta", "un quadrato", "una spirale"]),
];

/** Tipi di linea: [segno, nome]. */
const lineSigns: Pair[] = [
  ["〰️", "ondulata"], ["🌀", "a spirale"], ["⚡", "a zig-zag"], ["➖", "orizzontale"], ["|", "verticale"], ["/", "obliqua"], ["🌈", "curva"], ["⭕", "chiusa"],
];
const lineQuiz: Q[] = [
  q("Una linea che non cambia mai direzione è…", "dritta", ["curva", "spezzata", "a spirale"]),
  q("Una linea fatta di pezzetti dritti che cambiano direzione è…", "spezzata", ["curva", "ondulata", "dritta"]),
  q("Una linea che sale e scende morbida come le onde è…", "ondulata", ["spezzata", "dritta", "verticale"]),
  q("Una linea che gira su se stessa come il guscio della chiocciola è…", "a spirale", ["dritta", "a zig-zag", "orizzontale"], "🐌"),
  q("Una linea a punte, come i denti di una sega, è…", "a zig-zag", ["ondulata", "curva", "a spirale"]),
  q("Una linea che sta «in piedi» è…", "verticale", ["orizzontale", "obliqua", "ondulata"]),
  q("Una linea che sta «sdraiata» è…", "orizzontale", ["verticale", "obliqua", "a spirale"]),
  q("Una linea «in pendenza», né in piedi né sdraiata, è…", "obliqua", ["verticale", "orizzontale", "chiusa"]),
  q("La linea dove il mare incontra il cielo è…", "orizzontale", ["verticale", "obliqua", "a spirale"], "🌊"),
  q("Un palo ben piantato nel terreno è una linea…", "verticale", ["orizzontale", "ondulata", "a zig-zag"]),
  q("Uno scivolo visto di lato è una linea…", "obliqua", ["verticale", "orizzontale", "a spirale"]),
  q("Con quale linea disegni le onde del mare?", "ondulata", ["verticale", "dritta", "a spirale"], "🌊"),
  q("Con quale linea disegni un fulmine?", "a zig-zag", ["ondulata", "curva", "orizzontale"], "⚡"),
  q("Con quale linea disegni un lecca-lecca arrotolato?", "a spirale", ["dritta", "a zig-zag", "orizzontale"], "🍭"),
  q("Con quale linea disegni le montagne a punta?", "spezzata", ["ondulata", "a spirale", "orizzontale"], "⛰️"),
  q("Con quale linea disegni le colline morbide?", "curva", ["spezzata", "a zig-zag", "dritta"]),
  q("Una linea chiusa…", "torna al punto di partenza", ["non finisce mai", "è sempre dritta", "ha sempre le punte"]),
  q("Una linea aperta…", "ha inizio e fine separati", ["torna al punto di partenza", "forma sempre un cerchio", "è sempre a zig-zag"]),
  q("Il contorno di un cerchio è una linea…", "curva chiusa", ["spezzata aperta", "dritta", "a zig-zag"], "⭕"),
  q("Il contorno di un quadrato è una linea…", "spezzata chiusa", ["curva chiusa", "ondulata", "a spirale"]),
  q("Con che cosa tracci una linea ben dritta?", "con il righello", ["con la gomma", "con le forbici", "con la colla"], "📏"),
];

/** Strumenti e materiali: [strumento, a che cosa serve]. */
const toolUses: Pair[] = [
  ["forbici ✂️", "tagliare"], ["colla", "incollare"], ["pennello 🖌️", "dipingere"], ["gomma", "cancellare"], ["temperino", "fare la punta"],
  ["righello 📏", "linee dritte"], ["matita ✏️", "disegnare"], ["creta", "modellare"], ["tavolozza 🎨", "mescolare"], ["grembiule", "non sporcarsi"],
];
const toolQuiz: Q[] = [
  q("Con che cosa si tagliano carta e cartoncino?", "con le forbici", ["con il pennello", "con la gomma", "con il righello"], "✂️"),
  q("A che cosa serve la colla?", "ad attaccare la carta", ["a cancellare", "a tagliare", "a fare la punta"]),
  q("Quali colori si usano con acqua e pennello?", "gli acquerelli", ["i pastelli a cera", "i pennarelli", "i gessetti"]),
  q("Che cosa serve per stendere la tempera?", "il pennello", ["il temperino", "la gomma", "le forbici"], "🖌️"),
  q("Con che cosa si cancella un segno di matita?", "con la gomma", ["con la colla", "con le forbici", "con il pennarello"]),
  q("A che cosa serve il temperino?", "a fare la punta alle matite", ["a tagliare la carta", "a incollare", "a mescolare i colori"]),
  q("Quale materiale si modella con le mani?", "la creta", ["il pennarello", "l'acquerello", "il righello"]),
  q("Quale segno si cancella bene con la gomma?", "quello della matita", ["quello del pennarello", "quello della tempera", "quello dell'acquerello"]),
  q("I pastelli a cera sono fatti soprattutto di…", "cera colorata", ["acqua colorata", "legno e grafite", "gesso bagnato"]),
  q("La punta della matita è fatta di…", "grafite", ["cera", "inchiostro", "gesso"], "✏️"),
  q("I pennarelli contengono…", "inchiostro colorato", ["cera", "grafite", "creta"]),
  q("Prima di usare gli acquerelli bisogna…", "bagnare il pennello", ["temperare il pennello", "tagliare il foglio", "piegare il foglio"]),
  q("Dopo aver dipinto, il pennello va…", "lavato con l'acqua", ["temperato", "lasciato nel colore", "tagliato"]),
  q("Dopo l'uso, il pennarello va…", "chiuso con il tappo", ["lavato con l'acqua", "temperato", "messo al sole"]),
  q("Per un collage servono soprattutto…", "carta, forbici e colla", ["acqua e pennello", "creta e stecche", "solo la matita"]),
  q("Su che cosa si preparano e si mescolano le tempere?", "sulla tavolozza", ["sul righello", "sul temperino", "sulla gomma"], "🎨"),
  q("Per colorare una superficie molto grande è più comodo…", "un pennello grande", ["una matita appuntita", "un pennarello sottile", "la gomma"]),
  q("Per disegnare i particolari più piccoli serve…", "una punta sottile", ["un pennello grande", "una spugna", "un rullo"]),
  q("La creta, lasciata all'aria,…", "si asciuga e indurisce", ["si scioglie", "diventa liquida", "diventa più morbida"]),
  q("Le tempere sono colori…", "densi, da stendere col pennello", ["duri, da temperare", "in polvere, da soffiare", "a cera, da strofinare"]),
  q("Le forbici che si usano a scuola hanno…", "la punta arrotondata", ["la punta molto aguzza", "le lame lunghissime", "il manico di carta"]),
  q("Con il righello si tracciano…", "linee dritte", ["cerchi", "linee ondulate", "spirali"], "📏"),
];

/** Le stagioni e i loro colori: [che cosa dipingi, stagione]. */
const SEASONS = ["Autunno", "Inverno", "Primavera", "Estate"];
const seasonScenes: Sorted[] = [
  ["foglie gialle e rosse che cadono", 0], ["castagne e funghi nel bosco", 0], ["zucche arancioni nell'orto", 0],
  ["la vendemmia dell'uva", 0], ["alberi con le foglie marroni", 0],
  ["alberi spogli e neve bianca", 1], ["un pupazzo di neve", 1], ["tetti coperti di neve", 1],
  ["ghiaccioli che pendono dal tetto", 1], ["rami senza foglie coperti di brina", 1],
  ["peschi e ciliegi in fiore", 2], ["prati verdi pieni di margherite", 2], ["gemme sui rami e rondini in volo", 2],
  ["tulipani appena sbocciati", 2], ["un nido con gli uccellini appena nati", 2],
  ["spiaggia, ombrelloni e mare blu", 3], ["campi di grano dorato", 3], ["girasoli sotto il sole caldo", 3],
  ["angurie, gelati e costumi da bagno", 3], ["un castello di sabbia in riva al mare", 3],
];
const seasonQuiz: Q[] = [
  ...sortedQs(SEASONS, seasonScenes, (t) => `Dipingi ${t}. Che stagione è?`),
  q("Quali colori servono soprattutto per un bosco d'autunno?", "giallo, arancione, rosso, marrone", ["bianco, azzurro e grigio", "rosa e verde chiaro", "solo blu"], "🍂"),
  q("Quali colori servono soprattutto per un paesaggio con la neve?", "bianco, grigio e azzurro", ["giallo, arancione e rosso", "verde e rosa", "solo marrone"], "❄️"),
  q("Quali colori servono soprattutto per un prato di primavera?", "verde chiaro e i colori dei fiori", ["marrone e grigio", "bianco e nero", "solo arancione"], "🌸"),
  q("Quali colori servono soprattutto per una spiaggia d'estate?", "giallo sabbia, blu e azzurro", ["grigio e marrone", "bianco e nero", "solo viola"], "🏖️"),
];
const autumnSpringBins = ["Autunno 🍂", "Primavera 🌸"];
const autumnSpring: Sorted[] = [
  ["foglie gialle", 0], ["foglie rosse", 0], ["castagne", 0], ["zucca arancione", 0], ["funghi nel bosco", 0], ["uva matura", 0], ["nebbia", 0], ["foglie che cadono", 0],
  ["peschi in fiore", 1], ["margherite nei prati", 1], ["gemme sui rami", 1], ["rondini che tornano", 1], ["tulipani", 1], ["primule", 1], ["erba nuova", 1], ["ciliegi in fiore", 1],
];

const figureGround: Q[] = [
  q("In un'immagine, la figura è…", "il soggetto principale", ["tutto ciò che sta dietro", "il bordo del foglio", "il retro del foglio"]),
  q("In un'immagine, lo sfondo è…", "ciò che sta dietro la figura", ["il soggetto principale", "la firma di chi disegna", "la cornice"]),
  q("La figura, rispetto allo sfondo, sembra…", "più vicina a chi guarda", ["più lontana", "sempre più scura", "sempre più piccola"]),
  q("Disegno: una barca in mezzo al mare. Qual è la figura?", "la barca", ["il mare", "l'orizzonte"], "⛵"),
  q("Disegno: una barca in mezzo al mare. Qual è lo sfondo?", "il mare", ["la barca", "la vela"], "⛵"),
  q("Disegno: un uccello che vola nel cielo. Qual è la figura?", "l'uccello", ["il cielo", "l'aria"], "🐦"),
  q("Disegno: un uccello che vola nel cielo. Qual è lo sfondo?", "il cielo", ["l'uccello", "le ali"], "🐦"),
  q("Disegno: un pesce rosso nell'acqua. Qual è la figura?", "il pesce", ["l'acqua", "il fondale"], "🐟"),
  q("Disegno: un pesce rosso nell'acqua. Qual è lo sfondo?", "l'acqua", ["il pesce", "le pinne"], "🐟"),
  q("Disegno: un fiore in un prato verde. Qual è la figura?", "il fiore", ["il prato", "l'erba"], "🌷"),
  q("Disegno: una stella nel cielo di notte. Qual è lo sfondo?", "il cielo scuro", ["la stella", "le punte della stella"], "⭐"),
  q("Disegno: un cammello nel deserto. Qual è lo sfondo?", "la sabbia del deserto", ["il cammello", "le gobbe"], "🐫"),
  q("Per far risaltare una figura chiara conviene uno sfondo…", "scuro", ["chiaro come la figura", "dello stesso colore"]),
  q("Per far risaltare una figura scura conviene uno sfondo…", "chiaro", ["scuro come la figura", "dello stesso colore"]),
  q("Un orso bianco disegnato sulla neve bianca…", "si confonde con lo sfondo", ["risalta benissimo", "diventa nero", "sembra più vicino"]),
  q("Un pallone rosso disegnato su un prato verde…", "risalta bene", ["non si vede", "si confonde con il prato", "sparisce"]),
  q("Perché è difficile vedere un camaleonte tra le foglie?", "si confonde con lo sfondo", ["è trasparente", "è troppo veloce", "è troppo lontano"], "🦎"),
  q("Quando ritagli una figura da un giornale, togli…", "lo sfondo", ["la figura", "i colori"], "✂️"),
  q("In un collage di solito si incolla per primo…", "lo sfondo", ["la figura più piccola", "la cornice"]),
  q("In una foto di una farfalla su un fiore, ciò che si vede dietro è…", "lo sfondo", ["la figura", "la cornice"], "🦋"),
];

/** I colori e le emozioni: niente regole rigide, solo ciò che accade "spesso". */
const colourFeelings: Q[] = [
  q("Il giallo fa spesso pensare…", "al sole e all'allegria", ["alla notte", "alla pioggia", "al ghiaccio"], "🟡"),
  q("Il rosso fa spesso pensare…", "al fuoco e all'energia", ["alla neve", "al mare calmo", "alla nebbia"], "🔴"),
  q("Il blu fa spesso pensare…", "al mare, al cielo e alla calma", ["al fuoco", "alle fragole", "alla sabbia calda"], "🔵"),
  q("Il verde fa spesso pensare…", "ai prati e alla natura", ["al fuoco", "alla notte", "al ghiaccio"], "🟢"),
  q("Il grigio fa spesso pensare…", "alla nebbia e alla pioggia", ["al sole d'estate", "alle fragole", "al fuoco"]),
  q("Il nero fa spesso pensare…", "al buio e alla notte", ["al sole", "alla neve", "ai prati"], "⚫"),
  q("Il bianco fa spesso pensare…", "alla neve e alla luce", ["al carbone", "alla notte", "al fango"], "⚪"),
  q("L'arancione fa spesso pensare…", "al tramonto e al calore", ["al ghiaccio", "alla notte", "alla nebbia"], "🟠"),
  q("Per un disegno allegro e vivace si usano spesso…", "colori vivaci e luminosi", ["solo grigio e nero", "solo colori spenti", "nessun colore"]),
  q("Per un disegno calmo e tranquillo si usano spesso…", "colori tenui e freddi", ["rossi e arancioni accesi", "solo il nero", "colori fosforescenti"]),
  q("Per un temporale che fa un po' paura si usano spesso…", "colori scuri", ["colori pastello", "rosa e giallo chiaro", "solo il bianco"], "⛈️"),
  q("Per una festa di compleanno si usano spesso…", "tanti colori vivaci", ["solo il grigio", "solo il nero", "solo il marrone"], "🎈"),
  q("I colori «spenti» sono…", "poco brillanti, tendono al grigio", ["molto brillanti", "sempre caldi", "colori che brillano al buio"]),
  q("I colori «vivaci» sono…", "brillanti e pieni di luce", ["scuri e grigi", "sbiaditi", "trasparenti"]),
  q("Gli stessi colori fanno provare a tutti le stesse emozioni?", "no, ognuno li sente a modo suo", ["sì, sempre le stesse", "sì, lo decide una regola"]),
  q("Un pittore sceglie i colori anche per…", "comunicare un'emozione", ["finire prima", "consumare meno carta", "pesare di meno"]),
  q("Colori caldi come rosso e arancione danno spesso un'idea di…", "energia e calore", ["freddo", "silenzio e ghiaccio", "buio"]),
  q("Colori freddi come azzurro e blu danno spesso un'idea di…", "calma e freschezza", ["caldo afoso", "fuoco", "sabbia rovente"]),
];

const symmetryBins = ["Simmetrica", "Non simmetrica"];
const symmetry: Sorted[] = [
  ["farfalla 🦋", 0], ["cuore ❤️", 0], ["lettera A", 0], ["lettera M", 0], ["lettera T", 0], ["lettera O", 0], ["fiocco di neve ❄️", 0], ["stella ⭐", 0],
  ["lettera F", 1], ["lettera G", 1], ["lettera R", 1], ["lettera P", 1], ["lettera L", 1], ["numero 2", 1], ["numero 7", 1], ["chiocciola 🐌", 1],
];
const symmetryQuiz: Q[] = [
  q("Una figura è simmetrica quando…", "le due metà sono uguali a specchio", ["è molto grande", "è tutta di un colore", "ha solo linee curve"]),
  q("La linea che divide una figura in due metà uguali a specchio è…", "l'asse di simmetria", ["il bordo", "la cornice", "la riga del quaderno"]),
  q("Pieghi a metà un foglio con una macchia di tempera fresca. Aprendolo trovi…", "una figura simmetrica", ["un foglio bianco", "una figura metà più piccola", "solo una riga"]),
  q("Le due ali della farfalla sono…", "simmetriche", ["tutte diverse", "una grande e una piccola"], "🦋"),
  q("Quale lettera è simmetrica?", "A", ["F", "G", "R"]),
  q("Quale lettera è simmetrica?", "M", ["P", "L", "F"]),
  q("Quale lettera è simmetrica?", "T", ["R", "G", "P"]),
  q("Quale lettera è simmetrica?", "O", ["F", "L", "G"]),
  q("Quale lettera NON è simmetrica?", "F", ["A", "M", "O"]),
  q("Quale lettera NON è simmetrica?", "R", ["T", "U", "V"]),
  q("Quale numero è simmetrico?", "8", ["2", "7", "5"]),
  q("Se guardi un viso di fronte, l'asse di simmetria passa…", "per il naso, dall'alto in basso", ["da un orecchio all'altro", "solo sulla fronte", "sotto il mento"]),
  q("Che cosa ti aiuta a controllare se un disegno è simmetrico?", "uno specchietto", ["un temperino", "una gomma", "un pennello"]),
  q("Quanti assi di simmetria ha un cuore disegnato?", "1", ["0", "2", "4"], "❤️"),
  q("Per completare una farfalla disegnata a metà devi…", "copiare l'altra metà a specchio", ["colorarla di nero", "girare il foglio", "disegnare un fiore"]),
  q("Quale di queste cose è simmetrica?", "un fiocco di neve", ["una chiocciola vista di lato", "una mano", "una scarpa"]),
  q("Quale di queste cose NON è simmetrica?", "una chiocciola vista di lato", ["una farfalla", "un cuore", "una stella"]),
  q("L'acqua calma di un lago, come uno specchio, crea…", "un'immagine riflessa simmetrica", ["un'ombra nera", "un'immagine più grande", "nessuna immagine"]),
  q("Una figura simmetrica, piegata lungo l'asse,…", "combacia perfettamente", ["si strappa", "diventa più grande", "cambia colore"]),
];

const artEarly: Skill[] = [
  skill(meta("art-primari-secondari", G12, 1, "🔴", "Colori primari e secondari", "Primary and secondary colours"), quizBank(primarySecondary)),
  skill(meta("art-linee", G12, 2, "〰️", "I tipi di linea", "Kinds of lines"), quizBank(lineQuiz), pairBank(lineSigns)),
  skill(meta("art-mescolanze", G12, 3, "🧪", "Mescolare i colori", "Mixing colours"), quizBank(mixQuiz), pairBank(mixes)),
  skill(meta("art-caldi-freddi", G12, 4, "🔥", "Colori caldi e freddi", "Warm and cool colours"), quizBank(warmColdQuiz), sortBank(warmColdBins, warmCold, { prompt: { it: "Colore caldo o colore freddo?", en: "Warm or cool colour?" } })),
  skill(meta("art-chiaro-scuro", G12, 5, "🌗", "Chiaro e scuro", "Light and dark"), quizBank(lightDarkQuiz), sortBank(lightDarkBins, lightDark, { prompt: { it: "Colore chiaro o colore scuro?", en: "Light or dark colour?" } }), seqBank(lightDarkSeqs, ORDER)),
  skill(meta("art-arcobaleno", G12, 6, "🌈", "I colori dell'arcobaleno", "Rainbow colours"), quizBank(rainbowQuiz), seqBank(rainbowSeqs, ORDER)),
  skill(meta("art-strumenti-materiali", G12, 7, "✂️", "Strumenti e materiali", "Tools and materials"), quizBank(toolQuiz), pairBank(toolUses)),
  skill(meta("art-stagioni-colori", G12, 8, "🍂", "I colori delle stagioni", "Colours of the seasons"), quizBank(seasonQuiz), sortBank(autumnSpringBins, autumnSpring, { prompt: { it: "Che cosa dipingi in autunno e che cosa in primavera?", en: "Autumn or spring?" } })),
  skill(meta("art-figura-sfondo", G12, 9, "🖼️", "Figura e sfondo", "Figure and background"), quizBank(figureGround)),
  skill(meta("art-colori-emozioni", G12, 9, "😊", "I colori delle emozioni", "Colours and feelings"), quizBank(colourFeelings)),
  skill(meta("art-simmetria-quiz", G12, 10, "🦋", "La simmetria", "Symmetry"), quizBank(symmetryQuiz), sortBank(symmetryBins, symmetry, { prompt: { it: "È simmetrica oppure no?", en: "Symmetrical or not?" } })),
];

// Da completare: arte 3ª–5ª e medie, musica (lavoro interrotto il 29/11/2026).
export const artKnowledgeSkills: Skill[] = [...artPreschool, ...artEarly];
