import type { Grade } from "@/config/grades";
import type { Skill, SkillMeta } from "../types";
import type { Pair, Q, Seq, Sorted } from "./helpers";
import { pairBank, quizBank, seqBank, skill, sortBank } from "./helpers";

// SCIENZE — gli argomenti del programma della scuola italiana, classe per classe.
// Ogni argomento è fatto di tabelle di dati (domande, coppie, cestini, sequenze) passate ai mattoncini
// di helpers.ts. Regole: fatti verificati, una sola risposta giusta, mai domande personali al bambino.

const INFANZIA: readonly Grade[] = ["pre3", "pre4", "pre5"];

/** Dati di base di un argomento di scienze (solo in italiano). */
const sci = (id: string, grades: readonly Grade[], step: number, icon: string, it: string, en: string): SkillMeta => ({
  id,
  subject: "science",
  grades,
  locales: ["it"],
  icon,
  title: { it, en },
  step,
});

const ORDINE = { it: "Metti in ordine", en: "Put in order" };

// =============================================================================================
// INFANZIA (3–5 anni): tutto con le emoji, consegne brevissime lette ad alta voce
// =============================================================================================

// I versi degli animali: [verso, animale]
const preVersi: Pair[] = [
  ["bau bau", "🐶"], ["miao", "🐱"], ["muu", "🐮"], ["bee", "🐑"], ["oink oink", "🐷"], ["coccodè", "🐔"],
  ["pio pio", "🐥"], ["qua qua", "🦆"], ["cra cra", "🐸"], ["zzz", "🐝"], ["hiii", "🐴"], ["roar", "🦁"],
  ["sss", "🐍"], ["squit squit", "🐭"], ["uh uh", "🦉"], ["glu glu", "🦃"],
];

// Mamme e cuccioli
const preCuccioliQuiz: Q[] = [
  { q: "Il pulcino è il piccolo di…", a: "🐔", wrong: ["🐄", "🐈", "🐖"], visual: "🐥" },
  { q: "Il vitellino è il piccolo di…", a: "🐄", wrong: ["🐔", "🐑", "🐎"] },
  { q: "L'agnellino è il piccolo di…", a: "🐑", wrong: ["🐄", "🐖", "🐈"] },
  { q: "Il puledro è il piccolo di…", a: "🐎", wrong: ["🐄", "🐑", "🐕"] },
  { q: "Il gattino è il piccolo di…", a: "🐈", wrong: ["🐕", "🐇", "🐔"] },
  { q: "Il cagnolino è il piccolo di…", a: "🐕", wrong: ["🐈", "🐖", "🦆"] },
  { q: "Il maialino è il piccolo di…", a: "🐖", wrong: ["🐄", "🐑", "🐕"] },
  { q: "L'anatroccolo è il piccolo di…", a: "🦆", wrong: ["🐔", "🐈", "🐇"] },
  { q: "Il girino da grande diventa…", a: "🐸", wrong: ["🐟", "🦆", "🐢"] },
  { q: "Il leoncino è il cucciolo di…", a: "🦁", wrong: ["🐘", "🐻", "🦒"] },
  { q: "Il coniglietto è il piccolo di…", a: "🐇", wrong: ["🐈", "🐁", "🐕"] },
  { q: "Il capretto è il piccolo di…", a: "🐐", wrong: ["🐄", "🐎", "🐖"] },
  { q: "L'orsetto è il cucciolo di…", a: "🐻", wrong: ["🦁", "🐘", "🐺"] },
  { q: "L'elefantino è il cucciolo di…", a: "🐘", wrong: ["🦒", "🦁", "🐻"] },
  { q: "Il bruco da grande diventa…", a: "🦋", wrong: ["🐝", "🐞", "🐜"], visual: "🐛" },
  { q: "Chi nasce dall'uovo?", a: "🐥", wrong: ["🐶", "🐱", "🐮"], visual: "🥚" },
  { q: "Chi nasce dall'uovo?", a: "🐢", wrong: ["🐴", "🐷", "🐰"], visual: "🥚" },
  { q: "Chi porta il cucciolo nel marsupio?", a: "🦘", wrong: ["🐘", "🐴", "🐔"] },
  { q: "Chi beve il latte della mamma?", a: "🐱", wrong: ["🐥", "🐟", "🐸"], visual: "🍼" },
];
const preCuccioliCoppie: Pair[] = [
  ["🐔", "pulcino"], ["🐄", "vitellino"], ["🐑", "agnellino"], ["🐎", "puledro"], ["🐈", "gattino"],
  ["🐕", "cagnolino"], ["🐖", "maialino"], ["🦆", "anatroccolo"], ["🐸", "girino"], ["🐇", "coniglietto"],
];

// Chi mangia che cosa
const preCiboQuiz: Q[] = [
  { q: "Che cosa mangia il coniglio?", a: "🥕", wrong: ["🍖", "🐟", "🍭"], visual: "🐰" },
  { q: "Che cosa mangia la scimmia?", a: "🍌", wrong: ["🦴", "🌾", "🍦"], visual: "🐵" },
  { q: "Che cosa rosicchia il cane?", a: "🦴", wrong: ["🌸", "🍃", "🌰"], visual: "🐶" },
  { q: "Che cosa mangia la mucca?", a: "🌱", wrong: ["🍖", "🐟", "🍭"], visual: "🐮" },
  { q: "Di che cosa è goloso l'orso?", a: "🍯", wrong: ["🍕", "🍦", "🍭"], visual: "🐻" },
  { q: "Che cosa mangia lo scoiattolo?", a: "🌰", wrong: ["🐟", "🍖", "🍦"], visual: "🐿️" },
  { q: "Dove cerca il cibo l'ape?", a: "🌸", wrong: ["🍖", "🧀", "🐟"], visual: "🐝" },
  { q: "Che cosa becca la gallina?", a: "🌽", wrong: ["🍖", "🐟", "🍫"], visual: "🐔" },
  { q: "Che cosa mangia la rana?", a: "🦟", wrong: ["🥕", "🍌", "🌰"], visual: "🐸" },
  { q: "Che cosa mangia il cavallo?", a: "🌾", wrong: ["🍖", "🐟", "🧀"], visual: "🐴" },
  { q: "Che cosa porta l'uccellino ai suoi piccoli?", a: "🐛", wrong: ["🍕", "🍫", "🥕"], visual: "🐦" },
  { q: "Che cosa mangia il leone?", a: "🥩", wrong: ["🥕", "🍌", "🌽"], visual: "🦁" },
  { q: "Che cosa mangia lo squalo?", a: "🐟", wrong: ["🥕", "🌽", "🍎"], visual: "🦈" },
  { q: "Che cosa mangia il pinguino?", a: "🐟", wrong: ["🍌", "🌰", "🥕"], visual: "🐧" },
  { q: "Che cosa mangia la giraffa?", a: "🍃", wrong: ["🍖", "🐟", "🧀"], visual: "🦒" },
  { q: "Che cosa mangia il koala?", a: "🍃", wrong: ["🥩", "🐟", "🍦"], visual: "🐨" },
  { q: "Che cosa mangia il bruco?", a: "🍃", wrong: ["🦴", "🐟", "🧀"], visual: "🐛" },
  { q: "Che cosa mangia l'elefante?", a: "🌿", wrong: ["🥩", "🐟", "🍭"], visual: "🐘" },
];
const preCiboCestini: Sorted[] = [
  ["🐄 mucca", 0], ["🐑 pecora", 0], ["🐴 cavallo", 0], ["🐰 coniglio", 0], ["🦒 giraffa", 0], ["🐘 elefante", 0], ["🦓 zebra", 0], ["🐐 capra", 0],
  ["🦁 leone", 1], ["🐯 tigre", 1], ["🦈 squalo", 1], ["🐺 lupo", 1], ["🦅 aquila", 1], ["🐊 coccodrillo", 1], ["🦉 gufo", 1], ["🐆 leopardo", 1],
];

// Le stagioni e che cosa si indossa
const STAGIONI_PRE = ["🌸 Primavera", "☀️ Estate", "🍂 Autunno", "❄️ Inverno"];
const stagione = (q: string, i: number, visual: string): Q => ({ q, a: STAGIONI_PRE[i], wrong: STAGIONI_PRE.filter((_, k) => k !== i), visual });
const preStagioniQuiz: Q[] = [
  stagione("Quando cade la neve?", 3, "⛄"),
  stagione("Quando si fa il bagno al mare?", 1, "🏖️"),
  stagione("Quando cadono le foglie dagli alberi?", 2, "🍂"),
  stagione("Quando sbocciano i fiori sui rami?", 0, "🌸"),
  stagione("Quando si mettono guanti e sciarpa?", 3, "🧤"),
  stagione("Quando fa molto caldo?", 1, "🥵"),
  stagione("Quando si raccolgono le castagne?", 2, "🌰"),
  stagione("Quando tornano le rondini?", 0, "🐦"),
  stagione("Quando si fa il pupazzo di neve?", 3, "☃️"),
  stagione("Quando si usa l'ombrellone in spiaggia?", 1, "⛱️"),
  stagione("Quando si raccoglie l'uva?", 2, "🍇"),
  stagione("Quando spuntano le foglioline nuove?", 0, "🌱"),
  stagione("Quando è matura l'anguria?", 1, "🍉"),
  stagione("Quando arriva Natale?", 3, "🎄"),
  stagione("Quando le foglie diventano gialle e rosse?", 2, "🍁"),
  stagione("Quando gli alberi si riempiono di gemme?", 0, "🌳"),
  stagione("Quando si dorme con la coperta pesante?", 3, "🛏️"),
  stagione("Quando si va in giro con i sandali?", 1, "👡"),
];
const preStagioniCestini: Sorted[] = [
  ["🩳 pantaloncini", 0], ["👙 costume", 0], ["🕶️ occhiali da sole", 0], ["🍦 gelato", 0], ["🏖️ spiaggia", 0], ["⛱️ ombrellone", 0], ["🍉 anguria", 0], ["👡 sandali", 0],
  ["🧤 guanti", 1], ["🧣 sciarpa", 1], ["🧥 cappotto", 1], ["⛄ pupazzo di neve", 1], ["🎿 sci", 1], ["🛷 slitta", 1], ["🔥 camino acceso", 1], ["☕ cioccolata calda", 1],
];
const preStagioniOrdine: Seq[] = [
  { prompt: "Le stagioni, partendo dalla primavera", tokens: ["🌸", "☀️", "🍂", "❄️"] },
  { prompt: "Le stagioni, partendo dall'estate", tokens: ["☀️", "🍂", "❄️", "🌸"] },
  { prompt: "Le stagioni, partendo dall'autunno", tokens: ["🍂", "❄️", "🌸", "☀️"] },
  { prompt: "Le stagioni, partendo dall'inverno", tokens: ["❄️", "🌸", "☀️", "🍂"] },
  { prompt: "Le stagioni, partendo dalla primavera", tokens: ["Primavera", "Estate", "Autunno", "Inverno"] },
  { prompt: "Le stagioni, partendo dall'autunno", tokens: ["Autunno", "Inverno", "Primavera", "Estate"] },
  { prompt: "L'albero, dalla primavera all'inverno", tokens: ["🌸 fiori", "🍒 frutti", "🍂 foglie gialle", "❄️ rami spogli"] },
];

// Giorno e notte
const preGiornoCestini: Sorted[] = [
  ["☀️ sole nel cielo", 0], ["🏫 a scuola", 0], ["🍝 pranzo", 0], ["⚽ giochi al parco", 0], ["🐝 api sui fiori", 0], ["🕶️ occhiali da sole", 0], ["🦋 farfalle in volo", 0], ["🥣 colazione", 0],
  ["⭐ stelle", 1], ["😴 sogni d'oro", 1], ["🧸 ninna nanna", 1], ["🦉 gufo sveglio", 1], ["🦇 pipistrello in volo", 1], ["🌃 cielo buio", 1], ["🛌 a letto a dormire", 1], ["🔦 torcia accesa", 1],
];
const preGiornoOrdine: Seq[] = [
  { prompt: "I pasti della giornata, in ordine", tokens: ["🥣 colazione", "🍝 pranzo", "🍪 merenda", "🍲 cena"] },
  { prompt: "La giornata, in ordine", tokens: ["mattina", "pomeriggio", "sera", "notte"] },
  { prompt: "Che cosa succede prima? Metti in ordine", tokens: ["🛏️ mi sveglio", "🥣 colazione", "🏫 scuola"] },
  { prompt: "Che cosa succede prima? Metti in ordine", tokens: ["🍲 cena", "🦷 lavo i denti", "😴 nanna"] },
  { prompt: "Dal giorno alla notte", tokens: ["☀️ giorno", "🌇 tramonto", "🌙 notte"] },
  { prompt: "Dalla notte al giorno", tokens: ["🌙 notte", "🌅 alba", "☀️ giorno"] },
];

// I cinque sensi
const preSensiQuiz: Q[] = [
  { q: "Con che cosa vedi?", a: "👀", wrong: ["👂", "👃", "✋"] },
  { q: "Con che cosa senti i suoni?", a: "👂", wrong: ["👀", "👃", "👅"] },
  { q: "Con che cosa annusi?", a: "👃", wrong: ["👀", "👂", "✋"] },
  { q: "Con che cosa assaggi?", a: "👅", wrong: ["👀", "👂", "👃"] },
  { q: "Con che cosa tocchi?", a: "✋", wrong: ["👀", "👂", "👃"] },
  { q: "Con che cosa guardi l'arcobaleno?", a: "👀", wrong: ["👂", "👃", "👅"], visual: "🌈" },
  { q: "Con che cosa ascolti la musica?", a: "👂", wrong: ["👀", "👃", "👅"], visual: "🎵" },
  { q: "Con che cosa senti il profumo della rosa?", a: "👃", wrong: ["👀", "👂", "✋"], visual: "🌹" },
  { q: "Con che cosa senti il gusto del gelato?", a: "👅", wrong: ["👀", "👂", "👃"], visual: "🍦" },
  { q: "Con che cosa senti che l'orsetto è morbido?", a: "✋", wrong: ["👀", "👂", "👃"], visual: "🧸" },
  { q: "Con che cosa senti suonare la campanella?", a: "👂", wrong: ["👀", "👃", "👅"], visual: "🔔" },
  { q: "Con che cosa guardi le figure del libro?", a: "👀", wrong: ["👂", "👃", "👅"], visual: "📖" },
  { q: "Con che cosa senti che il limone è aspro?", a: "👅", wrong: ["👀", "👂", "✋"], visual: "🍋" },
  { q: "Con che cosa senti che il ghiaccio è freddo?", a: "✋", wrong: ["👀", "👂", "👃"], visual: "🧊" },
  { q: "Con che cosa senti il profumo della pizza?", a: "👃", wrong: ["👀", "👂", "✋"], visual: "🍕" },
  { q: "Con che cosa senti cantare l'uccellino?", a: "👂", wrong: ["👀", "👃", "👅"], visual: "🐦" },
  { q: "Con che cosa senti che il cactus punge?", a: "✋", wrong: ["👀", "👂", "👃"], visual: "🌵" },
  { q: "Con che cosa senti che il cioccolato è dolce?", a: "👅", wrong: ["👀", "👂", "✋"], visual: "🍫" },
  { q: "Con che cosa guardi le stelle?", a: "👀", wrong: ["👂", "👃", "👅"], visual: "⭐" },
  { q: "Con che cosa senti il tamburo?", a: "👂", wrong: ["👀", "👃", "👅"], visual: "🥁" },
];

// Caldo o freddo?
const preCaldoCestini: Sorted[] = [
  ["☀️ sole", 0], ["🔥 fuoco", 0], ["☕ tè bollente", 0], ["🍲 minestra fumante", 0], ["🛁 bagno caldo", 0], ["🌋 lava del vulcano", 0], ["🍕 pizza dal forno", 0], ["🕯️ fiamma", 0],
  ["❄️ neve", 1], ["🧊 ghiaccio", 1], ["🍦 gelato", 1], ["⛄ pupazzo di neve", 1], ["🏔️ cima innevata", 1], ["🍧 granita", 1], ["⛸️ pista di ghiaccio", 1], ["🌨️ nevicata", 1],
];

// Frutta e verdura (solo casi senza dubbi: niente pomodori, zucchine, peperoni)
const preFruttaCestini: Sorted[] = [
  ["🍎 mela", 0], ["🍌 banana", 0], ["🍐 pera", 0], ["🍊 arancia", 0], ["🍓 fragola", 0], ["🍇 uva", 0], ["🍒 ciliegie", 0], ["🍑 pesca", 0], ["🍉 anguria", 0], ["🍍 ananas", 0], ["🥝 kiwi", 0], ["🍋 limone", 0],
  ["🥕 carota", 1], ["🥬 insalata", 1], ["🥦 broccolo", 1], ["🧅 cipolla", 1], ["🥔 patata", 1], ["🧄 aglio", 1], ["🥬 spinaci", 1], ["🥬 cavolo", 1],
];

const infanzia: Skill[] = [
  skill(sci("sci-versi-animali", INFANZIA, 1, "🐮", "I versi degli animali", "Animal sounds"), pairBank(preVersi, { ask: (a) => `Chi fa «${a}»?`, say: { side: "a", lang: "it" } })),
  skill(sci("sci-mamme-cuccioli", ["pre4", "pre5"], 2, "🐣", "Mamme e cuccioli", "Mums and babies"), quizBank(preCuccioliQuiz), pairBank(preCuccioliCoppie, { say: { side: "b", lang: "it" } })),
  skill(
    sci("sci-chi-mangia-cosa", INFANZIA, 3, "🥕", "Chi mangia che cosa", "Who eats what"),
    quizBank(preCiboQuiz),
    sortBank(["🌿 Piante", "🥩 Carne"], preCiboCestini, { prompt: { it: "Che cosa mangia? Metti nel cestino giusto", en: "What does it eat?" } }),
  ),
  skill(
    sci("sci-stagioni-vestiti", INFANZIA, 4, "🧥", "Le stagioni", "The seasons"),
    quizBank(preStagioniQuiz),
    sortBank(["☀️ Estate", "❄️ Inverno"], preStagioniCestini, { prompt: { it: "Estate o inverno?", en: "Summer or winter?" } }),
    seqBank(preStagioniOrdine, ORDINE),
  ),
  skill(
    sci("sci-giorno-notte-infanzia", INFANZIA, 5, "🌙", "Giorno e notte", "Day and night"),
    sortBank(["☀️ Giorno", "🌙 Notte"], preGiornoCestini, { prompt: { it: "Giorno o notte?", en: "Day or night?" }, ask: () => "Giorno o notte?" }),
    seqBank(preGiornoOrdine, ORDINE),
  ),
  skill(sci("sci-cinque-sensi-infanzia", INFANZIA, 6, "👃", "I cinque sensi", "The five senses"), quizBank(preSensiQuiz)),
  skill(
    sci("sci-caldo-freddo", INFANZIA, 7, "🔥", "Caldo o freddo?", "Hot or cold?"),
    sortBank(["🔥 Caldo", "❄️ Freddo"], preCaldoCestini, { prompt: { it: "Caldo o freddo?", en: "Hot or cold?" }, ask: () => "Caldo o freddo?" }),
  ),
  skill(
    sci("sci-frutta-verdura", INFANZIA, 8, "🍎", "Frutta e verdura", "Fruit and vegetables"),
    sortBank(["🍎 Frutta", "🥕 Verdura"], preFruttaCestini, { prompt: { it: "Frutta o verdura?", en: "Fruit or vegetable?" }, ask: () => "Frutta o verdura?" }),
  ),
];

// =============================================================================================
// CLASSE PRIMA (g1)
// =============================================================================================

// Viventi e non viventi
const g1ViventiCestini: Sorted[] = [
  ["🐶 cane", 0], ["🐱 gatto", 0], ["🌳 albero", 0], ["🌷 tulipano", 0], ["🐟 pesce", 0], ["🐦 uccellino", 0], ["🦋 farfalla", 0], ["🐜 formica", 0], ["🍄 fungo", 0], ["🌵 cactus", 0], ["🐌 chiocciola", 0], ["🌻 girasole", 0],
  ["⚽ pallone", 1], ["🚗 automobile", 1], ["📚 libro", 1], ["🪑 sedia", 1], ["✏️ matita", 1], ["🧸 orsacchiotto", 1], ["☁️ nuvola", 1], ["📱 telefono", 1], ["🤖 robot", 1], ["🏠 casa", 1], ["🕯️ candela", 1], ["🔑 chiave", 1],
];
const g1ViventiOrdine: Seq[] = [
  { prompt: "Dall'uovo alla gallina", tokens: ["🥚", "🐣", "🐥", "🐔"] },
  { prompt: "Dal seme all'albero", tokens: ["🌰 seme", "🌱 germoglio", "🌳 albero"] },
  { prompt: "Una persona cresce: metti in ordine", tokens: ["👶 neonato", "🧒 bambino", "🧑 adulto", "🧓 anziano"] },
  { prompt: "Dall'uovo alla farfalla", tokens: ["🥚 uovo", "🐛 bruco", "🦋 farfalla"] },
  { prompt: "Dalle uova alla rana", tokens: ["uova", "girino", "🐸 rana"] },
  { prompt: "La piantina cresce: metti in ordine", tokens: ["🌱 germoglio", "🌿 piantina", "🌻 fiore"] },
];

// I cinque sensi
const g1SensiQuiz: Q[] = [
  { q: "Con quale senso vediamo i colori?", a: "La vista", wrong: ["L'udito", "Il gusto", "L'olfatto"], visual: "🌈" },
  { q: "Con quale senso sentiamo i suoni?", a: "L'udito", wrong: ["La vista", "Il gusto", "Il tatto"], visual: "🔔" },
  { q: "Con quale senso sentiamo i profumi?", a: "L'olfatto", wrong: ["La vista", "L'udito", "Il tatto"], visual: "🌹" },
  { q: "Con quale senso sentiamo i sapori?", a: "Il gusto", wrong: ["La vista", "L'udito", "Il tatto"], visual: "🍓" },
  { q: "Con quale senso sentiamo se una cosa è liscia o ruvida?", a: "Il tatto", wrong: ["L'udito", "L'olfatto", "Il gusto"] },
  { q: "Qual è l'organo della vista?", a: "Gli occhi", wrong: ["Le orecchie", "Il naso", "La lingua"] },
  { q: "Qual è l'organo dell'udito?", a: "Le orecchie", wrong: ["Gli occhi", "Il naso", "La lingua"] },
  { q: "Qual è l'organo dell'olfatto?", a: "Il naso", wrong: ["Gli occhi", "Le orecchie", "La pelle"] },
  { q: "Qual è l'organo del gusto?", a: "La lingua", wrong: ["Gli occhi", "Le orecchie", "Il naso"] },
  { q: "Qual è l'organo del tatto?", a: "La pelle", wrong: ["Gli occhi", "Il naso", "Le orecchie"] },
  { q: "Quanti sono i sensi che studiamo a scuola?", a: "Cinque", wrong: ["Tre", "Quattro", "Dieci"] },
  { q: "Il limone è aspro: con quale senso lo sento?", a: "Il gusto", wrong: ["La vista", "L'udito", "Il tatto"], visual: "🍋" },
  { q: "La sirena suona forte: con quale senso la sento?", a: "L'udito", wrong: ["La vista", "Il gusto", "L'olfatto"], visual: "🚒" },
  { q: "Il pane appena sfornato profuma: con quale senso lo sento?", a: "L'olfatto", wrong: ["L'udito", "Il tatto", "La vista"], visual: "🍞" },
  { q: "Il gatto ha il pelo morbido: con quale senso lo sento?", a: "Il tatto", wrong: ["L'udito", "L'olfatto", "Il gusto"], visual: "🐱" },
  { q: "Il semaforo è rosso: con quale senso lo scopro?", a: "La vista", wrong: ["L'udito", "Il gusto", "L'olfatto"], visual: "🚦" },
  { q: "Lo zucchero è…", a: "Dolce", wrong: ["Salato", "Amaro", "Aspro"] },
  { q: "L'acqua del mare è…", a: "Salata", wrong: ["Dolce", "Amara", "Aspra"], visual: "🌊" },
  { q: "Il ghiaccio, al tatto, è…", a: "Freddo", wrong: ["Caldo", "Morbido", "Peloso"], visual: "🧊" },
  { q: "Che cosa aiuta a vedere meglio chi vede poco?", a: "Gli occhiali", wrong: ["I guanti", "Le cuffie", "Le scarpe"], visual: "👓" },
];
const g1SensiCestini: Sorted[] = [
  ["🌈 colori", 0], ["⭐ stelle lontane", 0], ["📖 figure del libro", 0], ["🚦 luce rossa", 0], ["🖼️ un quadro", 0], ["🎨 disegno colorato", 0],
  ["🎵 musica", 1], ["🔔 campanella", 1], ["🥁 tamburo", 1], ["🐦 cinguettio", 1], ["📢 voce forte", 1], ["⏰ suono della sveglia", 1],
  ["🧸 pelo morbido", 2], ["🧊 ghiaccio freddo", 2], ["🌵 spine che pungono", 2], ["🧱 muro ruvido", 2], ["💦 mani bagnate", 2], ["🧣 lana calda", 2],
];

// Le parti del corpo
const g1CorpoQuiz: Q[] = [
  { q: "Il corpo è diviso in tre parti: quali?", a: "Testa, tronco e arti", wrong: ["Mani, piedi e naso", "Occhi, bocca e orecchie", "Braccia, gambe e dita"] },
  { q: "Quante dita ha una mano?", a: "5", wrong: ["4", "6", "10"], visual: "✋" },
  { q: "Con che cosa mastichiamo il cibo?", a: "Con i denti", wrong: ["Con le dita", "Con il naso", "Con le orecchie"], visual: "🦷" },
  { q: "Dove si trova il ginocchio?", a: "Nella gamba", wrong: ["Nel braccio", "Nella testa", "Nella schiena"] },
  { q: "Dove si trova il gomito?", a: "Nel braccio", wrong: ["Nella gamba", "Nel piede", "Nel viso"] },
  { q: "Che cosa unisce la testa al tronco?", a: "Il collo", wrong: ["Il ginocchio", "Il polso", "La caviglia"] },
  { q: "Che cosa unisce la mano al braccio?", a: "Il polso", wrong: ["La caviglia", "Il ginocchio", "Il collo"] },
  { q: "Che cosa unisce il piede alla gamba?", a: "La caviglia", wrong: ["Il polso", "Il gomito", "Il collo"] },
  { q: "Che cosa batte nel petto?", a: "Il cuore", wrong: ["Lo stomaco", "Il ginocchio", "Il gomito"], visual: "❤️" },
  { q: "Che cosa ricopre tutto il corpo?", a: "La pelle", wrong: ["I capelli", "Le unghie", "I denti"] },
  { q: "Che cosa c'è in cima alle dita?", a: "Le unghie", wrong: ["I gomiti", "Le ciglia", "I talloni"] },
  { q: "Quali sono gli arti superiori?", a: "Le braccia", wrong: ["Le gambe", "Le orecchie", "I piedi"], visual: "💪" },
  { q: "Quali sono gli arti inferiori?", a: "Le gambe", wrong: ["Le braccia", "Le spalle", "Le mani"], visual: "🦵" },
  { q: "Che cosa sostiene il corpo dall'interno?", a: "Le ossa", wrong: ["I capelli", "Le unghie", "I vestiti"], visual: "🦴" },
  { q: "Che cosa fa muovere braccia e gambe?", a: "I muscoli", wrong: ["I capelli", "Le unghie", "I denti"] },
  { q: "Che cosa abbiamo sopra gli occhi?", a: "Le sopracciglia", wrong: ["Le ginocchia", "Le caviglie", "I gomiti"] },
  { q: "In quale parte del corpo si trova la pancia?", a: "Nel tronco", wrong: ["Nella testa", "Negli arti", "Nelle mani"] },
  { q: "Con che cosa afferriamo gli oggetti?", a: "Con le mani", wrong: ["Con le ginocchia", "Con le orecchie", "Con le spalle"] },
  { q: "Dove si trova il tallone?", a: "Nel piede", wrong: ["Nella mano", "Nel viso", "Nella schiena"], visual: "🦶" },
  { q: "Dove si trovano la fronte e il mento?", a: "Nel viso", wrong: ["Nel tronco", "Nelle braccia", "Nelle gambe"] },
];
const g1CorpoCestini: Sorted[] = [
  ["👀 occhi", 0], ["👃 naso", 0], ["👄 bocca", 0], ["👂 orecchie", 0], ["capelli", 0], ["fronte", 0], ["mento", 0], ["guance", 0],
  ["petto", 1], ["pancia", 1], ["schiena", 1], ["ombelico", 1], ["fianchi", 1],
  ["💪 braccia", 2], ["🦵 gambe", 2], ["✋ mani", 2], ["🦶 piedi", 2], ["ginocchia", 2], ["gomiti", 2], ["dita", 2], ["caviglie", 2],
];

// Le stagioni
const STAGIONI = ["La primavera", "L'estate", "L'autunno", "L'inverno"];
const quando = (q: string, i: number, visual?: string): Q => ({ q, a: STAGIONI[i], wrong: STAGIONI.filter((_, k) => k !== i), visual });
const g1StagioniQuiz: Q[] = [
  { q: "Quante sono le stagioni?", a: "4", wrong: ["2", "3", "12"] },
  quando("In quale stagione gli alberi perdono le foglie?", 2, "🍂"),
  quando("In quale stagione sbocciano i fiori sugli alberi?", 0, "🌸"),
  quando("Qual è la stagione più calda?", 1, "☀️"),
  quando("Qual è la stagione più fredda?", 3, "❄️"),
  quando("Quale stagione viene dopo l'inverno?", 0),
  quando("Quale stagione viene dopo la primavera?", 1),
  quando("Quale stagione viene dopo l'estate?", 2),
  quando("Quale stagione viene dopo l'autunno?", 3),
  quando("In quale stagione si fa la vendemmia?", 2, "🍇"),
  quando("In quale stagione le giornate sono più lunghe?", 1),
  quando("In quale stagione fa buio molto presto?", 3),
  quando("In quale stagione tornano le rondini?", 0, "🐦"),
  quando("In quale stagione l'orso dorme nella tana?", 3, "🐻"),
  quando("In quale stagione si raccolgono le castagne?", 2, "🌰"),
  quando("In quale stagione si miete il grano?", 1, "🌾"),
  quando("In quale stagione sui rami spuntano le gemme?", 0, "🌱"),
  quando("Qual è la stagione della neve e del gelo?", 3, "🌨️"),
  { q: "In quale mese inizia la primavera?", a: "Marzo", wrong: ["Giugno", "Settembre", "Dicembre"] },
  { q: "In quale mese inizia l'estate?", a: "Giugno", wrong: ["Marzo", "Settembre", "Dicembre"] },
  { q: "In quale mese inizia l'autunno?", a: "Settembre", wrong: ["Marzo", "Giugno", "Dicembre"] },
  { q: "In quale mese inizia l'inverno?", a: "Dicembre", wrong: ["Marzo", "Giugno", "Settembre"] },
];
const g1StagioniOrdine: Seq[] = [
  { prompt: "Le stagioni, partendo dalla primavera", tokens: ["primavera", "estate", "autunno", "inverno"] },
  { prompt: "Le stagioni, partendo dall'estate", tokens: ["estate", "autunno", "inverno", "primavera"] },
  { prompt: "Le stagioni, partendo dall'autunno", tokens: ["autunno", "inverno", "primavera", "estate"] },
  { prompt: "Le stagioni, partendo dall'inverno", tokens: ["inverno", "primavera", "estate", "autunno"] },
  { prompt: "Le stagioni, partendo dalla primavera", tokens: ["🌸", "☀️", "🍂", "❄️"] },
  { prompt: "L'albero durante l'anno, dalla primavera", tokens: ["fiori", "frutti", "foglie gialle", "rami spogli"] },
];

// Come si muovono gli animali
const g1MovimentoQuiz: Q[] = [
  { q: "Come si muove il serpente?", a: "Striscia", wrong: ["Vola", "Salta", "Galoppa"], visual: "🐍" },
  { q: "Come si muove la lumaca?", a: "Striscia", wrong: ["Vola", "Salta", "Corre"], visual: "🐌" },
  { q: "Come si muove il canguro?", a: "Salta", wrong: ["Striscia", "Vola", "Nuota"], visual: "🦘" },
  { q: "Come si muove la rana sulla terra?", a: "Salta", wrong: ["Vola", "Striscia", "Galoppa"], visual: "🐸" },
  { q: "Come si muove il cavallo quando corre veloce?", a: "Galoppa", wrong: ["Striscia", "Vola", "Nuota"], visual: "🐎" },
  { q: "Come si muove la scimmia tra gli alberi?", a: "Si arrampica", wrong: ["Striscia", "Nuota", "Galoppa"], visual: "🐒" },
  { q: "Come si muove la tartaruga di terra?", a: "Cammina lentamente", wrong: ["Vola veloce", "Salta in alto", "Galoppa"], visual: "🐢" },
  { q: "Che cosa usa il pesce per nuotare?", a: "Le pinne", wrong: ["Le ali", "Le zampe", "Le antenne"], visual: "🐟" },
  { q: "Che cosa usa l'uccello per volare?", a: "Le ali", wrong: ["Le pinne", "Le antenne", "La coda"], visual: "🐦" },
  { q: "Che cosa usa il cavallo per correre?", a: "Le zampe", wrong: ["Le ali", "Le pinne", "Le antenne"] },
  { q: "Quante zampe ha il cane?", a: "4", wrong: ["2", "6", "8"], visual: "🐕" },
  { q: "Quante zampe ha la gallina?", a: "2", wrong: ["4", "6", "8"], visual: "🐔" },
  { q: "Quante zampe ha la formica?", a: "6", wrong: ["2", "4", "8"], visual: "🐜" },
  { q: "Quante zampe ha il ragno?", a: "8", wrong: ["2", "4", "6"], visual: "🕷️" },
  { q: "Quale animale vola?", a: "La rondine", wrong: ["Il cavallo", "Il pesce rosso", "La tartaruga"] },
  { q: "Quale animale vive e nuota sempre nell'acqua?", a: "Il delfino", wrong: ["La gallina", "La farfalla", "La chiocciola"] },
  { q: "Quale animale striscia?", a: "Il lombrico", wrong: ["Il gatto", "L'aquila", "Il canguro"] },
  { q: "Quale animale si sposta a grandi salti?", a: "La cavalletta", wrong: ["La lumaca", "Il serpente", "Il lombrico"] },
  { q: "Quale animale non ha zampe?", a: "Il serpente", wrong: ["La lucertola", "Il gatto", "La formica"] },
  { q: "Quale uccello non vola ma nuota benissimo?", a: "Il pinguino", wrong: ["La rondine", "Il gabbiano", "L'aquila"], visual: "🐧" },
];
const g1MovimentoCestini: Sorted[] = [
  ["🐕 cane", 0], ["🐈 gatto", 0], ["🐎 cavallo", 0], ["🐘 elefante", 0], ["🐄 mucca", 0], ["🦁 leone", 0],
  ["🐟 pesce", 1], ["🐬 delfino", 1], ["🦈 squalo", 1], ["🐳 balena", 1], ["🐙 polpo", 1], ["🐡 pesce palla", 1],
  ["🦅 aquila", 2], ["🦋 farfalla", 2], ["🐝 ape", 2], ["🦇 pipistrello", 2], ["🕊️ colomba", 2], ["🦜 pappagallo", 2],
];

// Dove vivono gli animali
const g1AmbientiQuiz: Q[] = [
  { q: "Dove vive il pesce?", a: "Nell'acqua", wrong: ["Sugli alberi", "Nella sabbia del deserto", "Sotto la neve"], visual: "🐟" },
  { q: "Dove fa spesso il nido la rondine?", a: "Sotto i tetti", wrong: ["In fondo al mare", "Sotto terra", "Nella neve"] },
  { q: "Chi vive nell'alveare?", a: "Le api", wrong: ["Le formiche", "I conigli", "Le rane"], visual: "🐝" },
  { q: "Chi vive nel formicaio?", a: "Le formiche", wrong: ["Le api", "I pesci", "Le rondini"], visual: "🐜" },
  { q: "Dove scava le sue gallerie la talpa?", a: "Sotto terra", wrong: ["Sugli alberi", "Nel mare", "Sulle nuvole"] },
  { q: "Dove vive la mucca nella fattoria?", a: "Nella stalla", wrong: ["Nel pollaio", "Nel nido", "Nell'acquario"], visual: "🐄" },
  { q: "Dove vivono le galline nella fattoria?", a: "Nel pollaio", wrong: ["Nella stalla", "Nella tana", "Nell'alveare"], visual: "🐔" },
  { q: "Dove vive lo scoiattolo?", a: "Sugli alberi", wrong: ["Nel mare", "Sotto il ghiaccio", "Nel deserto"], visual: "🐿️" },
  { q: "Dove vive il cammello?", a: "Nel deserto", wrong: ["Tra i ghiacci", "Nel mare", "Nel bosco"], visual: "🐫" },
  { q: "Dove vive l'orso polare?", a: "Tra i ghiacci", wrong: ["Nel deserto", "Nella savana", "Nella giungla"] },
  { q: "Dove vive il leone?", a: "Nella savana", wrong: ["Tra i ghiacci", "Nel mare", "Sotto terra"], visual: "🦁" },
  { q: "Dove vive la rana?", a: "Nello stagno", wrong: ["Nel deserto", "In cima ai monti", "In fondo al mare"], visual: "🐸" },
  { q: "Qual è la casa della volpe?", a: "La tana", wrong: ["Il nido", "L'alveare", "La stalla"], visual: "🦊" },
  { q: "Qual è la casa dell'uccellino?", a: "Il nido", wrong: ["La tana", "La stalla", "La cuccia"], visual: "🐦" },
  { q: "Qual è la casetta del cane in giardino?", a: "La cuccia", wrong: ["Il nido", "L'alveare", "Il pollaio"], visual: "🐕" },
  { q: "Chi porta la sua casa sulla schiena?", a: "La chiocciola", wrong: ["La formica", "Il gatto", "La farfalla"], visual: "🐌" },
  { q: "Dove vive il delfino?", a: "Nel mare", wrong: ["Nel bosco", "Nel deserto", "Sugli alberi"], visual: "🐬" },
  { q: "Dove vive il lombrico?", a: "Nel terreno", wrong: ["Sulle nuvole", "Nel mare", "Sugli alberi"] },
  { q: "Quale animale vive nella fattoria?", a: "La pecora", wrong: ["Il leone", "Lo squalo", "La giraffa"] },
  { q: "Quale animale vive nel bosco?", a: "Il cervo", wrong: ["Il delfino", "Il cammello", "Il pinguino"] },
];
const g1AmbientiCestini: Sorted[] = [
  ["🐬 delfino", 0], ["🦈 squalo", 0], ["🐙 polpo", 0], ["🐳 balena", 0], ["🦀 granchio", 0], ["🦑 calamaro", 0], ["🐡 pesce palla", 0],
  ["🦊 volpe", 1], ["🐿️ scoiattolo", 1], ["🦌 cervo", 1], ["🐗 cinghiale", 1], ["🦉 gufo", 1], ["🦔 riccio", 1], ["🐺 lupo", 1],
  ["🐄 mucca", 2], ["🐖 maiale", 2], ["🐔 gallina", 2], ["🐑 pecora", 2], ["🐐 capra", 2], ["🦃 tacchino", 2], ["🐴 cavallo", 2],
];

// Che cosa mangiano gli animali
const g1CiboQuiz: Q[] = [
  { q: "Che cosa mangia la mucca?", a: "L'erba", wrong: ["La carne", "I pesci", "Gli insetti"], visual: "🐄" },
  { q: "Che cosa mangia il leone?", a: "La carne", wrong: ["L'erba", "Le foglie", "La frutta"], visual: "🦁" },
  { q: "Che cosa mangia lo scoiattolo?", a: "Ghiande e nocciole", wrong: ["Pesci", "Topi", "Mosche"], visual: "🐿️" },
  { q: "Che cosa mangia la rana?", a: "Gli insetti", wrong: ["L'erba", "Le ghiande", "Il fieno"], visual: "🐸" },
  { q: "Che cosa mangia il pinguino?", a: "I pesci", wrong: ["L'erba", "Le foglie", "Le ghiande"], visual: "🐧" },
  { q: "Che cosa mangia la giraffa?", a: "Le foglie degli alberi", wrong: ["I pesci", "La carne", "Gli insetti"], visual: "🦒" },
  { q: "Che cosa mangia il koala?", a: "Le foglie di eucalipto", wrong: ["I pesci", "La carne", "Il miele"], visual: "🐨" },
  { q: "Che cosa mangia soprattutto il panda?", a: "Il bambù", wrong: ["I pesci", "Le formiche", "Il fieno"], visual: "🐼" },
  { q: "Che cosa succhia la farfalla dai fiori?", a: "Il nettare", wrong: ["Il latte", "L'acqua salata", "Il fango"], visual: "🦋" },
  { q: "Che cosa mangia il bruco?", a: "Le foglie", wrong: ["I sassi", "I pesci", "Il miele"], visual: "🐛" },
  { q: "Che cosa beve il vitellino appena nato?", a: "Il latte della mamma", wrong: ["Il succo di frutta", "Il tè", "L'acqua del mare"] },
  { q: "Che cosa mangia il cavallo?", a: "Erba e fieno", wrong: ["Carne", "Pesce", "Insetti"], visual: "🐴" },
  { q: "Che cosa mangia lo squalo?", a: "Altri pesci", wrong: ["Erba", "Foglie", "Ghiande"], visual: "🦈" },
  { q: "Che cosa mangia il gufo?", a: "Topi e piccoli animali", wrong: ["Erba", "Foglie", "Frutta"], visual: "🦉" },
  { q: "Che cosa cerca il picchio nel tronco?", a: "Insetti nascosti nel legno", wrong: ["Pesci", "Erba", "Carote"] },
  { q: "Che cosa mangia il formichiere?", a: "Formiche", wrong: ["Pesci", "Erba", "Carote"] },
  { q: "Quale animale mangia l'erba?", a: "La pecora", wrong: ["Il lupo", "Lo squalo", "L'aquila"] },
  { q: "Quale animale mangia la carne?", a: "Il lupo", wrong: ["La pecora", "Il cavallo", "La mucca"] },
  { q: "Quale animale mangia i pesci?", a: "La foca", wrong: ["La mucca", "Il coniglio", "La pecora"] },
  { q: "Chi produce il miele?", a: "Le api", wrong: ["Le formiche", "Le farfalle", "Le mosche"], visual: "🍯" },
];
const g1CiboCestini: Sorted[] = [
  ["🐄 mucca", 0], ["🐑 pecora", 0], ["🐎 cavallo", 0], ["🐇 coniglio", 0], ["🦒 giraffa", 0], ["🐘 elefante", 0], ["🦓 zebra", 0], ["🐐 capra", 0], ["🦌 cervo", 0], ["🐨 koala", 0],
  ["🦁 leone", 1], ["🐯 tigre", 1], ["🦈 squalo", 1], ["🐺 lupo", 1], ["🦅 aquila", 1], ["🐊 coccodrillo", 1], ["🦉 gufo", 1], ["🐆 leopardo", 1],
];

// Le parti della pianta
const g1PiantaQuiz: Q[] = [
  { q: "Quale parte della pianta sta sotto terra?", a: "Le radici", wrong: ["Le foglie", "I fiori", "I frutti"] },
  { q: "Quale parte dell'albero ingiallisce e cade in autunno?", a: "Le foglie", wrong: ["Le radici", "Il tronco", "I rami"], visual: "🍂" },
  { q: "Come si chiama il fusto dell'albero?", a: "Tronco", wrong: ["Petalo", "Radice", "Seme"], visual: "🌳" },
  { q: "Che cosa c'è dentro il frutto?", a: "I semi", wrong: ["Le radici", "Le foglie", "I rami"], visual: "🍎" },
  { q: "Da che cosa nasce una nuova pianta?", a: "Dal seme", wrong: ["Dal sasso", "Dalla foglia secca", "Dalla nuvola"] },
  { q: "Di che cosa ha bisogno la pianta per vivere?", a: "Acqua, luce e aria", wrong: ["Latte e biscotti", "Buio e freddo", "Solo sabbia"] },
  { q: "Quale parte della pianta beve l'acqua dal terreno?", a: "Le radici", wrong: ["I petali", "I frutti", "I semi"] },
  { q: "Come si chiamano le parti colorate del fiore?", a: "Petali", wrong: ["Radici", "Spine", "Rami"], visual: "🌼" },
  { q: "Che cosa sostiene i rami dell'albero?", a: "Il tronco", wrong: ["Il fiore", "Il seme", "La foglia"] },
  { q: "Che cosa cresce sui rami?", a: "Le foglie", wrong: ["Le radici", "Il tronco", "Il terreno"], visual: "🌿" },
  { q: "Da quale parte della pianta nasce il frutto?", a: "Dal fiore", wrong: ["Dalla radice", "Dal tronco", "Dalla spina"] },
  { q: "Che cosa ricopre il tronco dell'albero?", a: "La corteccia", wrong: ["La pelliccia", "La buccia", "Le piume"] },
  { q: "Che cosa ha la rosa sul gambo?", a: "Le spine", wrong: ["Le piume", "Le pinne", "Le antenne"], visual: "🌹" },
  { q: "Chi visita i fiori per cercare il nettare?", a: "Le api", wrong: ["I pesci", "I lombrichi", "Le talpe"], visual: "🐝" },
  { q: "Quale pianta ha un tronco di legno?", a: "L'albero", wrong: ["L'erba", "La margherita", "Il trifoglio"] },
  { q: "Quale di queste è una pianta?", a: "La quercia", wrong: ["La farfalla", "Il sasso", "La nuvola"] },
  { q: "Che cosa succede a una pianta senza acqua?", a: "Appassisce", wrong: ["Cresce di più", "Fiorisce subito", "Diventa blu"], visual: "🥀" },
  { q: "Come si chiama il fusto sottile di un fiore?", a: "Stelo", wrong: ["Tronco", "Corteccia", "Radice"], visual: "🌷" },
];
const g1PiantaOrdine: Seq[] = [
  { prompt: "La pianta, dal basso verso l'alto", tokens: ["radici", "fusto", "foglie", "fiore"] },
  { prompt: "L'albero, dal basso verso l'alto", tokens: ["radici", "tronco", "rami", "foglie"] },
  { prompt: "Dal seme all'albero", tokens: ["🌰 seme", "🌱 germoglio", "🌿 piantina", "🌳 albero"] },
  { prompt: "Dal fiore al frutto", tokens: ["🌸 fiore", "🍏 frutto acerbo", "🍎 frutto maturo"] },
  { prompt: "Come si pianta un seme?", tokens: ["scavo la buca", "metto il seme", "copro di terra", "annaffio"] },
  { prompt: "Il viaggio dell'acqua nella pianta", tokens: ["terreno", "radici", "fusto", "foglie"] },
];

// I materiali
const g1MaterialiQuiz: Q[] = [
  { q: "La matita è fatta soprattutto di…", a: "Legno", wrong: ["Vetro", "Metallo", "Stoffa"], visual: "✏️" },
  { q: "Quale materiale è trasparente?", a: "Il vetro", wrong: ["Il legno", "Il ferro", "Il cartone"] },
  { q: "Di che materiale è fatto il quaderno?", a: "Carta", wrong: ["Vetro", "Metallo", "Plastica"], visual: "📓" },
  { q: "Di che materiale è fatta la chiave di casa?", a: "Metallo", wrong: ["Carta", "Stoffa", "Vetro"], visual: "🔑" },
  { q: "Di che materiale è fatta la maglietta?", a: "Stoffa", wrong: ["Vetro", "Legno", "Metallo"], visual: "👕" },
  { q: "La bottiglietta leggera che si schiaccia è di…", a: "Plastica", wrong: ["Vetro", "Legno", "Ferro"] },
  { q: "Da dove viene il legno?", a: "Dagli alberi", wrong: ["Dalle pecore", "Dalla sabbia", "Dal mare"], visual: "🌳" },
  { q: "Da dove viene la lana?", a: "Dalle pecore", wrong: ["Dagli alberi", "Dalle rocce", "Dalle api"], visual: "🐑" },
  { q: "Con che cosa si fa la carta?", a: "Con il legno degli alberi", wrong: ["Con la sabbia", "Con il ferro", "Con la lana"] },
  { q: "Con che cosa si fa il vetro?", a: "Con la sabbia", wrong: ["Con il legno", "Con la lana", "Con il latte"] },
  { q: "Quale materiale si rompe se cade a terra?", a: "Il vetro", wrong: ["La gomma", "La stoffa", "La lana"] },
  { q: "Quale materiale è attirato dalla calamita?", a: "Il ferro", wrong: ["Il legno", "La carta", "Il vetro"], visual: "🧲" },
  { q: "Quale materiale è morbido?", a: "La lana", wrong: ["Il ferro", "Il vetro", "Il sasso"], visual: "🧶" },
  { q: "Quale materiale è duro?", a: "Il ferro", wrong: ["La lana", "Il cotone", "La gommapiuma"] },
  { q: "Quale materiale si strappa facilmente?", a: "La carta", wrong: ["Il ferro", "Il vetro", "Il legno"] },
  { q: "Quale materiale brucia nel camino?", a: "Il legno", wrong: ["Il vetro", "Il ferro", "Il sasso"], visual: "🔥" },
  { q: "Di che materiale è fatto il chiodo?", a: "Metallo", wrong: ["Carta", "Stoffa", "Vetro"] },
  { q: "Di che materiale è fatto lo specchio?", a: "Vetro", wrong: ["Legno", "Stoffa", "Carta"] },
  { q: "Quale oggetto è fatto di carta?", a: "Il giornale", wrong: ["La chiave", "Il chiodo", "La finestra"], visual: "📰" },
  { q: "Quale oggetto è fatto di metallo?", a: "La pentola", wrong: ["Il libro", "La sciarpa", "Il quaderno"] },
  { q: "Quale oggetto è fatto di legno?", a: "Il violino", wrong: ["La lampadina", "La chiave", "Il giornale"], visual: "🎻" },
  { q: "Quale materiale si piega senza rompersi?", a: "La stoffa", wrong: ["Il vetro", "Il sasso", "Il mattone"] },
];
const g1MaterialiCestini: Sorted[] = [
  ["📖 libro", 0], ["📰 giornale", 0], ["📓 quaderno", 0], ["✉️ busta", 0], ["🧻 rotolo", 0], ["📦 scatolone", 0],
  ["🔑 chiave", 1], ["📎 graffetta", 1], ["🔩 bullone", 1], ["⚓ àncora", 1], ["🔔 campana", 1], ["🔧 chiave inglese", 1], ["⛓️ catena", 1],
  ["💡 lampadina", 2], ["🔍 lente", 2], ["🧪 provetta", 2], ["finestra", 2], ["specchio", 2], ["🐠 acquario", 2],
];

// Il giorno e la notte
const g1GiornoQuiz: Q[] = [
  { q: "Che cosa illumina la Terra di giorno?", a: "Il Sole", wrong: ["La Luna", "Le stelle", "I lampioni"], visual: "☀️" },
  { q: "Che cosa brilla nel cielo sereno di notte?", a: "La Luna e le stelle", wrong: ["Il Sole alto", "L'arcobaleno", "Il tramonto"], visual: "🌙" },
  { q: "Come si chiama il momento in cui il Sole sorge?", a: "Alba", wrong: ["Tramonto", "Mezzanotte", "Mezzogiorno"], visual: "🌅" },
  { q: "Come si chiama il momento in cui il Sole scende?", a: "Tramonto", wrong: ["Alba", "Mezzogiorno", "Mattina"], visual: "🌇" },
  { q: "Quando il Sole è più alto nel cielo?", a: "A mezzogiorno", wrong: ["All'alba", "Al tramonto", "A mezzanotte"] },
  { q: "Che cos'è il Sole?", a: "Una stella", wrong: ["Un pianeta", "Una nuvola", "Una lampada"] },
  { q: "Quale animale è sveglio di notte?", a: "Il gufo", wrong: ["La gallina", "La farfalla", "L'ape"], visual: "🦉" },
  { q: "Quale animale vola di notte?", a: "Il pipistrello", wrong: ["La rondine", "L'ape", "Il piccione"], visual: "🦇" },
  { q: "Che cosa fa il gallo all'alba?", a: "Canta", wrong: ["Va a dormire", "Nuota", "Fa il nido"], visual: "🐓" },
  { q: "Quando è buio?", a: "Di notte", wrong: ["A mezzogiorno", "Di pomeriggio", "Di mattina"] },
  { q: "Che cosa ci dà il Sole?", a: "Luce e calore", wrong: ["Pioggia e neve", "Buio e freddo", "Vento e nebbia"] },
  { q: "Che cosa accendiamo quando è buio?", a: "La luce", wrong: ["Il ventilatore", "Il frigorifero", "La radio"], visual: "💡" },
  { q: "Di notte il cielo è…", a: "Buio", wrong: ["Azzurro", "Rosa", "Verde"] },
  { q: "Quale parte del giorno viene dopo la mattina?", a: "Il pomeriggio", wrong: ["La notte", "L'alba", "La sera"] },
  { q: "Quale parte del giorno viene dopo la sera?", a: "La notte", wrong: ["La mattina", "Il pomeriggio", "Il mezzogiorno"] },
  { q: "Che cosa disegna il nostro corpo a terra quando c'è il Sole?", a: "L'ombra", wrong: ["La nebbia", "L'arcobaleno", "Il vento"] },
  { q: "Di che colore è il cielo sereno di giorno?", a: "Azzurro", wrong: ["Nero", "Verde", "Viola"] },
  { q: "Perché di notte dormiamo?", a: "Per riposare", wrong: ["Per giocare", "Per mangiare", "Per correre"], visual: "😴" },
  { q: "Che cosa sembra cambiare forma nel cielo, notte dopo notte?", a: "La Luna", wrong: ["Il Sole", "La Terra", "L'arcobaleno"] },
];
const g1GiornoCestini: Sorted[] = [
  ["🐝 ape al lavoro", 0], ["🦋 farfalla in volo", 0], ["🐓 gallo che canta", 0], ["🌈 arcobaleno", 0], ["☀️ Sole alto", 0], ["ombra sul prato", 0], ["🐿️ scoiattolo sveglio", 0], ["🏫 scuola aperta", 0],
  ["🦉 gufo a caccia", 1], ["🦇 pipistrello", 1], ["⭐ stelle", 1], ["🔦 torcia accesa", 1], ["lucciole", 1], ["🦔 riccio a spasso", 1], ["lampioni accesi", 1], ["🌌 cielo buio", 1],
];
const g1GiornoOrdine: Seq[] = [
  { prompt: "La giornata, dall'alba alla notte", tokens: ["alba", "mattina", "mezzogiorno", "pomeriggio", "sera", "notte"] },
  { prompt: "Le parti del giorno, in ordine", tokens: ["mattina", "pomeriggio", "sera", "notte"] },
  { prompt: "Dall'alba alla notte", tokens: ["🌅 alba", "☀️ giorno", "🌇 tramonto", "🌙 notte"] },
  { prompt: "I pasti della giornata, in ordine", tokens: ["colazione", "pranzo", "merenda", "cena"] },
  { prompt: "Dal tramonto in poi", tokens: ["tramonto", "sera", "notte", "alba"] },
  { prompt: "Da mezzogiorno in poi", tokens: ["mezzogiorno", "pomeriggio", "tramonto", "sera"] },
];

const prima: Skill[] = [
  skill(
    sci("sci-viventi-non-viventi", ["g1"], 1, "🌱", "Viventi e non viventi", "Living and non-living"),
    sortBank(["Vivente", "Non vivente"], g1ViventiCestini, { prompt: { it: "Vivente o non vivente?", en: "Living or non-living?" }, ask: () => "Vivente o non vivente?" }),
    seqBank(g1ViventiOrdine, ORDINE),
  ),
  skill(
    sci("sci-cinque-sensi-prima", ["g1"], 2, "👀", "I cinque sensi", "The five senses"),
    quizBank(g1SensiQuiz),
    sortBank(["👀 Vista", "👂 Udito", "✋ Tatto"], g1SensiCestini, { prompt: { it: "Con quale senso lo scopri?", en: "Which sense do you use?" } }),
  ),
  skill(
    sci("sci-parti-del-corpo", ["g1"], 3, "🧍", "Le parti del corpo", "Parts of the body"),
    quizBank(g1CorpoQuiz),
    sortBank(["Testa", "Tronco", "Arti"], g1CorpoCestini, { prompt: { it: "In quale parte del corpo si trova?", en: "Which part of the body?" } }),
  ),
  skill(sci("sci-stagioni-prima", ["g1"], 4, "🍂", "Le stagioni", "The seasons"), quizBank(g1StagioniQuiz), seqBank(g1StagioniOrdine, ORDINE)),
  skill(
    sci("sci-animali-movimento", ["g1"], 5, "🐾", "Come si muovono gli animali", "How animals move"),
    quizBank(g1MovimentoQuiz),
    sortBank(["🐾 Cammina", "🌊 Nuota", "☁️ Vola"], g1MovimentoCestini, { prompt: { it: "Come si muove di solito?", en: "How does it usually move?" } }),
  ),
  skill(
    sci("sci-animali-ambienti", ["g1"], 6, "🏞️", "Dove vivono gli animali", "Where animals live"),
    quizBank(g1AmbientiQuiz),
    sortBank(["🌊 Mare", "🌳 Bosco", "🏡 Fattoria"], g1AmbientiCestini, { prompt: { it: "Dove vive?", en: "Where does it live?" } }),
  ),
  skill(
    sci("sci-animali-cibo", ["g1"], 7, "🥩", "Cosa mangiano gli animali", "What animals eat"),
    quizBank(g1CiboQuiz),
    sortBank(["🌿 Piante", "🥩 Carne"], g1CiboCestini, { prompt: { it: "Che cosa mangia?", en: "What does it eat?" } }),
  ),
  skill(sci("sci-parti-pianta", ["g1"], 8, "🌿", "Le parti della pianta", "Parts of a plant"), quizBank(g1PiantaQuiz), seqBank(g1PiantaOrdine, ORDINE)),
  skill(
    sci("sci-materiali", ["g1"], 9, "🧱", "I materiali", "Materials"),
    quizBank(g1MaterialiQuiz),
    sortBank(["Carta e cartone", "Metallo", "Vetro"], g1MaterialiCestini, { prompt: { it: "Di che materiale è fatto?", en: "What is it made of?" } }),
  ),
  skill(
    sci("sci-giorno-notte", ["g1"], 10, "🌞", "Il giorno e la notte", "Day and night"),
    quizBank(g1GiornoQuiz),
    sortBank(["☀️ Di giorno", "🌙 Di notte"], g1GiornoCestini, { prompt: { it: "Di giorno o di notte?", en: "By day or by night?" } }),
    seqBank(g1GiornoOrdine, ORDINE),
  ),
];

// =============================================================================================
// CLASSE SECONDA (g2)
// =============================================================================================

// Il ciclo vitale: viventi e non viventi
const g2CicloQuiz: Q[] = [
  { q: "Che cosa fanno tutti gli esseri viventi?", a: "Nascono, crescono e muoiono", wrong: ["Restano sempre uguali", "Si accendono e si spengono", "Non cambiano mai"] },
  { q: "Quale di questi è un essere vivente?", a: "Il fungo", wrong: ["Il sasso", "La nuvola", "Il fuoco"], visual: "🍄" },
  { q: "Quale di questi NON è un essere vivente?", a: "Il fiume", wrong: ["Il muschio", "La lumaca", "Il pino"] },
  { q: "Come si chiamano le fasi della vita di un vivente, tutte insieme?", a: "Ciclo vitale", wrong: ["Ciclo dell'acqua", "Calendario", "Catena di montaggio"] },
  { q: "Qual è la prima fase del ciclo vitale?", a: "La nascita", wrong: ["La crescita", "La riproduzione", "La morte"] },
  { q: "Che cosa vuol dire riprodursi?", a: "Far nascere altri viventi simili", wrong: ["Mangiare tanto", "Dormire a lungo", "Correre veloce"] },
  { q: "Di che cosa hanno bisogno i viventi per vivere?", a: "Acqua, aria e nutrimento", wrong: ["Solo di giocattoli", "Di benzina", "Di corrente elettrica"] },
  { q: "Un robot si muove: è un essere vivente?", a: "No, è una macchina", wrong: ["Sì, perché si muove", "Sì, perché parla", "Sì, perché ha le braccia"], visual: "🤖" },
  { q: "Una pianta non cammina: è un essere vivente?", a: "Sì: nasce, cresce e muore", wrong: ["No, perché sta ferma", "No, perché non parla", "No, perché non ha occhi"], visual: "🌱" },
  { q: "Come nasce un pulcino?", a: "Dall'uovo", wrong: ["Dal seme", "Dalla pancia della mamma", "Da un fiore"], visual: "🐥" },
  { q: "Come nasce un gattino?", a: "Dalla pancia della mamma", wrong: ["Dall'uovo", "Dal seme", "Da un bozzolo"], visual: "🐱" },
  { q: "Come nasce una pianta di fagiolo?", a: "Dal seme", wrong: ["Dall'uovo", "Dalla pancia della mamma", "Da un sasso"] },
  { q: "Che cosa succede ai viventi quando crescono?", a: "Diventano più grandi e cambiano", wrong: ["Diventano più piccoli", "Restano identici", "Diventano di pietra"] },
  { q: "Animali e piante sono…", a: "Esseri viventi", wrong: ["Esseri non viventi", "Oggetti", "Minerali"] },
  { q: "Sassi, acqua e aria sono…", a: "Non viventi", wrong: ["Viventi", "Animali", "Vegetali"] },
  { q: "Che cosa succede a una pianta lasciata a lungo senza acqua?", a: "Muore", wrong: ["Cresce meglio", "Fa più fiori", "Diventa un albero"] },
  { q: "Quale essere vivente si nutre grazie alla luce del Sole?", a: "La pianta", wrong: ["Il gatto", "Il pesce", "La formica"] },
  { q: "Il bruco diventa…", a: "Farfalla", wrong: ["Ape", "Lombrico", "Lucertola"], visual: "🐛" },
  { q: "Il girino diventa…", a: "Rana", wrong: ["Pesce", "Lucertola", "Serpente"] },
  { q: "Perché un sasso non è un essere vivente?", a: "Non nasce, non cresce, non muore", wrong: ["Perché è duro", "Perché è grigio", "Perché è pesante"] },
  { q: "La fiamma di una candela si muove: è viva?", a: "No, non è un essere vivente", wrong: ["Sì, perché si muove", "Sì, perché è calda", "Sì, perché fa luce"], visual: "🕯️" },
  { q: "Chi ha un ciclo vitale?", a: "Tutti gli esseri viventi", wrong: ["Solo gli animali", "Solo le piante", "Anche i sassi"] },
  { q: "Grazie a quale fase nascono nuovi viventi?", a: "La riproduzione", wrong: ["La crescita", "La morte", "Il sonno"] },
  { q: "Un seme sembra fermo, ma se lo pianti e lo annaffi…", a: "Germoglia: è vivo", wrong: ["Diventa un sasso", "Si scioglie", "Non cambia mai"] },
];
const g2CicloCestini: Sorted[] = [
  ["🍄 fungo", 0], ["🌾 grano", 0], ["🌲 abete", 0], ["🐛 bruco", 0], ["🕷️ ragno", 0], ["muschio", 0], ["🐠 pesciolino", 0], ["🌹 rosa", 0], ["🐝 ape", 0], ["🦀 granchio", 0],
  ["🔥 fuoco", 1], ["☁️ nuvola", 1], ["🤖 robot", 1], ["fiume", 1], ["💎 cristallo", 1], ["🧸 pupazzo", 1], ["⛰️ roccia", 1], ["🚲 bicicletta", 1], ["🌬️ vento", 1], ["🕰️ orologio", 1],
];
const g2CicloOrdine: Seq[] = [
  { prompt: "Il ciclo vitale: metti in ordine", tokens: ["nasce", "cresce", "si riproduce", "muore"] },
  { prompt: "La vita della farfalla", tokens: ["uovo", "bruco", "crisalide", "farfalla"] },
  { prompt: "La vita della rana", tokens: ["uova", "girino", "rana"] },
  { prompt: "La vita della gallina", tokens: ["uovo", "pulcino", "gallina"] },
  { prompt: "La vita del fagiolo", tokens: ["seme", "germoglio", "piantina", "fiore", "baccello"] },
  { prompt: "La vita di una persona", tokens: ["neonato", "bambino", "ragazzo", "adulto", "anziano"] },
  { prompt: "La vita della quercia", tokens: ["ghianda", "germoglio", "alberello", "quercia"] },
];

// Le piante: parti e funzioni
const g2PianteQuiz: Q[] = [
  { q: "A che cosa servono le radici?", a: "Assorbono acqua e sali minerali", wrong: ["Producono i semi", "Attirano gli insetti", "Fanno ombra"] },
  { q: "Quale parte tiene la pianta ferma nel terreno?", a: "Le radici", wrong: ["Le foglie", "I fiori", "I frutti"] },
  { q: "A che cosa serve il fusto?", a: "Sostiene la pianta", wrong: ["Assorbe l'acqua dal terreno", "Protegge i semi", "Attira le api"] },
  { q: "Che cosa trasporta il fusto dalle radici alle foglie?", a: "Acqua e sali minerali", wrong: ["Semi", "Polline", "Petali"] },
  { q: "In quale parte la pianta produce il suo nutrimento?", a: "Nelle foglie", wrong: ["Nelle radici", "Nei petali", "Nei semi"], visual: "🍃" },
  { q: "A che cosa serve il fiore?", a: "A formare frutti e semi", wrong: ["Ad assorbire l'acqua", "A sostenere la pianta", "A fare ombra"], visual: "🌸" },
  { q: "Che cosa protegge il frutto?", a: "I semi", wrong: ["Le radici", "Le foglie", "Il fusto"], visual: "🍑" },
  { q: "A che cosa serve il seme?", a: "A far nascere una nuova pianta", wrong: ["A sostenere i rami", "A bere l'acqua", "A colorare il fiore"] },
  { q: "Come si chiama il fusto degli alberi?", a: "Tronco", wrong: ["Stelo", "Radice", "Petalo"], visual: "🌳" },
  { q: "Come si chiama il fusto sottile dell'erba e dei fiori?", a: "Stelo", wrong: ["Tronco", "Ramo", "Corteccia"] },
  { q: "Che cosa dà il colore verde alle foglie?", a: "La clorofilla", wrong: ["La corteccia", "Il polline", "Il nettare"] },
  { q: "Di che cosa hanno bisogno le foglie per produrre nutrimento?", a: "Della luce del Sole", wrong: ["Del buio", "Della neve", "Del vento forte"], visual: "☀️" },
  { q: "Come si chiamano le parti colorate del fiore?", a: "Petali", wrong: ["Radici", "Spine", "Rami"] },
  { q: "Che cosa portano le api da un fiore all'altro?", a: "Il polline", wrong: ["Le radici", "I frutti", "Le foglie"], visual: "🐝" },
  { q: "Che cosa scorre dentro il fusto?", a: "La linfa", wrong: ["Il sangue", "Il latte", "L'olio"] },
  { q: "Come si chiama la «pelle» del tronco?", a: "Corteccia", wrong: ["Buccia", "Guscio", "Pelliccia"] },
  { q: "Quale parte della pianta cresce verso il basso?", a: "Le radici", wrong: ["Il fusto", "I rami", "I fiori"] },
  { q: "Dove si trovano i semi della mela?", a: "Dentro il frutto", wrong: ["Nelle radici", "Nelle foglie", "Nella corteccia"], visual: "🍎" },
  { q: "Come si chiamano le «venature» della foglia?", a: "Nervature", wrong: ["Radici", "Rughe", "Spine"] },
  { q: "Come si chiama la parte piatta e larga della foglia?", a: "Lamina", wrong: ["Picciolo", "Petalo", "Tronco"] },
  { q: "Come si chiama il gambo che attacca la foglia al ramo?", a: "Picciolo", wrong: ["Lamina", "Petalo", "Tronco"] },
  { q: "Che cosa esce dal seme quando germoglia?", a: "Una radichetta e un germoglio", wrong: ["Un fiore già aperto", "Un frutto maturo", "Una foglia secca"] },
  { q: "Quale parte della pianta si trasforma in frutto?", a: "Il fiore", wrong: ["La radice", "La foglia", "La corteccia"] },
  { q: "Che cosa perde la pianta dalle foglie quando fa caldo?", a: "Acqua", wrong: ["Semi", "Radici", "Polline"] },
];
const g2PianteCestini: Sorted[] = [
  ["🥬 lattuga", 0], ["spinaci", 0], ["basilico", 0], ["prezzemolo", 0], ["rucola", 0], ["cavolo verza", 0], ["salvia", 0],
  ["🍎 mela", 1], ["🍐 pera", 1], ["🍒 ciliegia", 1], ["🍑 pesca", 1], ["🍊 arancia", 1], ["🍋 limone", 1], ["albicocca", 1],
  ["fagioli", 2], ["piselli", 2], ["ceci", 2], ["lenticchie", 2], ["fave", 2], ["pinoli", 2], ["🥜 arachidi", 2],
];

// Dal seme alla pianta
const g2SemeQuiz: Q[] = [
  { q: "Come si chiama la nascita della pianta dal seme?", a: "Germinazione", wrong: ["Fioritura", "Migrazione", "Evaporazione"] },
  { q: "Che cosa serve a un seme per germogliare?", a: "Acqua, aria e calore", wrong: ["Solo buio e freddo", "Sale e zucchero", "Vento e neve"] },
  { q: "Che cosa spunta per primo dal seme?", a: "La radichetta", wrong: ["Il fiore", "Il frutto", "La foglia grande"] },
  { q: "Che cosa contiene il seme?", a: "Una piantina piccolissima", wrong: ["Un sassolino", "Solo acqua", "Un piccolo insetto"] },
  { q: "Come viaggiano i semi del soffione?", a: "Con il vento", wrong: ["Camminando", "Nuotando sott'acqua", "Scavando gallerie"] },
  { q: "Chi porta lontano i semi mangiando i frutti?", a: "Gli uccelli", wrong: ["I pesci", "I lombrichi", "Le talpe"], visual: "🐦" },
  { q: "Che cosa diventa il fiore dopo l'impollinazione?", a: "Un frutto", wrong: ["Una radice", "Una foglia", "Un ramo"] },
  { q: "Dove si trovano i semi?", a: "Dentro i frutti", wrong: ["Dentro le radici", "Dentro le foglie", "Dentro la corteccia"] },
  { q: "Da che cosa nasce una quercia?", a: "Da una ghianda", wrong: ["Da una pigna", "Da una castagna", "Da una noce"] },
  { q: "Da che cosa nasce un castagno?", a: "Da una castagna", wrong: ["Da una ghianda", "Da una pigna", "Da un fagiolo"], visual: "🌰" },
  { q: "Dove tiene i semi il pino?", a: "Nelle pigne", wrong: ["Nelle ghiande", "Nei baccelli", "Nelle bacche"], visual: "🌲" },
  { q: "Dove stanno i semi di piselli e fagioli?", a: "Nel baccello", wrong: ["Nella pigna", "Nella spiga", "Nel riccio"] },
  { q: "Dove stanno i chicchi di grano?", a: "Nella spiga", wrong: ["Nel baccello", "Nella pigna", "Nel riccio"], visual: "🌾" },
  { q: "Che cosa racchiude le castagne sull'albero?", a: "Il riccio", wrong: ["Il baccello", "La spiga", "La pigna"] },
  { q: "Che cosa fa la piantina appena spuntano le foglie?", a: "Usa la luce per nutrirsi", wrong: ["Smette di crescere", "Torna dentro il seme", "Perde le radici"] },
  { q: "Verso dove crescono le radici?", a: "Verso il basso", wrong: ["Verso l'alto", "Verso il Sole", "Verso le nuvole"] },
  { q: "Verso dove cresce il germoglio?", a: "Verso l'alto", wrong: ["Verso il basso", "Verso il centro della Terra", "Dentro il seme"] },
  { q: "Che cosa succede a un seme tenuto sempre all'asciutto?", a: "Non germoglia", wrong: ["Germoglia subito", "Fiorisce", "Fa i frutti"] },
  { q: "Chi aiuta i fiori trasportando il polline?", a: "Gli insetti e il vento", wrong: ["I pesci", "Le radici", "I sassi"] },
  { q: "Come si chiama il passaggio del polline da un fiore all'altro?", a: "Impollinazione", wrong: ["Germinazione", "Evaporazione", "Migrazione"] },
];
const g2SemeOrdine: Seq[] = [
  { prompt: "Dal seme al frutto", tokens: ["seme", "radichetta", "germoglio", "piantina", "fiore", "frutto"] },
  { prompt: "La vita della pianta", tokens: ["semina", "germinazione", "crescita", "fioritura"] },
  { prompt: "Come si semina un fagiolo?", tokens: ["prendo il vaso", "metto la terra", "metto il seme", "annaffio"] },
  { prompt: "Dal fiore al nuovo seme", tokens: ["fiore", "frutto", "seme", "nuova pianta"] },
  { prompt: "Il girasole cresce", tokens: ["seme", "germoglio", "fusto e foglie", "bocciolo", "fiore"] },
  { prompt: "Dal chicco alla spiga", tokens: ["chicco", "piantina verde", "spiga verde", "spiga dorata"] },
  { prompt: "Il melo durante l'anno, dall'inverno", tokens: ["rami spogli", "fiori", "mele acerbe", "mele mature"] },
];

// Alberi sempreverdi e a foglie caduche
const g2AlberiQuiz: Q[] = [
  { q: "Che cosa fanno in autunno gli alberi a foglie caduche?", a: "Perdono tutte le foglie", wrong: ["Fanno i fiori", "Restano sempre verdi", "Mettono foglie nuove"] },
  { q: "Come si chiamano gli alberi che restano verdi tutto l'anno?", a: "Sempreverdi", wrong: ["Caducifoglie", "Spogli", "Appassiti"] },
  { q: "Come sono le foglie di pini e abeti?", a: "Ad ago", wrong: ["Larghe e piatte", "A forma di cuore", "Rotonde"], visual: "🌲" },
  { q: "Quale albero è sempreverde?", a: "L'abete", wrong: ["Il castagno", "Il melo", "Il faggio"] },
  { q: "Quale albero perde le foglie in autunno?", a: "Il castagno", wrong: ["Il pino", "L'ulivo", "Il cipresso"] },
  { q: "Di che colore diventano molte foglie in autunno?", a: "Gialle, rosse e marroni", wrong: ["Blu e viola", "Bianche", "Nere e azzurre"], visual: "🍁" },
  { q: "Perché molti alberi perdono le foglie prima dell'inverno?", a: "Per risparmiare acqua ed energia", wrong: ["Perché sono malati", "Perché c'è troppo sole", "Per fare ombra"] },
  { q: "Che cosa spunta sui rami in primavera?", a: "Gemme e foglie nuove", wrong: ["Neve", "Pigne secche", "Castagne"] },
  { q: "Gli alberi sempreverdi perdono le foglie?", a: "Sì, ma poche alla volta", wrong: ["No, mai", "Sì, tutte in autunno", "Sì, tutte in primavera"] },
  { q: "In quale stagione i rami dei caducifoglie sono spogli?", a: "In inverno", wrong: ["In estate", "A maggio", "A luglio"] },
  { q: "Che cosa mostra gli anni di un albero tagliato?", a: "Gli anelli del tronco", wrong: ["I petali", "Le gemme", "Le nervature"] },
  { q: "Come si chiama un bosco di abeti e pini?", a: "Bosco di conifere", wrong: ["Bosco di latifoglie", "Frutteto", "Vigneto"] },
  { q: "Come si chiamano gli alberi con foglie larghe e piatte?", a: "Latifoglie", wrong: ["Conifere", "Aghifoglie", "Rampicanti"] },
  { q: "Quale albero ha le foglie ad ago?", a: "Il pino", wrong: ["Il tiglio", "Il ciliegio", "Il pioppo"] },
  { q: "Su quale albero crescono le ghiande?", a: "Sulla quercia", wrong: ["Sul pino", "Sul melo", "Sul ciliegio"] },
  { q: "Che cosa forma un tappeto nel bosco d'autunno?", a: "Le foglie secche", wrong: ["Le radici", "I rami verdi", "Le gemme"], visual: "🍂" },
  { q: "Quale sempreverde si addobba spesso a Natale?", a: "L'abete", wrong: ["Il ciliegio", "Il pioppo", "La betulla"], visual: "🎄" },
  { q: "Quale albero da frutto perde le foglie in autunno?", a: "Il ciliegio", wrong: ["Il limone", "L'arancio", "L'ulivo"] },
  { q: "L'ulivo è…", a: "Un sempreverde", wrong: ["Un caducifoglie", "Una conifera", "Un'erba"] },
  { q: "Il larice è una conifera speciale perché…", a: "In autunno perde gli aghi", wrong: ["Non ha il tronco", "Fa le ghiande", "Vive nel mare"] },
];
const g2AlberiCestini: Sorted[] = [
  ["🌲 abete", 0], ["🌲 pino", 0], ["cipresso", 0], ["ulivo", 0], ["🍋 limone", 0], ["🍊 arancio", 0], ["🌴 palma", 0], ["alloro", 0], ["agrifoglio", 0],
  ["🌰 castagno", 1], ["faggio", 1], ["🍎 melo", 1], ["🍐 pero", 1], ["🍒 ciliegio", 1], ["🍑 pesco", 1], ["pioppo", 1], ["betulla", 1], ["🍁 acero", 1], ["noce", 1], ["tiglio", 1], ["larice", 1],
];

// Mammiferi, uccelli, pesci
const g2MupQuiz: Q[] = [
  { q: "Che cosa ricopre il corpo dei mammiferi?", a: "I peli", wrong: ["Le piume", "Le squame", "Il guscio"] },
  { q: "Che cosa ricopre il corpo degli uccelli?", a: "Piume e penne", wrong: ["Peli", "Squame", "Pelle nuda e umida"] },
  { q: "Che cosa ricopre il corpo dei pesci?", a: "Le squame", wrong: ["Le piume", "I peli", "Le penne"] },
  { q: "Come nutrono i piccoli i mammiferi?", a: "Con il latte della mamma", wrong: ["Con i semi", "Con il polline", "Con le alghe"] },
  { q: "Con che cosa respirano i pesci?", a: "Con le branchie", wrong: ["Con i polmoni", "Con il naso", "Con le pinne"], visual: "🐟" },
  { q: "Con che cosa respirano i mammiferi?", a: "Con i polmoni", wrong: ["Con le branchie", "Con la pelle", "Con le antenne"] },
  { q: "Come nascono gli uccelli?", a: "Dalle uova", wrong: ["Dalla pancia della mamma", "Dai semi", "Dai bozzoli"], visual: "🥚" },
  { q: "Che cosa hanno gli uccelli al posto dei denti?", a: "Il becco", wrong: ["La proboscide", "Le antenne", "Le branchie"] },
  { q: "Che cosa usano i pesci per nuotare?", a: "Le pinne", wrong: ["Le ali", "Le zampe", "Le antenne"] },
  { q: "Il delfino è…", a: "Un mammifero", wrong: ["Un pesce", "Un anfibio", "Un rettile"], visual: "🐬" },
  { q: "La balena è…", a: "Un mammifero", wrong: ["Un pesce", "Un rettile", "Un uccello"], visual: "🐳" },
  { q: "Il pipistrello è…", a: "Un mammifero", wrong: ["Un uccello", "Un insetto", "Un rettile"], visual: "🦇" },
  { q: "Il pinguino è…", a: "Un uccello", wrong: ["Un mammifero", "Un pesce", "Un anfibio"], visual: "🐧" },
  { q: "Lo squalo è…", a: "Un pesce", wrong: ["Un mammifero", "Un rettile", "Un anfibio"], visual: "🦈" },
  { q: "Lo struzzo è…", a: "Un uccello", wrong: ["Un mammifero", "Un rettile", "Un pesce"] },
  { q: "Quale mammifero sa volare?", a: "Il pipistrello", wrong: ["Il topo", "Il gatto", "Il delfino"] },
  { q: "Quale uccello non sa volare?", a: "Lo struzzo", wrong: ["La rondine", "Il passero", "L'aquila"] },
  { q: "Quante zampe hanno gli uccelli?", a: "2", wrong: ["4", "6", "8"] },
  { q: "Mammiferi, uccelli e pesci hanno tutti…", a: "La colonna vertebrale", wrong: ["Le ali", "Le pinne", "Il pelo"] },
  { q: "Dove depongono le uova, di solito, gli uccelli?", a: "Nel nido", wrong: ["Nell'alveare", "Nella conchiglia", "Nel formicaio"] },
  { q: "Che cosa fanno gli uccelli alle uova finché non si schiudono?", a: "Le covano", wrong: ["Le allattano", "Le lasciano in mare", "Le seppelliscono nella neve"] },
  { q: "Quale animale è un mammifero?", a: "Il cavallo", wrong: ["La gallina", "La trota", "Il pappagallo"] },
  { q: "Quale animale è un pesce?", a: "La trota", wrong: ["Il delfino", "La balena", "La foca"] },
  { q: "A quale gruppo appartiene l'essere umano?", a: "Ai mammiferi", wrong: ["Ai pesci", "Agli uccelli", "Ai rettili"] },
];
const g2MupCestini: Sorted[] = [
  ["🐕 cane", 0], ["🐄 mucca", 0], ["🐬 delfino", 0], ["🐳 balena", 0], ["🦇 pipistrello", 0], ["🐘 elefante", 0], ["🐁 topo", 0], ["🐒 scimmia", 0],
  ["🦅 aquila", 1], ["🐧 pinguino", 1], ["🐔 gallina", 1], ["🦉 gufo", 1], ["🦆 anatra", 1], ["🦢 cigno", 1], ["🦜 pappagallo", 1], ["struzzo", 1],
  ["🦈 squalo", 2], ["trota", 2], ["sardina", 2], ["tonno", 2], ["salmone", 2], ["🐡 pesce palla", 2], ["cavalluccio marino", 2], ["acciuga", 2],
];

// Rettili, anfibi, insetti
const g2RaiQuiz: Q[] = [
  { q: "Che cosa ricopre il corpo dei rettili?", a: "Squame dure e asciutte", wrong: ["Piume", "Peli morbidi", "Pelle nuda e umida"] },
  { q: "Com'è la pelle degli anfibi?", a: "Nuda e umida", wrong: ["Coperta di squame", "Coperta di piume", "Coperta di peli"] },
  { q: "Quante zampe hanno gli insetti?", a: "6", wrong: ["4", "8", "10"], visual: "🐜" },
  { q: "Il ragno è un insetto?", a: "No, ha 8 zampe", wrong: ["Sì, ha 6 zampe", "Sì, perché è piccolo", "Sì, perché fa la tela"], visual: "🕷️" },
  { q: "Dove vivono gli anfibi appena nati?", a: "Nell'acqua", wrong: ["Sugli alberi", "Nel deserto", "Sotto la neve"] },
  { q: "Come respira il girino?", a: "Con le branchie", wrong: ["Con i polmoni", "Con le antenne", "Con le zampe"] },
  { q: "Come respira la rana adulta?", a: "Con i polmoni e con la pelle", wrong: ["Solo con le branchie", "Con le antenne", "Con le pinne"], visual: "🐸" },
  { q: "Come nascono quasi tutti i rettili?", a: "Dalle uova", wrong: ["Dai semi", "Dai bozzoli", "Dalle pigne"] },
  { q: "La tartaruga è…", a: "Un rettile", wrong: ["Un anfibio", "Un pesce", "Un insetto"], visual: "🐢" },
  { q: "La salamandra è…", a: "Un anfibio", wrong: ["Un rettile", "Un pesce", "Un insetto"] },
  { q: "Il coccodrillo è…", a: "Un rettile", wrong: ["Un anfibio", "Un pesce", "Un mammifero"], visual: "🐊" },
  { q: "La coccinella è…", a: "Un insetto", wrong: ["Un rettile", "Un anfibio", "Un uccello"], visual: "🐞" },
  { q: "Il rospo è…", a: "Un anfibio", wrong: ["Un rettile", "Un insetto", "Un pesce"] },
  { q: "In quante parti è diviso il corpo di un insetto?", a: "3", wrong: ["2", "4", "5"] },
  { q: "Che cosa hanno gli insetti sul capo per «sentire» il mondo?", a: "Le antenne", wrong: ["Le corna", "Le orecchie", "Le pinne"] },
  { q: "Perché i rettili stanno spesso al sole?", a: "Per scaldare il corpo", wrong: ["Per abbronzarsi", "Per asciugare le piume", "Per fare il nido"], visual: "🦎" },
  { q: "Quale insetto produce il miele?", a: "L'ape", wrong: ["La vespa", "La mosca", "La farfalla"] },
  { q: "Quale insetto ha le ali rosse con i puntini neri?", a: "La coccinella", wrong: ["La zanzara", "La formica", "La libellula"] },
  { q: "Anfibio vuol dire…", a: "Che vive due vite: acqua e terra", wrong: ["Che ha due code", "Che non ha zampe", "Che vola e nuota"] },
  { q: "Quale rettile porta una corazza?", a: "La tartaruga", wrong: ["La lucertola", "Il serpente", "Il geco"] },
  { q: "Che cosa può perdere la lucertola per sfuggire a un nemico?", a: "La coda", wrong: ["Una zampa", "La testa", "Gli occhi"] },
  { q: "Quale rettile non ha le zampe?", a: "Il serpente", wrong: ["La lucertola", "Il coccodrillo", "La tartaruga"], visual: "🐍" },
  { q: "La farfalla, prima di volare, era…", a: "Un bruco", wrong: ["Un girino", "Un pulcino", "Un lombrico"], visual: "🦋" },
  { q: "Come si chiamano le tre parti del corpo di un insetto?", a: "Capo, torace e addome", wrong: ["Testa, tronco e arti", "Capo, coda e pinne", "Becco, ali e zampe"] },
];
const g2RaiCestini: Sorted[] = [
  ["🐍 serpente", 0], ["🦎 lucertola", 0], ["🐢 tartaruga", 0], ["🐊 coccodrillo", 0], ["geco", 0], ["iguana", 0], ["camaleonte", 0], ["vipera", 0],
  ["🐸 rana", 1], ["rospo", 1], ["salamandra", 1], ["tritone", 1], ["raganella", 1],
  ["🐝 ape", 2], ["🦋 farfalla", 2], ["🐜 formica", 2], ["🐞 coccinella", 2], ["🦟 zanzara", 2], ["🦗 grillo", 2], ["mosca", 2], ["libellula", 2],
];

// Erbivori, carnivori, onnivori
const g2DietaQuiz: Q[] = [
  { q: "Come si chiama un animale che mangia solo vegetali?", a: "Erbivoro", wrong: ["Carnivoro", "Onnivoro", "Predatore"] },
  { q: "Come si chiama un animale che si nutre di altri animali?", a: "Carnivoro", wrong: ["Erbivoro", "Onnivoro", "Ruminante"] },
  { q: "Come si chiama un animale che mangia vegetali e animali?", a: "Onnivoro", wrong: ["Erbivoro", "Carnivoro", "Ruminante"] },
  { q: "Come sono i denti dei carnivori?", a: "Aguzzi e taglienti", wrong: ["Piatti e larghi", "Senza punta", "Piccoli e lisci"] },
  { q: "Come sono i denti con cui la mucca tritura l'erba?", a: "Larghi e piatti", wrong: ["Aguzzi e taglienti", "A uncino", "Lunghi come zanne"] },
  { q: "Quale uccello ha il becco a uncino per strappare la carne?", a: "L'aquila", wrong: ["Il passero", "La gallina", "Il colibrì"], visual: "🦅" },
  { q: "L'essere umano è…", a: "Onnivoro", wrong: ["Erbivoro", "Carnivoro", "Ruminante"] },
  { q: "Quale animale è erbivoro?", a: "La zebra", wrong: ["Il leone", "Il lupo", "L'aquila"], visual: "🦓" },
  { q: "Quale animale è carnivoro?", a: "La tigre", wrong: ["La pecora", "Il cavallo", "La giraffa"], visual: "🐯" },
  { q: "Quale animale è onnivoro?", a: "Il maiale", wrong: ["La mucca", "Lo squalo", "Il leone"], visual: "🐖" },
  { q: "Come si chiama un animale che caccia altri animali?", a: "Predatore", wrong: ["Preda", "Erbivoro", "Ruminante"] },
  { q: "Come si chiama l'animale che viene cacciato?", a: "Preda", wrong: ["Predatore", "Cacciatore", "Rapace"] },
  { q: "La gazzella, per il leone, è…", a: "Una preda", wrong: ["Un predatore", "Una pianta", "Un cacciatore"] },
  { q: "La mucca rimastica l'erba più volte: è un…", a: "Ruminante", wrong: ["Roditore", "Rapace", "Predatore"], visual: "🐄" },
  { q: "Scoiattoli e topi rosicchiano con i denti davanti: sono…", a: "Roditori", wrong: ["Ruminanti", "Rapaci", "Rettili"], visual: "🐿️" },
  { q: "Come si chiamano gli uccelli che cacciano, come aquile e gufi?", a: "Rapaci", wrong: ["Ruminanti", "Roditori", "Rampicanti"] },
  { q: "Un animale che mangia soprattutto insetti si chiama…", a: "Insettivoro", wrong: ["Erbivoro", "Ruminante", "Roditore"] },
  { q: "Che cosa mangia un erbivoro?", a: "Erba, foglie e frutti", wrong: ["Carne e pesce", "Altri animali", "Insetti e topi"] },
  { q: "L'orso bruno mangia bacche, miele e pesci: è…", a: "Onnivoro", wrong: ["Erbivoro", "Carnivoro", "Ruminante"], visual: "🐻" },
  { q: "Il lupo mangia cervi e caprioli: è…", a: "Carnivoro", wrong: ["Erbivoro", "Onnivoro", "Ruminante"], visual: "🐺" },
  { q: "Il coniglio mangia erba e carote: è…", a: "Erbivoro", wrong: ["Carnivoro", "Onnivoro", "Predatore"], visual: "🐇" },
  { q: "Perché molti erbivori hanno gli occhi ai lati della testa?", a: "Per vedere i predatori intorno", wrong: ["Per vedere meglio di notte", "Per piangere meno", "Per sembrare più grandi"] },
];
const g2DietaCestini: Sorted[] = [
  ["🐄 mucca", 0], ["🐑 pecora", 0], ["🐎 cavallo", 0], ["🐇 coniglio", 0], ["🦒 giraffa", 0], ["🐘 elefante", 0], ["🦓 zebra", 0], ["🦌 cervo", 0],
  ["🦁 leone", 1], ["🐯 tigre", 1], ["🐺 lupo", 1], ["🦈 squalo", 1], ["🦅 aquila", 1], ["🐊 coccodrillo", 1], ["🦉 gufo", 1], ["foca", 1],
  ["🐻 orso bruno", 2], ["🐖 maiale", 2], ["🐗 cinghiale", 2], ["🐔 gallina", 2], ["🧑 essere umano", 2], ["🐁 topo", 2], ["corvo", 2], ["scimpanzé", 2],
];

// Ovipari e vivipari
const g2NasciteQuiz: Q[] = [
  { q: "Come si chiamano gli animali che nascono dall'uovo?", a: "Ovipari", wrong: ["Vivipari", "Erbivori", "Mammiferi"], visual: "🥚" },
  { q: "Come si chiamano gli animali che nascono dal corpo della mamma?", a: "Vivipari", wrong: ["Ovipari", "Carnivori", "Insetti"] },
  { q: "Quasi tutti i mammiferi sono…", a: "Vivipari", wrong: ["Ovipari", "Senza scheletro", "Coperti di piume"] },
  { q: "Gli uccelli sono…", a: "Ovipari", wrong: ["Vivipari", "Mammiferi", "Anfibi"] },
  { q: "Che cosa fa la gallina per far nascere i pulcini?", a: "Cova le uova", wrong: ["Le nasconde in acqua", "Le lascia al freddo", "Le seppellisce nella neve"], visual: "🐔" },
  { q: "Dove depone le uova la tartaruga marina?", a: "Nella sabbia della spiaggia", wrong: ["Su un albero", "In un nido di rami", "In una grotta di ghiaccio"], visual: "🐢" },
  { q: "Dove depone le uova la rana?", a: "Nell'acqua", wrong: ["Nel nido", "Sotto la sabbia calda", "Sugli alberi"], visual: "🐸" },
  { q: "Che cosa bevono i cuccioli dei mammiferi appena nati?", a: "Il latte della mamma", wrong: ["Il nettare", "L'acqua del mare", "La rugiada"] },
  { q: "Quale mammifero molto speciale depone le uova?", a: "L'ornitorinco", wrong: ["Il delfino", "Il pipistrello", "Il canguro"] },
  { q: "Il delfino nasce…", a: "Dal corpo della mamma", wrong: ["Da un uovo", "Da un bozzolo", "Da una conchiglia"], visual: "🐬" },
  { q: "Il pinguino nasce…", a: "Da un uovo", wrong: ["Dal corpo della mamma", "Da un bozzolo", "Da un seme"], visual: "🐧" },
  { q: "Il coccodrillo nasce…", a: "Da un uovo", wrong: ["Dal corpo della mamma", "Da un bozzolo", "Da un seme"], visual: "🐊" },
  { q: "Dove depone le uova la farfalla?", a: "Sulle foglie", wrong: ["Nel nido", "Nell'alveare", "Nella sabbia del mare"], visual: "🦋" },
  { q: "Il pipistrello nasce…", a: "Dal corpo della mamma", wrong: ["Da un uovo", "Da un bozzolo", "Da una pigna"], visual: "🦇" },
  { q: "Quale di questi animali è oviparo?", a: "La trota", wrong: ["Il gatto", "Il cavallo", "Il delfino"] },
  { q: "Quale di questi animali è viviparo?", a: "La balena", wrong: ["La gallina", "La tartaruga", "La rana"] },
  { q: "Quale parte dell'uovo nutre il pulcino mentre cresce?", a: "Il tuorlo", wrong: ["Il latte", "Il miele", "Il nettare"] },
  { q: "Come si chiama l'uscita del piccolo dall'uovo?", a: "Schiusa", wrong: ["Semina", "Muta", "Fioritura"], visual: "🐣" },
  { q: "Dove porta il suo piccolo la mamma canguro?", a: "Nel marsupio", wrong: ["Sulla coda", "Nel nido", "In bocca"], visual: "🦘" },
  { q: "Chi nasce da uova deposte nell'acqua e si chiama girino?", a: "La rana", wrong: ["La lucertola", "La tartaruga", "Il pulcino"] },
];
const g2NasciteCestini: Sorted[] = [
  ["🐔 gallina", 0], ["🐢 tartaruga", 0], ["🐊 coccodrillo", 0], ["🐸 rana", 0], ["trota", 0], ["🦋 farfalla", 0], ["🐝 ape", 0], ["🐧 pinguino", 0], ["🦅 aquila", 0], ["🐜 formica", 0],
  ["🐕 cane", 1], ["🐈 gatto", 1], ["🐄 mucca", 1], ["🐎 cavallo", 1], ["🐬 delfino", 1], ["🐳 balena", 1], ["🦇 pipistrello", 1], ["🐘 elefante", 1], ["🐒 scimmia", 1], ["🦁 leone", 1],
];
const g2CuccioliCoppie: Pair[] = [
  ["mucca", "vitello"], ["cavallo", "puledro"], ["pecora", "agnello"], ["gallina", "pulcino"], ["rana", "girino"], ["capra", "capretto"],
  ["cervo", "cerbiatto"], ["farfalla", "bruco"], ["lupo", "lupacchiotto"], ["anatra", "anatroccolo"], ["maiale", "maialino"], ["gatto", "gattino"],
];

// Letargo e migrazione
const g2LetargoQuiz: Q[] = [
  { q: "Che cos'è il letargo?", a: "Un lungo sonno invernale", wrong: ["Un viaggio verso il caldo", "Il cambio del pelo", "La costruzione del nido"] },
  { q: "Che cos'è la migrazione?", a: "Un viaggio verso luoghi più adatti", wrong: ["Un lungo sonno invernale", "Il cambio delle piume", "La caccia di notte"] },
  { q: "Perché alcuni animali vanno in letargo?", a: "D'inverno c'è poco cibo e fa freddo", wrong: ["Perché d'estate fa troppo caldo", "Perché hanno paura del buio", "Perché sono malati"] },
  { q: "Che cosa fanno molti animali prima del letargo?", a: "Mangiano molto e ingrassano", wrong: ["Smettono di mangiare per mesi", "Volano verso sud", "Cambiano colore"] },
  { q: "Quando tornano le rondini in Italia?", a: "In primavera", wrong: ["In autunno", "In inverno", "A dicembre"], visual: "🐦" },
  { q: "Quando partono le rondini dall'Italia?", a: "All'inizio dell'autunno", wrong: ["In primavera", "In pieno inverno", "A marzo"] },
  { q: "Dove vanno le rondini quando da noi arriva il freddo?", a: "In Africa", wrong: ["Al Polo Nord", "In cima alle montagne", "In fondo al mare"] },
  { q: "Quale animale va in letargo?", a: "Il ghiro", wrong: ["La rondine", "Il lupo", "La volpe"] },
  { q: "Quale animale migra?", a: "La cicogna", wrong: ["Il riccio", "La marmotta", "Il ghiro"] },
  { q: "Dove passa l'inverno la marmotta?", a: "Nella tana sotto terra", wrong: ["In Africa", "Su un ramo", "In un nido sul tetto"] },
  { q: "Che cosa succede al cuore di un animale in letargo?", a: "Batte più lentamente", wrong: ["Batte più veloce", "Si ferma del tutto", "Cambia posto"] },
  { q: "Come si chiama un gruppo di uccelli che volano insieme?", a: "Stormo", wrong: ["Branco", "Sciame", "Gregge"] },
  { q: "Che cosa fa la volpe d'inverno?", a: "Resta sveglia e cerca cibo", wrong: ["Va in letargo", "Migra in Africa", "Vola verso sud"], visual: "🦊" },
  { q: "Che cosa fa lo scoiattolo in autunno?", a: "Fa provviste di cibo", wrong: ["Migra in Africa", "Cambia le piume", "Depone le uova"], visual: "🐿️" },
  { q: "Come diventa il pelo di molti animali in inverno?", a: "Più folto", wrong: ["Più corto", "Verde", "Cade tutto"] },
  { q: "Quale pesce risale i fiumi per deporre le uova?", a: "Il salmone", wrong: ["Lo squalo", "Il tonno", "La sogliola"] },
  { q: "Quando si svegliano gli animali dal letargo?", a: "In primavera", wrong: ["In autunno", "A dicembre", "A gennaio"], visual: "🌸" },
  { q: "Come dorme il pipistrello in letargo?", a: "Appeso a testa in giù", wrong: ["In un nido sugli alberi", "Sotto la sabbia", "Nell'acqua dello stagno"], visual: "🦇" },
  { q: "Dove passa l'inverno la rana?", a: "Nel fango, in letargo", wrong: ["In Africa", "Su un albero", "In un nido"] },
  { q: "Perché gli uccelli migratori partono?", a: "Per trovare cibo e clima mite", wrong: ["Per fare una gara", "Perché si sono persi", "Per cambiare le piume"] },
];
const g2LetargoCestini: Sorted[] = [
  ["🐻 orso", 0], ["🦔 riccio", 0], ["ghiro", 0], ["marmotta", 0], ["🐢 tartaruga di terra", 0], ["🦇 pipistrello", 0], ["🐸 rana", 0], ["🐌 chiocciola", 0], ["vipera", 0],
  ["rondine", 1], ["cicogna", 1], ["oca selvatica", 1], ["gru", 1], ["🐋 balena", 1], ["salmone", 1], ["gnu", 1], ["cuculo", 1], ["🦋 farfalla monarca", 1],
];

// L'acqua e i suoi stati
const g2AcquaQuiz: Q[] = [
  { q: "Quali sono i tre stati dell'acqua?", a: "Solido, liquido e gassoso", wrong: ["Caldo, freddo e tiepido", "Dolce, salato e amaro", "Pioggia, neve e vento"] },
  { q: "Com'è l'acqua allo stato solido?", a: "Ghiaccio", wrong: ["Vapore", "Pioggia", "Rugiada"], visual: "🧊" },
  { q: "Com'è l'acqua allo stato gassoso?", a: "Vapore acqueo", wrong: ["Ghiaccio", "Neve", "Grandine"] },
  { q: "A quale temperatura l'acqua diventa ghiaccio?", a: "0 °C", wrong: ["100 °C", "50 °C", "20 °C"], visual: "🌡️" },
  { q: "A quale temperatura bolle l'acqua, al livello del mare?", a: "100 °C", wrong: ["0 °C", "10 °C", "37 °C"] },
  { q: "Come si chiama il passaggio da ghiaccio ad acqua?", a: "Fusione", wrong: ["Evaporazione", "Solidificazione", "Condensazione"] },
  { q: "Come si chiama il passaggio da acqua a ghiaccio?", a: "Solidificazione", wrong: ["Fusione", "Evaporazione", "Condensazione"] },
  { q: "Come si chiama il passaggio da acqua a vapore?", a: "Evaporazione", wrong: ["Fusione", "Solidificazione", "Condensazione"] },
  { q: "Come si chiama il passaggio da vapore a goccioline?", a: "Condensazione", wrong: ["Fusione", "Evaporazione", "Solidificazione"] },
  { q: "Che cosa fa evaporare l'acqua del mare?", a: "Il calore del Sole", wrong: ["Il freddo della notte", "Il sale", "Le onde"], visual: "☀️" },
  { q: "Di che cosa sono fatte le nuvole?", a: "Di goccioline d'acqua", wrong: ["Di fumo", "Di cotone", "Di polvere bianca"], visual: "☁️" },
  { q: "Che cosa cade dalle nuvole quando fa molto freddo?", a: "La neve", wrong: ["La rugiada", "Il vapore", "La nebbia"] },
  { q: "Che cosa succede a una pozzanghera al sole?", a: "Evapora", wrong: ["Si congela", "Diventa più grande", "Diventa salata"] },
  { q: "Che cosa succede all'acqua nel congelatore?", a: "Diventa ghiaccio", wrong: ["Evapora", "Bolle", "Sparisce"] },
  { q: "Che cosa si forma sullo specchio dopo una doccia calda?", a: "Goccioline d'acqua", wrong: ["Ghiaccio", "Polvere", "Fumo"] },
  { q: "Com'è l'acqua pulita?", a: "Incolore, inodore e insapore", wrong: ["Bianca e dolce", "Azzurra e salata", "Verde e profumata"] },
  { q: "Che forma ha l'acqua liquida?", a: "Quella del recipiente", wrong: ["Sempre rotonda", "Sempre quadrata", "Una forma tutta sua"] },
  { q: "Che cos'è la grandine?", a: "Chicchi di ghiaccio", wrong: ["Gocce di pioggia calda", "Fiocchi di neve morbida", "Vapore"] },
  { q: "Che cosa sono le goccioline sull'erba nelle mattine fresche?", a: "Rugiada", wrong: ["Grandine", "Vapore", "Neve"] },
  { q: "D'inverno, al mattino, l'erba è bianca di ghiaccio: è la…", a: "Brina", wrong: ["Rugiada", "Nebbia", "Pioggia"] },
  { q: "L'acqua dei mari è…", a: "Salata", wrong: ["Dolce", "Frizzante", "Amara"], visual: "🌊" },
  { q: "L'acqua dei fiumi è…", a: "Dolce", wrong: ["Salata", "Gassata", "Amara"] },
  { q: "Perché l'acqua è preziosa?", a: "Serve a tutti gli esseri viventi", wrong: ["Perché nel mare è rara", "Perché costa come l'oro", "Perché non finisce mai"] },
  { q: "Come possiamo risparmiare acqua?", a: "Chiudo il rubinetto se non serve", wrong: ["Lascio scorrere l'acqua", "Faccio il bagno ogni ora", "Annaffio quando piove"], visual: "🚰" },
];
const g2AcquaOrdine: Seq[] = [
  { prompt: "Il ciclo dell'acqua", tokens: ["evaporazione", "condensazione", "pioggia", "ritorno al mare"] },
  { prompt: "Il viaggio di una goccia", tokens: ["mare", "vapore", "nuvola", "pioggia", "fiume"] },
  { prompt: "Scaldo il ghiaccio: che cosa diventa?", tokens: ["ghiaccio", "acqua", "vapore"] },
  { prompt: "Raffreddo il vapore: che cosa diventa?", tokens: ["vapore", "acqua", "ghiaccio"] },
  { prompt: "Dalla montagna al mare", tokens: ["neve", "ruscello", "fiume", "mare"] },
  { prompt: "Dal più freddo al più caldo", tokens: ["ghiaccio", "acqua fredda", "acqua tiepida", "acqua bollente"] },
  { prompt: "L'acqua arriva a casa", tokens: ["sorgente", "acquedotto", "tubature", "rubinetto"] },
];

// Solidi, liquidi e gas
const g2StatiQuiz: Q[] = [
  { q: "Un solido ha…", a: "Una forma propria", wrong: ["La forma del recipiente", "Nessuna forma", "Sempre forma rotonda"] },
  { q: "Un liquido prende la forma…", a: "Del recipiente che lo contiene", wrong: ["Di una palla", "Che aveva prima", "Di un cubo"] },
  { q: "Un gas…", a: "Occupa tutto lo spazio che trova", wrong: ["Ha una forma propria", "Sta sempre sul fondo", "Si può tenere in mano"] },
  { q: "Il latte è…", a: "Un liquido", wrong: ["Un solido", "Un gas", "Una polvere"], visual: "🥛" },
  { q: "L'aria è…", a: "Un miscuglio di gas", wrong: ["Un liquido", "Un solido", "Niente"] },
  { q: "Il sasso è…", a: "Un solido", wrong: ["Un liquido", "Un gas", "Un vapore"] },
  { q: "La sabbia è fatta di…", a: "Tanti piccoli solidi", wrong: ["Un liquido", "Un gas", "Acqua secca"] },
  { q: "Che cosa c'è dentro un palloncino gonfio?", a: "Un gas", wrong: ["Un liquido", "Un solido", "Niente"], visual: "🎈" },
  { q: "Che cosa c'è dentro un bicchiere «vuoto»?", a: "Aria", wrong: ["Niente", "Acqua invisibile", "Vapore bollente"] },
  { q: "Verso l'acqua dal bicchiere alla ciotola: che cosa cambia?", a: "La forma", wrong: ["Il sapore", "La quantità", "Il colore"] },
  { q: "Che cosa succede al cioccolato vicino al fuoco?", a: "Fonde: diventa liquido", wrong: ["Diventa un gas", "Diventa più duro", "Non cambia"], visual: "🍫" },
  { q: "Quale di questi è un liquido?", a: "L'olio", wrong: ["Il sale", "Il legno", "Il vetro"] },
  { q: "Quale di questi è un solido?", a: "Il ferro", wrong: ["L'aceto", "Il vapore", "L'aria"] },
  { q: "Quale di questi è un gas?", a: "L'ossigeno", wrong: ["Il miele", "La sabbia", "Il ghiaccio"] },
  { q: "I gas si vedono sempre?", a: "No, spesso sono invisibili", wrong: ["Sì, sono sempre colorati", "Sì, sono sempre bianchi", "Sì, sono sempre grigi"] },
  { q: "Che cos'è il vento?", a: "Aria che si muove", wrong: ["Acqua che vola", "Fumo freddo", "Luce che soffia"], visual: "🌬️" },
  { q: "Il miele scorre lentamente: è…", a: "Un liquido denso", wrong: ["Un solido", "Un gas", "Una polvere"], visual: "🍯" },
  { q: "Il ghiaccio è acqua allo stato…", a: "Solido", wrong: ["Liquido", "Gassoso", "Vaporoso"] },
  { q: "Il vapore è acqua allo stato…", a: "Gassoso", wrong: ["Solido", "Liquido", "Ghiacciato"] },
  { q: "Che cosa si può versare da una brocca?", a: "Un liquido", wrong: ["Un mattone", "Un sasso grande", "Una sedia"] },
];
const g2StatiCestini: Sorted[] = [
  ["🧱 mattone", 0], ["sasso", 0], ["🪑 sedia", 0], ["🧊 ghiaccio", 0], ["✏️ matita", 0], ["🔑 chiave", 0], ["moneta", 0], ["📖 libro", 0],
  ["💧 acqua", 1], ["🥛 latte", 1], ["olio", 1], ["succo di frutta", 1], ["🍯 miele", 1], ["aceto", 1], ["🌧️ pioggia", 1], ["inchiostro", 1],
  ["aria", 2], ["vapore acqueo", 2], ["ossigeno", 2], ["elio dei palloncini", 2], ["metano dei fornelli", 2], ["anidride carbonica", 2],
];

// Le proprietà dei materiali
const g2MaterialiQuiz: Q[] = [
  { q: "Un materiale che lascia passare la luce è…", a: "Trasparente", wrong: ["Opaco", "Ruvido", "Elastico"] },
  { q: "Un materiale che NON lascia passare la luce è…", a: "Opaco", wrong: ["Trasparente", "Liquido", "Fragile"] },
  { q: "Un materiale che si rompe facilmente è…", a: "Fragile", wrong: ["Elastico", "Resistente", "Impermeabile"] },
  { q: "Un materiale che si allunga e poi torna come prima è…", a: "Elastico", wrong: ["Rigido", "Fragile", "Opaco"] },
  { q: "Un materiale che non lascia passare l'acqua è…", a: "Impermeabile", wrong: ["Assorbente", "Trasparente", "Fragile"] },
  { q: "Un materiale che non si piega è…", a: "Rigido", wrong: ["Flessibile", "Elastico", "Morbido"] },
  { q: "Il vetro della finestra è…", a: "Trasparente e fragile", wrong: ["Opaco ed elastico", "Morbido e ruvido", "Assorbente"] },
  { q: "La spugna è…", a: "Assorbente", wrong: ["Impermeabile", "Rigida", "Fragile"], visual: "🧽" },
  { q: "Il sasso è…", a: "Duro", wrong: ["Morbido", "Elastico", "Assorbente"] },
  { q: "Il cuscino è…", a: "Morbido", wrong: ["Duro", "Fragile", "Trasparente"] },
  { q: "La carta vetrata, al tatto, è…", a: "Ruvida", wrong: ["Liscia", "Morbida", "Viscida"] },
  { q: "Lo specchio, al tatto, è…", a: "Liscio", wrong: ["Ruvido", "Peloso", "Spugnoso"] },
  { q: "Quale materiale è impermeabile?", a: "La plastica", wrong: ["La carta", "Il cotone", "La spugna"] },
  { q: "Quale materiale assorbe l'acqua?", a: "Il cotone", wrong: ["Il vetro", "Il ferro", "La plastica"] },
  { q: "Quale materiale è attirato dalla calamita?", a: "Il ferro", wrong: ["Il legno", "Il vetro", "La plastica"], visual: "🧲" },
  { q: "Di che cosa è fatto l'ombrello per non farci bagnare?", a: "Di tela impermeabile", wrong: ["Di carta", "Di spugna", "Di lana"], visual: "☂️" },
  { q: "Perché le pentole sono di metallo?", a: "Resiste al fuoco e scalda bene", wrong: ["Perché è morbido", "Perché è trasparente", "Perché assorbe l'acqua"] },
  { q: "Perché le finestre sono di vetro?", a: "Perché lascia passare la luce", wrong: ["Perché è elastico", "Perché è morbido", "Perché galleggia"] },
  { q: "Che cosa fa un tappo di sughero nell'acqua?", a: "Galleggia", wrong: ["Affonda", "Si scioglie", "Evapora"] },
  { q: "Che cosa fa un sasso nell'acqua?", a: "Affonda", wrong: ["Galleggia", "Si scioglie", "Rimbalza"] },
  { q: "Che cosa fa lo zucchero nell'acqua?", a: "Si scioglie", wrong: ["Galleggia per sempre", "Diventa un sasso", "Evapora subito"] },
  { q: "Quale materiale è naturale?", a: "La lana", wrong: ["La plastica", "Il vetro", "Il nylon"], visual: "🐑" },
  { q: "Quale materiale è costruito dall'uomo?", a: "La plastica", wrong: ["Il legno", "La lana", "La pietra"] },
  { q: "Quale materiale è elastico?", a: "La gomma", wrong: ["Il vetro", "Il marmo", "Il ferro"] },
];
const g2MaterialiCestini: Sorted[] = [
  ["tappo di sughero", 0], ["pallina da ping-pong", 0], ["foglia", 0], ["barchetta di carta", 0], ["pezzo di legno", 0], ["paperella di gomma", 0], ["cubetto di ghiaccio", 0], ["piuma", 0],
  ["sasso", 1], ["chiodo", 1], ["moneta", 1], ["🔑 chiave", 1], ["biglia di vetro", 1], ["cucchiaio d'acciaio", 1], ["bullone", 1], ["⚓ àncora", 1],
];

// Il tempo atmosferico
const g2MeteoQuiz: Q[] = [
  { q: "Con quale strumento misuriamo la temperatura?", a: "Il termometro", wrong: ["Il righello", "La bilancia", "L'orologio"], visual: "🌡️" },
  { q: "Con quale strumento misuriamo la pioggia caduta?", a: "Il pluviometro", wrong: ["Il termometro", "La bussola", "Il metro"] },
  { q: "Che cosa indica la direzione del vento?", a: "La banderuola", wrong: ["Il termometro", "Il pluviometro", "La clessidra"] },
  { q: "Che cosa vediamo durante un temporale, prima del tuono?", a: "Il lampo", wrong: ["L'arcobaleno", "La brina", "La nebbia"], visual: "⚡" },
  { q: "Che cosa sentiamo dopo il lampo?", a: "Il tuono", wrong: ["Il vento", "La grandine", "L'eco"] },
  { q: "Quando può apparire l'arcobaleno?", a: "Quando c'è sole e pioggia insieme", wrong: ["Solo di notte", "Quando nevica", "Quando c'è nebbia fitta"], visual: "🌈" },
  { q: "Quanti colori contiamo nell'arcobaleno?", a: "7", wrong: ["3", "5", "10"] },
  { q: "Che cos'è la nebbia?", a: "Una nuvola vicina al suolo", wrong: ["Fumo dei camini", "Polvere bianca", "Neve leggera"], visual: "🌫️" },
  { q: "Da dove cade la pioggia?", a: "Dalle nuvole", wrong: ["Dalle stelle", "Dal Sole", "Dalla Luna"], visual: "🌧️" },
  { q: "Quando nevica?", a: "Quando fa molto freddo", wrong: ["Quando fa molto caldo", "Solo d'estate", "Solo se c'è il sole"] },
  { q: "Che tempo fa se il cielo è senza nuvole?", a: "Sereno", wrong: ["Nuvoloso", "Piovoso", "Nebbioso"] },
  { q: "Che tempo fa se il cielo è tutto grigio ma non piove?", a: "Nuvoloso", wrong: ["Sereno", "Stellato", "Piovoso"] },
  { q: "In quale stagione le giornate sono più corte?", a: "In inverno", wrong: ["In estate", "In primavera", "A giugno"] },
  { q: "In quale stagione le giornate sono più lunghe?", a: "In estate", wrong: ["In inverno", "In autunno", "A dicembre"] },
  { q: "In che cosa si misura la temperatura dell'aria?", a: "In gradi", wrong: ["In metri", "In litri", "In chili"] },
  { q: "Fuori ci sono 0 gradi: che cosa vuol dire?", a: "Fa molto freddo: l'acqua gela", wrong: ["Fa molto caldo", "Non c'è aria", "Sta per piovere"] },
  { q: "Chi studia e prevede il tempo?", a: "Il meteorologo", wrong: ["L'astronauta", "Il geologo", "Il botanico"] },
  { q: "Che cosa cade a chicchi di ghiaccio durante certi temporali?", a: "La grandine", wrong: ["La brina", "La rugiada", "La nebbia"] },
  { q: "Che cosa indossiamo quando piove?", a: "Impermeabile e stivali", wrong: ["Costume e ciabatte", "Canottiera e sandali", "Occhiali da sole"], visual: "☔" },
  { q: "Quali stagioni arrivano, in ordine, dopo l'estate?", a: "Autunno, inverno, primavera", wrong: ["Inverno, autunno, primavera", "Primavera, inverno, autunno", "Autunno, primavera, inverno"] },
  { q: "Che cos'è un temporale?", a: "Pioggia forte con lampi e tuoni", wrong: ["Neve leggera", "Un giorno di sole", "Nebbia del mattino"], visual: "⛈️" },
  { q: "In quale stagione, da noi, fa più caldo?", a: "In estate", wrong: ["In inverno", "In autunno", "A gennaio"] },
];
const g2MeteoCoppie: Pair[] = [
  ["☀️", "sereno"], ["☁️", "nuvoloso"], ["🌧️", "pioggia"], ["⛈️", "temporale"], ["❄️", "neve"],
  ["🌫️", "nebbia"], ["💨", "vento"], ["🌈", "arcobaleno"], ["⚡", "fulmine"], ["🌡️", "temperatura"],
];

// I sensi e i loro organi
const g2SensiQuiz: Q[] = [
  { q: "Quale organo ci permette di vedere?", a: "L'occhio", wrong: ["L'orecchio", "Il naso", "La lingua"], visual: "👁️" },
  { q: "Quale senso ha come organo la lingua?", a: "Il gusto", wrong: ["Il tatto", "L'udito", "La vista"] },
  { q: "Quale senso ha come organo la pelle?", a: "Il tatto", wrong: ["Il gusto", "L'udito", "L'olfatto"] },
  { q: "Quale senso ha come organo il naso?", a: "L'olfatto", wrong: ["Il gusto", "L'udito", "La vista"] },
  { q: "Quale senso ha come organo l'orecchio?", a: "L'udito", wrong: ["L'olfatto", "Il tatto", "La vista"] },
  { q: "Quali sapori riconosce la lingua?", a: "Dolce, salato, amaro e aspro", wrong: ["Liscio, ruvido, duro e molle", "Forte, piano, acuto e grave", "Rosso, giallo, verde e blu"] },
  { q: "Come si chiamano i puntini della lingua che sentono i sapori?", a: "Papille gustative", wrong: ["Pupille", "Narici", "Timpani"], visual: "👅" },
  { q: "Come si chiama il foro nero al centro dell'occhio?", a: "Pupilla", wrong: ["Papilla", "Narice", "Palpebra"] },
  { q: "Qual è la parte colorata dell'occhio?", a: "L'iride", wrong: ["La pupilla", "La palpebra", "Il ciglio"] },
  { q: "Che cosa protegge gli occhi da polvere e sudore?", a: "Ciglia e sopracciglia", wrong: ["Le narici", "Le guance", "I lobi"] },
  { q: "Come si chiamano i due fori del naso?", a: "Narici", wrong: ["Pupille", "Timpani", "Papille"], visual: "👃" },
  { q: "Quale parte dell'orecchio vibra con i suoni?", a: "Il timpano", wrong: ["La pupilla", "La narice", "L'iride"], visual: "👂" },
  { q: "Che cosa porta al cervello i messaggi dei sensi?", a: "I nervi", wrong: ["Le ossa", "I capelli", "Le unghie"] },
  { q: "Chi «capisce» quello che vediamo e sentiamo?", a: "Il cervello", wrong: ["Il cuore", "Lo stomaco", "I polmoni"], visual: "🧠" },
  { q: "Perché non dobbiamo guardare direttamente il Sole?", a: "Può rovinare gli occhi", wrong: ["Perché si spegne", "Perché diventa buio", "Perché fa venire sonno"] },
  { q: "Perché non si ascolta la musica a volume altissimo?", a: "Può danneggiare l'udito", wrong: ["Rovina la vista", "Fa cadere i capelli", "Consuma l'aria"] },
  { q: "Dove la pelle è più sensibile al tatto?", a: "Sui polpastrelli delle dita", wrong: ["Sul gomito", "Sul tallone", "Sulla schiena"] },
  { q: "Con il raffreddore sentiamo meno…", a: "Odori e sapori", wrong: ["I colori", "I suoni forti", "Il caldo e il freddo"] },
  { q: "Con quale senso riconosciamo una voce amica al buio?", a: "L'udito", wrong: ["La vista", "Il gusto", "L'olfatto"] },
  { q: "Con quale senso capiamo che un oggetto scotta?", a: "Il tatto", wrong: ["La vista", "L'udito", "L'olfatto"] },
  { q: "Che cosa fanno le palpebre?", a: "Proteggono e bagnano l'occhio", wrong: ["Sentono i sapori", "Sentono i suoni", "Sentono gli odori"] },
  { q: "Con quale senso sentiamo il profumo del pane caldo?", a: "L'olfatto", wrong: ["L'udito", "Il tatto", "La vista"], visual: "🍞" },
];
const g2SensiCestini: Sorted[] = [
  ["dolce", 0], ["salato", 0], ["amaro", 0], ["aspro", 0], ["insipido", 0], ["saporito", 0],
  ["profumato", 1], ["puzzolente", 1], ["odore di fumo", 1], ["aroma di caffè", 1], ["profumo di rosa", 1], ["odore di pioggia", 1],
  ["liscio", 2], ["ruvido", 2], ["morbido", 2], ["duro", 2], ["appiccicoso", 2], ["gelido", 2],
];

// Mangiare sano e igiene
const g2SaluteQuiz: Q[] = [
  { q: "Quando ci laviamo i denti?", a: "Dopo i pasti", wrong: ["Solo la domenica", "Prima delle caramelle", "Mai"], visual: "🦷" },
  { q: "Quando dobbiamo lavarci le mani?", a: "Prima di mangiare e dopo il bagno", wrong: ["Solo quando sono nere", "Una volta alla settimana", "Solo d'estate"] },
  { q: "Con che cosa ci laviamo bene le mani?", a: "Con acqua e sapone", wrong: ["Solo con l'aria", "Con la sabbia", "Con il succo"], visual: "🧼" },
  { q: "Qual è il primo pasto della giornata?", a: "La colazione", wrong: ["La cena", "La merenda", "Il pranzo"] },
  { q: "Che cosa è meglio bere quando abbiamo sete?", a: "L'acqua", wrong: ["Le bibite gassate", "Lo sciroppo", "Il caffè"], visual: "💧" },
  { q: "Quante porzioni di frutta e verdura è bene mangiare al giorno?", a: "5", wrong: ["1", "2", "Nessuna"] },
  { q: "Che cosa possono fare troppi dolci ai denti?", a: "Far venire la carie", wrong: ["Renderli più forti", "Farli crescere", "Farli diventare d'oro"], visual: "🍬" },
  { q: "Chi cura i denti?", a: "Il dentista", wrong: ["Il vigile", "Il fornaio", "Il pilota"] },
  { q: "Come si chiama il medico dei bambini?", a: "Pediatra", wrong: ["Veterinario", "Meccanico", "Geologo"] },
  { q: "Quante ore circa ha bisogno di dormire un bambino?", a: "Circa 10", wrong: ["Circa 4", "Circa 2", "Circa 20"], visual: "😴" },
  { q: "Perché fa bene giocare e fare sport?", a: "Mantiene il corpo sano e forte", wrong: ["Fa cadere i denti", "Fa venire il raffreddore", "Rende deboli le ossa"] },
  { q: "Che cosa ci danno soprattutto pane, pasta e riso?", a: "Energia", wrong: ["Sonno", "Sete", "Freddo"], visual: "🍞" },
  { q: "Di che cosa sono ricche frutta e verdura?", a: "Di vitamine", wrong: ["Di grassi", "Di sale", "Di caffeina"] },
  { q: "Quale alimento è ricco di calcio per ossa e denti?", a: "Il latte", wrong: ["Le caramelle", "Le patatine", "L'aranciata"], visual: "🥛" },
  { q: "Quale di questi alimenti viene da una pianta?", a: "La mela", wrong: ["L'uovo", "Il latte", "Il prosciutto"] },
  { q: "Quale di questi alimenti viene da un animale?", a: "L'uovo", wrong: ["Il pane", "L'insalata", "Il riso"] },
  { q: "Che cosa usiamo quando starnutiamo?", a: "Un fazzoletto o il gomito", wrong: ["Le mani del compagno", "La tovaglia", "Il quaderno"] },
  { q: "Che cosa si fa prima di mangiare una mela con la buccia?", a: "Si lava", wrong: ["Si scalda al sole", "Si mette in tasca", "Si fa cadere a terra"], visual: "🍎" },
  { q: "Quale merenda è più sana?", a: "Un frutto", wrong: ["Un sacchetto di patatine", "Tre merendine", "Una bibita zuccherata"] },
  { q: "Perché ci laviamo?", a: "Per togliere sporco e microbi", wrong: ["Per diventare più alti", "Per non dormire", "Per avere fame"] },
  { q: "Quali sono i tre pasti principali?", a: "Colazione, pranzo e cena", wrong: ["Merenda, spuntino e dolce", "Pranzo, merenda e gelato", "Colazione, merenda e spuntino"] },
  { q: "Chi produce il miele?", a: "Le api", wrong: ["Le mucche", "Le galline", "Le pecore"], visual: "🍯" },
];
const g2SaluteCestini: Sorted[] = [
  ["🍎 mela", 0], ["🥕 carote", 0], ["💧 acqua", 0], ["🍞 pane", 0], ["🥗 insalata", 0], ["🍌 banana", 0], ["🥦 broccoli", 0], ["🍊 arancia", 0],
  ["🍬 caramelle", 1], ["🍟 patatine fritte", 1], ["🥤 bibita zuccherata", 1], ["🍰 torta alla panna", 1], ["🍩 ciambella", 1], ["🍭 lecca-lecca", 1], ["🍫 cioccolata", 1], ["🍦 gelato", 1],
];

// La raccolta differenziata
const g2RifiutiQuiz: Q[] = [
  { q: "Dove buttiamo una bottiglia di vetro?", a: "Nel vetro", wrong: ["Nella carta", "Nell'umido", "Nella plastica"] },
  { q: "Dove buttiamo la buccia della banana?", a: "Nell'umido", wrong: ["Nella carta", "Nel vetro", "Nella plastica"], visual: "🍌" },
  { q: "Dove buttiamo un giornale vecchio?", a: "Nella carta", wrong: ["Nell'umido", "Nel vetro", "Nella plastica"], visual: "📰" },
  { q: "Dove buttiamo una bottiglia di plastica vuota?", a: "Nella plastica", wrong: ["Nella carta", "Nell'umido", "Nel vetro"] },
  { q: "Dove buttiamo il barattolo di vetro della marmellata?", a: "Nel vetro", wrong: ["Nella carta", "Nell'umido", "Nella plastica"] },
  { q: "Dove portiamo le pile scariche?", a: "Negli appositi contenitori", wrong: ["Nell'umido", "Nella carta", "Nel prato"], visual: "🔋" },
  { q: "Dove portiamo le medicine scadute?", a: "Nei contenitori in farmacia", wrong: ["Nel lavandino", "Nell'umido", "Nella carta"] },
  { q: "Che cosa vuol dire riciclare?", a: "Trasformare i rifiuti in cose nuove", wrong: ["Buttare tutto insieme", "Bruciare i rifiuti in giardino", "Nascondere i rifiuti"], visual: "♻️" },
  { q: "Che cosa si ottiene dai rifiuti umidi?", a: "Il compost per le piante", wrong: ["Bottiglie nuove", "Fogli di carta", "Lattine"] },
  { q: "Che cosa si ottiene riciclando la carta?", a: "Carta nuova", wrong: ["Vetro", "Plastica", "Compost"] },
  { q: "Quante volte si può riciclare il vetro?", a: "Tantissime volte", wrong: ["Mai", "Una volta sola", "Due volte"] },
  { q: "Che cosa vuol dire riutilizzare?", a: "Usare ancora un oggetto", wrong: ["Buttarlo subito", "Romperlo", "Bruciarlo"] },
  { q: "Qual è il modo migliore per avere meno rifiuti?", a: "Sprecare meno e riusare", wrong: ["Comprare più cose", "Buttare tutto per strada", "Usare tutto una volta sola"] },
  { q: "Che cosa portiamo per fare la spesa senza sprechi?", a: "Una borsa di stoffa", wrong: ["Tanti sacchetti nuovi", "Fogli di giornale bagnati", "Sacchetti da buttare subito"] },
  { q: "Che cosa NON si deve mai fare con i rifiuti?", a: "Abbandonarli nell'ambiente", wrong: ["Separarli", "Riciclarli", "Portarli all'isola ecologica"] },
  { q: "Dove buttiamo le foglie avanzate dell'insalata?", a: "Nell'umido", wrong: ["Nella carta", "Nel vetro", "Nella plastica"], visual: "🥬" },
  { q: "Dove buttiamo la scatola di cartone delle scarpe?", a: "Nella carta", wrong: ["Nell'umido", "Nel vetro", "Nella plastica"], visual: "📦" },
  { q: "Che cosa indica il simbolo con tre frecce in cerchio?", a: "Che il materiale si può riciclare", wrong: ["Che è pericoloso", "Che è vietato toccarlo", "Che si può mangiare"], visual: "♻️" },
  { q: "Da che cosa si ricava la plastica?", a: "Dal petrolio", wrong: ["Dal legno", "Dalla sabbia", "Dalla lana"] },
  { q: "Quanto resta nell'ambiente una bottiglia di plastica?", a: "Centinaia di anni", wrong: ["Un giorno", "Una settimana", "Un mese"] },
];
const g2RifiutiCestini: Sorted[] = [
  ["📰 giornale", 0], ["📦 scatola di cartone", 0], ["quaderno vecchio", 0], ["sacchetto di carta", 0], ["rivista", 0], ["foglio da disegno", 0], ["scatola dei cereali", 0],
  ["bottiglia di plastica", 1], ["flacone del sapone", 1], ["vasetto dello yogurt", 1], ["sacchetto di plastica", 1], ["vaschetta di plastica", 1], ["tappo di plastica", 1],
  ["🍌 buccia di banana", 2], ["🍎 torsolo di mela", 2], ["avanzi di cibo", 2], ["gusci d'uovo", 2], ["bustina del tè", 2], ["fondi di caffè", 2], ["lische di pesce", 2],
];

const seconda: Skill[] = [
  skill(
    sci("sci-ciclo-vitale", ["g2"], 1, "🔄", "Il ciclo vitale", "The life cycle"),
    quizBank(g2CicloQuiz),
    sortBank(["Vivente", "Non vivente"], g2CicloCestini, { prompt: { it: "Vivente o non vivente?", en: "Living or non-living?" } }),
    seqBank(g2CicloOrdine, ORDINE),
  ),
  skill(
    sci("sci-piante-funzioni", ["g2"], 2, "🌿", "Piante: parti e funzioni", "Plants: parts and functions"),
    quizBank(g2PianteQuiz),
    sortBank(["Foglie", "Frutto", "Semi"], g2PianteCestini, { prompt: { it: "Quale parte della pianta mangiamo?", en: "Which part of the plant do we eat?" } }),
  ),
  skill(sci("sci-seme-pianta", ["g2"], 2, "🌱", "Dal seme alla pianta", "From seed to plant"), quizBank(g2SemeQuiz), seqBank(g2SemeOrdine, ORDINE)),
  skill(
    sci("sci-alberi-foglie", ["g2"], 3, "🌲", "Sempreverdi e caducifoglie", "Evergreen and deciduous trees"),
    quizBank(g2AlberiQuiz),
    sortBank(["🌲 Sempreverde", "🍂 Foglie caduche"], g2AlberiCestini, { prompt: { it: "Sempreverde o a foglie caduche?", en: "Evergreen or deciduous?" } }),
  ),
  skill(
    sci("sci-mammiferi-uccelli-pesci", ["g2"], 4, "🐬", "Mammiferi, uccelli, pesci", "Mammals, birds, fish"),
    quizBank(g2MupQuiz),
    sortBank(["Mammiferi", "Uccelli", "Pesci"], g2MupCestini, { prompt: { it: "A quale gruppo appartiene?", en: "Which group does it belong to?" } }),
  ),
  skill(
    sci("sci-rettili-anfibi-insetti", ["g2"], 5, "🐸", "Rettili, anfibi, insetti", "Reptiles, amphibians, insects"),
    quizBank(g2RaiQuiz),
    sortBank(["Rettili", "Anfibi", "Insetti"], g2RaiCestini, { prompt: { it: "A quale gruppo appartiene?", en: "Which group does it belong to?" } }),
  ),
  skill(
    sci("sci-erbivori-carnivori", ["g2"], 5, "🦁", "Erbivori e carnivori", "Herbivores and carnivores"),
    quizBank(g2DietaQuiz),
    sortBank(["Erbivoro", "Carnivoro", "Onnivoro"], g2DietaCestini, { prompt: { it: "Erbivoro, carnivoro o onnivoro?", en: "Herbivore, carnivore or omnivore?" } }),
  ),
  skill(
    sci("sci-ovipari-vivipari", ["g2"], 6, "🥚", "Ovipari e vivipari", "Egg-laying and live-bearing"),
    quizBank(g2NasciteQuiz),
    sortBank(["Oviparo", "Viviparo"], g2NasciteCestini, { prompt: { it: "Nasce dall'uovo o dal corpo della mamma?", en: "Born from an egg or from its mother?" } }),
    pairBank(g2CuccioliCoppie),
  ),
  skill(
    sci("sci-letargo-migrazione", ["g2"], 6, "🦔", "Letargo e migrazione", "Hibernation and migration"),
    quizBank(g2LetargoQuiz),
    sortBank(["😴 Va in letargo", "🧭 Migra"], g2LetargoCestini, { prompt: { it: "Va in letargo o migra?", en: "Does it hibernate or migrate?" } }),
  ),
  skill(sci("sci-acqua-stati", ["g2"], 7, "💧", "L'acqua e i suoi stati", "Water and its states"), quizBank(g2AcquaQuiz), seqBank(g2AcquaOrdine, ORDINE)),
  skill(
    sci("sci-solidi-liquidi-gas", ["g2"], 7, "🧊", "Solidi, liquidi e gas", "Solids, liquids and gases"),
    quizBank(g2StatiQuiz),
    sortBank(["Solido", "Liquido", "Gas"], g2StatiCestini, { prompt: { it: "Solido, liquido o gas?", en: "Solid, liquid or gas?" } }),
  ),
  skill(
    sci("sci-materiali-proprieta", ["g2"], 8, "🔍", "Le proprietà dei materiali", "Properties of materials"),
    quizBank(g2MaterialiQuiz),
    sortBank(["Galleggia", "Affonda"], g2MaterialiCestini, { prompt: { it: "Nell'acqua galleggia o affonda?", en: "Does it float or sink?" } }),
  ),
  skill(sci("sci-tempo-atmosferico", ["g2"], 8, "⛅", "Il tempo atmosferico", "The weather"), quizBank(g2MeteoQuiz), pairBank(g2MeteoCoppie)),
  skill(
    sci("sci-sensi-organi", ["g2"], 9, "👂", "I sensi e i loro organi", "The senses and their organs"),
    quizBank(g2SensiQuiz),
    sortBank(["👅 Gusto", "👃 Olfatto", "✋ Tatto"], g2SensiCestini, { prompt: { it: "Con quale senso lo scopri?", en: "Which sense do you use?" } }),
  ),
  skill(
    sci("sci-alimentazione-igiene", ["g2"], 9, "🍎", "Mangiare sano e igiene", "Healthy eating and hygiene"),
    quizBank(g2SaluteQuiz),
    sortBank(["Tutti i giorni", "Ogni tanto"], g2SaluteCestini, { prompt: { it: "Si mangia tutti i giorni o solo ogni tanto?", en: "Every day or only sometimes?" } }),
  ),
  skill(
    sci("sci-raccolta-differenziata", ["g2"], 10, "♻️", "La raccolta differenziata", "Sorting waste"),
    quizBank(g2RifiutiQuiz),
    sortBank(["Carta", "Plastica", "Umido"], g2RifiutiCestini, { prompt: { it: "In quale bidone va?", en: "Which bin does it go in?" } }),
  ),
];

// =============================================================================================
// CLASSE TERZA (g3)
// =============================================================================================

// Il metodo scientifico
const g3MetodoQuiz: Q[] = [
  { q: "Qual è il primo passo del metodo scientifico?", a: "Osservare", wrong: ["Concludere", "Fare l'esperimento", "Scrivere il risultato"] },
  { q: "Che cos'è un'ipotesi?", a: "Una possibile spiegazione", wrong: ["Una risposta sicura", "Uno strumento", "Un risultato già verificato"] },
  { q: "A che cosa serve l'esperimento?", a: "A verificare l'ipotesi", wrong: ["A fare confusione", "A inventare i dati", "A evitare le domande"] },
  { q: "Chi è considerato il padre del metodo scientifico?", a: "Galileo Galilei", wrong: ["Leonardo da Vinci", "Cristoforo Colombo", "Marco Polo"] },
  { q: "Che cosa si fa se l'esperimento smentisce l'ipotesi?", a: "Si formula una nuova ipotesi", wrong: ["Si cambiano i dati", "Si fa finta di niente", "Si smette di studiare"] },
  { q: "Con quale strumento si osservano cose piccolissime?", a: "Il microscopio", wrong: ["Il telescopio", "Il termometro", "La bilancia"], visual: "🔬" },
  { q: "Con quale strumento si osservano stelle e pianeti?", a: "Il telescopio", wrong: ["Il microscopio", "Il termometro", "Il metro"], visual: "🔭" },
  { q: "Con quale strumento si pesa un oggetto?", a: "La bilancia", wrong: ["Il termometro", "Il righello", "Il cronometro"], visual: "⚖️" },
  { q: "Con quale strumento si misura il tempo di una gara?", a: "Il cronometro", wrong: ["La bilancia", "Il termometro", "Il righello"], visual: "⏱️" },
  { q: "Con quale strumento si misura la lunghezza?", a: "Il metro", wrong: ["La bilancia", "Il termometro", "Il cronometro"], visual: "📏" },
  { q: "Con quale strumento si misura la temperatura?", a: "Il termometro", wrong: ["La bilancia", "Il metro", "Il cronometro"], visual: "🌡️" },
  { q: "Con quale strumento si ingrandisce un insetto sul prato?", a: "La lente d'ingrandimento", wrong: ["Il telescopio", "La bussola", "Il cronometro"], visual: "🔍" },
  { q: "Dove si annotano osservazioni e dati?", a: "In tabelle e grafici", wrong: ["Sulla sabbia", "Solo a memoria", "Da nessuna parte"] },
  { q: "Perché un esperimento va ripetuto più volte?", a: "Per essere sicuri del risultato", wrong: ["Per perdere tempo", "Per consumare materiali", "Perché è un gioco"] },
  { q: "Che cosa studia il biologo?", a: "Gli esseri viventi", wrong: ["Le stelle", "Le rocce", "Il tempo atmosferico"] },
  { q: "Che cosa studia l'astronomo?", a: "Stelle e pianeti", wrong: ["Piante e animali", "Rocce e minerali", "Mari e oceani"] },
  { q: "Che cosa studia il geologo?", a: "Rocce e terreni", wrong: ["Gli insetti", "Le stelle", "Le piante"] },
  { q: "Che cosa studia il botanico?", a: "Le piante", wrong: ["Gli animali", "Le stelle", "Le rocce"] },
  { q: "Che cosa studia lo zoologo?", a: "Gli animali", wrong: ["Le piante", "I minerali", "Le nuvole"] },
  { q: "Un'affermazione scientifica deve essere…", a: "Verificata con le prove", wrong: ["Creduta senza prove", "Decisa dal più forte", "Scritta in rima"] },
  { q: "Che cosa si scrive alla fine di un esperimento?", a: "La conclusione", wrong: ["L'ipotesi", "La domanda", "Il titolo"] },
  { q: "Come si chiamano le misure raccolte durante un esperimento?", a: "Dati", wrong: ["Ipotesi", "Leggi", "Opinioni"] },
];
const g3MetodoOrdine: Seq[] = [
  { prompt: "Le fasi del metodo scientifico", tokens: ["osservazione", "domanda", "ipotesi", "esperimento", "conclusione"] },
  { prompt: "Un esperimento, passo dopo passo", tokens: ["preparo", "eseguo", "osservo", "registro i dati", "concludo"] },
  { prompt: "Lo scienziato al lavoro", tokens: ["osservo", "mi chiedo perché", "formulo ipotesi", "verifico"] },
  { prompt: "Galleggia o affonda? L'esperimento", tokens: ["ipotesi", "immergo", "osservo", "conclusione"] },
  { prompt: "Dalla domanda alla risposta", tokens: ["domanda", "ipotesi", "esperimento", "dati", "conclusione"] },
  { prompt: "Se l'ipotesi era sbagliata…", tokens: ["ipotesi errata", "nuova ipotesi", "nuova prova"] },
  { prompt: "Dalla lente al quaderno", tokens: ["osservo", "misuro", "scrivo i dati", "confronto"] },
];

// La materia e i suoi stati
const g3MateriaQuiz: Q[] = [
  { q: "Che cos'è la materia?", a: "Tutto ciò che occupa spazio", wrong: ["Solo ciò che è duro", "Solo ciò che si vede", "Solo ciò che è vivo"] },
  { q: "Di che cosa è fatta la materia?", a: "Di particelle piccolissime", wrong: ["Di sola acqua", "Di luce", "Di niente"] },
  { q: "Come sono le particelle in un solido?", a: "Vicine e ordinate", wrong: ["Lontane e libere", "Sciolte nell'acqua", "Lontanissime e ferme"] },
  { q: "Come sono le particelle in un gas?", a: "Lontane e libere di muoversi", wrong: ["Vicine e ordinate", "Incollate tra loro", "Immobili"] },
  { q: "Come sono le particelle in un liquido?", a: "Vicine, ma scorrono tra loro", wrong: ["Ferme e ordinate", "Lontanissime", "Incollate"] },
  { q: "Quale stato ha forma e volume propri?", a: "Solido", wrong: ["Liquido", "Aeriforme", "Nessuno"] },
  { q: "Quale stato ha volume proprio ma non forma propria?", a: "Liquido", wrong: ["Solido", "Aeriforme", "Nessuno"] },
  { q: "Quale stato non ha né forma né volume propri?", a: "Aeriforme", wrong: ["Solido", "Liquido", "Nessuno"] },
  { q: "La fusione è il passaggio da…", a: "Solido a liquido", wrong: ["Liquido a solido", "Liquido a gas", "Gas a liquido"] },
  { q: "La solidificazione è il passaggio da…", a: "Liquido a solido", wrong: ["Solido a liquido", "Liquido a gas", "Gas a liquido"] },
  { q: "L'evaporazione è il passaggio da…", a: "Liquido a gas", wrong: ["Solido a liquido", "Liquido a solido", "Gas a liquido"] },
  { q: "La condensazione è il passaggio da…", a: "Gas a liquido", wrong: ["Solido a liquido", "Liquido a solido", "Liquido a gas"] },
  { q: "Che cosa provoca i passaggi di stato?", a: "I cambiamenti di temperatura", wrong: ["I cambiamenti di colore", "Il rumore", "Il buio"] },
  { q: "Che cosa succede alla cera di una candela accesa?", a: "Fonde", wrong: ["Solidifica", "Condensa", "Congela"], visual: "🕯️" },
  { q: "Che cosa succede all'acqua dei panni stesi al sole?", a: "Evapora", wrong: ["Solidifica", "Fonde", "Condensa"] },
  { q: "Alito su un vetro freddo: che cosa si forma?", a: "Goccioline: il vapore condensa", wrong: ["Ghiaccio: il vapore fonde", "Polvere", "Fumo"] },
  { q: "Un gas è comprimibile: che cosa vuol dire?", a: "Si può schiacciare in meno spazio", wrong: ["Si può tagliare", "Si può piegare", "Si può versare nel bicchiere"] },
  { q: "Che cosa indica il volume di un oggetto?", a: "Lo spazio che occupa", wrong: ["Quanto è caldo", "Quanto è colorato", "Quanto è vecchio"] },
  { q: "Con che cosa si misura il volume di un liquido?", a: "Con il cilindro graduato", wrong: ["Con il righello", "Con il termometro", "Con la bussola"] },
  { q: "Il ghiaccio che diventa acqua è un esempio di…", a: "Fusione", wrong: ["Evaporazione", "Condensazione", "Solidificazione"], visual: "🧊" },
];
const g3MateriaCestini: Sorted[] = [
  ["🧂 sale grosso", 0], ["zolletta di zucchero", 0], ["chiodo di ferro", 0], ["🧊 cubetto di ghiaccio", 0], ["legno", 0], ["marmo", 0], ["moneta", 0],
  ["olio d'oliva", 1], ["sciroppo", 1], ["acqua di mare", 1], ["aceto", 1], ["🥛 latte", 1], ["succo d'arancia", 1], ["pioggia", 1],
  ["aria", 2], ["vapore acqueo", 2], ["ossigeno", 2], ["azoto", 2], ["anidride carbonica", 2], ["elio", 2], ["metano", 2],
];

// Il ciclo dell'acqua
const g3AcquaQuiz: Q[] = [
  { q: "Che cosa mette in moto il ciclo dell'acqua?", a: "Il calore del Sole", wrong: ["La luce della Luna", "Il vento freddo", "Le onde"], visual: "☀️" },
  { q: "Come si chiama il passaggio dell'acqua dal mare all'aria?", a: "Evaporazione", wrong: ["Condensazione", "Precipitazione", "Infiltrazione"] },
  { q: "Che cosa succede al vapore quando sale e si raffredda?", a: "Condensa in goccioline", wrong: ["Diventa sale", "Sparisce per sempre", "Diventa fumo"] },
  { q: "Come si chiamano pioggia, neve e grandine, tutte insieme?", a: "Precipitazioni", wrong: ["Evaporazioni", "Infiltrazioni", "Sorgenti"], visual: "🌧️" },
  { q: "Dove si raccoglie la pioggia che penetra nel terreno?", a: "Nelle falde acquifere", wrong: ["Nelle nuvole", "Nel Sole", "Nei vulcani"] },
  { q: "Come si chiama la discesa dell'acqua nel terreno?", a: "Infiltrazione", wrong: ["Evaporazione", "Condensazione", "Traspirazione"] },
  { q: "Come si chiama il punto in cui l'acqua esce dal terreno?", a: "Sorgente", wrong: ["Foce", "Delta", "Affluente"] },
  { q: "Anche le piante mandano vapore nell'aria: come si chiama?", a: "Traspirazione", wrong: ["Infiltrazione", "Fusione", "Precipitazione"] },
  { q: "Quanta parte della superficie terrestre è coperta dall'acqua?", a: "Quasi tre quarti", wrong: ["Circa un quarto", "Meno della metà", "Quasi niente"], visual: "🌍" },
  { q: "La maggior parte dell'acqua della Terra è…", a: "Salata", wrong: ["Dolce", "Ghiacciata", "Sotterranea"] },
  { q: "Dove si trova la maggior parte dell'acqua dolce?", a: "Nei ghiacciai", wrong: ["Nei fiumi", "Nei laghi", "Nelle nuvole"] },
  { q: "Con il ciclo dell'acqua, la quantità d'acqua sulla Terra…", a: "Resta sempre circa la stessa", wrong: ["Aumenta ogni anno", "Diminuisce ogni giorno", "Raddoppia d'estate"] },
  { q: "Che cos'è una falda acquifera?", a: "Acqua raccolta nel sottosuolo", wrong: ["Una nuvola bassa", "Un fiume in piena", "Un tipo di ghiaccio"] },
  { q: "Che cosa vuol dire acqua potabile?", a: "Che si può bere", wrong: ["Che è salata", "Che è ghiacciata", "Che è sporca"], visual: "🚰" },
  { q: "Dove vanno le acque sporche delle case?", a: "Al depuratore", wrong: ["Dritte nel rubinetto", "Nelle nuvole", "Nell'acquedotto"] },
  { q: "Che cosa porta l'acqua potabile alle case?", a: "L'acquedotto", wrong: ["Il depuratore", "La fognatura", "Il ghiacciaio"] },
  { q: "Quando la neve dei monti fonde, l'acqua…", a: "Scende a valle nei torrenti", wrong: ["Sale verso le cime", "Diventa subito mare", "Resta ferma per sempre"] },
  { q: "Di che cosa sono fatti i fiocchi di neve?", a: "Di cristalli di ghiaccio", wrong: ["Di cotone", "Di sale", "Di polvere"], visual: "❄️" },
  { q: "Perché si chiama «ciclo» dell'acqua?", a: "Perché si ripete sempre", wrong: ["Perché è veloce", "Perché usa le ruote", "Perché dura un giorno"] },
  { q: "Dove sfociano, alla fine, quasi tutti i fiumi?", a: "Nel mare", wrong: ["Nelle nuvole", "Nel deserto", "Nei ghiacciai"] },
];
const g3AcquaOrdine: Seq[] = [
  { prompt: "Il ciclo dell'acqua", tokens: ["evaporazione", "condensazione", "precipitazione", "infiltrazione"] },
  { prompt: "Il viaggio di una goccia, dal mare", tokens: ["mare", "vapore", "nuvole", "pioggia", "fiume"] },
  { prompt: "Dalla nuvola alla sorgente", tokens: ["nuvola", "pioggia", "terreno", "falda", "sorgente"] },
  { prompt: "Dalla sorgente al mare", tokens: ["sorgente", "ruscello", "torrente", "fiume", "mare"] },
  { prompt: "L'acqua in città", tokens: ["sorgente", "acquedotto", "rubinetto", "fognatura", "depuratore"] },
  { prompt: "Come nasce la pioggia", tokens: ["il Sole scalda", "l'acqua evapora", "il vapore sale", "nasce la nuvola", "piove"] },
  { prompt: "Dalla neve al fiume", tokens: ["nevicata", "ghiacciaio", "fusione", "torrente", "fiume"] },
];

// L'aria
const g3AriaQuiz: Q[] = [
  { q: "Che cos'è l'aria?", a: "Un miscuglio di gas", wrong: ["Un solo gas", "Un liquido leggero", "Il vuoto"] },
  { q: "Qual è il gas più abbondante nell'aria?", a: "L'azoto", wrong: ["L'ossigeno", "L'anidride carbonica", "L'elio"] },
  { q: "Quale gas dell'aria ci serve per respirare?", a: "L'ossigeno", wrong: ["L'azoto", "L'elio", "Il metano"] },
  { q: "Quanta parte dell'aria è ossigeno?", a: "Circa un quinto", wrong: ["Quasi tutta", "La metà", "Meno di un centesimo"] },
  { q: "Di quale gas è più ricca l'aria che espiriamo?", a: "Di anidride carbonica", wrong: ["Di elio", "Di metano", "Di idrogeno"] },
  { q: "L'aria ha un peso?", a: "Sì, anche se è leggera", wrong: ["No, non pesa nulla", "Solo quando piove", "Solo d'inverno"] },
  { q: "L'aria occupa spazio?", a: "Sì, come tutta la materia", wrong: ["No, mai", "Solo nei palloncini", "Solo se è calda"], visual: "🎈" },
  { q: "Che cosa fa l'aria quando si scalda?", a: "Si dilata e sale", wrong: ["Si restringe e scende", "Diventa liquida", "Sparisce"] },
  { q: "Perché la mongolfiera sale?", a: "L'aria calda è più leggera", wrong: ["Perché ha le ali", "Perché è spinta dal mare", "Perché non pesa nulla"] },
  { q: "Come si chiama lo strato d'aria che avvolge la Terra?", a: "Atmosfera", wrong: ["Idrosfera", "Litosfera", "Biosfera"], visual: "🌍" },
  { q: "Che cos'è il vento?", a: "Uno spostamento d'aria", wrong: ["Una nuvola veloce", "Il respiro delle piante", "Un tipo di pioggia"], visual: "🌬️" },
  { q: "Che cos'è la pressione atmosferica?", a: "Il peso dell'aria su di noi", wrong: ["La forza del vento", "Il calore del Sole", "L'umidità"] },
  { q: "Con quale strumento si misura la pressione dell'aria?", a: "Il barometro", wrong: ["Il termometro", "Il pluviometro", "L'anemometro"] },
  { q: "Con quale strumento si misura la velocità del vento?", a: "L'anemometro", wrong: ["Il barometro", "Il termometro", "Il pluviometro"] },
  { q: "Salendo in alta montagna l'aria diventa…", a: "Più rarefatta", wrong: ["Più densa", "Più salata", "Liquida"], visual: "🏔️" },
  { q: "Copro una candela accesa con un bicchiere: dopo un po'…", a: "Si spegne", wrong: ["Brucia di più", "Cambia colore", "Diventa più alta"], visual: "🕯️" },
  { q: "Quale gas serve al fuoco per bruciare?", a: "L'ossigeno", wrong: ["L'azoto", "L'elio", "Il vapore acqueo"], visual: "🔥" },
  { q: "Chi produce ossigeno e aiuta a pulire l'aria?", a: "Le piante", wrong: ["Le automobili", "Le fabbriche", "I sassi"], visual: "🌳" },
  { q: "Che cosa sporca l'aria delle città?", a: "I gas di scarico", wrong: ["Le biciclette", "Gli alberi", "La pioggia"] },
  { q: "Che cosa ci protegge dai raggi dannosi del Sole?", a: "Lo strato di ozono", wrong: ["Lo strato di nuvole", "Lo strato di polvere", "Lo strato di neve"] },
];
const g3AriaCestini: Sorted[] = [
  ["🚗 gas di scarico", 0], ["🏭 fumi di fabbrica", 0], ["🔥 incendio nel bosco", 0], ["caldaia a carbone", 0], ["✈️ aereo a reazione", 0], ["🛵 motorino a benzina", 0], ["rifiuti bruciati", 0], ["camino che fuma", 0],
  ["🚲 bicicletta", 1], ["🚶 andare a piedi", 1], ["pannello solare", 1], ["pala eolica", 1], ["🛴 monopattino", 1], ["⛵ barca a vela", 1], ["🌳 piantare alberi", 1], ["pattini a rotelle", 1],
];

// Il suolo
const g3SuoloQuiz: Q[] = [
  { q: "Che cos'è il suolo?", a: "Lo strato superficiale della Terra", wrong: ["Il centro della Terra", "Il fondo del mare", "Uno strato dell'aria"] },
  { q: "Come si chiama lo strato scuro e fertile, ricco di resti di viventi?", a: "Humus", wrong: ["Argilla", "Ghiaia", "Roccia madre"] },
  { q: "Qual è lo strato più profondo del suolo?", a: "La roccia madre", wrong: ["L'humus", "La lettiera", "La sabbia"] },
  { q: "Quale terreno lascia passare l'acqua molto in fretta?", a: "Sabbioso", wrong: ["Argilloso", "Roccioso compatto", "Ghiacciato"] },
  { q: "Quale terreno trattiene l'acqua ed è quasi impermeabile?", a: "Argilloso", wrong: ["Sabbioso", "Ghiaioso", "Sassoso"] },
  { q: "Quale animale scava gallerie e rende il terreno più soffice?", a: "Il lombrico", wrong: ["La rondine", "Il pesce", "La farfalla"] },
  { q: "Chi trasforma foglie e resti in humus?", a: "I decompositori", wrong: ["I predatori", "I produttori", "Gli erbivori"] },
  { q: "Quali sono esempi di decompositori?", a: "Funghi e batteri", wrong: ["Lupi e volpi", "Api e farfalle", "Mucche e pecore"], visual: "🍄" },
  { q: "Che cosa rompe lentamente le rocce formando il suolo?", a: "Acqua, vento e gelo", wrong: ["La luce della Luna", "Il canto degli uccelli", "Le nuvole"] },
  { q: "Di che cosa è fatto il suolo?", a: "Minerali, humus, acqua e aria", wrong: ["Solo di sassi", "Solo di acqua", "Solo di foglie"] },
  { q: "Perché il suolo è importante per le piante?", a: "Dà acqua e sali minerali", wrong: ["Dà loro la luce", "Le protegge dal vento", "Le colora di verde"], visual: "🌱" },
  { q: "Con l'argilla si possono fare…", a: "Vasi e mattoni", wrong: ["Vetri", "Fogli di carta", "Maglioni"], visual: "🏺" },
  { q: "Come si chiama lo strato di foglie e rametti in superficie?", a: "Lettiera", wrong: ["Humus", "Falda", "Roccia madre"], visual: "🍂" },
  { q: "L'acqua si ferma sopra uno strato impermeabile e forma…", a: "Una falda acquifera", wrong: ["Un vulcano", "Un ghiacciaio", "Una duna"] },
  { q: "Che cosa fanno le radici degli alberi al terreno in pendenza?", a: "Lo trattengono", wrong: ["Lo sciolgono", "Lo raffreddano", "Lo fanno franare"] },
  { q: "Come si chiama la terra che scivola giù da un pendio?", a: "Frana", wrong: ["Valanga", "Alluvione", "Eruzione"] },
  { q: "Quanto tempo serve perché si formi il suolo?", a: "Moltissimi anni", wrong: ["Pochi minuti", "Una notte", "Una settimana"] },
  { q: "Quale terreno è il migliore per coltivare?", a: "Quello ricco di humus", wrong: ["Quello di sola sabbia", "Quello di sola ghiaia", "Quello di sola roccia"] },
];
const g3SuoloOrdine: Seq[] = [
  { prompt: "Gli strati del suolo, dall'alto", tokens: ["lettiera", "humus", "argilla e sabbia", "ghiaia", "roccia madre"] },
  { prompt: "Gli strati del suolo, dal basso", tokens: ["roccia madre", "ghiaia", "argilla e sabbia", "humus", "lettiera"] },
  { prompt: "Dal granello più piccolo al più grande", tokens: ["argilla", "sabbia", "ghiaia", "ciottoli"] },
  { prompt: "Come nasce il suolo", tokens: ["roccia", "crepe", "frammenti", "humus", "suolo fertile"] },
  { prompt: "Dalla foglia all'humus", tokens: ["la foglia cade", "marcisce", "diventa humus", "nutre le piante"] },
  { prompt: "La pioggia nel terreno", tokens: ["pioggia", "suolo", "strato di ghiaia", "falda"] },
];

// Le piante si nutrono: la fotosintesi
const g3FotoQuiz: Q[] = [
  { q: "Con quale processo le piante producono il loro nutrimento?", a: "Fotosintesi clorofilliana", wrong: ["Digestione", "Germinazione", "Impollinazione"] },
  { q: "Dove avviene soprattutto la fotosintesi?", a: "Nelle foglie", wrong: ["Nelle radici", "Nei petali", "Nei semi"], visual: "🍃" },
  { q: "Quale sostanza verde cattura la luce del Sole?", a: "La clorofilla", wrong: ["La linfa", "Il polline", "La resina"] },
  { q: "Quale gas assorbono le piante per la fotosintesi?", a: "Anidride carbonica", wrong: ["Ossigeno", "Azoto", "Elio"] },
  { q: "Quale gas liberano le piante con la fotosintesi?", a: "Ossigeno", wrong: ["Anidride carbonica", "Azoto", "Metano"] },
  { q: "Che cosa assorbono le radici dal terreno?", a: "Acqua e sali minerali", wrong: ["Luce e calore", "Ossigeno e zuccheri", "Clorofilla"] },
  { q: "Come si chiama l'acqua con i sali che sale nel fusto?", a: "Linfa grezza", wrong: ["Linfa elaborata", "Clorofilla", "Resina"] },
  { q: "Come si chiama la linfa ricca di zuccheri prodotta dalle foglie?", a: "Linfa elaborata", wrong: ["Linfa grezza", "Rugiada", "Nettare"] },
  { q: "Che cosa produce la pianta con la fotosintesi?", a: "Zuccheri e ossigeno", wrong: ["Sali e azoto", "Acqua e sabbia", "Solo anidride carbonica"] },
  { q: "Quale energia serve per la fotosintesi?", a: "La luce del Sole", wrong: ["Il calore del terreno", "Il vento", "Il buio della notte"], visual: "☀️" },
  { q: "Da dove entra l'anidride carbonica nella foglia?", a: "Dagli stomi", wrong: ["Dalle radici", "Dai petali", "Dalla corteccia"] },
  { q: "Che cosa sono gli stomi?", a: "Piccolissime aperture delle foglie", wrong: ["Semi molto piccoli", "Radici sottili", "Insetti delle piante"] },
  { q: "Le piante respirano?", a: "Sì, giorno e notte", wrong: ["No, mai", "Solo d'estate", "Solo quando piove"] },
  { q: "Perché le piante sono chiamate «produttori»?", a: "Producono da sole il nutrimento", wrong: ["Producono rumore", "Producono plastica", "Mangiano gli animali"] },
  { q: "Come si chiama la perdita di vapore acqueo dalle foglie?", a: "Traspirazione", wrong: ["Fotosintesi", "Germinazione", "Impollinazione"] },
  { q: "Che cosa succede a una pianta tenuta a lungo al buio?", a: "Ingiallisce e si indebolisce", wrong: ["Cresce più verde", "Fa più frutti", "Produce più ossigeno"] },
  { q: "Un albero ha…", a: "Un fusto legnoso alto: il tronco", wrong: ["Un fusto verde e tenero", "Più fusti bassi dalla base", "Nessun fusto"], visual: "🌳" },
  { q: "Un arbusto ha…", a: "Più fusti legnosi dalla base", wrong: ["Un solo tronco molto alto", "Un fusto verde e tenero", "Nessuna radice"] },
  { q: "Le piante erbacee hanno…", a: "Un fusto verde e flessibile", wrong: ["Un tronco di legno", "La corteccia spessa", "Rami legnosi alti"], visual: "🌿" },
  { q: "Perché i boschi sono preziosi per l'aria?", a: "Producono molto ossigeno", wrong: ["Producono gas di scarico", "Consumano tutta l'aria", "Fermano il vento"] },
];
const g3FotoCestini: Sorted[] = [
  ["quercia", 0], ["🌲 pino", 0], ["castagno", 0], ["🍎 melo", 0], ["abete", 0], ["faggio", 0],
  ["🌹 rosa", 1], ["rosmarino", 1], ["lavanda", 1], ["mirtillo", 1], ["ginestra", 1], ["oleandro", 1],
  ["🌼 margherita", 2], ["trifoglio", 2], ["🌾 grano", 2], ["prezzemolo", 2], ["papavero", 2], ["ortica", 2],
];

// Vertebrati e invertebrati
const g3VertQuiz: Q[] = [
  { q: "Che cosa hanno i vertebrati che agli invertebrati manca?", a: "La colonna vertebrale", wrong: ["Le zampe", "Gli occhi", "La bocca"], visual: "🦴" },
  { q: "Quante sono le classi dei vertebrati?", a: "5", wrong: ["2", "3", "7"] },
  { q: "Quale di queste NON è una classe di vertebrati?", a: "Insetti", wrong: ["Rettili", "Anfibi", "Pesci"] },
  { q: "Il polpo è…", a: "Un invertebrato", wrong: ["Un vertebrato", "Un pesce", "Un mammifero"], visual: "🐙" },
  { q: "Il lombrico ha lo scheletro?", a: "No, è un invertebrato", wrong: ["Sì, di ossa", "Sì, di cartilagine", "Sì, esterno"] },
  { q: "Come si chiama lo scheletro esterno di insetti e granchi?", a: "Esoscheletro", wrong: ["Endoscheletro", "Colonna vertebrale", "Cartilagine"], visual: "🦀" },
  { q: "Che cosa protegge il corpo molle della chiocciola?", a: "La conchiglia", wrong: ["Le squame", "Le piume", "La pelliccia"], visual: "🐌" },
  { q: "Gli animali più numerosi sulla Terra sono…", a: "Gli invertebrati", wrong: ["I mammiferi", "Gli uccelli", "I pesci"] },
  { q: "Il ragno appartiene…", a: "Agli aracnidi", wrong: ["Agli insetti", "Ai molluschi", "Ai rettili"], visual: "🕷️" },
  { q: "Quante zampe hanno gli aracnidi, come i ragni?", a: "8", wrong: ["4", "6", "10"] },
  { q: "Quale di questi animali è un invertebrato?", a: "La medusa", wrong: ["La rana", "Il serpente", "Il passero"] },
  { q: "Quale di questi animali è un vertebrato?", a: "Il serpente", wrong: ["Il lombrico", "La chiocciola", "Il ragno"], visual: "🐍" },
  { q: "A quale gruppo appartengono chiocciole, polpi e cozze?", a: "Molluschi", wrong: ["Insetti", "Crostacei", "Aracnidi"] },
  { q: "A quale gruppo appartengono granchi e gamberi?", a: "Crostacei", wrong: ["Molluschi", "Insetti", "Vermi"] },
  { q: "Con che cosa respirano uccelli, rettili e mammiferi?", a: "Con i polmoni", wrong: ["Con le branchie", "Con le antenne", "Con le squame"] },
  { q: "Quali vertebrati allattano i piccoli?", a: "I mammiferi", wrong: ["Gli uccelli", "I rettili", "I pesci"] },
  { q: "Quali vertebrati hanno piume e becco?", a: "Gli uccelli", wrong: ["I mammiferi", "I rettili", "Gli anfibi"] },
  { q: "Quali vertebrati respirano con le branchie per tutta la vita?", a: "I pesci", wrong: ["I rettili", "Gli uccelli", "I mammiferi"] },
  { q: "Quali vertebrati nascono in acqua e da adulti vivono anche a terra?", a: "Gli anfibi", wrong: ["I pesci", "Gli uccelli", "I mammiferi"] },
  { q: "Quali vertebrati hanno squame asciutte e polmoni?", a: "I rettili", wrong: ["I pesci", "Gli anfibi", "Gli uccelli"] },
  { q: "A che cosa serve lo scheletro interno dei vertebrati?", a: "A sostenere e proteggere il corpo", wrong: ["A digerire il cibo", "A respirare", "A vedere al buio"] },
];
const g3VertCestini: Sorted[] = [
  ["🐕 cane", 0], ["🐸 rana", 0], ["🐍 serpente", 0], ["🦅 aquila", 0], ["🦈 squalo", 0], ["🐢 tartaruga", 0], ["🐬 delfino", 0], ["🦇 pipistrello", 0], ["trota", 0], ["🧑 essere umano", 0],
  ["🐝 ape", 1], ["🕷️ ragno", 1], ["🐙 polpo", 1], ["🐌 chiocciola", 1], ["🦀 granchio", 1], ["lombrico", 1], ["medusa", 1], ["stella marina", 1], ["🦋 farfalla", 1], ["🦂 scorpione", 1],
];

// La catena alimentare
const g3CatenaQuiz: Q[] = [
  { q: "Qual è il primo anello di ogni catena alimentare?", a: "Un produttore", wrong: ["Un carnivoro", "Un decompositore", "Un predatore"], visual: "🌿" },
  { q: "Chi sono i produttori?", a: "Le piante", wrong: ["Gli erbivori", "I carnivori", "I funghi"] },
  { q: "Come si chiamano gli erbivori nella catena alimentare?", a: "Consumatori primari", wrong: ["Produttori", "Consumatori secondari", "Decompositori"] },
  { q: "Come si chiamano i carnivori che mangiano gli erbivori?", a: "Consumatori secondari", wrong: ["Produttori", "Consumatori primari", "Decompositori"] },
  { q: "Chi trasforma i resti di piante e animali in sali minerali?", a: "I decompositori", wrong: ["I produttori", "I predatori", "Gli erbivori"] },
  { q: "Quali sono decompositori?", a: "Funghi e batteri", wrong: ["Lepri e conigli", "Falchi e aquile", "Erba e alberi"] },
  { q: "Nella catena erba → lepre → volpe, la lepre è…", a: "Consumatore primario", wrong: ["Produttore", "Consumatore secondario", "Decompositore"], visual: "🐇" },
  { q: "Nella catena erba → lepre → volpe, la volpe è…", a: "Consumatore secondario", wrong: ["Produttore", "Consumatore primario", "Decompositore"], visual: "🦊" },
  { q: "Nella catena erba → lepre → volpe, l'erba è…", a: "Produttore", wrong: ["Consumatore primario", "Consumatore secondario", "Decompositore"] },
  { q: "Che cosa vuol dire la freccia in «erba → lepre»?", a: "«È mangiata da»", wrong: ["«È amica di»", "«È più grande di»", "«Vive con»"] },
  { q: "Se in uno stagno spariscono tutte le rane, gli insetti…", a: "Aumentano", wrong: ["Spariscono subito", "Diventano rane", "Non cambiano mai"], visual: "🐸" },
  { q: "Come si chiamano tante catene alimentari intrecciate?", a: "Rete alimentare", wrong: ["Ciclo dell'acqua", "Catena montuosa", "Piramide di sabbia"] },
  { q: "Da dove arriva l'energia che entra nella catena alimentare?", a: "Dal Sole", wrong: ["Dal terreno", "Dal vento", "Dalla Luna"], visual: "☀️" },
  { q: "Chi sta in cima alla catena alimentare?", a: "I grandi predatori", wrong: ["Le piante", "Gli erbivori", "I semi"] },
  { q: "Quale di questi è un produttore?", a: "L'alga", wrong: ["Il fungo", "La lepre", "Il lombrico"] },
  { q: "Quale di questi è un consumatore?", a: "La volpe", wrong: ["La quercia", "L'erba", "L'alga"] },
  { q: "La lepre scappa dalla volpe: la lepre è…", a: "La preda", wrong: ["Il predatore", "Il produttore", "Il decompositore"] },
  { q: "Nel mare, il primo anello della catena è…", a: "Il plancton vegetale", wrong: ["Lo squalo", "Il tonno", "Il gabbiano"], visual: "🌊" },
  { q: "Perché i decompositori sono importanti?", a: "Restituiscono sali al terreno", wrong: ["Cacciano i predatori", "Producono la luce", "Fermano la pioggia"] },
  { q: "Un animale che mangia piante e animali è…", a: "Onnivoro", wrong: ["Erbivoro", "Carnivoro", "Produttore"] },
];
const g3CatenaOrdine: Seq[] = [
  { prompt: "Catena alimentare del prato", tokens: ["erba", "cavalletta", "rana", "biscia", "falco"] },
  { prompt: "Catena alimentare del bosco", tokens: ["foglie", "bruco", "passero", "sparviere"] },
  { prompt: "Catena alimentare dei mari freddi", tokens: ["alghe", "krill", "pinguino", "foca", "orca"] },
  { prompt: "Catena alimentare della savana", tokens: ["erba", "zebra", "leone"] },
  { prompt: "Catena alimentare del bosco", tokens: ["ghiande", "topo", "gufo"] },
  { prompt: "Catena alimentare del campo", tokens: ["erba", "lepre", "volpe"] },
  { prompt: "Catena alimentare dell'orto", tokens: ["lattuga", "chiocciola", "riccio"] },
  { prompt: "Catena alimentare del roseto", tokens: ["rosa", "afidi", "coccinella"] },
];
const g3CatenaCestini: Sorted[] = [
  ["🌿 erba", 0], ["alga", 0], ["🌳 quercia", 0], ["🌾 grano", 0], ["trifoglio", 0], ["🌻 girasole", 0], ["muschio", 0], ["🌲 abete", 0],
  ["🐇 lepre", 1], ["🦊 volpe", 1], ["🦗 cavalletta", 1], ["🐸 rana", 1], ["🦅 aquila", 1], ["🐺 lupo", 1], ["🦓 zebra", 1], ["🦁 leone", 1], ["🐛 bruco", 1],
];

// Gli ecosistemi
const g3EcoQuiz: Q[] = [
  { q: "Che cos'è un ecosistema?", a: "Un ambiente con i suoi viventi", wrong: ["Solo un gruppo di animali", "Solo l'acqua di un lago", "Una città senza piante"] },
  { q: "Quali sono elementi non viventi di un ecosistema?", a: "Acqua, aria, luce e suolo", wrong: ["Piante e animali", "Funghi e batteri", "Erbivori e carnivori"] },
  { q: "Come si chiama il luogo in cui vive una specie?", a: "Habitat", wrong: ["Catena", "Clima", "Humus"] },
  { q: "Come si chiama l'insieme degli animali di un ambiente?", a: "Fauna", wrong: ["Flora", "Clima", "Suolo"] },
  { q: "Come si chiama l'insieme delle piante di un ambiente?", a: "Flora", wrong: ["Fauna", "Clima", "Habitat"] },
  { q: "Quale animale vive nello stagno?", a: "Il tritone", wrong: ["Il camoscio", "Lo scoiattolo", "Il delfino"] },
  { q: "Quale pianta galleggia sullo stagno con grandi foglie rotonde?", a: "La ninfea", wrong: ["La quercia", "Il cactus", "L'abete"] },
  { q: "Quale pianta vive bene nel deserto?", a: "Il cactus", wrong: ["La ninfea", "Il faggio", "Il muschio"], visual: "🌵" },
  { q: "Come fa il cactus a sopravvivere nel deserto?", a: "Conserva l'acqua nel fusto", wrong: ["Beve dal mare", "Ha foglie larghissime", "Dorme tutto l'anno"] },
  { q: "Perché l'orso polare ha uno spesso strato di grasso?", a: "Per proteggersi dal freddo", wrong: ["Per nuotare più lento", "Per mimetizzarsi", "Per saltare più in alto"] },
  { q: "Come si chiama la capacità di confondersi con l'ambiente?", a: "Mimetismo", wrong: ["Letargo", "Migrazione", "Muta"] },
  { q: "Quale animale cambia colore per mimetizzarsi?", a: "Il camaleonte", wrong: ["Il cavallo", "Il pinguino", "La gallina"], visual: "🦎" },
  { q: "Come si chiama il modo in cui un vivente si adegua al suo ambiente?", a: "Adattamento", wrong: ["Inquinamento", "Allevamento", "Esperimento"] },
  { q: "Che cosa succede se in un ecosistema sparisce una specie?", a: "L'equilibrio si rompe", wrong: ["Non cambia nulla", "Tutto migliora", "Piove di più"] },
  { q: "Che cosa minaccia molti ecosistemi?", a: "L'inquinamento", wrong: ["Il canto degli uccelli", "Il letargo", "La rugiada"] },
  { q: "Quale ambiente ha alberi fittissimi e piogge tutto l'anno?", a: "La foresta pluviale", wrong: ["Il deserto", "La tundra", "La savana"], visual: "🌴" },
  { q: "Quale ambiente è una prateria africana con pochi alberi?", a: "La savana", wrong: ["La tundra", "La foresta pluviale", "Lo stagno"], visual: "🦒" },
  { q: "Dove vivono camosci, stambecchi e marmotte?", a: "In alta montagna", wrong: ["Nello stagno", "Nel deserto", "Nel mare"], visual: "🏔️" },
  { q: "Che cos'è un parco naturale?", a: "Un luogo dove la natura è protetta", wrong: ["Uno zoo con le gabbie", "Un parcheggio", "Un centro commerciale"] },
  { q: "Come si chiama l'insieme di tutti gli ecosistemi della Terra?", a: "Biosfera", wrong: ["Atmosfera", "Idrosfera", "Litosfera"], visual: "🌍" },
];
const g3EcoCestini: Sorted[] = [
  ["🐸 rana", 0], ["libellula", 0], ["ninfea", 0], ["girino", 0], ["tritone", 0], ["canne di palude", 0], ["carpa", 0],
  ["🐿️ scoiattolo", 1], ["quercia", 1], ["🦌 cervo", 1], ["🍄 fungo porcino", 1], ["picchio", 1], ["felce", 1], ["ghiro", 1],
  ["🐬 delfino", 2], ["medusa", 2], ["posidonia", 2], ["🐙 polpo", 2], ["stella marina", 2], ["sardina", 2], ["aragosta", 2],
];

// Calore e temperatura
const g3CaloreQuiz: Q[] = [
  { q: "Con quale strumento si misura la temperatura?", a: "Il termometro", wrong: ["Il barometro", "La bilancia", "Il righello"], visual: "🌡️" },
  { q: "Quale unità di misura della temperatura usiamo in Italia?", a: "Il grado Celsius", wrong: ["Il metro", "Il litro", "Il chilogrammo"] },
  { q: "Che cos'è il calore?", a: "Una forma di energia", wrong: ["Un tipo di materia", "Un gas caldo", "Un liquido invisibile"] },
  { q: "Il calore passa sempre…", a: "Dal corpo caldo a quello freddo", wrong: ["Dal corpo freddo a quello caldo", "Solo verso l'alto", "Solo nei metalli"] },
  { q: "Qual è la principale fonte naturale di calore per la Terra?", a: "Il Sole", wrong: ["La Luna", "Il vento", "Il mare"], visual: "☀️" },
  { q: "A quanti gradi fonde il ghiaccio?", a: "0 °C", wrong: ["10 °C", "37 °C", "100 °C"], visual: "🧊" },
  { q: "A quanti gradi bolle l'acqua, al livello del mare?", a: "100 °C", wrong: ["0 °C", "37 °C", "50 °C"] },
  { q: "Qual è la temperatura normale del corpo umano?", a: "Circa 37 °C", wrong: ["Circa 20 °C", "Circa 50 °C", "Circa 100 °C"] },
  { q: "Come si chiamano i materiali che lasciano passare bene il calore?", a: "Conduttori", wrong: ["Isolanti", "Trasparenti", "Elastici"] },
  { q: "Come si chiamano i materiali che non lasciano passare il calore?", a: "Isolanti", wrong: ["Conduttori", "Fragili", "Magnetici"] },
  { q: "Perché i manici delle pentole sono spesso di plastica o legno?", a: "Sono isolanti: non scottano", wrong: ["Sono più pesanti", "Conducono meglio il calore", "Fondono subito"] },
  { q: "Perché d'inverno indossiamo la lana?", a: "Trattiene il calore del corpo", wrong: ["Produce calore da sola", "Fa passare il freddo", "È un conduttore"], visual: "🧶" },
  { q: "Che cosa succede a quasi tutti i materiali quando si scaldano?", a: "Si dilatano", wrong: ["Si restringono", "Spariscono", "Diventano più pesanti"] },
  { q: "Che cosa fa il liquido del termometro quando fa più caldo?", a: "Si dilata e sale", wrong: ["Si restringe e scende", "Evapora tutto", "Diventa solido"] },
  { q: "Quale di questi è un buon conduttore di calore?", a: "Il rame", wrong: ["Il legno", "Il sughero", "La lana"] },
  { q: "Quale di questi è un buon isolante?", a: "Il sughero", wrong: ["Il ferro", "L'alluminio", "L'argento"] },
  { q: "Sfregando le mani tra loro…", a: "Si scaldano per attrito", wrong: ["Si raffreddano", "Diventano umide", "Non succede nulla"] },
  { q: "Una temperatura sotto zero si scrive con…", a: "Il segno meno", wrong: ["Il segno più", "Il segno per", "Una virgola"] },
  { q: "Quale colore assorbe più calore al sole?", a: "Il nero", wrong: ["Il bianco", "Il giallo chiaro", "L'argento lucido"] },
  { q: "L'aria calda tende a…", a: "Salire", wrong: ["Scendere", "Restare ferma", "Diventare liquida"] },
];
const g3CaloreCestini: Sorted[] = [
  ["ferro", 0], ["rame", 0], ["alluminio", 0], ["acciaio", 0], ["argento", 0], ["🥄 cucchiaio di metallo", 0], ["oro", 0], ["pentola d'acciaio", 0],
  ["legno", 1], ["plastica", 1], ["sughero", 1], ["🧶 lana", 1], ["polistirolo", 1], ["gomma", 1], ["piumino d'oca", 1], ["🧤 guanto da forno", 1],
];
const g3CaloreOrdine: Seq[] = [
  { prompt: "Dal più freddo al più caldo", tokens: ["ghiaccio", "acqua fresca", "tè caldo", "acqua bollente"] },
  { prompt: "Dalla temperatura più bassa alla più alta", tokens: ["0 °C", "20 °C", "37 °C", "100 °C"] },
  { prompt: "Dalla temperatura più bassa alla più alta", tokens: ["-10 °C", "0 °C", "15 °C", "30 °C"] },
  { prompt: "Dal posto più freddo al più caldo", tokens: ["freezer", "frigorifero", "stanza", "forno acceso"] },
  { prompt: "Scaldo l'acqua: metti in ordine", tokens: ["fredda", "tiepida", "calda", "bollente", "vapore"] },
  { prompt: "Dal più freddo al più caldo", tokens: ["gelido", "freddo", "tiepido", "caldo", "rovente"] },
  { prompt: "Il termometro sale", tokens: ["5 °C", "12 °C", "25 °C", "38 °C"] },
];

const terza: Skill[] = [
  skill(sci("sci-metodo-scientifico", ["g3"], 1, "🔬", "Il metodo scientifico", "The scientific method"), quizBank(g3MetodoQuiz), seqBank(g3MetodoOrdine, ORDINE)),
  skill(
    sci("sci-materia-stati", ["g3"], 2, "⚗️", "La materia e i suoi stati", "Matter and its states"),
    quizBank(g3MateriaQuiz),
    sortBank(["Solido", "Liquido", "Aeriforme"], g3MateriaCestini, { prompt: { it: "Solido, liquido o aeriforme?", en: "Solid, liquid or gas?" } }),
  ),
  skill(sci("sci-ciclo-acqua", ["g3"], 3, "🌧️", "Il ciclo dell'acqua", "The water cycle"), quizBank(g3AcquaQuiz), seqBank(g3AcquaOrdine, ORDINE)),
  skill(
    sci("sci-aria", ["g3"], 4, "🌬️", "L'aria", "Air"),
    quizBank(g3AriaQuiz),
    sortBank(["Inquina l'aria", "Non inquina"], g3AriaCestini, { prompt: { it: "Inquina l'aria oppure no?", en: "Does it pollute the air?" } }),
  ),
  skill(sci("sci-suolo", ["g3"], 5, "⛏️", "Il suolo", "Soil"), quizBank(g3SuoloQuiz), seqBank(g3SuoloOrdine, ORDINE)),
  skill(
    sci("sci-piante-nutrimento", ["g3"], 6, "🍃", "Come si nutrono le piante", "How plants feed"),
    quizBank(g3FotoQuiz),
    sortBank(["Albero", "Arbusto", "Erba"], g3FotoCestini, { prompt: { it: "Albero, arbusto o pianta erbacea?", en: "Tree, shrub or herb?" } }),
  ),
  skill(
    sci("sci-vertebrati-invertebrati", ["g3"], 7, "🦴", "Vertebrati e invertebrati", "Vertebrates and invertebrates"),
    quizBank(g3VertQuiz),
    sortBank(["Vertebrato", "Invertebrato"], g3VertCestini, { prompt: { it: "Ha la colonna vertebrale oppure no?", en: "Does it have a backbone?" } }),
  ),
  skill(
    sci("sci-catena-alimentare", ["g3"], 8, "🔗", "La catena alimentare", "The food chain"),
    quizBank(g3CatenaQuiz),
    seqBank(g3CatenaOrdine, { it: "Chi è mangiato da chi? Metti in ordine", en: "Who is eaten by whom?" }),
    sortBank(["Produttore", "Consumatore"], g3CatenaCestini, { prompt: { it: "Produttore o consumatore?", en: "Producer or consumer?" } }),
  ),
  skill(
    sci("sci-ecosistemi", ["g3"], 9, "🏞️", "Gli ecosistemi", "Ecosystems"),
    quizBank(g3EcoQuiz),
    sortBank(["Stagno", "Bosco", "Mare"], g3EcoCestini, { prompt: { it: "In quale ecosistema vive?", en: "Which ecosystem does it live in?" } }),
  ),
  skill(
    sci("sci-calore-temperatura", ["g3"], 10, "🌡️", "Calore e temperatura", "Heat and temperature"),
    quizBank(g3CaloreQuiz),
    sortBank(["Conduce il calore", "Isolante"], g3CaloreCestini, { prompt: { it: "Conduce il calore o è un isolante?", en: "Heat conductor or insulator?" } }),
    seqBank(g3CaloreOrdine, ORDINE),
  ),
];

// =============================================================================================
// CLASSE QUARTA (g4) — alcuni argomenti proseguono in prima media
// =============================================================================================

// I regni dei viventi
const g4RegniQuiz: Q[] = [
  { q: "In quanti regni sono divisi i viventi, nella classificazione studiata a scuola?", a: "5", wrong: ["2", "3", "10"] },
  { q: "Quale di questi è un regno dei viventi?", a: "Funghi", wrong: ["Rocce", "Nuvole", "Minerali"], visual: "🍄" },
  { q: "A quale regno appartengono i batteri?", a: "Monere", wrong: ["Protisti", "Funghi", "Piante"], visual: "🦠" },
  { q: "A quale regno appartengono amebe e parameci?", a: "Protisti", wrong: ["Monere", "Funghi", "Animali"] },
  { q: "A quale regno appartiene il lievito?", a: "Funghi", wrong: ["Piante", "Monere", "Animali"] },
  { q: "A quale regno appartiene il muschio?", a: "Piante", wrong: ["Funghi", "Protisti", "Monere"] },
  { q: "A quale regno appartiene la spugna di mare?", a: "Animali", wrong: ["Piante", "Funghi", "Protisti"] },
  { q: "A quale regno appartiene il corallo?", a: "Animali", wrong: ["Piante", "Funghi", "Monere"] },
  { q: "Perché i funghi non sono piante?", a: "Non fanno la fotosintesi", wrong: ["Perché si muovono", "Perché non crescono", "Perché vivono solo in acqua"] },
  { q: "Come si nutrono i funghi?", a: "Assorbono sostanze già pronte", wrong: ["Con la fotosintesi", "Cacciando insetti", "Bevendo nettare"] },
  { q: "Come si chiamano i viventi formati da una sola cellula?", a: "Unicellulari", wrong: ["Pluricellulari", "Vertebrati", "Invertebrati"] },
  { q: "Come si chiamano i viventi formati da molte cellule?", a: "Pluricellulari", wrong: ["Unicellulari", "Monere", "Microscopici"] },
  { q: "Come si chiamano i viventi che producono da soli il nutrimento?", a: "Autotrofi", wrong: ["Eterotrofi", "Decompositori", "Parassiti"] },
  { q: "Come si chiamano i viventi che si nutrono di altri viventi?", a: "Eterotrofi", wrong: ["Autotrofi", "Produttori", "Minerali"] },
  { q: "Le piante sono…", a: "Autotrofe", wrong: ["Eterotrofe", "Unicellulari", "Senza cellule"], visual: "🌱" },
  { q: "Gli animali sono…", a: "Eterotrofi", wrong: ["Autotrofi", "Produttori", "Unicellulari"] },
  { q: "I batteri sono…", a: "Unicellulari", wrong: ["Pluricellulari", "Piante", "Animali"] },
  { q: "Chi ideò il sistema per dare il nome scientifico ai viventi?", a: "Linneo", wrong: ["Galileo", "Darwin", "Newton"] },
  { q: "Da quante parole è formato il nome scientifico di una specie?", a: "2", wrong: ["1", "3", "5"] },
  { q: "Con quale strumento si osservano i batteri?", a: "Il microscopio", wrong: ["Il telescopio", "Il binocolo", "La lente da lettura"], visual: "🔬" },
  { q: "I batteri sono tutti dannosi?", a: "No, molti sono utili", wrong: ["Sì, tutti", "No, nessuno è dannoso", "Sì, ma solo d'estate"] },
  { q: "Quale vivente fa lievitare il pane?", a: "Il lievito", wrong: ["Il muschio", "L'ameba", "La felce"], visual: "🍞" },
];
const g4RegniCestini: Sorted[] = [
  ["spugna di mare", 0], ["corallo", 0], ["medusa", 0], ["lombrico", 0], ["🦋 farfalla", 0], ["🦅 aquila", 0], ["stella marina", 0],
  ["muschio", 1], ["felce", 1], ["🌲 abete", 1], ["quercia", 1], ["🌼 margherita", 1], ["🌾 grano", 1], ["🌵 cactus", 1],
  ["🍄 porcino", 2], ["muffa del pane", 2], ["lievito", 2], ["tartufo", 2], ["prataiolo", 2], ["chiodino", 2],
];

// La cellula
const g4CellulaQuiz: Q[] = [
  { q: "Che cos'è la cellula?", a: "La più piccola unità vivente", wrong: ["Un organo del corpo", "Un tipo di tessuto", "Un minerale"], visual: "🔬" },
  { q: "Quale parte della cellula contiene le informazioni e la dirige?", a: "Il nucleo", wrong: ["La membrana", "Il citoplasma", "Il vacuolo"] },
  { q: "Che cosa avvolge e protegge la cellula?", a: "La membrana cellulare", wrong: ["Il nucleo", "Il citoplasma", "I cloroplasti"] },
  { q: "Come si chiama la sostanza gelatinosa dentro la cellula?", a: "Citoplasma", wrong: ["Clorofilla", "Linfa", "Plasma del sangue"] },
  { q: "Quali organuli, solo nelle cellule vegetali, fanno la fotosintesi?", a: "I cloroplasti", wrong: ["I mitocondri", "I ribosomi", "I nuclei"] },
  { q: "Che cosa rende rigida la cellula vegetale?", a: "La parete cellulare", wrong: ["Il nucleo", "Il citoplasma", "Il mitocondrio"] },
  { q: "Che cosa contengono i cloroplasti?", a: "La clorofilla", wrong: ["L'emoglobina", "La melanina", "Il calcio"] },
  { q: "Quali organuli liberano energia dal nutrimento?", a: "I mitocondri", wrong: ["I vacuoli", "Le pareti", "Le membrane"] },
  { q: "Chi osservò le «cellette» del sughero e le chiamò cellule?", a: "Robert Hooke", wrong: ["Galileo Galilei", "Isaac Newton", "Charles Darwin"] },
  { q: "Con quale strumento si osservano le cellule?", a: "Il microscopio", wrong: ["Il telescopio", "Il termometro", "Il barometro"] },
  { q: "Tante cellule simili che lavorano insieme formano…", a: "Un tessuto", wrong: ["Un organo", "Un apparato", "Un organismo"] },
  { q: "Più tessuti diversi che lavorano insieme formano…", a: "Un organo", wrong: ["Una cellula", "Un nucleo", "Una molecola"] },
  { q: "Come si riproducono le cellule?", a: "Dividendosi in due", wrong: ["Unendosi a tre a tre", "Facendo le uova", "Con i semi"] },
  { q: "Che forma hanno le cellule?", a: "Forme diverse, secondo il compito", wrong: ["Tutte rotonde", "Tutte quadrate", "Tutte a stella"] },
  { q: "Un organismo formato da una sola cellula è…", a: "Unicellulare", wrong: ["Pluricellulare", "Un tessuto", "Un organo"] },
  { q: "Quale di questi è unicellulare?", a: "Il batterio", wrong: ["La formica", "Il muschio", "Il lombrico"], visual: "🦠" },
  { q: "Che cosa ha in più la cellula vegetale rispetto a quella animale?", a: "Parete, cloroplasti, grande vacuolo", wrong: ["Nucleo e membrana", "Solo il citoplasma", "Nulla: sono identiche"] },
  { q: "Che cosa contiene il grande vacuolo della cellula vegetale?", a: "Acqua e sostanze di riserva", wrong: ["Clorofilla", "Il nucleo", "Aria"] },
  { q: "Quali cellule trasportano l'ossigeno nel sangue?", a: "I globuli rossi", wrong: ["I neuroni", "Le cellule della pelle", "I globuli bianchi"] },
  { q: "Come si chiamano le cellule del sistema nervoso?", a: "Neuroni", wrong: ["Globuli", "Fibre muscolari", "Cloroplasti"], visual: "🧠" },
];
const g4CellulaCoppie: Pair[] = [
  ["nucleo", "dirige tutto"], ["membrana", "fa da confine"], ["citoplasma", "gelatina interna"], ["cloroplasti", "fotosintesi"],
  ["parete", "sostegno rigido"], ["vacuolo", "riserva d'acqua"], ["mitocondri", "energia"], ["microscopio", "ingrandisce"],
];
const g4CellulaCestini: Sorted[] = [
  ["batterio", 0], ["ameba", 0], ["paramecio", 0], ["lievito", 0], ["euglena", 0],
  ["🧑 essere umano", 1], ["quercia", 1], ["🐜 formica", 1], ["🍄 fungo porcino", 1], ["lombrico", 1], ["muschio", 1], ["🐳 balena", 1], ["🌼 margherita", 1], ["🐸 rana", 1], ["felce", 1], ["🦋 farfalla", 1],
];

// La fotosintesi
const g4FotoQuiz: Q[] = [
  { q: "Quali sono gli «ingredienti» della fotosintesi?", a: "Acqua, anidride carbonica e luce", wrong: ["Ossigeno, zucchero e buio", "Sali, azoto e vento", "Terra, sabbia e calore"] },
  { q: "Quali sono i prodotti della fotosintesi?", a: "Glucosio e ossigeno", wrong: ["Acqua e sali minerali", "Anidride carbonica e luce", "Azoto e clorofilla"] },
  { q: "Come si chiama lo zucchero prodotto dalla fotosintesi?", a: "Glucosio", wrong: ["Clorofilla", "Cellulosa", "Linfa"] },
  { q: "In quali organuli della cellula avviene la fotosintesi?", a: "Nei cloroplasti", wrong: ["Nei mitocondri", "Nel nucleo", "Nei vacuoli"] },
  { q: "Come si chiamano le aperture della foglia per gli scambi di gas?", a: "Stomi", wrong: ["Stami", "Pori radicali", "Nervature"] },
  { q: "In quale parte della foglia si trovano soprattutto gli stomi?", a: "Nella pagina inferiore", wrong: ["Nel picciolo", "Nella pagina superiore", "Nelle nervature"], visual: "🍃" },
  { q: "Quali vasi portano la linfa grezza dalle radici alle foglie?", a: "I vasi legnosi", wrong: ["I vasi cribrosi", "Le vene", "Le arterie"] },
  { q: "Quali vasi distribuiscono la linfa elaborata?", a: "I vasi cribrosi", wrong: ["I vasi legnosi", "I capillari", "Gli stomi"] },
  { q: "Di notte la pianta fa la fotosintesi?", a: "No, perché manca la luce", wrong: ["Sì, più che di giorno", "Sì, grazie alla Luna", "Sì, se fa caldo"], visual: "🌙" },
  { q: "Con la respirazione la pianta…", a: "Consuma ossigeno", wrong: ["Produce glucosio", "Assorbe la luce", "Produce clorofilla"] },
  { q: "Perché la fotosintesi è importante per gli animali?", a: "Dà ossigeno e nutrimento", wrong: ["Dà loro la luce", "Li protegge dal freddo", "Produce l'acqua dei mari"] },
  { q: "Che cosa cattura la clorofilla?", a: "L'energia della luce", wrong: ["L'acqua piovana", "I sali minerali", "L'azoto dell'aria"] },
  { q: "In che cosa trasforma la pianta il glucosio di riserva?", a: "In amido", wrong: ["In clorofilla", "In ossigeno", "In sali minerali"] },
  { q: "Dove accumula l'amido la pianta di patata?", a: "Nei tuberi", wrong: ["Nei petali", "Nel polline", "Negli stomi"], visual: "🥔" },
  { q: "Che cosa regolano gli stomi aprendosi e chiudendosi?", a: "Gli scambi di gas e vapore", wrong: ["Il colore dei petali", "La crescita delle radici", "La caduta dei frutti"] },
  { q: "Che cosa trasporta la linfa grezza?", a: "Acqua e sali minerali", wrong: ["Zuccheri", "Polline", "Clorofilla"] },
  { q: "Che cosa trasporta la linfa elaborata?", a: "Acqua e zuccheri", wrong: ["Solo sali minerali", "Ossigeno puro", "Clorofilla"] },
  { q: "Attraverso quali strutture le radici assorbono l'acqua?", a: "I peli radicali", wrong: ["Gli stomi", "I petali", "Le nervature"] },
];
const g4FotoOrdine: Seq[] = [
  { prompt: "La fotosintesi, passo dopo passo", tokens: ["acqua dal suolo", "linfa grezza", "foglie al sole", "zuccheri", "linfa elaborata"] },
  { prompt: "Il viaggio dell'acqua nella pianta", tokens: ["suolo", "peli radicali", "radici", "fusto", "foglie", "aria"] },
  { prompt: "Dal fiore al seme", tokens: ["fiore", "impollinazione", "fecondazione", "frutto", "seme"] },
  { prompt: "Dal seme alla pianta adulta", tokens: ["seme", "germinazione", "piantina", "pianta adulta", "fioritura"] },
  { prompt: "Il viaggio dell'energia", tokens: ["Sole", "pianta", "erbivoro", "carnivoro"] },
  { prompt: "Il fiore, dall'esterno all'interno", tokens: ["sepali", "petali", "stami", "pistillo"] },
  { prompt: "Dalle piante più semplici alle più complesse", tokens: ["muschi", "felci", "conifere", "piante con fiori"] },
];

// Piante: fiori, semi e classificazione
const g4FioriQuiz: Q[] = [
  { q: "Qual è l'organo maschile del fiore?", a: "Lo stame", wrong: ["Il pistillo", "Il petalo", "Il sepalo"], visual: "🌸" },
  { q: "Qual è l'organo femminile del fiore?", a: "Il pistillo", wrong: ["Lo stame", "Il petalo", "Il sepalo"] },
  { q: "Che cosa producono gli stami?", a: "Il polline", wrong: ["Gli ovuli", "Il nettare", "I semi"] },
  { q: "Dove si trovano gli ovuli del fiore?", a: "Nell'ovario", wrong: ["Nell'antera", "Nei petali", "Nel picciolo"] },
  { q: "Come si chiama il trasporto del polline da un fiore all'altro?", a: "Impollinazione", wrong: ["Germinazione", "Fecondazione", "Fotosintesi"], visual: "🐝" },
  { q: "Dopo la fecondazione, l'ovario si trasforma in…", a: "Frutto", wrong: ["Radice", "Foglia", "Polline"] },
  { q: "Dopo la fecondazione, gli ovuli diventano…", a: "Semi", wrong: ["Petali", "Stami", "Foglie"] },
  { q: "Come si chiama l'insieme dei petali?", a: "Corolla", wrong: ["Calice", "Ovario", "Antera"] },
  { q: "Come si chiama l'insieme dei sepali?", a: "Calice", wrong: ["Corolla", "Stame", "Stigma"] },
  { q: "Muschi e felci non fanno semi: si riproducono con le…", a: "Spore", wrong: ["Pigne", "Bacche", "Ghiande"] },
  { q: "Come si chiamano le piante con i semi «nudi», come pini e abeti?", a: "Gimnosperme", wrong: ["Angiosperme", "Muschi", "Felci"], visual: "🌲" },
  { q: "Come si chiamano le piante con fiori e semi chiusi nel frutto?", a: "Angiosperme", wrong: ["Gimnosperme", "Muschi", "Felci"] },
  { q: "Come si chiama la parte dello stame che contiene il polline?", a: "Antera", wrong: ["Stigma", "Ovario", "Sepalo"] },
  { q: "Come si chiama la punta del pistillo che riceve il polline?", a: "Stigma", wrong: ["Antera", "Corolla", "Calice"] },
  { q: "Chi trasporta il polline dei fiori colorati e profumati?", a: "Gli insetti", wrong: ["I pesci", "I lombrichi", "Le talpe"] },
  { q: "Chi trasporta il polline del grano e dei pini?", a: "Il vento", wrong: ["Le api", "Le farfalle", "I colibrì"], visual: "🌬️" },
  { q: "A che cosa servono colori e profumo dei fiori?", a: "Ad attirare gli insetti", wrong: ["A spaventare gli uccelli", "A scaldare la pianta", "A trattenere l'acqua"] },
  { q: "Come si diffondono i semi dell'acero, che hanno le «ali»?", a: "Con il vento", wrong: ["Con l'acqua del mare", "Attaccati al pelo", "Rotolando sott'acqua"] },
  { q: "Un rametto piantato che mette radici e dà una nuova pianta è una…", a: "Talea", wrong: ["Spora", "Pigna", "Antera"] },
  { q: "Tulipani e cipolle nascono da…", a: "Bulbi", wrong: ["Spore", "Pigne", "Baccelli"], visual: "🌷" },
];
const g4FioriCestini: Sorted[] = [
  ["🍎 melo", 0], ["🍒 ciliegio", 0], ["quercia", 0], ["🌻 girasole", 0], ["🌹 rosa", 0], ["🌾 grano", 0], ["castagno", 0], ["🌷 tulipano", 0],
  ["🌲 pino", 1], ["abete", 1], ["larice", 1], ["cipresso", 1], ["ginepro", 1], ["sequoia", 1], ["tasso", 1], ["cedro del Libano", 1],
];

// Le classi dei vertebrati
const g4VertQuiz: Q[] = [
  { q: "Quali vertebrati hanno la temperatura del corpo costante?", a: "Mammiferi e uccelli", wrong: ["Rettili e anfibi", "Pesci e anfibi", "Pesci e rettili"] },
  { q: "Come si chiamano gli animali a temperatura corporea costante?", a: "Omeotermi", wrong: ["Eterotermi", "Ovipari", "Invertebrati"] },
  { q: "Come si chiamano gli animali la cui temperatura dipende dall'ambiente?", a: "Eterotermi", wrong: ["Omeotermi", "Vivipari", "Vertebrati"] },
  { q: "Quale classe di vertebrati allatta i piccoli?", a: "Mammiferi", wrong: ["Uccelli", "Rettili", "Pesci"] },
  { q: "Quale classe ha il corpo coperto di penne?", a: "Uccelli", wrong: ["Mammiferi", "Rettili", "Anfibi"] },
  { q: "Quale classe ha squame, pinne e branchie?", a: "Pesci", wrong: ["Rettili", "Anfibi", "Mammiferi"] },
  { q: "Quale classe ha pelle nuda e umida e fa la metamorfosi?", a: "Anfibi", wrong: ["Rettili", "Pesci", "Uccelli"] },
  { q: "Quale classe ha squame cornee e depone uova con il guscio a terra?", a: "Rettili", wrong: ["Anfibi", "Pesci", "Mammiferi"] },
  { q: "Come si chiama la trasformazione del girino in rana?", a: "Metamorfosi", wrong: ["Muta", "Migrazione", "Letargo"], visual: "🐸" },
  { q: "Come si chiama il cambio della pelle del serpente?", a: "Muta", wrong: ["Metamorfosi", "Letargo", "Cova"], visual: "🐍" },
  { q: "Che cosa permette a molti pesci di salire e scendere nell'acqua?", a: "La vescica natatoria", wrong: ["Le branchie", "Le squame", "La linea laterale"] },
  { q: "Com'è lo scheletro di squali e razze?", a: "Di cartilagine", wrong: ["Di osso duro", "Di calcare", "Non hanno scheletro"], visual: "🦈" },
  { q: "Che cosa rende leggero lo scheletro degli uccelli?", a: "Le ossa cave", wrong: ["Le ossa piene", "La mancanza di ossa", "Le squame"] },
  { q: "I mammiferi marini come balene e delfini si chiamano…", a: "Cetacei", wrong: ["Crostacei", "Pesci ossei", "Anfibi"], visual: "🐳" },
  { q: "Canguro e koala portano i piccoli in una tasca: sono…", a: "Marsupiali", wrong: ["Cetacei", "Roditori", "Rettili"], visual: "🦘" },
  { q: "L'ornitorinco è un mammifero speciale perché…", a: "Depone le uova", wrong: ["Vola", "Non allatta", "Respira con le branchie"] },
  { q: "Con che cosa respira la balena?", a: "Con i polmoni", wrong: ["Con le branchie", "Con la pelle", "Con le pinne"] },
  { q: "Quale di questi vertebrati NON è un pesce?", a: "Il delfino", wrong: ["Lo squalo", "Il tonno", "L'anguilla"] },
  { q: "Quale di questi vertebrati è un anfibio?", a: "Il tritone", wrong: ["La lucertola", "Il geco", "La biscia"] },
  { q: "Quale di questi vertebrati è un rettile?", a: "Il geco", wrong: ["La salamandra", "Il rospo", "L'anguilla"] },
  { q: "Con che cosa respirano gli anfibi adulti?", a: "Con polmoni e pelle", wrong: ["Solo con le branchie", "Con le trachee", "Con le pinne"] },
];
const g4VertCestini: Sorted[] = [
  ["🐕 cane", 0], ["🐳 balena", 0], ["🦅 aquila", 0], ["🐧 pinguino", 0], ["🦇 pipistrello", 0], ["🧑 essere umano", 0], ["🐔 gallina", 0], ["🐬 delfino", 0],
  ["🐍 serpente", 1], ["🐸 rana", 1], ["trota", 1], ["🦎 lucertola", 1], ["🦈 squalo", 1], ["🐢 tartaruga", 1], ["salamandra", 1], ["🐊 coccodrillo", 1],
];

// Gli invertebrati
const g4InvQuiz: Q[] = [
  { q: "A quale grande gruppo appartengono insetti, ragni e crostacei?", a: "Artropodi", wrong: ["Molluschi", "Anellidi", "Echinodermi"] },
  { q: "Che cosa vuol dire «artropodi»?", a: "Con le zampe articolate", wrong: ["Con il corpo molle", "Con la pelle spinosa", "Con molti anelli"] },
  { q: "A quale gruppo appartiene il lombrico?", a: "Anellidi", wrong: ["Molluschi", "Artropodi", "Echinodermi"] },
  { q: "A quale gruppo appartengono stelle e ricci di mare?", a: "Echinodermi", wrong: ["Molluschi", "Celenterati", "Anellidi"] },
  { q: "A quale gruppo appartengono meduse e coralli?", a: "Celenterati", wrong: ["Poriferi", "Molluschi", "Echinodermi"] },
  { q: "A quale gruppo appartengono le spugne di mare?", a: "Poriferi", wrong: ["Celenterati", "Anellidi", "Artropodi"] },
  { q: "Com'è il corpo dei molluschi?", a: "Molle, spesso con una conchiglia", wrong: ["Diviso in anelli", "Coperto di spine", "Con zampe articolate"], visual: "🐌" },
  { q: "Quante zampe hanno gli insetti?", a: "6", wrong: ["4", "8", "10"], visual: "🐜" },
  { q: "Quante zampe hanno i ragni?", a: "8", wrong: ["6", "10", "12"], visual: "🕷️" },
  { q: "Quante zampe hanno granchi e gamberi?", a: "10", wrong: ["6", "8", "12"], visual: "🦀" },
  { q: "Il ragno è…", a: "Un aracnide", wrong: ["Un insetto", "Un crostaceo", "Un mollusco"] },
  { q: "Lo scorpione è…", a: "Un aracnide", wrong: ["Un insetto", "Un crostaceo", "Un rettile"], visual: "🦂" },
  { q: "Il millepiedi appartiene ai…", a: "Miriapodi", wrong: ["Insetti", "Aracnidi", "Molluschi"] },
  { q: "Come si chiama il rivestimento rigido degli artropodi?", a: "Esoscheletro", wrong: ["Conchiglia", "Cartilagine", "Corteccia"] },
  { q: "Come cresce un artropode, se il suo esoscheletro è rigido?", a: "Fa la muta", wrong: ["Non cresce mai", "Va in letargo", "Si scioglie"] },
  { q: "Quali molluschi hanno i tentacoli attorno alla testa?", a: "I cefalopodi, come il polpo", wrong: ["I bivalvi, come la cozza", "I gasteropodi, come la chiocciola", "Nessuno"], visual: "🐙" },
  { q: "Quali molluschi hanno una conchiglia divisa in due valve?", a: "I bivalvi", wrong: ["I cefalopodi", "I gasteropodi", "Gli anellidi"] },
  { q: "Come si chiama la trasformazione da bruco a farfalla?", a: "Metamorfosi", wrong: ["Muta", "Letargo", "Migrazione"], visual: "🦋" },
  { q: "Quale insetto produce la seta?", a: "Il baco da seta", wrong: ["La formica", "Il grillo", "La coccinella"] },
  { q: "Quali insetti vivono in società organizzate?", a: "Api e formiche", wrong: ["Farfalle e grilli", "Mosche e zanzare", "Cicale e libellule"] },
  { q: "Tra tutti gli animali, gli invertebrati sono…", a: "La grande maggioranza", wrong: ["Una piccola parte", "Circa la metà", "Quasi nessuno"] },
  { q: "Che cosa manca a tutti gli invertebrati?", a: "La colonna vertebrale", wrong: ["La bocca", "Le cellule", "Il movimento"] },
];
const g4InvCestini: Sorted[] = [
  ["🐌 chiocciola", 0], ["🐙 polpo", 0], ["cozza", 0], ["vongola", 0], ["seppia", 0], ["🦑 calamaro", 0], ["ostrica", 0],
  ["🐝 ape", 1], ["🐜 formica", 1], ["🦋 farfalla", 1], ["🦟 zanzara", 1], ["🐞 coccinella", 1], ["🦗 grillo", 1], ["libellula", 1],
  ["🦀 granchio", 2], ["🦐 gambero", 2], ["🦞 aragosta", 2], ["astice", 2], ["scampo", 2], ["paguro", 2], ["porcellino di terra", 2],
];

// Ecosistemi e reti alimentari
const g4RetiQuiz: Q[] = [
  { q: "Come si chiamano più catene alimentari collegate tra loro?", a: "Rete alimentare", wrong: ["Ciclo vitale", "Catena montuosa", "Piramide sociale"], visual: "🕸️" },
  { q: "Che cosa mostra la piramide ecologica?", a: "Quanti viventi ci sono a ogni livello", wrong: ["L'altezza degli alberi", "L'età degli animali", "La forma delle montagne"] },
  { q: "Chi sta alla base della piramide ecologica?", a: "I produttori", wrong: ["I superpredatori", "I carnivori", "Gli onnivori"] },
  { q: "Perché i predatori al vertice della piramide sono pochi?", a: "A ogni passaggio l'energia cala", wrong: ["Perché sono pigri", "Perché vivono poco", "Perché non si riproducono"] },
  { q: "Come si chiamano i carnivori che mangiano altri carnivori?", a: "Consumatori terziari", wrong: ["Consumatori primari", "Produttori", "Decompositori"] },
  { q: "Che cos'è una popolazione?", a: "Individui della stessa specie insieme", wrong: ["Tutti gli animali del mondo", "Un gruppo di rocce", "L'insieme dei climi"] },
  { q: "Che cos'è una comunità biologica?", a: "Tutte le popolazioni di un ambiente", wrong: ["Una sola specie", "Solo le piante", "Solo i non viventi"] },
  { q: "Come si chiama il rapporto in cui due specie si aiutano a vicenda?", a: "Simbiosi", wrong: ["Predazione", "Competizione", "Parassitismo"] },
  { q: "Come si chiama chi vive a spese di un altro vivente, danneggiandolo?", a: "Parassita", wrong: ["Simbionte", "Produttore", "Preda"] },
  { q: "Zecche e pulci sono…", a: "Parassiti", wrong: ["Produttori", "Decompositori", "Erbivori"] },
  { q: "Due specie che cercano lo stesso cibo sono in…", a: "Competizione", wrong: ["Simbiosi", "Letargo", "Migrazione"] },
  { q: "L'ape prende il nettare e trasporta il polline del fiore: è…", a: "Un aiuto reciproco", wrong: ["Una predazione", "Un parassitismo", "Una competizione"], visual: "🐝" },
  { q: "Come si chiama la varietà di specie viventi di un ambiente?", a: "Biodiversità", wrong: ["Biosfera", "Biologia", "Biomassa"] },
  { q: "Una specie scomparsa per sempre è…", a: "Estinta", wrong: ["Migrata", "In letargo", "Mimetizzata"], visual: "🦕" },
  { q: "Come si chiama una specie portata dall'uomo in un ambiente non suo?", a: "Specie aliena", wrong: ["Specie protetta", "Specie estinta", "Specie domestica"] },
  { q: "Che cosa fanno i decompositori nella rete alimentare?", a: "Trasformano i resti in sali minerali", wrong: ["Producono la luce", "Cacciano gli erbivori", "Fanno la fotosintesi"] },
  { q: "Qual è la fonte di energia di quasi tutti gli ecosistemi?", a: "Il Sole", wrong: ["Il vento", "La Luna", "Il terreno"], visual: "☀️" },
  { q: "In un ecosistema, se diminuiscono i predatori, le prede…", a: "Aumentano", wrong: ["Diminuiscono", "Scompaiono subito", "Diventano predatori"] },
  { q: "Quale intervento dell'uomo danneggia gli ecosistemi?", a: "Il disboscamento", wrong: ["La creazione di parchi", "Il rimboschimento", "La raccolta differenziata"] },
  { q: "Quale azione aiuta a proteggere gli ecosistemi?", a: "Creare aree protette", wrong: ["Tagliare tutti i boschi", "Abbandonare rifiuti", "Prosciugare gli stagni"] },
];
const g4RetiOrdine: Seq[] = [
  { prompt: "Catena alimentare del mare", tokens: ["fitoplancton", "zooplancton", "acciuga", "tonno", "squalo"] },
  { prompt: "Catena alimentare del prato", tokens: ["erba", "cavalletta", "lucertola", "serpente", "poiana"] },
  { prompt: "Catena alimentare del bosco", tokens: ["foglie", "bruco", "cinciallegra", "sparviere"] },
  { prompt: "Catena alimentare dello stagno", tokens: ["alghe", "lumaca d'acqua", "pesce", "airone"] },
  { prompt: "Catena alimentare del bosco, di notte", tokens: ["ghiande", "topo selvatico", "donnola", "gufo reale"] },
  { prompt: "Catena alimentare della savana", tokens: ["erba", "gazzella", "ghepardo"] },
  { prompt: "Catena alimentare della tundra", tokens: ["licheni", "renna", "lupo"] },
];
const g4RetiCestini: Sorted[] = [
  ["🐇 lepre", 0], ["🦗 cavalletta", 0], ["🦓 zebra", 0], ["🐛 bruco", 0], ["🦌 cervo", 0], ["🐄 mucca", 0], ["🐑 pecora", 0], ["afide", 0],
  ["🦊 volpe", 1], ["🐸 rana", 1], ["🦁 leone", 1], ["falco", 1], ["🐺 lupo", 1], ["🕷️ ragno", 1], ["🐞 coccinella", 1], ["🦉 gufo", 1],
];

// Miscugli e soluzioni
const g4MiscugliQuiz: Q[] = [
  { q: "Che cos'è un miscuglio?", a: "Un insieme di più sostanze", wrong: ["Una sola sostanza pura", "Un passaggio di stato", "Un tipo di energia"] },
  { q: "In un miscuglio eterogeneo i componenti…", a: "Si distinguono ancora", wrong: ["Non si distinguono più", "Spariscono", "Diventano un gas"] },
  { q: "In un miscuglio omogeneo i componenti…", a: "Non si distinguono più", wrong: ["Si vedono a occhio nudo", "Restano a strati", "Vanno tutti a fondo"] },
  { q: "Come si chiama un miscuglio omogeneo come acqua e sale?", a: "Soluzione", wrong: ["Sospensione", "Emulsione", "Filtrato"] },
  { q: "Nell'acqua salata, l'acqua è…", a: "Il solvente", wrong: ["Il soluto", "Il filtro", "Il residuo"] },
  { q: "Nell'acqua salata, il sale è…", a: "Il soluto", wrong: ["Il solvente", "Il filtro", "Il residuo"], visual: "🧂" },
  { q: "Come si chiama una sostanza che si scioglie in acqua?", a: "Solubile", wrong: ["Insolubile", "Impermeabile", "Infiammabile"] },
  { q: "Quale sostanza è insolubile in acqua?", a: "La sabbia", wrong: ["Lo zucchero", "Il sale", "Lo sciroppo"] },
  { q: "Come separo la sabbia dall'acqua?", a: "Con la filtrazione", wrong: ["Con la calamita", "Con le pinzette", "Con il termometro"] },
  { q: "Come recupero il sale sciolto nell'acqua?", a: "Facendo evaporare l'acqua", wrong: ["Con un filtro di carta", "Con la calamita", "Con un setaccio"] },
  { q: "Come separo la limatura di ferro dalla sabbia?", a: "Con la calamita", wrong: ["Con il filtro", "Con l'evaporazione", "Con la decantazione"], visual: "🧲" },
  { q: "Lascio riposare acqua e terra: la terra va sul fondo. È la…", a: "Decantazione", wrong: ["Filtrazione", "Evaporazione", "Distillazione"] },
  { q: "Come separo sassolini e sabbia asciutti?", a: "Con il setaccio", wrong: ["Con la calamita", "Con l'evaporazione", "Con la distillazione"] },
  { q: "Olio e acqua mescolati…", a: "Si separano: l'olio galleggia", wrong: ["Formano una soluzione", "L'olio va a fondo", "Diventano un gas"] },
  { q: "Una soluzione in cui non si scioglie più altro soluto è…", a: "Satura", wrong: ["Diluita", "Filtrata", "Eterogenea"] },
  { q: "Se aggiungo acqua a un succo concentrato, lo rendo…", a: "Più diluito", wrong: ["Più concentrato", "Saturo", "Solido"], visual: "🧃" },
  { q: "Lo zucchero si scioglie più in fretta nell'acqua…", a: "Calda", wrong: ["Fredda", "Ghiacciata", "Ferma e gelida"] },
  { q: "L'aria pulita è…", a: "Un miscuglio omogeneo di gas", wrong: ["Una sostanza pura", "Un miscuglio eterogeneo", "Un liquido"] },
  { q: "Come si chiama un miscuglio omogeneo di metalli, come il bronzo?", a: "Lega", wrong: ["Soluto", "Sospensione", "Minerale"] },
  { q: "Dove si ricava il sale dall'acqua di mare?", a: "Nelle saline", wrong: ["Nelle miniere di carbone", "Nei depuratori", "Nelle centrali"] },
];
const g4MiscugliCestini: Sorted[] = [
  ["acqua e sabbia", 0], ["acqua e olio", 0], ["sabbia e sassolini", 0], ["riso e fagioli", 0], ["insalata mista", 0], ["limatura e sabbia", 0], ["minestrone", 0], ["acqua e segatura", 0],
  ["acqua e sale", 1], ["acqua e zucchero", 1], ["tè zuccherato", 1], ["acqua di mare limpida", 1], ["aceto", 1], ["aria pulita", 1], ["sciroppo e acqua", 1], ["bronzo", 1],
];

// Aria e atmosfera
const g4AtmoQuiz: Q[] = [
  { q: "In quale strato dell'atmosfera viviamo e si formano le nuvole?", a: "Troposfera", wrong: ["Stratosfera", "Mesosfera", "Esosfera"], visual: "☁️" },
  { q: "In quale strato si trova la fascia di ozono?", a: "Stratosfera", wrong: ["Troposfera", "Termosfera", "Esosfera"] },
  { q: "Da che cosa ci protegge l'ozono?", a: "Dai raggi ultravioletti", wrong: ["Dalla pioggia", "Dal vento", "Dai fulmini"] },
  { q: "Quale gas forma circa il 78% dell'aria?", a: "Azoto", wrong: ["Ossigeno", "Anidride carbonica", "Idrogeno"] },
  { q: "Quale gas forma circa il 21% dell'aria?", a: "Ossigeno", wrong: ["Azoto", "Anidride carbonica", "Argon"] },
  { q: "Che cosa trattiene l'atmosfera attorno alla Terra?", a: "La forza di gravità", wrong: ["Il vento", "Le nuvole", "La Luna"], visual: "🌍" },
  { q: "Che cos'è l'effetto serra naturale?", a: "Alcuni gas trattengono il calore", wrong: ["Le piante crescono in serra", "Il vento raffredda la Terra", "La pioggia pulisce l'aria"] },
  { q: "Quale gas, se aumenta troppo, rafforza l'effetto serra?", a: "L'anidride carbonica", wrong: ["L'ossigeno", "L'azoto", "L'argon"] },
  { q: "Che cosa provoca l'aumento dell'effetto serra?", a: "Il riscaldamento globale", wrong: ["Il raffreddamento dei mari", "Più neve ai Poli", "Giornate più corte"] },
  { q: "Che cosa produce molta anidride carbonica?", a: "Bruciare carbone e petrolio", wrong: ["Piantare alberi", "Usare la bicicletta", "I pannelli solari"], visual: "🏭" },
  { q: "Il vento soffia…", a: "Dall'alta alla bassa pressione", wrong: ["Dalla bassa all'alta pressione", "Sempre da nord", "Solo di giorno"], visual: "🌬️" },
  { q: "L'alta pressione, di solito, porta…", a: "Tempo bello e stabile", wrong: ["Temporali in arrivo", "Piogge forti", "Bufere"] },
  { q: "La bassa pressione, di solito, porta…", a: "Nuvole e pioggia", wrong: ["Cielo sereno", "Caldo secco", "Aria ferma e limpida"] },
  { q: "Che cos'è l'umidità dell'aria?", a: "La quantità di vapore acqueo", wrong: ["La quantità di polvere", "La velocità del vento", "Il peso delle nuvole"] },
  { q: "Con quale strumento si misura l'umidità?", a: "L'igrometro", wrong: ["Il barometro", "L'anemometro", "Il pluviometro"] },
  { q: "Che cosa sono le piogge acide?", a: "Piogge inquinate da gas nocivi", wrong: ["Piogge molto fredde", "Piogge di acqua salata", "Piogge tropicali"] },
  { q: "Che cosa sono le polveri sottili?", a: "Minuscole particelle inquinanti", wrong: ["Granelli di sabbia del mare", "Fiocchi di neve", "Goccioline di rugiada"] },
  { q: "Perché in alta montagna si respira a fatica?", a: "L'aria è più rarefatta", wrong: ["L'aria è più pesante", "C'è troppo ossigeno", "Fa troppo caldo"], visual: "🏔️" },
  { q: "Che cosa sono le «stelle cadenti»?", a: "Meteore che bruciano nell'atmosfera", wrong: ["Stelle che cadono sulla Terra", "Aerei molto veloci", "Fulmini lontani"], visual: "🌠" },
  { q: "Con quale strumento si misura la pressione atmosferica?", a: "Il barometro", wrong: ["Il termometro", "L'igrometro", "L'anemometro"] },
];
const g4AtmoOrdine: Seq[] = [
  { prompt: "Gli strati dell'atmosfera, dal suolo", tokens: ["troposfera", "stratosfera", "mesosfera", "termosfera", "esosfera"] },
  { prompt: "Gli strati dell'atmosfera, dallo spazio", tokens: ["esosfera", "termosfera", "mesosfera", "stratosfera", "troposfera"] },
  { prompt: "I gas dell'aria, dal più abbondante", tokens: ["azoto", "ossigeno", "argon"] },
  { prompt: "Dalla pressione dell'aria più alta alla più bassa", tokens: ["livello del mare", "collina", "alta montagna", "Monte Everest"] },
  { prompt: "Il vento, dal più debole al più forte", tokens: ["calma", "brezza", "vento forte", "burrasca", "uragano"] },
  { prompt: "Dal suolo verso lo spazio", tokens: ["suolo", "nuvole basse", "strato di ozono", "satelliti"] },
];

// L'acqua, risorsa preziosa
const g4AcquaQuiz: Q[] = [
  { q: "Qual è la formula chimica dell'acqua?", a: "H₂O", wrong: ["CO₂", "O₂", "NaCl"], visual: "💧" },
  { q: "Da quali elementi è formata l'acqua?", a: "Idrogeno e ossigeno", wrong: ["Azoto e ossigeno", "Carbonio e idrogeno", "Sale e ossigeno"] },
  { q: "Che cosa succede al volume dell'acqua quando ghiaccia?", a: "Aumenta", wrong: ["Diminuisce", "Resta uguale", "Si dimezza"], visual: "🧊" },
  { q: "Perché il ghiaccio galleggia sull'acqua?", a: "È meno denso dell'acqua liquida", wrong: ["È più pesante", "Contiene sale", "È pieno di ferro"] },
  { q: "Che cosa permette a piccoli insetti di camminare sull'acqua?", a: "La tensione superficiale", wrong: ["La capillarità", "L'evaporazione", "La solubilità"] },
  { q: "Come si chiama la salita dell'acqua nei tubicini sottili?", a: "Capillarità", wrong: ["Tensione superficiale", "Galleggiamento", "Evaporazione"] },
  { q: "Nei vasi comunicanti l'acqua raggiunge…", a: "Lo stesso livello", wrong: ["Livelli sempre diversi", "Solo il vaso più largo", "Solo il vaso più alto"] },
  { q: "L'acqua è chiamata «solvente universale» perché…", a: "Scioglie moltissime sostanze", wrong: ["Si trova ovunque", "È sempre pulita", "Non evapora mai"] },
  { q: "Di quanta acqua è fatto, circa, il corpo umano?", a: "Circa il 65%", wrong: ["Circa il 10%", "Circa il 30%", "Circa il 99%"] },
  { q: "Quanta dell'acqua della Terra è dolce?", a: "Circa il 3%", wrong: ["Circa il 30%", "Circa il 50%", "Circa il 97%"], visual: "🌍" },
  { q: "Che cosa fa il depuratore?", a: "Pulisce le acque di scarico", wrong: ["Sala l'acqua", "Scalda l'acqua delle case", "Produce le nuvole"] },
  { q: "Che cosa vuol dire «acqua potabile»?", a: "Che si può bere senza pericoli", wrong: ["Che è salata", "Che è piovana", "Che è bollente"], visual: "🚰" },
  { q: "In quale attività si usa più acqua dolce nel mondo?", a: "In agricoltura", wrong: ["Nelle case", "Nelle piscine", "Nelle scuole"] },
  { q: "Quale gesto fa risparmiare più acqua?", a: "Fare la doccia invece del bagno", wrong: ["Lasciare aperto il rubinetto", "Lavare l'auto ogni giorno", "Annaffiare a mezzogiorno"], visual: "🚿" },
  { q: "Che cosa produce una centrale idroelettrica con la forza dell'acqua?", a: "Energia elettrica", wrong: ["Acqua potabile", "Sale marino", "Gas metano"] },
  { q: "Che cos'è la siccità?", a: "Una lunga mancanza di pioggia", wrong: ["Una pioggia fortissima", "Un fiume in piena", "Una nevicata"] },
  { q: "Che cos'è un'alluvione?", a: "Acqua che esce dai fiumi e allaga", wrong: ["Una lunga siccità", "Un vento caldo", "Una frana di neve"] },
  { q: "L'acqua del mare gela a una temperatura…", a: "Più bassa di 0 °C", wrong: ["Più alta di 0 °C", "Di 100 °C", "Uguale a 37 °C"] },
  { q: "Che cosa inquina le acque?", a: "Scarichi e rifiuti", wrong: ["I pesci", "Le alghe marine", "Le onde"] },
  { q: "A quale temperatura l'acqua ha la densità massima?", a: "A circa 4 °C", wrong: ["A 0 °C", "A 100 °C", "A 37 °C"] },
];
const g4AcquaCestini: Sorted[] = [
  ["fiume Po", 0], ["lago di Garda", 0], ["ghiacciaio", 0], ["torrente", 0], ["falda acquifera", 0], ["pioggia", 0], ["neve", 0], ["sorgente", 0],
  ["Oceano Pacifico", 1], ["Mar Mediterraneo", 1], ["Oceano Atlantico", 1], ["Mare Adriatico", 1], ["Oceano Indiano", 1], ["Mar Tirreno", 1], ["Mar Morto", 1], ["Mar Ionio", 1],
];

// Il calore si propaga
const g4CaloreQuiz: Q[] = [
  { q: "In quanti modi si propaga il calore?", a: "3", wrong: ["1", "2", "5"] },
  { q: "Come si propaga il calore nei solidi?", a: "Per conduzione", wrong: ["Per convezione", "Per irraggiamento", "Per evaporazione"] },
  { q: "Come si propaga il calore in liquidi e gas?", a: "Per convezione", wrong: ["Per conduzione", "Per irraggiamento", "Per fusione"] },
  { q: "Come arriva il calore del Sole sulla Terra?", a: "Per irraggiamento", wrong: ["Per conduzione", "Per convezione", "Per contatto"], visual: "☀️" },
  { q: "Quale modo di propagazione funziona anche nel vuoto?", a: "L'irraggiamento", wrong: ["La conduzione", "La convezione", "Nessuno"] },
  { q: "In pentola l'acqua calda sale e quella fredda scende: sono…", a: "Moti convettivi", wrong: ["Onde sonore", "Passaggi di stato", "Soluzioni"] },
  { q: "Quale materiale è un buon conduttore di calore?", a: "L'alluminio", wrong: ["Il sughero", "La lana", "Il polistirolo"] },
  { q: "Quale materiale è un buon isolante termico?", a: "Il polistirolo", wrong: ["Il rame", "Il ferro", "L'argento"] },
  { q: "Perché il thermos tiene calde le bevande?", a: "Ha pareti isolanti", wrong: ["Ha una piccola stufa", "È di metallo pieno", "Contiene acqua bollente"] },
  { q: "La temperatura indica…", a: "Quanto è caldo o freddo un corpo", wrong: ["Quanto pesa un corpo", "Quanto è grande un corpo", "Quanto è duro un corpo"], visual: "🌡️" },
  { q: "Il calore è…", a: "Energia che passa tra due corpi", wrong: ["Una sostanza invisibile", "Un tipo di gas", "Un numero sul termometro"] },
  { q: "Due corpi a contatto, uno caldo e uno freddo, dopo un po'…", a: "Hanno la stessa temperatura", wrong: ["Si scambiano di posto", "Diventano entrambi più caldi", "Diventano entrambi gelati"] },
  { q: "Che cosa succede ai binari del treno d'estate?", a: "Si dilatano", wrong: ["Si accorciano", "Fondono", "Diventano più leggeri"], visual: "🛤️" },
  { q: "Perché i vestiti scuri d'estate tengono più caldo?", a: "Assorbono più radiazione solare", wrong: ["Sono più pesanti", "Riflettono la luce", "Sono più stretti"] },
  { q: "Che cosa usano le case per non disperdere calore d'inverno?", a: "Materiali isolanti", wrong: ["Finestre sempre aperte", "Pareti di metallo", "Tetti di vetro sottile"], visual: "🏠" },
  { q: "Quale scala di temperatura si usa negli Stati Uniti?", a: "Fahrenheit", wrong: ["Celsius", "Richter", "Mercalli"] },
  { q: "Per avere una combustione servono un combustibile e…", a: "L'ossigeno", wrong: ["L'azoto", "L'acqua", "La sabbia"], visual: "🔥" },
  { q: "Che cosa libera la combustione?", a: "Calore e luce", wrong: ["Freddo e buio", "Solo acqua", "Solo ossigeno"] },
  { q: "La brezza di mare nasce perché, di giorno, la terra…", a: "Si scalda più in fretta del mare", wrong: ["Si raffredda più del mare", "È più bagnata del mare", "È più bassa del mare"] },
];
const g4CaloreCestini: Sorted[] = [
  ["cucchiaino nel tè", 0], ["padella sul fuoco", 0], ["ferro da stiro", 0], ["mano sul termosifone", 0], ["piedi su sabbia calda", 0], ["borsa dell'acqua calda", 0],
  ["acqua che bolle", 1], ["mongolfiera", 1], ["brezza di mare", 1], ["fumo che sale", 1], ["correnti oceaniche", 1], ["aria sopra la stufa", 1],
  ["raggi del Sole", 2], ["calore del falò", 2], ["lampada a infrarossi", 2], ["brace del camino", 2], ["stufetta a raggi", 2],
];

// Suolo e rocce
const g4RocceQuiz: Q[] = [
  { q: "Come si chiamano le rocce nate dal raffreddamento del magma?", a: "Magmatiche", wrong: ["Sedimentarie", "Metamorfiche", "Organiche"], visual: "🌋" },
  { q: "Come si chiamano le rocce formate da strati di detriti depositati?", a: "Sedimentarie", wrong: ["Magmatiche", "Metamorfiche", "Vulcaniche"] },
  { q: "Come si chiamano le rocce trasformate da calore e pressione?", a: "Metamorfiche", wrong: ["Magmatiche", "Sedimentarie", "Vulcaniche"] },
  { q: "In quali rocce si trovano di solito i fossili?", a: "Nelle sedimentarie", wrong: ["Nelle magmatiche", "Nelle metamorfiche", "Nelle vulcaniche"] },
  { q: "Il marmo è una roccia…", a: "Metamorfica", wrong: ["Magmatica", "Sedimentaria", "Vulcanica"] },
  { q: "Il granito è una roccia…", a: "Magmatica", wrong: ["Sedimentaria", "Metamorfica", "Organica"] },
  { q: "Il calcare è una roccia…", a: "Sedimentaria", wrong: ["Magmatica", "Metamorfica", "Vulcanica"] },
  { q: "Quale roccia vulcanica è così leggera da galleggiare?", a: "La pomice", wrong: ["Il granito", "Il marmo", "Il basalto"] },
  { q: "Di che cosa sono fatte le rocce?", a: "Di minerali", wrong: ["Di sole conchiglie", "Di legno pietrificato", "Di ghiaccio antico"] },
  { q: "Qual è il minerale più duro in natura?", a: "Il diamante", wrong: ["Il talco", "Il gesso", "Il quarzo"], visual: "💎" },
  { q: "Quale di questi minerali è il più tenero?", a: "Il talco", wrong: ["Il diamante", "Il quarzo", "Il topazio"] },
  { q: "Come si chiama il lento consumo delle rocce per pioggia, vento e gelo?", a: "Erosione", wrong: ["Eruzione", "Evaporazione", "Fotosintesi"] },
  { q: "Che cosa rende fertile il suolo?", a: "L'humus", wrong: ["La ghiaia", "La roccia madre", "La sabbia"] },
  { q: "Come si chiama un terreno che lascia passare l'acqua?", a: "Permeabile", wrong: ["Impermeabile", "Compatto", "Roccioso"] },
  { q: "Quale terreno è impermeabile?", a: "L'argilla", wrong: ["La sabbia", "La ghiaia", "Il terriccio soffice"] },
  { q: "Che cosa causa la desertificazione?", a: "Siccità e sfruttamento del suolo", wrong: ["Troppe piogge", "Troppi alberi", "Il gelo dei Poli"], visual: "🏜️" },
  { q: "Come si protegge un pendio dalle frane?", a: "Piantando alberi", wrong: ["Tagliando tutti gli alberi", "Asfaltandolo", "Bruciando l'erba"] },
  { q: "Alternare le coltivazioni per non impoverire il suolo si chiama…", a: "Rotazione delle colture", wrong: ["Monocoltura", "Disboscamento", "Irrigazione"] },
  { q: "Che cos'è il magma?", a: "Roccia fusa sotto la crosta", wrong: ["Acqua bollente", "Sabbia rovente", "Gas freddo"] },
  { q: "Da dove viene la sabbia delle spiagge?", a: "Dallo sgretolamento delle rocce", wrong: ["Dal sale del mare", "Dalle alghe secche", "Dalla polvere del cielo"], visual: "🏖️" },
];
const g4RocceCestini: Sorted[] = [
  ["granito", 0], ["basalto", 0], ["ossidiana", 0], ["pomice", 0], ["porfido", 0],
  ["calcare", 1], ["arenaria", 1], ["argilla", 1], ["travertino", 1], ["gesso", 1], ["conglomerato", 1],
  ["marmo", 2], ["ardesia", 2], ["gneiss", 2], ["scisto", 2], ["quarzite", 2],
];

const quarta: Skill[] = [
  skill(
    sci("sci-regni-viventi", ["g4", "m1"], 1, "👑", "I regni dei viventi", "The kingdoms of life"),
    quizBank(g4RegniQuiz),
    sortBank(["Animali", "Piante", "Funghi"], g4RegniCestini, { prompt: { it: "A quale regno appartiene?", en: "Which kingdom does it belong to?" } }),
  ),
  skill(
    sci("sci-cellula", ["g4"], 2, "🔬", "La cellula", "The cell"),
    quizBank(g4CellulaQuiz),
    pairBank(g4CellulaCoppie),
    sortBank(["Unicellulare", "Pluricellulare"], g4CellulaCestini, { prompt: { it: "Una sola cellula o tante cellule?", en: "One cell or many cells?" } }),
  ),
  skill(sci("sci-fotosintesi", ["g4", "m1"], 3, "☀️", "La fotosintesi", "Photosynthesis"), quizBank(g4FotoQuiz), seqBank(g4FotoOrdine, ORDINE)),
  skill(
    sci("sci-piante-fiori-semi", ["g4", "m1"], 4, "🌸", "Piante: fiori e semi", "Plants: flowers and seeds"),
    quizBank(g4FioriQuiz),
    sortBank(["Angiosperme", "Gimnosperme"], g4FioriCestini, { prompt: { it: "Semi nel frutto (angiosperme) o semi nudi (gimnosperme)?", en: "Angiosperm or gymnosperm?" } }),
  ),
  skill(
    sci("sci-classi-vertebrati", ["g4", "m1"], 5, "🐘", "Le classi dei vertebrati", "Classes of vertebrates"),
    quizBank(g4VertQuiz),
    sortBank(["Sangue caldo", "Sangue freddo"], g4VertCestini, { prompt: { it: "Temperatura costante (sangue caldo) o variabile (sangue freddo)?", en: "Warm-blooded or cold-blooded?" } }),
  ),
  skill(
    sci("sci-invertebrati", ["g4", "m1"], 6, "🦋", "Gli invertebrati", "Invertebrates"),
    quizBank(g4InvQuiz),
    sortBank(["Molluschi", "Insetti", "Crostacei"], g4InvCestini, { prompt: { it: "A quale gruppo appartiene?", en: "Which group does it belong to?" } }),
  ),
  skill(
    sci("sci-reti-alimentari", ["g4"], 7, "🕸️", "Ecosistemi e reti alimentari", "Ecosystems and food webs"),
    quizBank(g4RetiQuiz),
    seqBank(g4RetiOrdine, { it: "Chi è mangiato da chi? Metti in ordine", en: "Who is eaten by whom?" }),
    sortBank(["Consumatore 1º", "Consumatore 2º"], g4RetiCestini, { prompt: { it: "Consumatore primario (mangia piante) o secondario (mangia animali)?", en: "Primary or secondary consumer?" } }),
  ),
  skill(
    sci("sci-miscugli-soluzioni", ["g4", "m1"], 7, "🧪", "Miscugli e soluzioni", "Mixtures and solutions"),
    quizBank(g4MiscugliQuiz),
    sortBank(["Eterogeneo", "Omogeneo"], g4MiscugliCestini, { prompt: { it: "Miscuglio eterogeneo o omogeneo (soluzione)?", en: "Heterogeneous or homogeneous mixture?" } }),
  ),
  skill(sci("sci-atmosfera", ["g4"], 8, "🌍", "Aria e atmosfera", "Air and atmosphere"), quizBank(g4AtmoQuiz), seqBank(g4AtmoOrdine, ORDINE)),
  skill(
    sci("sci-acqua-risorsa", ["g4"], 9, "🚰", "L'acqua, risorsa preziosa", "Water, a precious resource"),
    quizBank(g4AcquaQuiz),
    sortBank(["Acqua dolce", "Acqua salata"], g4AcquaCestini, { prompt: { it: "Acqua dolce o acqua salata?", en: "Fresh water or salt water?" } }),
  ),
  skill(
    sci("sci-calore-propagazione", ["g4", "m1"], 9, "🔥", "Il calore si propaga", "How heat travels"),
    quizBank(g4CaloreQuiz),
    sortBank(["Conduzione", "Convezione", "Irraggiamento"], g4CaloreCestini, { prompt: { it: "Come si propaga il calore?", en: "How does the heat travel?" } }),
  ),
  skill(
    sci("sci-suolo-rocce", ["g4"], 10, "⛰️", "Suolo e rocce", "Soil and rocks"),
    quizBank(g4RocceQuiz),
    sortBank(["Magmatica", "Sedimentaria", "Metamorfica"], g4RocceCestini, { prompt: { it: "Che tipo di roccia è?", en: "What kind of rock is it?" } }),
  ),
];

// =============================================================================================
// CLASSE QUINTA (g5) — molti argomenti proseguono alle medie
// =============================================================================================

// Com'è fatto il corpo umano
const APPARATI = ["Digerente", "Respiratorio", "Circolatorio", "Nervoso", "Scheletrico", "Muscolare", "Escretore"];
const apparato = (q: string, a: string, visual?: string): Q => ({ q, a, wrong: APPARATI.filter((x) => x !== a), visual });
const g5CorpoQuiz: Q[] = [
  { q: "Qual è la più piccola unità vivente del corpo umano?", a: "La cellula", wrong: ["Il tessuto", "L'organo", "L'apparato"] },
  { q: "Che cosa formano cellule simili con lo stesso compito?", a: "Un tessuto", wrong: ["Un organo", "Un apparato", "Un organismo"] },
  { q: "Che cosa formano più tessuti che lavorano insieme?", a: "Un organo", wrong: ["Una cellula", "Un apparato", "Un nucleo"] },
  { q: "Che cosa formano più organi che collaborano a una funzione?", a: "Un apparato", wrong: ["Un tessuto", "Una cellula", "Un nucleo"] },
  apparato("Quale apparato trasforma il cibo in sostanze nutritive?", "Digerente", "🍎"),
  apparato("Quale apparato fa entrare l'ossigeno nel corpo?", "Respiratorio"),
  apparato("Quale apparato trasporta il sangue in tutto il corpo?", "Circolatorio", "❤️"),
  apparato("Quale sistema controlla il corpo e riceve i segnali dei sensi?", "Nervoso", "🧠"),
  apparato("Quale apparato sostiene il corpo e protegge gli organi interni?", "Scheletrico", "🦴"),
  apparato("Quale apparato, insieme alle ossa, permette i movimenti?", "Muscolare", "💪"),
  apparato("Quale apparato elimina le sostanze di rifiuto con l'urina?", "Escretore"),
  apparato("Lo stomaco fa parte dell'apparato…", "Digerente"),
  apparato("I polmoni fanno parte dell'apparato…", "Respiratorio"),
  apparato("Il cervello fa parte del sistema…", "Nervoso"),
  apparato("Il femore fa parte dell'apparato…", "Scheletrico"),
  apparato("Il cuore fa parte dell'apparato…", "Circolatorio"),
  apparato("I reni fanno parte dell'apparato…", "Escretore"),
  { q: "Il cuore è…", a: "Un organo", wrong: ["Un tessuto", "Un apparato", "Una cellula"], visual: "❤️" },
  { q: "Il sangue è…", a: "Un tessuto liquido", wrong: ["Un organo", "Un apparato", "Una cellula sola"] },
  { q: "Di quante cellule è fatto, circa, il corpo umano?", a: "Decine di migliaia di miliardi", wrong: ["Circa mille", "Circa un milione", "Circa cento"] },
  { q: "Quale tessuto riveste il corpo e gli organi?", a: "Tessuto epiteliale", wrong: ["Tessuto muscolare", "Tessuto nervoso", "Tessuto osseo"] },
];
const g5CorpoOrdine: Seq[] = [
  { prompt: "Dal più piccolo al più grande", tokens: ["cellula", "tessuto", "organo", "apparato", "organismo"] },
  { prompt: "Dal più grande al più piccolo", tokens: ["organismo", "apparato", "organo", "tessuto", "cellula"] },
  { prompt: "Le età della vita", tokens: ["neonato", "bambino", "adolescente", "adulto", "anziano"] },
  { prompt: "Dal più piccolo al più grande", tokens: ["atomo", "molecola", "cellula", "tessuto", "organo"] },
  { prompt: "Le ossa, dall'alto verso il basso", tokens: ["cranio", "costole", "bacino", "femore", "tibia"] },
  { prompt: "Il viaggio dell'aria", tokens: ["naso", "trachea", "bronchi", "polmoni"] },
];
const g5CorpoCestini: Sorted[] = [
  ["stomaco", 0], ["intestino", 0], ["esofago", 0], ["fegato", 0], ["bocca e denti", 0], ["pancreas", 0],
  ["polmoni", 1], ["trachea", 1], ["bronchi", 1], ["naso", 1], ["laringe", 1], ["alveoli", 1],
  ["cuore", 2], ["arterie", 2], ["vene", 2], ["capillari", 2], ["sangue", 2], ["aorta", 2],
];

// Scheletro e muscoli
const g5OssaQuiz: Q[] = [
  { q: "Quante ossa ha, circa, lo scheletro di un adulto?", a: "206", wrong: ["106", "306", "56"], visual: "🦴" },
  { q: "Qual è l'osso più lungo del corpo?", a: "Il femore", wrong: ["L'omero", "La tibia", "Il perone"] },
  { q: "Quali sono le ossa più piccole del corpo?", a: "Gli ossicini dell'orecchio", wrong: ["Le falangi", "Le costole", "Le vertebre"] },
  { q: "Che cosa protegge il cranio?", a: "Il cervello", wrong: ["Il cuore", "I polmoni", "Lo stomaco"] },
  { q: "Che cosa protegge la gabbia toracica?", a: "Cuore e polmoni", wrong: ["Il cervello", "L'intestino", "La vescica"] },
  { q: "Che cosa protegge la colonna vertebrale?", a: "Il midollo spinale", wrong: ["Il cuore", "Il fegato", "Lo stomaco"] },
  { q: "Da quante vertebre è formata, circa, la colonna vertebrale?", a: "33", wrong: ["12", "20", "50"] },
  { q: "Come si chiamano i punti in cui due ossa si incontrano?", a: "Articolazioni", wrong: ["Tendini", "Cartilagini", "Fibre"] },
  { q: "Che cosa collega i muscoli alle ossa?", a: "I tendini", wrong: ["I legamenti", "I nervi", "Le vene"] },
  { q: "Che cosa tiene unite le ossa nelle articolazioni?", a: "I legamenti", wrong: ["I tendini", "I capillari", "Le unghie"] },
  { q: "Che cosa c'è dentro le ossa e produce le cellule del sangue?", a: "Il midollo osseo", wrong: ["Il midollo spinale", "La cartilagine", "Il tendine"] },
  { q: "Quale minerale rende dure le ossa?", a: "Il calcio", wrong: ["Il ferro", "Il sodio", "Lo iodio"], visual: "🥛" },
  { q: "Quanti muscoli ha, circa, il corpo umano?", a: "Più di 600", wrong: ["Circa 50", "Circa 100", "Circa 206"], visual: "💪" },
  { q: "Come lavorano i muscoli per muovere un osso?", a: "Si contraggono e si rilassano", wrong: ["Si allungano soltanto", "Spingono l'osso", "Girano su se stessi"] },
  { q: "Quali muscoli muoviamo quando lo decidiamo noi?", a: "I muscoli volontari", wrong: ["I muscoli involontari", "Il muscolo cardiaco", "Nessuno"] },
  { q: "Il cuore è un muscolo…", a: "Involontario", wrong: ["Volontario", "Scheletrico", "Che di notte si ferma"] },
  { q: "Quale muscolo piega il braccio?", a: "Il bicipite", wrong: ["Il tricipite", "Il quadricipite", "Il polpaccio"] },
  { q: "Quali ossa sono unite da articolazioni fisse?", a: "Le ossa del cranio", wrong: ["Le ossa del ginocchio", "Le ossa del gomito", "Le ossa della spalla"] },
  { q: "Che cosa riveste le estremità delle ossa nelle articolazioni?", a: "La cartilagine", wrong: ["Il tendine", "Il muscolo", "La pelle"] },
  { q: "Come si chiama la rottura di un osso?", a: "Frattura", wrong: ["Distorsione", "Strappo", "Crampo"] },
  { q: "Che cosa fa bene alle ossa?", a: "Calcio, movimento e luce solare", wrong: ["Bibite e divano", "Stare sempre seduti", "Dormire poco"] },
  { q: "Come si chiama l'osso tra la spalla e il gomito?", a: "Omero", wrong: ["Femore", "Radio", "Tibia"] },
];
const g5OssaCoppie: Pair[] = [
  ["cranio", "testa"], ["femore", "coscia"], ["omero", "braccio"], ["tibia", "gamba"], ["costole", "torace"],
  ["vertebre", "schiena"], ["falangi", "dita"], ["rotula", "ginocchio"], ["scapola", "spalla"], ["mandibola", "bocca"],
];
const g5OssaCestini: Sorted[] = [
  ["femore", 0], ["tibia", 0], ["omero", 0], ["cranio", 0], ["costola", 0], ["vertebra", 0], ["scapola", 0],
  ["bicipite", 1], ["tricipite", 1], ["quadricipite", 1], ["deltoide", 1], ["pettorale", 1], ["addominali", 1], ["diaframma", 1],
  ["ginocchio", 2], ["gomito", 2], ["spalla", 2], ["anca", 2], ["polso", 2], ["caviglia", 2],
];

// L'apparato digerente
const g5DigerenteQuiz: Q[] = [
  { q: "Dove inizia la digestione?", a: "Nella bocca", wrong: ["Nello stomaco", "Nell'intestino", "Nell'esofago"] },
  { q: "Quale liquido, in bocca, inizia a trasformare il cibo?", a: "La saliva", wrong: ["La bile", "Il succo gastrico", "Il sangue"] },
  { q: "Quale tubo porta il cibo dalla bocca allo stomaco?", a: "L'esofago", wrong: ["La trachea", "L'intestino", "L'aorta"] },
  { q: "Che cosa produce lo stomaco per digerire?", a: "I succhi gastrici", wrong: ["La saliva", "La bile", "L'insulina"] },
  { q: "Dove vengono assorbite le sostanze nutritive?", a: "Nell'intestino tenue", wrong: ["Nell'esofago", "Nello stomaco", "Nell'intestino crasso"] },
  { q: "Che cosa assorbe soprattutto l'intestino crasso?", a: "L'acqua", wrong: ["Le proteine", "I grassi", "L'ossigeno"] },
  { q: "Quale organo produce la bile?", a: "Il fegato", wrong: ["Il pancreas", "Lo stomaco", "La milza"] },
  { q: "A che cosa serve la bile?", a: "Aiuta a digerire i grassi", wrong: ["Digerisce gli zuccheri", "Assorbe l'acqua", "Mastica il cibo"] },
  { q: "Quanto è lungo, circa, l'intestino tenue di un adulto?", a: "Circa 6–7 metri", wrong: ["Circa 50 centimetri", "Circa 1 metro", "Circa 30 metri"] },
  { q: "Quanti denti ha un adulto con la dentatura completa?", a: "32", wrong: ["20", "24", "40"], visual: "🦷" },
  { q: "Quanti sono i denti da latte?", a: "20", wrong: ["10", "28", "32"] },
  { q: "Quali denti servono a tagliare il cibo?", a: "Gli incisivi", wrong: ["I molari", "I premolari", "I canini"] },
  { q: "Quali denti servono a triturare il cibo?", a: "I molari", wrong: ["Gli incisivi", "I canini", "Nessuno"] },
  { q: "Qual è la parte più dura del dente?", a: "Lo smalto", wrong: ["La dentina", "La polpa", "La gengiva"] },
  { q: "Come si chiama il boccone masticato e impastato di saliva?", a: "Bolo", wrong: ["Chimo", "Bile", "Villo"] },
  { q: "Come si chiamano le pieghe dell'intestino che assorbono i nutrienti?", a: "Villi intestinali", wrong: ["Alveoli", "Papille", "Bronchioli"] },
  { q: "Come si chiamano i movimenti che spingono il cibo nel tubo digerente?", a: "Peristalsi", wrong: ["Battiti", "Respiri", "Riflessi"] },
  { q: "Quali nutrienti danno soprattutto energia pronta?", a: "I carboidrati", wrong: ["Le vitamine", "I sali minerali", "L'acqua"], visual: "🍝" },
  { q: "Quali nutrienti servono a costruire muscoli e tessuti?", a: "Le proteine", wrong: ["Gli zuccheri", "Le fibre", "L'acqua"] },
  { q: "Che cosa aiuta l'intestino a funzionare bene?", a: "Le fibre di frutta e verdura", wrong: ["Le bibite gassate", "I dolci", "Il sale"], visual: "🥦" },
];
const g5DigerenteOrdine: Seq[] = [
  { prompt: "Il viaggio del cibo", tokens: ["bocca", "faringe", "esofago", "stomaco", "intestino"] },
  { prompt: "Il viaggio del cibo, in dettaglio", tokens: ["bocca", "esofago", "stomaco", "intestino tenue", "intestino crasso"] },
  { prompt: "Che cosa succede al cibo?", tokens: ["masticazione", "deglutizione", "digestione", "assorbimento", "espulsione"] },
  { prompt: "Dentro la bocca", tokens: ["mordo", "mastico", "insalivo", "deglutisco"] },
  { prompt: "I denti, dal centro verso il fondo della bocca", tokens: ["incisivi", "canini", "premolari", "molari"] },
  { prompt: "Il dente, dall'esterno all'interno", tokens: ["smalto", "dentina", "polpa"] },
  { prompt: "I pasti della giornata", tokens: ["colazione", "spuntino", "pranzo", "merenda", "cena"] },
];
const g5DigerenteCestini: Sorted[] = [
  ["🍞 pane", 0], ["🍝 pasta", 0], ["🍚 riso", 0], ["🥔 patate", 0], ["zucchero", 0], ["🍯 miele", 0], ["polenta", 0],
  ["🥩 carne", 1], ["🐟 pesce", 1], ["🥚 uova", 1], ["pollo", 1], ["tonno", 1], ["merluzzo", 1], ["bistecca", 1],
  ["olio d'oliva", 2], ["burro", 2], ["panna", 2], ["lardo", 2], ["margarina", 2], ["olio di semi", 2],
];

// L'apparato respiratorio
const g5RespiroQuiz: Q[] = [
  { q: "Quale gas assorbiamo dall'aria quando inspiriamo?", a: "Ossigeno", wrong: ["Anidride carbonica", "Azoto", "Elio"] },
  { q: "Quale gas di rifiuto eliminiamo quando espiriamo?", a: "Anidride carbonica", wrong: ["Ossigeno", "Elio", "Metano"] },
  { q: "Quale muscolo, sotto i polmoni, ci fa respirare?", a: "Il diaframma", wrong: ["Il bicipite", "Il cuore", "Lo stomaco"] },
  { q: "Dove avviene lo scambio tra ossigeno e anidride carbonica?", a: "Negli alveoli polmonari", wrong: ["Nella trachea", "Nel naso", "Nella laringe"] },
  { q: "Quale tubo porta l'aria verso i bronchi?", a: "La trachea", wrong: ["L'esofago", "L'aorta", "L'intestino"] },
  { q: "Dove si trovano le corde vocali?", a: "Nella laringe", wrong: ["Nella trachea", "Nei bronchi", "Nel naso"] },
  { q: "Perché è meglio respirare con il naso?", a: "Filtra, scalda e inumidisce l'aria", wrong: ["Fa entrare più polvere", "Raffredda l'aria", "Perché la bocca non respira"], visual: "👃" },
  { q: "Quanti polmoni abbiamo?", a: "2", wrong: ["1", "3", "4"] },
  { q: "Che cosa impedisce al cibo di entrare nella trachea?", a: "L'epiglottide", wrong: ["Il diaframma", "Il palato", "Le tonsille"] },
  { q: "Come si chiama l'entrata dell'aria nei polmoni?", a: "Inspirazione", wrong: ["Espirazione", "Digestione", "Circolazione"] },
  { q: "Come si chiama l'uscita dell'aria dai polmoni?", a: "Espirazione", wrong: ["Inspirazione", "Traspirazione", "Circolazione"] },
  { q: "Che cosa trasporta l'ossigeno dai polmoni alle cellule?", a: "Il sangue", wrong: ["La linfa", "La saliva", "I nervi"] },
  { q: "Che cosa succede al respiro quando corriamo?", a: "Diventa più veloce", wrong: ["Diventa più lento", "Si ferma", "Non cambia"], visual: "🏃" },
  { q: "Che cosa danneggia gravemente i polmoni?", a: "Il fumo di sigaretta", wrong: ["L'aria di montagna", "Lo sport", "Il canto"] },
  { q: "Che cosa c'è nel naso per fermare la polvere?", a: "Peli e muco", wrong: ["Squame", "Papille gustative", "Smalto"] },
  { q: "Quale polmone è un po' più piccolo, per fare spazio al cuore?", a: "Il sinistro", wrong: ["Il destro", "Quello superiore", "Quello inferiore"] },
  { q: "Che cosa protegge i polmoni?", a: "La gabbia toracica", wrong: ["Il cranio", "Il bacino", "La rotula"] },
  { q: "Come si chiama la membrana che avvolge i polmoni?", a: "Pleura", wrong: ["Pericardio", "Meninge", "Retina"] },
  { q: "Quanti respiri fa, circa, un adulto a riposo in un minuto?", a: "Circa 15", wrong: ["Circa 2", "Circa 70", "Circa 200"] },
  { q: "A che cosa serve l'ossigeno alle cellule?", a: "A ricavare energia dal nutrimento", wrong: ["A colorare il sangue", "A indurire le ossa", "A produrre saliva"] },
];
const g5RespiroOrdine: Seq[] = [
  { prompt: "Il viaggio dell'aria", tokens: ["naso", "faringe", "laringe", "trachea", "bronchi", "alveoli"] },
  { prompt: "Dalla trachea agli alveoli", tokens: ["trachea", "bronchi", "bronchioli", "alveoli"] },
  { prompt: "Inspirazione: che cosa succede?", tokens: ["diaframma giù", "torace più largo", "l'aria entra"] },
  { prompt: "Espirazione: che cosa succede?", tokens: ["diaframma su", "torace stretto", "l'aria esce"] },
  { prompt: "Il viaggio dell'ossigeno", tokens: ["aria", "alveoli", "sangue", "cuore", "cellule"] },
  { prompt: "Il viaggio dell'anidride carbonica", tokens: ["cellule", "sangue", "alveoli", "trachea", "naso"] },
];

// L'apparato circolatorio
const g5SangueQuiz: Q[] = [
  { q: "Quale organo pompa il sangue in tutto il corpo?", a: "Il cuore", wrong: ["Il fegato", "Il polmone", "Il rene"], visual: "❤️" },
  { q: "In quante cavità è diviso il cuore?", a: "4", wrong: ["2", "3", "6"] },
  { q: "Come si chiamano le cavità superiori del cuore?", a: "Atri", wrong: ["Ventricoli", "Valvole", "Alveoli"] },
  { q: "Come si chiamano le cavità inferiori del cuore?", a: "Ventricoli", wrong: ["Atri", "Bronchi", "Capillari"] },
  { q: "Quali vasi portano il sangue dal cuore verso il corpo?", a: "Le arterie", wrong: ["Le vene", "I bronchi", "I tendini"] },
  { q: "Quali vasi riportano il sangue al cuore?", a: "Le vene", wrong: ["Le arterie", "I bronchi", "I nervi"] },
  { q: "Quali vasi sottilissimi raggiungono ogni cellula?", a: "I capillari", wrong: ["Le arterie", "Le vene cave", "L'aorta"] },
  { q: "Qual è l'arteria più grande del corpo?", a: "L'aorta", wrong: ["La carotide", "La vena cava", "La femorale"] },
  { q: "Quali cellule del sangue trasportano l'ossigeno?", a: "I globuli rossi", wrong: ["I globuli bianchi", "Le piastrine", "I neuroni"] },
  { q: "Quali cellule del sangue difendono dalle infezioni?", a: "I globuli bianchi", wrong: ["I globuli rossi", "Le piastrine", "Le cellule ossee"] },
  { q: "Che cosa fa coagulare il sangue quando ci feriamo?", a: "Le piastrine", wrong: ["I globuli rossi", "Il plasma", "I neuroni"], visual: "🩹" },
  { q: "Come si chiama la parte liquida del sangue?", a: "Plasma", wrong: ["Linfa", "Bile", "Saliva"] },
  { q: "Quale sostanza dà il colore rosso al sangue?", a: "L'emoglobina", wrong: ["La clorofilla", "La melanina", "La bile"] },
  { q: "Quanti battiti fa, circa, il cuore di un adulto a riposo in un minuto?", a: "Circa 70", wrong: ["Circa 10", "Circa 200", "Circa 500"] },
  { q: "Quanto sangue ha, circa, un adulto?", a: "Circa 5 litri", wrong: ["Circa mezzo litro", "Circa 20 litri", "Circa 50 litri"] },
  { q: "La piccola circolazione collega il cuore…", a: "Ai polmoni", wrong: ["Al cervello", "Ai piedi", "Allo stomaco"] },
  { q: "La grande circolazione porta il sangue…", a: "A tutto il corpo", wrong: ["Solo ai polmoni", "Solo al cuore", "Solo al cervello"] },
  { q: "Dove si possono sentire le pulsazioni?", a: "Al polso e al collo", wrong: ["Sulle unghie", "Sui capelli", "Sul naso"] },
  { q: "Che cosa impedisce al sangue di tornare indietro nel cuore?", a: "Le valvole", wrong: ["I tendini", "Le costole", "Gli alveoli"] },
  { q: "Che cosa porta il sangue alle cellule, oltre all'ossigeno?", a: "Le sostanze nutritive", wrong: ["L'aria", "Le ossa", "La saliva"] },
  { q: "Che cosa fa bene al cuore?", a: "Movimento e cibi sani", wrong: ["Fumo e sedentarietà", "Troppo sale e grassi", "Stare sempre fermi"] },
];
const g5SangueOrdine: Seq[] = [
  { prompt: "Dal cuore alle cellule", tokens: ["cuore", "aorta", "arterie", "capillari", "cellule"] },
  { prompt: "Il ritorno al cuore", tokens: ["capillari", "venule", "vene", "vena cava", "cuore"] },
  { prompt: "Dal vaso più grande al più piccolo", tokens: ["aorta", "arteria", "arteriola", "capillare"] },
  { prompt: "I battiti del cuore, dai più lenti ai più veloci", tokens: ["nel sonno", "a riposo", "camminando", "correndo"] },
  { prompt: "Il viaggio dell'ossigeno", tokens: ["polmoni", "sangue", "cuore", "arterie", "muscoli"] },
  { prompt: "Il sangue povero di ossigeno torna indietro", tokens: ["muscoli", "vene", "cuore", "polmoni"] },
];

// Il sistema nervoso
const g5NervosoQuiz: Q[] = [
  { q: "Qual è l'organo che dirige tutto il corpo?", a: "Il cervello", wrong: ["Il cuore", "Il fegato", "Lo stomaco"], visual: "🧠" },
  { q: "Come si chiamano le cellule nervose?", a: "Neuroni", wrong: ["Globuli", "Alveoli", "Villi"] },
  { q: "Da che cosa è formato il sistema nervoso centrale?", a: "Encefalo e midollo spinale", wrong: ["Cuore e polmoni", "Nervi e muscoli", "Occhi e orecchie"] },
  { q: "Che cosa protegge l'encefalo?", a: "La scatola cranica", wrong: ["La gabbia toracica", "Il bacino", "La scapola"] },
  { q: "Dove passa il midollo spinale?", a: "Dentro la colonna vertebrale", wrong: ["Dentro il femore", "Dentro lo sterno", "Dentro le costole"] },
  { q: "Che cosa collega il sistema nervoso centrale a tutto il corpo?", a: "I nervi", wrong: ["Le vene", "I tendini", "Le ossa"] },
  { q: "Quale parte dell'encefalo coordina l'equilibrio e i movimenti?", a: "Il cervelletto", wrong: ["Il midollo osseo", "Il nervo ottico", "La retina"] },
  { q: "Quale parte regola il respiro e il battito del cuore?", a: "Il midollo allungato", wrong: ["Il cervelletto", "La corteccia", "Il nervo ottico"] },
  { q: "Come viaggiano i messaggi nei nervi?", a: "Come impulsi elettrici", wrong: ["Come gocce di sangue", "Come bolle d'aria", "Come onde sonore"], visual: "⚡" },
  { q: "Ritrarre subito la mano da una cosa che scotta è…", a: "Un riflesso", wrong: ["Un pensiero", "Un ricordo", "Un sogno"] },
  { q: "In quante metà è diviso il cervello?", a: "Due emisferi", wrong: ["Tre lobi uguali", "Quattro cavità", "Cinque strati"] },
  { q: "L'emisfero sinistro controlla soprattutto…", a: "La parte destra del corpo", wrong: ["La parte sinistra del corpo", "Solo le gambe", "Solo la testa"] },
  { q: "Come si chiama il punto di contatto tra due neuroni?", a: "Sinapsi", wrong: ["Tendine", "Alveolo", "Valvola"] },
  { q: "Quale nervo porta al cervello le immagini dall'occhio?", a: "Il nervo ottico", wrong: ["Il nervo acustico", "Il nervo sciatico", "Il nervo olfattivo"] },
  { q: "Che cosa serve al cervello per riposare e fissare i ricordi?", a: "Il sonno", wrong: ["Il rumore", "La fame", "Lo schermo acceso"], visual: "😴" },
  { q: "Che cosa protegge la testa quando si va in bicicletta?", a: "Il casco", wrong: ["I guanti", "Il campanello", "Gli occhiali da sole"], visual: "🚲" },
  { q: "Come si chiama lo strato esterno e rugoso del cervello?", a: "Corteccia cerebrale", wrong: ["Midollo osseo", "Membrana cellulare", "Cartilagine"] },
  { q: "Quanto pesa, circa, il cervello di un adulto?", a: "Circa 1,3 kg", wrong: ["Circa 100 grammi", "Circa 5 kg", "Circa 10 kg"] },
  { q: "Quali organi inviano al cervello informazioni sul mondo esterno?", a: "Gli organi di senso", wrong: ["I reni", "I polmoni", "Le ossa"] },
  { q: "Il battito del cuore è controllato in modo…", a: "Involontario", wrong: ["Volontario", "Casuale", "Deciso da noi"] },
  { q: "Come si chiamano le tre membrane che avvolgono l'encefalo?", a: "Meningi", wrong: ["Pleure", "Valvole", "Tendini"] },
];
const g5NervosoCestini: Sorted[] = [
  ["scrivere", 0], ["camminare", 0], ["parlare", 0], ["calciare il pallone", 0], ["salutare", 0], ["alzare la mano", 0], ["saltare la corda", 0], ["prendere la penna", 0],
  ["battito del cuore", 1], ["digestione", 1], ["starnuto", 1], ["brivido di freddo", 1], ["pelle d'oca", 1], ["pupilla che si stringe", 1], ["riflesso del ginocchio", 1], ["sudorazione", 1],
];

// Gli organi di senso
const g5SensiQuiz: Q[] = [
  { q: "Quale parte dell'occhio regola la quantità di luce che entra?", a: "L'iride", wrong: ["La retina", "Il cristallino", "La cornea"], visual: "👁️" },
  { q: "Su quale parte dell'occhio si formano le immagini?", a: "Sulla retina", wrong: ["Sulla cornea", "Sull'iride", "Sulla palpebra"] },
  { q: "Quale parte dell'occhio funziona come una lente che mette a fuoco?", a: "Il cristallino", wrong: ["La pupilla", "La retina", "Il nervo ottico"] },
  { q: "Come si chiama la membrana trasparente davanti all'occhio?", a: "Cornea", wrong: ["Retina", "Sclera", "Iride"] },
  { q: "Che cosa succede alla pupilla con molta luce?", a: "Si restringe", wrong: ["Si allarga", "Sparisce", "Cambia colore"] },
  { q: "Quale membrana dell'orecchio vibra quando arriva un suono?", a: "Il timpano", wrong: ["La retina", "La cornea", "La pleura"], visual: "👂" },
  { q: "Come si chiamano i tre ossicini dell'orecchio?", a: "Martello, incudine e staffa", wrong: ["Radio, ulna e omero", "Tibia, perone e rotula", "Atlante, sterno e sacro"] },
  { q: "Quale parte dell'orecchio trasforma le vibrazioni in segnali nervosi?", a: "La coclea", wrong: ["Il padiglione", "Il timpano", "Il lobo"] },
  { q: "L'orecchio interno serve anche per…", a: "L'equilibrio", wrong: ["La digestione", "La respirazione", "La vista"] },
  { q: "Con che cosa sentiamo i sapori?", a: "Con le papille gustative", wrong: ["Con le narici", "Con il timpano", "Con la retina"], visual: "👅" },
  { q: "Dove si trovano i recettori dell'olfatto?", a: "Nella parte alta del naso", wrong: ["Sulla punta della lingua", "Nel timpano", "Sulla retina"], visual: "👃" },
  { q: "Qual è l'organo del tatto?", a: "La pelle", wrong: ["La lingua", "Il naso", "L'orecchio"] },
  { q: "Come si chiama lo strato più esterno della pelle?", a: "Epidermide", wrong: ["Derma", "Ipoderma", "Smalto"] },
  { q: "Come si chiama lo strato sotto l'epidermide, ricco di recettori?", a: "Derma", wrong: ["Epidermide", "Smalto", "Cornea"] },
  { q: "Quale sostanza colora la pelle e la protegge dal sole?", a: "La melanina", wrong: ["L'emoglobina", "La clorofilla", "La saliva"] },
  { q: "Che cosa sente la pelle, oltre al contatto?", a: "Caldo, freddo e dolore", wrong: ["I colori", "I suoni", "I sapori"] },
  { q: "Chi vede male da lontano è…", a: "Miope", wrong: ["Presbite", "Daltonico", "Sordo"], visual: "👓" },
  { q: "Chi confonde alcuni colori è…", a: "Daltonico", wrong: ["Miope", "Presbite", "Strabico"] },
  { q: "Come leggono con le dita le persone non vedenti?", a: "Con l'alfabeto Braille", wrong: ["Con l'alfabeto Morse", "Con la lingua dei segni", "Con il telescopio"] },
  { q: "Quale lingua, fatta di gesti, usano molte persone sorde?", a: "La lingua dei segni", wrong: ["L'alfabeto Braille", "Il codice Morse", "Il latino"] },
  { q: "In quale unità si misura l'intensità dei suoni?", a: "Decibel", wrong: ["Watt", "Gradi", "Metri"] },
  { q: "Dove arrivano tutti i messaggi degli organi di senso?", a: "Al cervello", wrong: ["Al cuore", "Allo stomaco", "Ai polmoni"], visual: "🧠" },
];
const g5SensiCestini: Sorted[] = [
  ["retina", 0], ["pupilla", 0], ["iride", 0], ["cornea", 0], ["cristallino", 0], ["nervo ottico", 0], ["palpebra", 0],
  ["timpano", 1], ["coclea", 1], ["padiglione", 1], ["martello", 1], ["incudine", 1], ["staffa", 1], ["condotto uditivo", 1],
  ["papille gustative", 2], ["narici", 2], ["mucosa olfattiva", 2], ["setto nasale", 2], ["bulbo olfattivo", 2],
];

// L'energia: forme e fonti
const g5EnergiaQuiz: Q[] = [
  { q: "Che cos'è l'energia?", a: "La capacità di compiere un lavoro", wrong: ["Un tipo di materia", "Una sostanza liquida", "Un gas invisibile"], visual: "⚡" },
  { q: "Quale energia ha un corpo in movimento?", a: "Cinetica", wrong: ["Chimica", "Termica", "Nucleare"] },
  { q: "Quale energia è contenuta nel cibo e nei combustibili?", a: "Chimica", wrong: ["Cinetica", "Luminosa", "Sonora"] },
  { q: "Quale energia ha un sasso fermo in cima a una collina?", a: "Potenziale", wrong: ["Cinetica", "Elettrica", "Sonora"] },
  { q: "Quale energia ci arriva dal Sole?", a: "Luminosa e termica", wrong: ["Sonora", "Eolica", "Idrica"], visual: "☀️" },
  { q: "L'energia si può creare dal nulla?", a: "No: si trasforma", wrong: ["Sì, con le pile", "Sì, con il vento", "Sì, con i motori"] },
  { q: "Quale trasformazione avviene in una lampadina?", a: "Da elettrica a luminosa", wrong: ["Da luminosa a chimica", "Da sonora a elettrica", "Da termica a eolica"], visual: "💡" },
  { q: "Quale trasformazione avviene in un pannello fotovoltaico?", a: "Da luminosa a elettrica", wrong: ["Da elettrica a luminosa", "Da chimica a sonora", "Da eolica a termica"] },
  { q: "Quale trasformazione avviene in una pila che alimenta una torcia?", a: "Da chimica a elettrica", wrong: ["Da luminosa a sonora", "Da termica a eolica", "Da sonora a chimica"], visual: "🔋" },
  { q: "Come si chiamano le fonti di energia che non si esauriscono?", a: "Rinnovabili", wrong: ["Non rinnovabili", "Fossili", "Esauribili"] },
  { q: "Come si chiamano carbone, petrolio e gas naturale?", a: "Combustibili fossili", wrong: ["Fonti rinnovabili", "Biomasse", "Metalli"] },
  { q: "Da che cosa si sono formati i combustibili fossili?", a: "Da resti di antichi viventi", wrong: ["Da rocce vulcaniche", "Dall'acqua del mare", "Dalla sabbia"] },
  { q: "Quale energia sfruttano le pale eoliche?", a: "Quella del vento", wrong: ["Quella del Sole", "Quella dell'acqua", "Quella del carbone"], visual: "🌬️" },
  { q: "Quale energia sfrutta una centrale idroelettrica?", a: "Quella dell'acqua in caduta", wrong: ["Quella del vento", "Quella del Sole", "Quella dell'uranio"] },
  { q: "Quale energia sfrutta la geotermia?", a: "Il calore interno della Terra", wrong: ["Il calore del Sole", "La forza del vento", "La forza delle onde"], visual: "🌋" },
  { q: "Qual è l'unità di misura dell'energia?", a: "Il joule", wrong: ["Il metro", "Il grammo", "Il litro"] },
  { q: "Bruciare combustibili fossili produce molta…", a: "Anidride carbonica", wrong: ["Acqua potabile", "Clorofilla", "Sabbia"] },
  { q: "Quale gesto fa risparmiare energia?", a: "Spegnere le luci inutili", wrong: ["Lasciare la TV accesa", "Aprire le finestre col riscaldamento", "Tenere il frigo aperto"] },
  { q: "Quale lampadina consuma meno?", a: "Quella a LED", wrong: ["Quella a incandescenza", "Quella alogena", "Consumano tutte uguale"] },
  { q: "Da dove prende energia il nostro corpo?", a: "Dal cibo", wrong: ["Dai vestiti", "Dall'acqua pura", "Dalla luce del Sole"], visual: "🍎" },
];
const g5EnergiaCestini: Sorted[] = [
  ["☀️ Sole", 0], ["💨 vento", 0], ["acqua dei fiumi", 0], ["calore della Terra", 0], ["biomasse", 0], ["maree", 0], ["onde del mare", 0], ["biogas", 0],
  ["carbone", 1], ["petrolio", 1], ["gas naturale", 1], ["uranio", 1], ["benzina", 1], ["gasolio", 1], ["cherosene", 1], ["GPL", 1],
];
const g5EnergiaCoppie: Pair[] = [
  ["Sole", "fotovoltaico"], ["vento", "pale eoliche"], ["acqua", "diga"], ["calore terrestre", "geotermia"],
  ["carbone", "termoelettrica"], ["uranio", "nucleare"], ["legna", "stufa"], ["benzina", "motore"],
];

// Le forze
const g5ForzeQuiz: Q[] = [
  { q: "Che cosa può fare una forza a un oggetto?", a: "Muoverlo, fermarlo o deformarlo", wrong: ["Cambiarne solo il colore", "Renderlo invisibile", "Nulla"] },
  { q: "Con quale strumento si misura una forza?", a: "Il dinamometro", wrong: ["Il termometro", "Il barometro", "Il cronometro"] },
  { q: "Qual è l'unità di misura della forza?", a: "Il newton", wrong: ["Il joule", "Il watt", "Il metro"] },
  { q: "Quale forza attira gli oggetti verso il centro della Terra?", a: "La gravità", wrong: ["L'attrito", "Il magnetismo", "L'elettricità"], visual: "🍎" },
  { q: "Quale forza frena un oggetto che striscia su una superficie?", a: "L'attrito", wrong: ["La gravità", "Il magnetismo", "La spinta di Archimede"] },
  { q: "Chi scoprì la legge di gravitazione universale?", a: "Isaac Newton", wrong: ["Galileo Galilei", "Albert Einstein", "Alessandro Volta"] },
  { q: "Che cos'è il peso di un oggetto?", a: "La forza con cui la Terra lo attira", wrong: ["La quantità di materia", "Lo spazio che occupa", "La sua temperatura"] },
  { q: "Sulla Luna un astronauta pesa…", a: "Meno che sulla Terra", wrong: ["Più che sulla Terra", "Uguale", "Il doppio"], visual: "👩‍🚀" },
  { q: "Sulla Luna la massa di un astronauta…", a: "Resta la stessa", wrong: ["Diminuisce", "Aumenta", "Si azzera"] },
  { q: "Su quale superficie c'è meno attrito?", a: "Sul ghiaccio", wrong: ["Sull'asfalto", "Sulla sabbia", "Sul tappeto"], visual: "⛸️" },
  { q: "Quale forza tiene a galla una barca?", a: "La spinta di Archimede", wrong: ["L'attrito", "Il magnetismo", "La forza elastica"], visual: "⛵" },
  { q: "Quali materiali attira la calamita?", a: "Ferro, nichel e cobalto", wrong: ["Legno e plastica", "Rame e oro", "Vetro e carta"], visual: "🧲" },
  { q: "Due poli uguali di due calamite…", a: "Si respingono", wrong: ["Si attraggono", "Non fanno nulla", "Si incollano"] },
  { q: "Due poli diversi di due calamite…", a: "Si attraggono", wrong: ["Si respingono", "Non fanno nulla", "Si annullano"] },
  { q: "Come si chiamano i due poli di una calamita?", a: "Nord e sud", wrong: ["Est e ovest", "Alto e basso", "Caldo e freddo"] },
  { q: "Che forza esercita una molla schiacciata?", a: "Forza elastica", wrong: ["Forza di gravità", "Forza magnetica", "Attrito"] },
  { q: "Quale macchina semplice è l'altalena a bilico?", a: "Una leva", wrong: ["Una carrucola", "Un piano inclinato", "Una vite"] },
  { q: "Come si chiama il punto di appoggio di una leva?", a: "Fulcro", wrong: ["Baricentro", "Polo", "Asse terrestre"] },
  { q: "Quale macchina semplice è uno scivolo?", a: "Un piano inclinato", wrong: ["Una leva", "Una carrucola", "Una ruota"] },
  { q: "A che cosa serve una carrucola?", a: "A sollevare pesi con meno fatica", wrong: ["A misurare la forza", "A scaldare l'acqua", "A produrre luce"] },
  { q: "Quale strumento indica il nord grazie al magnetismo terrestre?", a: "La bussola", wrong: ["Il barometro", "Il dinamometro", "Il termometro"], visual: "🧭" },
  { q: "Perché le scarpe da ginnastica hanno la suola ruvida?", a: "Per aumentare l'attrito", wrong: ["Per diminuire l'attrito", "Per pesare di più", "Per fare rumore"], visual: "👟" },
];
const g5ForzeCestini: Sorted[] = [
  ["spinta della mano", 0], ["attrito dei freni", 0], ["tirare una corda", 0], ["calcio al pallone", 0], ["vento sulla vela", 0], ["molla che spinge", 0], ["martello sul chiodo", 0], ["remo nell'acqua", 0],
  ["forza di gravità", 1], ["forza magnetica", 1], ["forza elettrostatica", 1], ["calamita e graffetta", 1], ["Luna e maree", 1], ["ago della bussola", 1], ["caduta di un sasso", 1], ["orbita dei pianeti", 1],
];

// Luce e suono
const g5LuceQuiz: Q[] = [
  { q: "Come viaggia la luce?", a: "In linea retta", wrong: ["A zig-zag", "In cerchio", "Solo verso il basso"], visual: "💡" },
  { q: "Qual è la velocità della luce nel vuoto?", a: "Circa 300 000 km al secondo", wrong: ["Circa 340 metri al secondo", "Circa 100 km all'ora", "Circa 1 000 km al giorno"] },
  { q: "Qual è la velocità del suono nell'aria?", a: "Circa 340 metri al secondo", wrong: ["Circa 300 000 km al secondo", "Circa 3 metri al secondo", "Circa 10 km al secondo"] },
  { q: "Perché vediamo il lampo prima di sentire il tuono?", a: "La luce è più veloce del suono", wrong: ["Il suono è più veloce", "Il tuono nasce dopo", "L'occhio è più vicino"], visual: "⚡" },
  { q: "Come si chiama il «rimbalzo» della luce su uno specchio?", a: "Riflessione", wrong: ["Rifrazione", "Diffusione", "Assorbimento"] },
  { q: "Come si chiama la deviazione della luce che passa dall'aria all'acqua?", a: "Rifrazione", wrong: ["Riflessione", "Eco", "Ombra"] },
  { q: "Perché una cannuccia nel bicchiere d'acqua sembra spezzata?", a: "Per la rifrazione della luce", wrong: ["Per la riflessione", "Perché si scioglie", "Per l'ombra"] },
  { q: "Da quali colori è formata la luce bianca?", a: "Dai colori dell'arcobaleno", wrong: ["Solo dal bianco", "Dal nero e dal bianco", "Solo dal giallo"], visual: "🌈" },
  { q: "Che cosa scompone la luce bianca nei suoi colori?", a: "Un prisma di vetro", wrong: ["Uno specchio piano", "Un muro", "Una calamita"] },
  { q: "Come si forma un'ombra?", a: "Un corpo opaco ferma la luce", wrong: ["La luce attraversa il vetro", "La luce si spegne", "Il corpo emette buio"] },
  { q: "Un corpo che emette luce propria è…", a: "Una sorgente luminosa", wrong: ["Un corpo illuminato", "Un corpo opaco", "Uno specchio"] },
  { q: "La Luna è…", a: "Un corpo illuminato dal Sole", wrong: ["Una sorgente di luce", "Una stella", "Una lampada naturale"], visual: "🌙" },
  { q: "Come nasce un suono?", a: "Dalla vibrazione di un corpo", wrong: ["Dalla luce", "Dal calore", "Dal vuoto"], visual: "🔔" },
  { q: "Dove NON si propaga il suono?", a: "Nel vuoto", wrong: ["Nell'aria", "Nell'acqua", "Nel ferro"] },
  { q: "Il suono viaggia più veloce…", a: "Nei solidi", wrong: ["Nell'aria", "Nel vuoto", "Nei gas freddi"] },
  { q: "Come si chiama il suono riflesso che torna indietro?", a: "Eco", wrong: ["Tuono", "Ronzio", "Fischio"], visual: "🏔️" },
  { q: "In che cosa si misura l'intensità del suono?", a: "In decibel", wrong: ["In metri", "In gradi", "In litri"] },
  { q: "Che cosa distingue un suono acuto da uno grave?", a: "L'altezza (la frequenza)", wrong: ["Il volume", "La durata", "La distanza"] },
  { q: "Che cosa ci fa distinguere un violino da un flauto?", a: "Il timbro", wrong: ["L'altezza", "L'intensità", "L'eco"], visual: "🎻" },
  { q: "Rumori troppo forti e continui provocano…", a: "Inquinamento acustico", wrong: ["Inquinamento luminoso", "Effetto serra", "Piogge acide"] },
  { q: "Che cosa usano i pipistrelli per orientarsi al buio?", a: "Gli ultrasuoni", wrong: ["I raggi X", "La luce della Luna", "Le onde radio"], visual: "🦇" },
  { q: "Uno specchio piano mostra l'immagine…", a: "Con destra e sinistra scambiate", wrong: ["Capovolta sopra-sotto", "Più piccola", "A colori invertiti"] },
];
const g5LuceCestini: Sorted[] = [
  ["☀️ Sole", 0], ["⭐ stelle", 0], ["lampadina accesa", 0], ["🕯️ candela accesa", 0], ["🔥 fuoco", 0], ["lucciola", 0], ["⚡ fulmine", 0], ["🔦 torcia accesa", 0],
  ["🌙 Luna", 1], ["🪐 pianeti", 1], ["specchio", 1], ["📖 libro", 1], ["tavolo", 1], ["catarifrangente", 1], ["☁️ nuvola", 1], ["🌳 albero", 1],
];

// Il Sistema solare
const g5SolareQuiz: Q[] = [
  { q: "Che cos'è il Sole?", a: "Una stella", wrong: ["Un pianeta", "Un satellite", "Una cometa"], visual: "☀️" },
  { q: "Quanti sono i pianeti del Sistema solare?", a: "8", wrong: ["7", "9", "12"] },
  { q: "Qual è il pianeta più vicino al Sole?", a: "Mercurio", wrong: ["Venere", "Terra", "Marte"] },
  { q: "Qual è il pianeta più grande?", a: "Giove", wrong: ["Saturno", "Terra", "Nettuno"] },
  { q: "Quale pianeta è famoso per i suoi grandi anelli?", a: "Saturno", wrong: ["Marte", "Venere", "Mercurio"], visual: "🪐" },
  { q: "Quale pianeta è chiamato «pianeta rosso»?", a: "Marte", wrong: ["Giove", "Venere", "Nettuno"] },
  { q: "Qual è il pianeta più lontano dal Sole?", a: "Nettuno", wrong: ["Urano", "Saturno", "Giove"] },
  { q: "Qual è il pianeta più caldo?", a: "Venere", wrong: ["Mercurio", "Marte", "Giove"] },
  { q: "Qual è il terzo pianeta a partire dal Sole?", a: "La Terra", wrong: ["Marte", "Venere", "Mercurio"], visual: "🌍" },
  { q: "Che cosa tiene i pianeti in orbita attorno al Sole?", a: "La forza di gravità", wrong: ["Il vento solare", "Il magnetismo", "La luce"] },
  { q: "Che cosa fa un satellite naturale?", a: "Orbita attorno a un pianeta", wrong: ["Orbita attorno a una galassia", "Produce luce propria", "Sta fermo nello spazio"] },
  { q: "Qual è il satellite naturale della Terra?", a: "La Luna", wrong: ["Il Sole", "Marte", "Venere"], visual: "🌙" },
  { q: "Come si chiama la nostra galassia?", a: "Via Lattea", wrong: ["Andromeda", "Orione", "Orsa Maggiore"], visual: "🌌" },
  { q: "Che cosa sono le comete?", a: "Corpi di ghiaccio e polveri", wrong: ["Stelle che cadono", "Pianeti giganti", "Satelliti della Luna"], visual: "☄️" },
  { q: "Dove si trova la fascia principale degli asteroidi?", a: "Tra Marte e Giove", wrong: ["Tra Terra e Luna", "Tra Mercurio e Venere", "Tra Terra e Venere"] },
  { q: "Plutone oggi è classificato come…", a: "Pianeta nano", wrong: ["Pianeta gigante", "Stella", "Cometa"] },
  { q: "Quali pianeti sono rocciosi?", a: "Mercurio, Venere, Terra, Marte", wrong: ["Giove, Saturno, Urano, Nettuno", "Solo la Terra", "Giove e Marte"] },
  { q: "Di che cosa sono fatti soprattutto Giove e Saturno?", a: "Di gas", wrong: ["Di roccia", "Di ferro", "Di sabbia"] },
  { q: "Quanto impiega la luce del Sole ad arrivare sulla Terra?", a: "Circa 8 minuti", wrong: ["Circa 8 secondi", "Circa 8 ore", "Circa 8 giorni"] },
  { q: "Come si chiama chi viaggia nello spazio?", a: "Astronauta", wrong: ["Astronomo", "Astrologo", "Geologo"], visual: "👩‍🚀" },
  { q: "Chi fu il primo uomo a camminare sulla Luna, nel 1969?", a: "Neil Armstrong", wrong: ["Jurij Gagarin", "Buzz Aldrin", "Galileo Galilei"] },
];
const g5SolareOrdine: Seq[] = [
  { prompt: "I pianeti rocciosi, a partire dal Sole", tokens: ["Mercurio", "Venere", "Terra", "Marte"] },
  { prompt: "I pianeti giganti, a partire dal Sole", tokens: ["Giove", "Saturno", "Urano", "Nettuno"] },
  { prompt: "Dal Sole verso l'esterno", tokens: ["Sole", "Mercurio", "Venere", "Terra", "Marte", "Giove", "Saturno"] },
  { prompt: "Dalla Terra verso l'esterno", tokens: ["Terra", "Marte", "Giove", "Saturno", "Urano", "Nettuno"] },
  { prompt: "Dal più piccolo al più grande", tokens: ["Luna", "Terra", "Giove", "Sole"] },
  { prompt: "I pianeti, dal più grande al più piccolo", tokens: ["Giove", "Saturno", "Urano", "Nettuno", "Terra", "Venere", "Marte"] },
  { prompt: "Dal più piccolo al più grande", tokens: ["Terra", "Sistema solare", "Via Lattea", "Universo"] },
];
const g5SolareCoppie: Pair[] = [
  ["Mercurio", "il più vicino"], ["Venere", "il più caldo"], ["Terra", "ha la vita"], ["Marte", "pianeta rosso"],
  ["Giove", "il più grande"], ["Saturno", "grandi anelli"], ["Urano", "ruota coricato"], ["Nettuno", "il più lontano"],
];

// La Terra e la Luna
const g5TerraQuiz: Q[] = [
  { q: "Come si chiama il movimento della Terra attorno al proprio asse?", a: "Rotazione", wrong: ["Rivoluzione", "Eclissi", "Marea"], visual: "🌍" },
  { q: "Quanto dura la rotazione terrestre?", a: "Circa 24 ore", wrong: ["Circa 12 ore", "Circa 28 giorni", "Circa 365 giorni"] },
  { q: "Qual è la conseguenza della rotazione terrestre?", a: "L'alternarsi del dì e della notte", wrong: ["Le stagioni", "Le fasi lunari", "Le eclissi"] },
  { q: "Come si chiama il movimento della Terra attorno al Sole?", a: "Rivoluzione", wrong: ["Rotazione", "Eclissi", "Marea"] },
  { q: "Quanto dura la rivoluzione terrestre?", a: "365 giorni e 6 ore circa", wrong: ["24 ore", "28 giorni", "100 giorni"] },
  { q: "Che cosa causa l'alternarsi delle stagioni?", a: "Rivoluzione e asse inclinato", wrong: ["La distanza dal Sole", "La rotazione della Luna", "Il vento"] },
  { q: "Ogni quanti anni c'è, di solito, un anno bisestile?", a: "Ogni 4 anni", wrong: ["Ogni 2 anni", "Ogni 10 anni", "Ogni 100 anni"] },
  { q: "Quanti giorni ha un anno bisestile?", a: "366", wrong: ["364", "365", "360"] },
  { q: "Quale giorno ha più ore di luce, nel nostro emisfero?", a: "Il solstizio d'estate", wrong: ["Il solstizio d'inverno", "L'equinozio di primavera", "L'equinozio d'autunno"] },
  { q: "Quando il dì e la notte hanno la stessa durata?", a: "Agli equinozi", wrong: ["Ai solstizi", "A Capodanno", "A Ferragosto"] },
  { q: "Quando in Italia è estate, in Australia è…", a: "Inverno", wrong: ["Estate", "Primavera", "Autunno"] },
  { q: "In che verso ruota la Terra?", a: "Da ovest verso est", wrong: ["Da est verso ovest", "Da nord verso sud", "Da sud verso nord"] },
  { q: "Quanto impiega la Luna a girare attorno alla Terra?", a: "Circa un mese", wrong: ["Circa un giorno", "Circa una settimana", "Circa un anno"], visual: "🌙" },
  { q: "Perché la Luna brilla?", a: "Riflette la luce del Sole", wrong: ["Produce luce propria", "È fatta di fuoco", "Ha vulcani accesi"] },
  { q: "Perché vediamo le fasi lunari?", a: "Vediamo parti illuminate diverse", wrong: ["La Luna cambia forma davvero", "Le nuvole la coprono", "La Terra le fa sempre ombra"] },
  { q: "Che cosa succede in un'eclissi di Sole?", a: "La Luna copre il Sole", wrong: ["La Terra copre il Sole", "Il Sole si spegne", "La Luna si allontana"] },
  { q: "Che cosa succede in un'eclissi di Luna?", a: "L'ombra della Terra copre la Luna", wrong: ["La Luna copre il Sole", "La Luna si spegne", "Il Sole copre la Luna"] },
  { q: "Che cosa provoca soprattutto le maree?", a: "L'attrazione della Luna", wrong: ["Il vento", "La pioggia", "I terremoti"], visual: "🌊" },
  { q: "Sulla Luna c'è aria da respirare?", a: "No, è quasi priva di atmosfera", wrong: ["Sì, come sulla Terra", "Sì, ma più fredda", "Sì, solo di giorno"] },
  { q: "Che forma ha la Terra?", a: "Una sfera un po' schiacciata ai poli", wrong: ["Un disco piatto", "Un cubo", "Un cilindro"] },
  { q: "Quale linea immaginaria divide la Terra in emisfero nord e sud?", a: "L'Equatore", wrong: ["Il meridiano di Greenwich", "Il Tropico del Cancro", "L'asse terrestre"] },
  { q: "Di quanto è inclinato l'asse terrestre?", a: "Circa 23 gradi", wrong: ["0 gradi", "Circa 90 gradi", "Circa 60 gradi"] },
];
const g5TerraOrdine: Seq[] = [
  { prompt: "Le fasi lunari, dalla Luna nuova", tokens: ["Luna nuova", "falce crescente", "primo quarto", "Luna piena"] },
  { prompt: "Dalla Luna piena alla Luna nuova", tokens: ["Luna piena", "gibbosa calante", "ultimo quarto", "falce calante", "Luna nuova"] },
  { prompt: "La Luna cresce", tokens: ["🌑", "🌒", "🌓", "🌔", "🌕"] },
  { prompt: "La Luna cala", tokens: ["🌕", "🌖", "🌗", "🌘", "🌑"] },
  { prompt: "Dal più breve al più lungo", tokens: ["giorno", "settimana", "mese lunare", "anno"] },
  { prompt: "Equinozi e solstizi durante l'anno", tokens: ["21 marzo", "21 giugno", "23 settembre", "21 dicembre"] },
];
const g5TerraCestini: Sorted[] = [
  ["dura 24 ore", 0], ["dì e notte", 0], ["giro su se stessa", 0], ["attorno all'asse", 0], ["alba e tramonto", 0], ["fusi orari", 0], ["un giorno", 0], ["da ovest verso est", 0],
  ["dura 365 giorni", 1], ["le stagioni", 1], ["giro attorno al Sole", 1], ["anno bisestile", 1], ["solstizi", 1], ["equinozi", 1], ["orbita ellittica", 1], ["un anno", 1],
];

// L'elettricità
const g5ElettricoQuiz: Q[] = [
  { q: "Che cos'è la corrente elettrica?", a: "Un flusso di cariche elettriche", wrong: ["Un flusso d'acqua", "Un tipo di calore", "Un gas luminoso"], visual: "⚡" },
  { q: "Quali particelle si muovono nei fili di un circuito?", a: "Gli elettroni", wrong: ["I protoni", "I neutroni", "Le molecole d'acqua"] },
  { q: "Come si chiamano i materiali che lasciano passare la corrente?", a: "Conduttori", wrong: ["Isolanti", "Magneti", "Generatori"] },
  { q: "Come si chiamano i materiali che non lasciano passare la corrente?", a: "Isolanti", wrong: ["Conduttori", "Circuiti", "Elettrodi"] },
  { q: "Di che cosa sono fatti, di solito, i fili elettrici all'interno?", a: "Di rame", wrong: ["Di plastica", "Di gomma", "Di vetro"] },
  { q: "Perché i fili elettrici sono rivestiti di plastica?", a: "La plastica è isolante", wrong: ["La plastica è conduttrice", "Per farli più belli", "Per scaldarli"] },
  { q: "Che cosa serve per un circuito elettrico semplice?", a: "Pila, fili e lampadina", wrong: ["Solo una lampadina", "Solo un filo", "Acqua e sale"], visual: "🔋" },
  { q: "La lampadina si accende quando il circuito è…", a: "Chiuso", wrong: ["Aperto", "Rotto", "Isolato"], visual: "💡" },
  { q: "Che cosa fa l'interruttore?", a: "Apre e chiude il circuito", wrong: ["Produce corrente", "Misura la corrente", "Scalda i fili"] },
  { q: "Che cosa fornisce energia in un circuito?", a: "Il generatore, come la pila", wrong: ["L'interruttore", "Il filo", "La lampadina"] },
  { q: "Chi inventò la pila nel 1800?", a: "Alessandro Volta", wrong: ["Thomas Edison", "Galileo Galilei", "Guglielmo Marconi"] },
  { q: "Qual è l'unità di misura della tensione elettrica?", a: "Il volt", wrong: ["Il watt", "Il newton", "Il metro"] },
  { q: "Strofino un palloncino sui capelli e questi si sollevano: è…", a: "Elettricità statica", wrong: ["Magnetismo", "Gravità", "Attrito dell'aria"], visual: "🎈" },
  { q: "Due cariche elettriche di segno opposto…", a: "Si attraggono", wrong: ["Si respingono", "Si annullano sempre", "Non interagiscono"] },
  { q: "Due cariche elettriche dello stesso segno…", a: "Si respingono", wrong: ["Si attraggono", "Si sommano", "Non interagiscono"] },
  { q: "Che cos'è un fulmine?", a: "Una grande scarica elettrica", wrong: ["Una stella cadente", "Un raggio di Sole", "Un'esplosione di gas"], visual: "🌩️" },
  { q: "Perché non si toccano le prese con le mani bagnate?", a: "L'acqua conduce la corrente", wrong: ["L'acqua spegne la corrente", "Si rovina la presa", "Si bagna il muro"] },
  { q: "Che cosa NON bisogna mai fare con una presa elettrica?", a: "Infilarci oggetti o dita", wrong: ["Usare una spina adatta", "Chiedere aiuto a un adulto", "Staccare la spina dalla base"], visual: "🔌" },
  { q: "Quale materiale è un isolante?", a: "La gomma", wrong: ["Il rame", "Il ferro", "L'alluminio"] },
  { q: "Quale materiale è un conduttore?", a: "L'argento", wrong: ["Il vetro", "La plastica", "La ceramica"] },
  { q: "Una pila ha due poli: quali?", a: "Positivo e negativo", wrong: ["Nord e sud", "Est e ovest", "Caldo e freddo"] },
  { q: "Un filo percorso da corrente, avvolto su un chiodo, forma…", a: "Un'elettrocalamita", wrong: ["Una pila", "Un interruttore", "Una lampadina"], visual: "🧲" },
];
const g5ElettricoCestini: Sorted[] = [
  ["rame", 0], ["ferro", 0], ["alluminio", 0], ["argento", 0], ["oro", 0], ["acciaio", 0], ["grafite della matita", 0], ["acqua salata", 0],
  ["plastica", 1], ["gomma", 1], ["legno secco", 1], ["vetro", 1], ["ceramica", 1], ["carta asciutta", 1], ["sughero", 1], ["aria secca", 1],
];

// Educazione alla salute
const g5SaluteQuiz: Q[] = [
  { q: "Che cosa indica la piramide alimentare?", a: "Quali cibi mangiare più spesso", wrong: ["Il prezzo dei cibi", "L'altezza dei bambini", "I cibi vietati"] },
  { q: "Quali alimenti stanno alla base della piramide alimentare?", a: "Frutta, verdura e cereali", wrong: ["Dolci e bibite", "Salumi e fritti", "Burro e panna"], visual: "🥗" },
  { q: "Quali alimenti stanno in cima, da mangiare raramente?", a: "Dolci e grassi", wrong: ["Frutta e verdura", "Pane e pasta", "Legumi e pesce"], visual: "🍰" },
  { q: "Quali nutrienti si trovano soprattutto in olio e burro?", a: "I grassi", wrong: ["Le vitamine", "Le fibre", "Le proteine"] },
  { q: "Quale vitamina è abbondante in arance e kiwi?", a: "La vitamina C", wrong: ["La vitamina D", "La vitamina K", "La vitamina B12"], visual: "🍊" },
  { q: "Quale vitamina produce la pelle con la luce del Sole?", a: "La vitamina D", wrong: ["La vitamina C", "La vitamina A", "La vitamina E"], visual: "☀️" },
  { q: "Quale minerale, presente in carne e legumi, serve ai globuli rossi?", a: "Il ferro", wrong: ["Il calcio", "Lo iodio", "Il fluoro"] },
  { q: "Quanta acqua è bene bere ogni giorno?", a: "Circa un litro e mezzo", wrong: ["Un bicchiere", "Mezzo bicchiere", "Dieci litri"], visual: "💧" },
  { q: "Che cosa sono i vaccini?", a: "Preparati che allenano le difese", wrong: ["Medicine contro il dolore", "Vitamine in pastiglie", "Bevande energetiche"] },
  { q: "Contro che cosa agiscono gli antibiotici?", a: "Contro i batteri", wrong: ["Contro i virus", "Contro le fratture", "Contro la miopia"] },
  { q: "L'influenza è causata da…", a: "Un virus", wrong: ["Un batterio", "Un fungo", "Un colpo d'aria"] },
  { q: "Qual è il modo più semplice per evitare molti contagi?", a: "Lavarsi bene le mani", wrong: ["Non dormire", "Mangiare dolci", "Stare al buio"], visual: "🧼" },
  { q: "Quanta attività fisica è consigliata ai ragazzi ogni giorno?", a: "Almeno un'ora", wrong: ["Cinque minuti", "Nessuna", "Dieci ore"], visual: "⚽" },
  { q: "Che cosa protegge la pelle dalle scottature del sole?", a: "La crema solare", wrong: ["L'olio da cucina", "Il sale", "L'acqua di mare"] },
  { q: "Qual è il numero unico per le emergenze in Europa?", a: "112", wrong: ["100", "911", "555"], visual: "🚑" },
  { q: "Che cosa bisogna fare se ci si sente male a scuola?", a: "Dirlo subito a un adulto", wrong: ["Tenerlo nascosto", "Prendere medicine da soli", "Uscire senza dire nulla"] },
  { q: "Chi decide quali medicine prendere?", a: "Il medico, con i genitori", wrong: ["Un compagno", "Un video online", "Nessuno: si prova"] },
  { q: "Perché il fumo fa male?", a: "Danneggia polmoni e cuore", wrong: ["Fa crescere troppo", "Rende più forti", "Fa dormire troppo"] },
  { q: "Che cosa succede se si usa a lungo uno schermo prima di dormire?", a: "Si dorme peggio", wrong: ["Si dorme meglio", "Si cresce di più", "Si vede meglio"], visual: "📱" },
  { q: "Che cos'è la carie?", a: "Un danno ai denti causato da batteri", wrong: ["Una malattia delle ossa", "Un tipo di vitamina", "Un dente nuovo"], visual: "🦷" },
  { q: "Come si chiama il medico degli occhi?", a: "Oculista", wrong: ["Dentista", "Ortopedico", "Cardiologo"] },
  { q: "Che cosa dà al corpo una colazione equilibrata?", a: "Energia per la mattinata", wrong: ["Sonno", "Mal di denti", "Sete"], visual: "🥣" },
];
const g5SaluteCestini: Sorted[] = [
  ["dormire abbastanza", 0], ["fare sport", 0], ["bere acqua", 0], ["lavarsi i denti", 0], ["mangiare verdura", 0], ["lavarsi le mani", 0], ["fare colazione", 0], ["giocare all'aperto", 0],
  ["fumare", 1], ["troppi dolci", 1], ["troppi videogiochi", 1], ["saltare la colazione", 1], ["bibite zuccherate", 1], ["andare a letto tardi", 1], ["stare sempre seduti", 1], ["troppo sale", 1],
];

const quinta: Skill[] = [
  skill(
    sci("sci-corpo-umano", ["g5", "m2"], 1, "🧍", "Com'è fatto il corpo umano", "How the human body is built"),
    quizBank(g5CorpoQuiz),
    seqBank(g5CorpoOrdine, ORDINE),
    sortBank(["Digerente", "Respiratorio", "Circolatorio"], g5CorpoCestini, { prompt: { it: "A quale apparato appartiene?", en: "Which body system does it belong to?" } }),
  ),
  skill(
    sci("sci-scheletro-muscoli", ["g5", "m2"], 2, "🦴", "Scheletro e muscoli", "Skeleton and muscles"),
    quizBank(g5OssaQuiz),
    pairBank(g5OssaCoppie),
    sortBank(["Osso", "Muscolo", "Articolazione"], g5OssaCestini, { prompt: { it: "Osso, muscolo o articolazione?", en: "Bone, muscle or joint?" } }),
  ),
  skill(
    sci("sci-apparato-digerente", ["g5", "m2"], 3, "🍽️", "L'apparato digerente", "The digestive system"),
    quizBank(g5DigerenteQuiz),
    seqBank(g5DigerenteOrdine, ORDINE),
    sortBank(["Carboidrati", "Proteine", "Grassi"], g5DigerenteCestini, { prompt: { it: "Di quale nutriente è più ricco?", en: "Which nutrient is it richest in?" } }),
  ),
  skill(sci("sci-apparato-respiratorio", ["g5", "m2"], 4, "💨", "L'apparato respiratorio", "The respiratory system"), quizBank(g5RespiroQuiz), seqBank(g5RespiroOrdine, ORDINE)),
  skill(sci("sci-apparato-circolatorio", ["g5", "m2"], 5, "❤️", "L'apparato circolatorio", "The circulatory system"), quizBank(g5SangueQuiz), seqBank(g5SangueOrdine, ORDINE)),
  skill(
    sci("sci-sistema-nervoso", ["g5", "m3"], 6, "🧠", "Il sistema nervoso", "The nervous system"),
    quizBank(g5NervosoQuiz),
    sortBank(["Volontario", "Involontario"], g5NervosoCestini, { prompt: { it: "Lo decidiamo noi oppure avviene da solo?", en: "Voluntary or involuntary?" } }),
  ),
  skill(
    sci("sci-organi-di-senso", ["g5", "m3"], 6, "👁️", "Gli organi di senso", "The sense organs"),
    quizBank(g5SensiQuiz),
    sortBank(["Occhio", "Orecchio", "Lingua e naso"], g5SensiCestini, { prompt: { it: "Di quale organo fa parte?", en: "Which organ is it part of?" } }),
  ),
  skill(
    sci("sci-energia", ["g5", "m1", "m3"], 7, "⚡", "L'energia: forme e fonti", "Energy: forms and sources"),
    quizBank(g5EnergiaQuiz),
    sortBank(["Rinnovabile", "Non rinnovabile"], g5EnergiaCestini, { prompt: { it: "Fonte rinnovabile o non rinnovabile?", en: "Renewable or non-renewable?" } }),
    pairBank(g5EnergiaCoppie),
  ),
  skill(
    sci("sci-forze", ["g5", "m1"], 8, "🧲", "Le forze", "Forces"),
    quizBank(g5ForzeQuiz),
    sortBank(["A contatto", "A distanza"], g5ForzeCestini, { prompt: { it: "La forza agisce a contatto o a distanza?", en: "Contact force or force at a distance?" } }),
  ),
  skill(
    sci("sci-luce-suono", ["g5", "m2"], 8, "💡", "Luce e suono", "Light and sound"),
    quizBank(g5LuceQuiz),
    sortBank(["Sorgente di luce", "Corpo illuminato"], g5LuceCestini, { prompt: { it: "Fa luce da solo o è illuminato?", en: "Light source or lit object?" } }),
  ),
  skill(sci("sci-sistema-solare", ["g5", "m3"], 9, "🪐", "Il Sistema solare", "The Solar System"), quizBank(g5SolareQuiz), seqBank(g5SolareOrdine, ORDINE), pairBank(g5SolareCoppie)),
  skill(
    sci("sci-terra-luna", ["g5", "m3"], 9, "🌍", "La Terra e la Luna", "The Earth and the Moon"),
    quizBank(g5TerraQuiz),
    seqBank(g5TerraOrdine, ORDINE),
    sortBank(["Rotazione", "Rivoluzione"], g5TerraCestini, { prompt: { it: "Riguarda la rotazione o la rivoluzione della Terra?", en: "Rotation or revolution?" } }),
  ),
  skill(
    sci("sci-elettricita", ["g5", "m3"], 10, "🔌", "L'elettricità", "Electricity"),
    quizBank(g5ElettricoQuiz),
    sortBank(["Conduttore", "Isolante"], g5ElettricoCestini, { prompt: { it: "Conduce la corrente o è un isolante?", en: "Conductor or insulator?" } }),
  ),
  skill(
    sci("sci-salute", ["g5", "m1", "m2", "m3"], 10, "🩺", "Educazione alla salute", "Health education"),
    quizBank(g5SaluteQuiz),
    sortBank(["Abitudine sana", "Da evitare"], g5SaluteCestini, { prompt: { it: "Abitudine sana o da evitare?", en: "Healthy habit or one to avoid?" } }),
  ),
];

// =============================================================================================
// SCUOLA MEDIA (m1–m3) — oltre agli argomenti di quarta e quinta che proseguono
// =============================================================================================

// I passaggi di stato (m1)
const mPassaggiQuiz: Q[] = [
  { q: "Come si chiama il passaggio da solido a liquido?", a: "Fusione", wrong: ["Solidificazione", "Condensazione", "Sublimazione"] },
  { q: "Come si chiama il passaggio da liquido a solido?", a: "Solidificazione", wrong: ["Fusione", "Vaporizzazione", "Brinamento"] },
  { q: "Come si chiama il passaggio da liquido ad aeriforme?", a: "Vaporizzazione", wrong: ["Condensazione", "Sublimazione", "Fusione"] },
  { q: "Come si chiama il passaggio da aeriforme a liquido?", a: "Condensazione", wrong: ["Vaporizzazione", "Fusione", "Sublimazione"] },
  { q: "Come si chiama il passaggio diretto da solido ad aeriforme?", a: "Sublimazione", wrong: ["Brinamento", "Fusione", "Condensazione"] },
  { q: "Come si chiama il passaggio diretto da aeriforme a solido?", a: "Brinamento", wrong: ["Sublimazione", "Fusione", "Evaporazione"] },
  { q: "Quale vaporizzazione avviene solo in superficie, a qualsiasi temperatura?", a: "Evaporazione", wrong: ["Ebollizione", "Sublimazione", "Fusione"] },
  { q: "Quale vaporizzazione riguarda tutto il liquido, a una temperatura precisa?", a: "Ebollizione", wrong: ["Evaporazione", "Condensazione", "Brinamento"] },
  { q: "Mentre il ghiaccio fonde, la sua temperatura…", a: "Resta costante a 0 °C", wrong: ["Sale sempre", "Scende sempre", "Arriva a 100 °C"], visual: "🧊" },
  { q: "In alta montagna l'acqua bolle a una temperatura…", a: "Più bassa di 100 °C", wrong: ["Più alta di 100 °C", "Di 0 °C", "Sempre di 100 °C"], visual: "🏔️" },
  { q: "Quale sostanza sublima facilmente?", a: "Il ghiaccio secco", wrong: ["Il ferro", "L'olio", "Il sale"] },
  { q: "Quale stato della materia ha forma e volume propri?", a: "Solido", wrong: ["Liquido", "Aeriforme", "Plasma"] },
  { q: "In quale stato le particelle sono più distanti tra loro?", a: "Aeriforme", wrong: ["Solido", "Liquido", "Cristallino"] },
  { q: "Che cosa aumenta nelle particelle quando si scalda un corpo?", a: "L'agitazione (il movimento)", wrong: ["Il numero", "Il colore", "La massa"] },
  { q: "Qual è la temperatura più bassa possibile, lo zero assoluto?", a: "Circa −273 °C", wrong: ["0 °C", "−100 °C", "−1 000 °C"], visual: "🌡️" },
  { q: "Quale scala di temperatura parte dallo zero assoluto?", a: "La scala Kelvin", wrong: ["La scala Celsius", "La scala Richter", "La scala Mercalli"] },
  { q: "Quale metallo è liquido a temperatura ambiente?", a: "Il mercurio", wrong: ["Il ferro", "Il piombo", "L'alluminio"] },
  { q: "Che cos'è la densità?", a: "Il rapporto tra massa e volume", wrong: ["Il prodotto tra massa e volume", "Il peso di un litro d'aria", "La durezza di un corpo"] },
  { q: "Perché l'olio galleggia sull'acqua?", a: "È meno denso dell'acqua", wrong: ["È più denso", "È più caldo", "È un solido"] },
  { q: "La rugiada si forma per…", a: "Condensazione del vapore", wrong: ["Fusione della brina", "Sublimazione", "Evaporazione"] },
  { q: "Qual è lo stato della materia di fulmini e stelle?", a: "Plasma", wrong: ["Solido", "Liquido", "Gel"], visual: "⚡" },
];
const mPassaggiCestini: Sorted[] = [
  ["fusione", 0], ["vaporizzazione", 0], ["sublimazione", 0], ["ghiaccio che fonde", 0], ["acqua che bolle", 0], ["panni che asciugano", 0], ["cera che cola", 0], ["pozzanghera al sole", 0],
  ["solidificazione", 1], ["condensazione", 1], ["brinamento", 1], ["acqua che gela", 1], ["rugiada che si forma", 1], ["brina sui prati", 1], ["lava che indurisce", 1], ["vapore sul vetro", 1],
];
const mPassaggiOrdine: Seq[] = [
  { prompt: "Scaldo il ghiaccio: che cosa succede?", tokens: ["ghiaccio", "fusione", "acqua", "ebollizione", "vapore"] },
  { prompt: "Raffreddo il vapore: che cosa succede?", tokens: ["vapore", "condensazione", "acqua", "solidificazione", "ghiaccio"] },
  { prompt: "Particelle sempre più libere", tokens: ["solido", "liquido", "aeriforme"] },
  { prompt: "L'acqua, dalla temperatura più bassa", tokens: ["−10 °C ghiaccio", "0 °C fusione", "20 °C acqua", "100 °C bolle"] },
  { prompt: "Dal punto di fusione più basso al più alto", tokens: ["ghiaccio", "cera", "piombo", "ferro"] },
  { prompt: "Dal punto di ebollizione più basso al più alto", tokens: ["azoto", "alcol", "acqua", "ferro"] },
];

// Atomi e molecole (m1–m2)
const mAtomiQuiz: Q[] = [
  { q: "Di che cosa è fatta tutta la materia?", a: "Di atomi", wrong: ["Di cellule", "Di sola energia", "Di acqua"], visual: "⚛️" },
  { q: "Quali particelle formano il nucleo dell'atomo?", a: "Protoni e neutroni", wrong: ["Elettroni e protoni", "Solo elettroni", "Molecole"] },
  { q: "Quali particelle si muovono attorno al nucleo?", a: "Gli elettroni", wrong: ["I protoni", "I neutroni", "Le molecole"] },
  { q: "Che carica ha il protone?", a: "Positiva", wrong: ["Negativa", "Neutra", "Variabile"] },
  { q: "Che carica ha l'elettrone?", a: "Negativa", wrong: ["Positiva", "Neutra", "Doppia"] },
  { q: "Che carica ha il neutrone?", a: "Nessuna: è neutro", wrong: ["Positiva", "Negativa", "Doppia"] },
  { q: "Che cos'è una molecola?", a: "Un gruppo di atomi legati", wrong: ["Un atomo molto grande", "Una cellula piccola", "Un nucleo senza elettroni"] },
  { q: "Da quali atomi è formata la molecola d'acqua?", a: "2 di idrogeno e 1 di ossigeno", wrong: ["1 di idrogeno e 2 di ossigeno", "2 di carbonio e 1 di ossigeno", "3 di ossigeno"], visual: "💧" },
  { q: "Qual è la formula dell'anidride carbonica?", a: "CO₂", wrong: ["H₂O", "O₂", "NaCl"] },
  { q: "Qual è la formula dell'ossigeno che respiriamo?", a: "O₂", wrong: ["O₃", "CO₂", "H₂O"] },
  { q: "Che cosa indica il numero atomico?", a: "Il numero di protoni", wrong: ["Il numero di neutroni", "La massa in grammi", "Il numero di molecole"] },
  { q: "Un atomo con lo stesso numero di protoni ed elettroni è…", a: "Elettricamente neutro", wrong: ["Positivo", "Negativo", "Radioattivo"] },
  { q: "Come si chiama un atomo che ha perso o acquistato elettroni?", a: "Ione", wrong: ["Isotopo", "Molecola", "Neutrone"] },
  { q: "Qual è l'elemento più leggero e più abbondante dell'Universo?", a: "L'idrogeno", wrong: ["L'ossigeno", "Il ferro", "Il carbonio"] },
  { q: "Dove sono ordinati tutti gli elementi chimici?", a: "Nella tavola periodica", wrong: ["Nel sistema metrico", "Nell'atlante", "Nella scala Mohs"] },
  { q: "Chi ideò la tavola periodica degli elementi?", a: "Dmitrij Mendeleev", wrong: ["Isaac Newton", "Antoine Lavoisier", "Marie Curie"] },
  { q: "Quanto è piccolo un atomo?", a: "Non si vede al microscopio ottico", wrong: ["Come un granello di sabbia", "Come una cellula", "Come un capello"] },
  { q: "La parola «atomo», in greco, significa…", a: "Indivisibile", wrong: ["Invisibile", "Piccolissimo", "Rotondo"] },
  { q: "Dove si trova quasi tutta la massa dell'atomo?", a: "Nel nucleo", wrong: ["Negli elettroni", "Nello spazio vuoto", "Sulla superficie"] },
  { q: "Una sostanza fatta di atomi tutti dello stesso tipo è…", a: "Un elemento", wrong: ["Un composto", "Un miscuglio", "Una soluzione"] },
];
const mAtomiCestini: Sorted[] = [
  ["H", 0], ["O", 0], ["C", 0], ["Fe", 0], ["He", 0], ["Na", 0], ["Au", 0], ["N", 0],
  ["H₂O", 1], ["CO₂", 1], ["O₂", 1], ["N₂", 1], ["CH₄", 1], ["NH₃", 1], ["O₃", 1], ["H₂", 1],
];

// Elementi e composti (m2–m3)
const mElementiQuiz: Q[] = [
  { q: "Che cos'è un elemento chimico?", a: "Una sostanza con atomi tutti uguali", wrong: ["Un miscuglio di sostanze", "Una sostanza fatta di molecole diverse", "Una soluzione in acqua"] },
  { q: "Che cos'è un composto?", a: "Atomi di elementi diversi legati", wrong: ["Atomi tutti uguali", "Un miscuglio separabile col filtro", "Un elemento molto puro"] },
  { q: "Quanti sono gli elementi chimici conosciuti?", a: "118", wrong: ["18", "50", "1 000"] },
  { q: "Il sale da cucina è formato da…", a: "Sodio e cloro", wrong: ["Sodio e ossigeno", "Calcio e carbonio", "Idrogeno e zolfo"], visual: "🧂" },
  { q: "Qual è la formula del sale da cucina?", a: "NaCl", wrong: ["H₂O", "CO₂", "CH₄"] },
  { q: "In una reazione chimica, le sostanze di partenza si chiamano…", a: "Reagenti", wrong: ["Prodotti", "Soluti", "Catalizzatori"] },
  { q: "Come si chiamano le sostanze che si formano in una reazione chimica?", a: "Prodotti", wrong: ["Reagenti", "Solventi", "Elementi"] },
  { q: "Quale di queste è una trasformazione chimica?", a: "Il ferro che arrugginisce", wrong: ["Il ghiaccio che fonde", "Lo zucchero che si scioglie", "Il vetro che si rompe"] },
  { q: "Quale di queste è una trasformazione fisica?", a: "L'acqua che evapora", wrong: ["La legna che brucia", "Il latte che inacidisce", "La mela che marcisce"] },
  { q: "Chi enunciò la legge di conservazione della massa?", a: "Antoine Lavoisier", wrong: ["Dmitrij Mendeleev", "Alessandro Volta", "Niels Bohr"] },
  { q: "Che cosa dice la legge di Lavoisier?", a: "Nulla si crea, nulla si distrugge", wrong: ["Tutto si crea dal nulla", "La massa aumenta sempre", "Gli atomi spariscono"] },
  { q: "Quale gas è indispensabile per la combustione?", a: "L'ossigeno", wrong: ["L'azoto", "L'elio", "L'argon"], visual: "🔥" },
  { q: "La ruggine si forma per una reazione di…", a: "Ossidazione", wrong: ["Fusione", "Evaporazione", "Filtrazione"] },
  { q: "Quale scala misura acidità e basicità?", a: "La scala del pH", wrong: ["La scala Richter", "La scala Kelvin", "La scala Mohs"] },
  { q: "Una soluzione con pH 7 è…", a: "Neutra", wrong: ["Acida", "Basica", "Satura"] },
  { q: "Una soluzione con pH minore di 7 è…", a: "Acida", wrong: ["Basica", "Neutra", "Satura"] },
  { q: "Una soluzione con pH maggiore di 7 è…", a: "Basica", wrong: ["Acida", "Neutra", "Diluita"] },
  { q: "Quale sostanza è acida?", a: "Il succo di limone", wrong: ["Il sapone", "Il bicarbonato", "La candeggina"], visual: "🍋" },
  { q: "Quale sostanza è basica?", a: "Il bicarbonato", wrong: ["L'aceto", "Il succo d'arancia", "La bibita gassata"] },
  { q: "Che cosa usano i chimici per riconoscere acidi e basi?", a: "Un indicatore, come il tornasole", wrong: ["Una calamita", "Un termometro", "Un setaccio"] },
  { q: "Come si chiamano gli elementi lucidi che conducono calore ed elettricità?", a: "Metalli", wrong: ["Non metalli", "Gas nobili", "Alogeni"] },
  { q: "Elio, neon e argon sono…", a: "Gas nobili", wrong: ["Metalli", "Alogeni", "Composti"] },
];
const mElementiCoppie: Pair[] = [
  ["H", "idrogeno"], ["O", "ossigeno"], ["C", "carbonio"], ["N", "azoto"], ["Fe", "ferro"], ["Au", "oro"], ["Ag", "argento"],
  ["Na", "sodio"], ["Cu", "rame"], ["He", "elio"], ["Ca", "calcio"], ["K", "potassio"], ["Hg", "mercurio"], ["Cl", "cloro"],
];
const mElementiCestini: Sorted[] = [
  ["ossigeno", 0], ["ferro", 0], ["oro", 0], ["idrogeno", 0], ["carbonio", 0], ["rame", 0], ["azoto", 0], ["elio", 0], ["zolfo", 0],
  ["acqua", 1], ["sale da cucina", 1], ["anidride carbonica", 1], ["zucchero", 1], ["metano", 1], ["ammoniaca", 1], ["acido cloridrico", 1], ["bicarbonato", 1], ["ruggine", 1],
];
const mElementiOrdine: Seq[] = [
  { prompt: "Dal più acido al più basico", tokens: ["succo di limone", "acqua pura", "sapone", "candeggina"] },
  { prompt: "Dal più acido al più basico", tokens: ["aceto", "latte", "acqua pura", "bicarbonato", "candeggina"] },
  { prompt: "Dal numero atomico più piccolo al più grande", tokens: ["idrogeno", "elio", "carbonio", "ossigeno", "ferro"] },
  { prompt: "I primi elementi della tavola periodica", tokens: ["H", "He", "Li", "Be", "B", "C"] },
  { prompt: "Gli elementi dal numero 6 al numero 10", tokens: ["C", "N", "O", "F", "Ne"] },
  { prompt: "Una reazione chimica", tokens: ["reagenti", "reazione", "prodotti"] },
  { prompt: "Dall'atomo più leggero al più pesante", tokens: ["idrogeno", "ossigeno", "ferro", "oro", "uranio"] },
];

// Cellula animale e cellula vegetale (m1)
const mCellulaQuiz: Q[] = [
  { q: "Quali cellule hanno un nucleo ben definito?", a: "Le cellule eucariote", wrong: ["Le cellule procariote", "I virus", "Nessuna"] },
  { q: "Quali organismi hanno cellule procariote, senza nucleo definito?", a: "I batteri", wrong: ["Le piante", "Gli animali", "I funghi"], visual: "🦠" },
  { q: "Quale molecola contiene le informazioni ereditarie?", a: "Il DNA", wrong: ["L'ATP", "Il glucosio", "La cellulosa"], visual: "🧬" },
  { q: "Dove si trova il DNA nelle cellule eucariote?", a: "Nel nucleo", wrong: ["Nella parete", "Nel vacuolo", "Nella membrana"] },
  { q: "Quali organuli costruiscono le proteine?", a: "I ribosomi", wrong: ["I lisosomi", "I vacuoli", "I centrioli"] },
  { q: "In quali organuli avviene la respirazione cellulare?", a: "Nei mitocondri", wrong: ["Nei cloroplasti", "Nei ribosomi", "Nel nucleo"] },
  { q: "In quali organuli avviene la fotosintesi?", a: "Nei cloroplasti", wrong: ["Nei mitocondri", "Nei ribosomi", "Nei lisosomi"] },
  { q: "Di che cosa è fatta la parete delle cellule vegetali?", a: "Di cellulosa", wrong: ["Di calcio", "Di proteine", "Di amido"] },
  { q: "Che cosa regola gli scambi tra la cellula e l'esterno?", a: "La membrana cellulare", wrong: ["Il nucleo", "Il ribosoma", "Il vacuolo"] },
  { q: "Come si chiama la divisione di una cellula in due cellule uguali?", a: "Mitosi", wrong: ["Meiosi", "Osmosi", "Simbiosi"] },
  { q: "Quale divisione cellulare produce le cellule riproduttive?", a: "Meiosi", wrong: ["Mitosi", "Fotosintesi", "Osmosi"] },
  { q: "Come si chiama il passaggio dell'acqua attraverso la membrana?", a: "Osmosi", wrong: ["Mitosi", "Meiosi", "Peristalsi"] },
  { q: "Che forma hanno spesso le cellule vegetali?", a: "Regolare, quasi geometrica", wrong: ["Sempre sferica", "A stella", "A filo lunghissimo"] },
  { q: "In quali strutture si organizza il DNA durante la divisione?", a: "Nei cromosomi", wrong: ["Nei ribosomi", "Nei mitocondri", "Nei vacuoli"] },
  { q: "Quanti cromosomi hanno le cellule del corpo umano?", a: "46", wrong: ["23", "44", "48"] },
  { q: "I virus sono cellule?", a: "No, non hanno struttura cellulare", wrong: ["Sì, eucariote", "Sì, procariote", "Sì, vegetali"] },
  { q: "Che cosa usa la respirazione cellulare per liberare energia?", a: "Glucosio e ossigeno", wrong: ["Luce e clorofilla", "Acqua e sali", "Azoto e calcio"] },
  { q: "Quale sostanza di riserva accumulano le cellule vegetali?", a: "L'amido", wrong: ["Il glicogeno", "L'emoglobina", "La cheratina"], visual: "🥔" },
  { q: "Chi formulò, con Schleiden, la teoria cellulare?", a: "Theodor Schwann", wrong: ["Louis Pasteur", "Gregor Mendel", "Charles Darwin"] },
  { q: "Che cosa afferma la teoria cellulare?", a: "Tutti i viventi sono fatti di cellule", wrong: ["Solo gli animali hanno cellule", "Le cellule nascono dal nulla", "Le piante non hanno cellule"] },
];
const mCellulaCestini: Sorted[] = [
  ["parete cellulare", 0], ["cloroplasti", 0], ["clorofilla", 0], ["vacuolo centrale", 0], ["plastidi", 0], ["fotosintesi", 0], ["riserva di amido", 0], ["forma squadrata", 0],
  ["nucleo", 1], ["membrana", 1], ["citoplasma", 1], ["mitocondri", 1], ["ribosomi", 1], ["DNA", 1], ["apparato di Golgi", 1], ["cromosomi", 1], ["respirazione", 1],
];
const mCellulaCoppie: Pair[] = [
  ["nucleo", "contiene il DNA"], ["mitocondri", "energia"], ["ribosomi", "proteine"], ["cloroplasti", "fotosintesi"], ["membrana", "confine"],
  ["vacuolo", "riserva"], ["parete", "sostegno"], ["lisosomi", "digestione"], ["citoplasma", "gel interno"], ["cromosomi", "DNA avvolto"],
];

// Classificare i viventi (m1)
const mClassiQuiz: Q[] = [
  { q: "Chi è il «padre» della classificazione moderna dei viventi?", a: "Carlo Linneo", wrong: ["Charles Darwin", "Gregor Mendel", "Louis Pasteur"] },
  { q: "Come si chiama il sistema di Linneo per dare il nome alle specie?", a: "Nomenclatura binomia", wrong: ["Tavola periodica", "Sistema metrico", "Scala Mohs"] },
  { q: "In quale lingua sono scritti i nomi scientifici?", a: "In latino", wrong: ["In greco moderno", "In inglese", "In italiano"] },
  { q: "Nel nome Canis lupus, «Canis» indica…", a: "Il genere", wrong: ["La specie", "La famiglia", "Il regno"], visual: "🐺" },
  { q: "Qual è la categoria più piccola della classificazione?", a: "La specie", wrong: ["Il genere", "La famiglia", "Il regno"] },
  { q: "Qual è la categoria più ampia tra queste?", a: "Il regno", wrong: ["La classe", "L'ordine", "La famiglia"] },
  { q: "Quando due individui appartengono alla stessa specie?", a: "Se generano figli fertili", wrong: ["Se hanno lo stesso colore", "Se vivono vicini", "Se mangiano lo stesso cibo"] },
  { q: "Il mulo, figlio di un asino e di una cavalla, è…", a: "Sterile", wrong: ["Fertile", "Una nuova specie", "Un pony"] },
  { q: "Qual è il nome scientifico dell'essere umano?", a: "Homo sapiens", wrong: ["Homo erectus", "Canis lupus", "Felis catus"] },
  { q: "Chi propose la teoria dell'evoluzione per selezione naturale?", a: "Charles Darwin", wrong: ["Carlo Linneo", "Louis Pasteur", "Isaac Newton"] },
  { q: "I procarioti, senza nucleo definito, appartengono al regno delle…", a: "Monere", wrong: ["Piante", "Alghe", "Muffe"] },
  { q: "A quale regno appartengono protozoi e alghe unicellulari?", a: "Protisti", wrong: ["Monere", "Funghi", "Animali"] },
  { q: "A quale regno appartengono muffe e lieviti?", a: "Funghi", wrong: ["Piante", "Monere", "Protisti"], visual: "🍄" },
  { q: "Quali regni comprendono solo organismi pluricellulari?", a: "Piante e animali", wrong: ["Monere e protisti", "Funghi e monere", "Protisti e funghi"] },
  { q: "I licheni sono l'unione di…", a: "Un fungo e un'alga", wrong: ["Un muschio e una felce", "Due batteri", "Un insetto e un fiore"] },
  { q: "A quale classe appartiene il delfino?", a: "Mammiferi", wrong: ["Pesci", "Anfibi", "Rettili"], visual: "🐬" },
  { q: "A quale phylum appartengono i vertebrati?", a: "Cordati", wrong: ["Artropodi", "Molluschi", "Echinodermi"] },
  { q: "Che cosa usano i biologi per riconoscere una specie, passo dopo passo?", a: "Una chiave dicotomica", wrong: ["Una bussola", "Una tavola periodica", "Un barometro"] },
  { q: "Come si chiama la scienza che classifica i viventi?", a: "Tassonomia", wrong: ["Astronomia", "Geologia", "Anatomia"] },
  { q: "Che cosa sono i fossili per chi studia l'evoluzione?", a: "Prove dei viventi del passato", wrong: ["Rocce vulcaniche", "Minerali preziosi", "Piante moderne"], visual: "🦕" },
];
const mClassiOrdine: Seq[] = [
  { prompt: "Dalla categoria più ampia alla più piccola", tokens: ["regno", "phylum", "classe", "ordine", "famiglia", "genere", "specie"] },
  { prompt: "Dalla categoria più piccola alla più ampia", tokens: ["specie", "genere", "famiglia", "ordine", "classe", "phylum", "regno"] },
  { prompt: "La classificazione del lupo", tokens: ["animali", "cordati", "mammiferi", "carnivori", "canidi", "Canis", "Canis lupus"] },
  { prompt: "La classificazione dell'essere umano", tokens: ["animali", "cordati", "mammiferi", "primati", "ominidi", "Homo", "Homo sapiens"] },
  { prompt: "Dal gruppo più ampio al più ristretto", tokens: ["viventi", "animali", "vertebrati", "mammiferi", "felini"] },
  { prompt: "La classificazione del gatto", tokens: ["animali", "cordati", "mammiferi", "carnivori", "felidi", "Felis"] },
  { prompt: "Dal gruppo più ampio al più ristretto", tokens: ["viventi", "piante", "angiosperme", "rosacee", "rosa"] },
];
const mClassiCestini: Sorted[] = [
  ["batteri", 0], ["cianobatteri", 0], ["fermenti lattici", 0], ["salmonella", 0], ["streptococco", 0],
  ["ameba", 1], ["paramecio", 1], ["euglena", 1], ["alghe unicellulari", 1], ["plasmodio", 1], ["diatomee", 1],
  ["lievito", 2], ["muffa", 2], ["porcino", 2], ["tartufo", 2], ["penicillium", 2],
];

// Forze e moto (m2–m3)
const mMotoQuiz: Q[] = [
  { q: "Quando un corpo è in moto?", a: "Se cambia posizione nel tempo", wrong: ["Se ha una massa", "Se è molto pesante", "Se è caldo"] },
  { q: "Come si calcola la velocità media?", a: "Spazio diviso tempo", wrong: ["Spazio per tempo", "Tempo diviso spazio", "Massa per accelerazione"] },
  { q: "Un'auto percorre 100 km in 2 ore: qual è la sua velocità media?", a: "50 km/h", wrong: ["200 km/h", "100 km/h", "25 km/h"], visual: "🚗" },
  { q: "Come si chiama il moto con velocità costante lungo una retta?", a: "Rettilineo uniforme", wrong: ["Uniformemente accelerato", "Circolare", "Oscillatorio"] },
  { q: "Come si chiama la variazione di velocità nel tempo?", a: "Accelerazione", wrong: ["Traiettoria", "Inerzia", "Attrito"] },
  { q: "Come si chiama la linea descritta da un corpo in movimento?", a: "Traiettoria", wrong: ["Accelerazione", "Inerzia", "Baricentro"] },
  { q: "Che cosa afferma il primo principio della dinamica?", a: "Senza forze il moto non cambia", wrong: ["Ogni corpo cade verso l'alto", "La forza è sempre nulla", "La massa cambia con la velocità"] },
  { q: "Come si chiama la tendenza di un corpo a mantenere il suo stato di quiete o di moto?", a: "Inerzia", wrong: ["Attrito", "Gravità", "Pressione"] },
  { q: "Qual è la formula del secondo principio della dinamica?", a: "F = m × a", wrong: ["F = m / a", "F = m + a", "F = a / m"] },
  { q: "Che cosa dice il terzo principio della dinamica?", a: "A ogni azione corrisponde una reazione", wrong: ["La forza si conserva sempre", "I corpi pesanti cadono prima", "Il moto si ferma da solo"] },
  { q: "Nel vuoto, una piuma e un martello lasciati cadere insieme…", a: "Arrivano a terra insieme", wrong: ["Arriva prima il martello", "Arriva prima la piuma", "Restano sospesi"] },
  { q: "Quanto vale, circa, l'accelerazione di gravità sulla Terra?", a: "9,8 m/s²", wrong: ["1,6 m/s²", "98 m/s²", "0,98 m/s²"], visual: "🌍" },
  { q: "Che cos'è la pressione?", a: "Forza divisa per la superficie", wrong: ["Forza per superficie", "Massa divisa per volume", "Spazio diviso tempo"] },
  { q: "Perché con le racchette da neve non si affonda?", a: "Peso distribuito: meno pressione", wrong: ["Diminuisce il peso", "Si scalda la neve", "Aumenta la pressione"] },
  { q: "Che cosa afferma il principio di Archimede?", a: "Il fluido spinge il corpo verso l'alto", wrong: ["I corpi immersi pesano di più", "L'acqua non esercita forze", "Tutti i corpi affondano"], visual: "⛵" },
  { q: "Un corpo galleggia se la sua densità è…", a: "Minore di quella del liquido", wrong: ["Maggiore di quella del liquido", "Uguale a zero", "Doppia di quella del liquido"] },
  { q: "Come si chiama il punto in cui si considera applicato il peso di un corpo?", a: "Baricentro", wrong: ["Fulcro", "Polo", "Vertice"] },
  { q: "Se il braccio della potenza è più lungo di quello della resistenza, la leva è…", a: "Vantaggiosa", wrong: ["Svantaggiosa", "Indifferente", "Di terzo genere"] },
  { q: "Le forbici sono una leva di…", a: "Primo genere", wrong: ["Secondo genere", "Terzo genere", "Nessun genere"], visual: "✂️" },
  { q: "Lo schiaccianoci è una leva di…", a: "Secondo genere", wrong: ["Primo genere", "Terzo genere", "Nessun genere"] },
  { q: "Le pinzette sono una leva di…", a: "Terzo genere", wrong: ["Primo genere", "Secondo genere", "Nessun genere"] },
  { q: "Quale forza si oppone al moto di un corpo che striscia?", a: "L'attrito", wrong: ["L'inerzia", "La spinta di Archimede", "La forza elastica"] },
];
const mMotoCestini: Sorted[] = [
  ["massa", 0], ["tempo", 0], ["temperatura", 0], ["volume", 0], ["energia", 0], ["densità", 0], ["lunghezza", 0], ["area", 0],
  ["forza", 1], ["velocità", 1], ["accelerazione", 1], ["spostamento", 1], ["peso", 1], ["attrito", 1], ["spinta di Archimede", 1], ["forza elastica", 1],
];
const mMotoCoppie: Pair[] = [
  ["forza", "newton"], ["massa", "chilogrammo"], ["tempo", "secondo"], ["lunghezza", "metro"], ["velocità", "m/s"],
  ["accelerazione", "m/s²"], ["energia", "joule"], ["potenza", "watt"], ["pressione", "pascal"], ["temperatura", "kelvin"],
];

// La Terra: struttura interna, vulcani e terremoti (m3)
const mTerraQuiz: Q[] = [
  { q: "Qual è lo strato più esterno e sottile della Terra?", a: "La crosta", wrong: ["Il mantello", "Il nucleo esterno", "Il nucleo interno"], visual: "🌍" },
  { q: "Quale strato si trova tra la crosta e il nucleo?", a: "Il mantello", wrong: ["La litosfera", "L'atmosfera", "L'idrosfera"] },
  { q: "Di che cosa è fatto soprattutto il nucleo terrestre?", a: "Di ferro e nichel", wrong: ["Di granito", "Di ghiaccio", "Di calcare"] },
  { q: "Com'è il nucleo esterno della Terra?", a: "Liquido", wrong: ["Solido", "Gassoso", "Vuoto"] },
  { q: "Come si chiama l'involucro rigido della Terra, diviso in placche?", a: "Litosfera", wrong: ["Atmosfera", "Idrosfera", "Biosfera"] },
  { q: "Quale teoria spiega il movimento delle placche?", a: "La tettonica delle placche", wrong: ["La teoria dell'evoluzione", "La relatività", "La teoria cellulare"] },
  { q: "Chi propose la teoria della deriva dei continenti?", a: "Alfred Wegener", wrong: ["Charles Darwin", "Charles Richter", "Giuseppe Mercalli"] },
  { q: "Come si chiamava l'unico supercontinente di circa 250 milioni di anni fa?", a: "Pangea", wrong: ["Atlantide", "Oceania", "Eurasia"] },
  { q: "Come si chiama la roccia fusa finché resta sotto la superficie?", a: "Magma", wrong: ["Lava", "Lapilli", "Cenere"], visual: "🌋" },
  { q: "Come si chiama il magma quando esce in superficie?", a: "Lava", wrong: ["Magma", "Basalto", "Pomice"] },
  { q: "Qual è il vulcano attivo più alto d'Europa?", a: "L'Etna", wrong: ["Il Vesuvio", "Lo Stromboli", "Il Monte Bianco"] },
  { q: "Quale vulcano distrusse Pompei ed Ercolano nel 79 d.C.?", a: "Il Vesuvio", wrong: ["L'Etna", "Lo Stromboli", "Vulcano"] },
  { q: "Come si chiama il punto in profondità in cui ha origine un terremoto?", a: "Ipocentro", wrong: ["Epicentro", "Cratere", "Faglia"] },
  { q: "Come si chiama il punto in superficie sopra l'ipocentro?", a: "Epicentro", wrong: ["Ipocentro", "Cratere", "Camino"] },
  { q: "Con quale strumento si registrano i terremoti?", a: "Il sismografo", wrong: ["Il barometro", "L'anemometro", "Il termometro"] },
  { q: "Quale scala misura l'energia (magnitudo) di un terremoto?", a: "La scala Richter", wrong: ["La scala Mercalli", "La scala Celsius", "La scala Mohs"] },
  { q: "Quale scala valuta gli effetti di un terremoto su persone ed edifici?", a: "La scala Mercalli", wrong: ["La scala Richter", "La scala Kelvin", "La scala del pH"] },
  { q: "Come si chiama la grande onda causata da un terremoto sottomarino?", a: "Tsunami (maremoto)", wrong: ["Marea", "Uragano", "Risacca"], visual: "🌊" },
  { q: "Come si chiama la frattura della crosta lungo cui scorrono blocchi di roccia?", a: "Faglia", wrong: ["Cratere", "Camino", "Caldera"] },
  { q: "Che cosa si fa a scuola durante una scossa di terremoto?", a: "Ci si ripara sotto il banco", wrong: ["Si corre sulle scale", "Si usa l'ascensore", "Ci si affaccia alla finestra"] },
  { q: "Perché l'Italia è a rischio sismico e vulcanico?", a: "È al confine tra due placche", wrong: ["Perché è una penisola", "Perché ha molti fiumi", "Perché è vicina al Polo"] },
  { q: "Come si chiamano le emissioni di gas e vapori caldi dal terreno vulcanico?", a: "Fumarole", wrong: ["Doline", "Morene", "Stalattiti"] },
];
const mTerraOrdine: Seq[] = [
  { prompt: "Gli strati della Terra, dall'esterno", tokens: ["crosta", "mantello", "nucleo esterno", "nucleo interno"] },
  { prompt: "Gli strati della Terra, dal centro", tokens: ["nucleo interno", "nucleo esterno", "mantello", "crosta"] },
  { prompt: "Il magma risale: metti in ordine", tokens: ["camera magmatica", "camino", "cratere", "colata di lava"] },
  { prompt: "Come avviene un terremoto", tokens: ["tensione", "rottura", "ipocentro", "onde sismiche", "epicentro"] },
  { prompt: "Le ere geologiche, dalla più antica", tokens: ["Precambriano", "Paleozoico", "Mesozoico", "Cenozoico"] },
  { prompt: "Dallo strato più sottile al più spesso", tokens: ["crosta", "nucleo interno", "nucleo esterno", "mantello"] },
];
const mTerraCestini: Sorted[] = [
  ["magma", 0], ["lava", 0], ["cratere", 0], ["camino", 0], ["lapilli", 0], ["cenere", 0], ["eruzione", 0], ["camera magmatica", 0],
  ["ipocentro", 1], ["epicentro", 1], ["sismografo", 1], ["faglia", 1], ["onde sismiche", 1], ["magnitudo", 1], ["scala Richter", 1], ["scala Mercalli", 1],
];

// Genetica: i primi passi (m3)
const mGeneticaQuiz: Q[] = [
  { q: "Chi è considerato il padre della genetica?", a: "Gregor Mendel", wrong: ["Charles Darwin", "Louis Pasteur", "Carlo Linneo"] },
  { q: "Su quale pianta fece i suoi esperimenti Mendel?", a: "Il pisello", wrong: ["Il grano", "La rosa", "Il mais"] },
  { q: "Che cos'è un gene?", a: "Un tratto di DNA con un'informazione", wrong: ["Una cellula del sangue", "Un tipo di proteina", "Un organulo"], visual: "🧬" },
  { q: "Che forma ha la molecola del DNA?", a: "Una doppia elica", wrong: ["Una sfera", "Un cubo", "Un anello singolo"] },
  { q: "Chi descrisse la struttura a doppia elica del DNA nel 1953?", a: "Watson e Crick", wrong: ["Mendel e Darwin", "Pasteur e Koch", "Volta e Galvani"] },
  { q: "Quanti cromosomi ha una cellula del corpo umano?", a: "46", wrong: ["23", "48", "92"] },
  { q: "Quanti cromosomi ha una cellula riproduttiva umana (gamete)?", a: "23", wrong: ["46", "12", "92"] },
  { q: "Quali cromosomi sessuali ha, di norma, una femmina?", a: "XX", wrong: ["XY", "YY", "XYY"] },
  { q: "Quali cromosomi sessuali ha, di norma, un maschio?", a: "XY", wrong: ["XX", "YY", "XXX"] },
  { q: "Come si chiamano le diverse versioni di uno stesso gene?", a: "Alleli", wrong: ["Gameti", "Cromosomi", "Ribosomi"] },
  { q: "Come si chiama un allele che si manifesta anche in singola copia?", a: "Dominante", wrong: ["Recessivo", "Neutro", "Mutato"] },
  { q: "Come si chiama un allele che si manifesta solo in doppia copia?", a: "Recessivo", wrong: ["Dominante", "Ibrido", "Puro"] },
  { q: "Che cos'è il genotipo?", a: "L'insieme dei geni di un individuo", wrong: ["L'aspetto esteriore", "Il gruppo sanguigno soltanto", "Il numero di cellule"] },
  { q: "Che cos'è il fenotipo?", a: "L'insieme dei caratteri visibili", wrong: ["L'insieme dei geni", "Il numero di cromosomi", "Un tipo di cellula"] },
  { q: "Un individuo con due alleli uguali per un carattere è…", a: "Omozigote", wrong: ["Eterozigote", "Ibrido", "Mutante"] },
  { q: "Un individuo con due alleli diversi per un carattere è…", a: "Eterozigote", wrong: ["Omozigote", "Puro", "Sterile"] },
  { q: "Incrocio Aa × Aa: che probabilità ha un figlio di mostrare il carattere recessivo?", a: "1 su 4", wrong: ["1 su 2", "3 su 4", "Nessuna"] },
  { q: "Come si chiama un cambiamento casuale nel DNA?", a: "Mutazione", wrong: ["Mitosi", "Fecondazione", "Clonazione"] },
  { q: "Come si chiama l'unione di spermatozoo e cellula uovo?", a: "Fecondazione", wrong: ["Mitosi", "Mutazione", "Digestione"] },
  { q: "Come si chiama la prima cellula del nuovo individuo?", a: "Zigote", wrong: ["Gamete", "Neurone", "Globulo"] },
  { q: "Quante «lettere» (basi) ha l'alfabeto del DNA?", a: "4", wrong: ["2", "20", "26"] },
  { q: "I gemelli identici hanno…", a: "Lo stesso DNA", wrong: ["DNA del tutto diverso", "Metà dei cromosomi", "Impronte digitali uguali"] },
];
const mGeneticaCestini: Sorted[] = [
  ["colore degli occhi", 0], ["gruppo sanguigno", 0], ["colore dei capelli", 0], ["lentiggini", 0], ["daltonismo", 0], ["fossetta sul mento", 0], ["forma del lobo", 0], ["albinismo", 0],
  ["cicatrice", 1], ["abbronzatura", 1], ["lingua parlata", 1], ["muscoli allenati", 1], ["saper suonare", 1], ["capelli tinti", 1], ["saper nuotare", 1], ["accento regionale", 1],
];
const mGeneticaCoppie: Pair[] = [
  ["gene", "tratto di DNA"], ["genotipo", "i geni"], ["fenotipo", "l'aspetto"], ["allele", "variante"], ["cromosoma", "DNA avvolto"],
  ["XX", "femmina"], ["XY", "maschio"], ["Mendel", "piselli"], ["DNA", "doppia elica"],
];

// Reni e difese del corpo (m2)
const mDifeseQuiz: Q[] = [
  { q: "Quali organi filtrano il sangue e producono l'urina?", a: "I reni", wrong: ["I polmoni", "Il cuore", "La milza"] },
  { q: "Dove si raccoglie l'urina prima di essere eliminata?", a: "Nella vescica", wrong: ["Nei reni", "Nell'intestino", "Nello stomaco"] },
  { q: "Come si chiamano i condotti che portano l'urina dai reni alla vescica?", a: "Ureteri", wrong: ["Arterie", "Bronchi", "Tendini"] },
  { q: "Come si chiamano le unità filtranti del rene?", a: "Nefroni", wrong: ["Neuroni", "Alveoli", "Villi"] },
  { q: "Con che cosa eliminiamo acqua e sali attraverso la pelle?", a: "Con il sudore", wrong: ["Con la saliva", "Con le lacrime", "Con la bile"] },
  { q: "A che cosa serve sudare?", a: "A raffreddare il corpo", wrong: ["A scaldare il corpo", "A digerire", "A respirare"], visual: "💦" },
  { q: "Quale sistema difende il corpo da virus e batteri?", a: "Il sistema immunitario", wrong: ["Il sistema scheletrico", "L'apparato digerente", "L'apparato escretore"], visual: "🛡️" },
  { q: "Quali cellule producono gli anticorpi?", a: "I linfociti", wrong: ["I globuli rossi", "Le piastrine", "I neuroni"] },
  { q: "Che cosa sono gli anticorpi?", a: "Proteine che riconoscono i microbi", wrong: ["Cellule del cervello", "Vitamine", "Batteri utili"] },
  { q: "Qual è la prima barriera del corpo contro i microbi?", a: "La pelle", wrong: ["Il cuore", "Le ossa", "I muscoli"] },
  { q: "Che cosa segnala spesso la febbre?", a: "Il corpo combatte un'infezione", wrong: ["Che fuori fa troppo freddo", "Che si è mangiato troppo", "Che si è dormito poco"], visual: "🤒" },
  { q: "Come funziona un vaccino?", a: "Prepara le difese in anticipo", wrong: ["Uccide tutti i batteri utili", "Abbassa la febbre", "Cura le fratture"] },
  { q: "Chi mise a punto il primo vaccino, contro il vaiolo?", a: "Edward Jenner", wrong: ["Louis Pasteur", "Alexander Fleming", "Robert Koch"] },
  { q: "Chi scoprì la penicillina?", a: "Alexander Fleming", wrong: ["Edward Jenner", "Louis Pasteur", "Marie Curie"] },
  { q: "Gli antibiotici funzionano contro i virus?", a: "No, solo contro i batteri", wrong: ["Sì, sempre", "Sì, ma solo d'inverno", "Sì, se presi a stomaco pieno"] },
  { q: "Come si chiama una reazione eccessiva delle difese a pollini o alimenti?", a: "Allergia", wrong: ["Infezione", "Anemia", "Carie"] },
  { q: "Come si chiama un'epidemia che si diffonde in tutto il mondo?", a: "Pandemia", wrong: ["Allergia", "Anemia", "Endemia"] },
  { q: "Che cosa trasportano i vasi linfatici?", a: "La linfa", wrong: ["L'urina", "La bile", "L'aria"] },
  { q: "Quale grande organo dell'addome neutralizza molte sostanze tossiche?", a: "Il fegato", wrong: ["Lo stomaco", "L'intestino tenue", "La cistifellea"] },
  { q: "Perché bisogna bere a sufficienza?", a: "Per aiutare i reni a lavorare", wrong: ["Per pesare di più", "Per sudare meno", "Per dormire di più"], visual: "💧" },
];
const mDifeseCestini: Sorted[] = [
  ["influenza", 0], ["morbillo", 0], ["varicella", 0], ["raffreddore", 0], ["rosolia", 0], ["orecchioni", 0], ["COVID-19", 0], ["epatite A", 0],
  ["tetano", 1], ["salmonellosi", 1], ["tubercolosi", 1], ["pertosse", 1], ["scarlattina", 1], ["colera", 1], ["difterite", 1], ["carie", 1],
];

const medie: Skill[] = [
  skill(
    sci("sci-passaggi-di-stato", ["m1"], 2, "🧊", "I passaggi di stato", "Changes of state"),
    quizBank(mPassaggiQuiz),
    sortBank(["Assorbe calore", "Cede calore"], mPassaggiCestini, { prompt: { it: "Il passaggio di stato assorbe calore o lo cede?", en: "Does it absorb or release heat?" } }),
    seqBank(mPassaggiOrdine, ORDINE),
  ),
  skill(
    sci("sci-atomi-molecole", ["m1", "m2"], 3, "⚛️", "Atomi e molecole", "Atoms and molecules"),
    quizBank(mAtomiQuiz),
    sortBank(["Atomo", "Molecola"], mAtomiCestini, { prompt: { it: "È il simbolo di un atomo o la formula di una molecola?", en: "Atom or molecule?" } }),
  ),
  skill(
    sci("sci-elementi-composti", ["m2", "m3"], 4, "🧪", "Elementi e composti", "Elements and compounds"),
    quizBank(mElementiQuiz),
    pairBank(mElementiCoppie),
    sortBank(["Elemento", "Composto"], mElementiCestini, { prompt: { it: "Elemento o composto?", en: "Element or compound?" } }),
    seqBank(mElementiOrdine, ORDINE),
  ),
  skill(
    sci("sci-cellula-animale-vegetale", ["m1"], 5, "🔬", "Cellula animale e vegetale", "Animal and plant cells"),
    quizBank(mCellulaQuiz),
    sortBank(["Solo vegetale", "In entrambe"], mCellulaCestini, { prompt: { it: "Solo nella cellula vegetale o in entrambe?", en: "Only in plant cells or in both?" } }),
    pairBank(mCellulaCoppie),
  ),
  skill(
    sci("sci-classificare-viventi", ["m1"], 6, "🗂️", "Classificare i viventi", "Classifying living things"),
    quizBank(mClassiQuiz),
    seqBank(mClassiOrdine, ORDINE),
    sortBank(["Monere", "Protisti", "Funghi"], mClassiCestini, { prompt: { it: "A quale regno appartiene?", en: "Which kingdom does it belong to?" } }),
  ),
  skill(
    sci("sci-forze-moto", ["m2", "m3"], 6, "🚀", "Forze e moto", "Forces and motion"),
    quizBank(mMotoQuiz),
    sortBank(["Scalare", "Vettoriale"], mMotoCestini, { prompt: { it: "Grandezza scalare o vettoriale?", en: "Scalar or vector quantity?" } }),
    pairBank(mMotoCoppie),
  ),
  skill(
    sci("sci-reni-difese", ["m2"], 7, "🛡️", "Reni e difese del corpo", "Kidneys and body defences"),
    quizBank(mDifeseQuiz),
    sortBank(["Causata da virus", "Causata da batteri"], mDifeseCestini, { prompt: { it: "La malattia è causata da un virus o da un batterio?", en: "Caused by a virus or by bacteria?" } }),
  ),
  skill(
    sci("sci-vulcani-terremoti", ["m3"], 5, "🌋", "Vulcani e terremoti", "Volcanoes and earthquakes"),
    quizBank(mTerraQuiz),
    seqBank(mTerraOrdine, ORDINE),
    sortBank(["Vulcano", "Terremoto"], mTerraCestini, { prompt: { it: "La parola riguarda i vulcani o i terremoti?", en: "Volcano or earthquake?" } }),
  ),
  skill(
    sci("sci-genetica", ["m3"], 8, "🧬", "Genetica: i primi passi", "Genetics: first steps"),
    quizBank(mGeneticaQuiz),
    sortBank(["Ereditario", "Acquisito"], mGeneticaCestini, { prompt: { it: "Carattere ereditario o acquisito durante la vita?", en: "Inherited or acquired trait?" } }),
    pairBank(mGeneticaCoppie),
  ),
];

/** Tutti gli argomenti di scienze, dall'infanzia alla terza media. */
export const scienceSkills: Skill[] = [...infanzia, ...prima, ...seconda, ...terza, ...quarta, ...quinta, ...medie];
