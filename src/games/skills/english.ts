import type { Grade } from "@/config/grades";
import type { Ctx, Skill, SkillMeta } from "../types";
import { gapBank, pairBank, quizBank, seqBank, skill, sortBank, spellingBank, vocabBank } from "./helpers";
import type { Gap, Pair, Q, Seq, Sorted, Vocab, Word } from "./helpers";

// INGLESE CON DAISY 🐶 — il programma di inglese per bambini italiani, dall'infanzia alla terza media.
// Daisy è una cucciola che parla solo inglese britannico (colour, trousers, football, biscuit, autumn).
//
// Regole dei contenuti:
//  - una sola risposta giusta; i distrattori sono plausibili ma certamente sbagliati;
//  - Daisy non fa mai domande personali al bambino (nome, età, casa, famiglia): le domande riguardano
//    disegni, frasi e il mondo di Daisy;
//  - consegne in italiano fino alla 3ª, in inglese semplice dalla 4ª;
//  - in una tabella illustrata ogni emoji è diversa dalle altre e ha un solo significato possibile;
//  - niente marchi, religione, politica, violenza o stereotipi (mestieri e famiglia senza ruoli fissi).
//
// Il file ha una sezione per classe: in cima le tabelle (i contenuti), in fondo gli argomenti.

// ---------------------------------------------------------------------------------------------
// Piccoli aiuti per scrivere le tabelle
// ---------------------------------------------------------------------------------------------

/** Dati di un argomento di inglese (esiste solo per chi usa l'app in italiano). */
const topic = (id: string, grades: readonly Grade[], step: number, icon: string, it: string, en: string): SkillMeta => ({
  id,
  subject: "english",
  grades,
  locales: ["it"],
  icon,
  title: { it, en },
  step,
});

/** Frase pronunciata da Daisy. */
const daisy = (text: string) => ({ text, lang: "en" as const });

/** Consegna uguale nelle due lingue: dalla 4ª Daisy dà le consegne in inglese semplice. */
const EN = (text: string) => ({ it: text, en: text });

/** Frasi da riordinare parola per parola. */
const sentences = (...list: string[]): Seq[] => list.map((s) => ({ tokens: s.split(" ") }));

/** Come `sentences`, ma Daisy legge la frase ad alta voce: un piccolo dettato per le classi basse. */
const dictation = (...list: string[]): Seq[] => list.map((s) => ({ tokens: s.split(" "), say: daisy(s) }));

/** Cose da mettere in fila: giorni, mesi, numeri, momenti della giornata. */
const row = (...tokens: string[]): Seq => ({ tokens });

/** Righe per i cestini: tutte queste parole vanno nel cestino numero `bin`. */
const inBin = (bin: number, ...texts: string[]): Sorted[] => texts.map((t): Sorted => [t, bin]);

type PictureRow = readonly [visual: string, answer: string, wrong: readonly string[]];

/** Domande "guarda il disegno" con la stessa consegna per tutte le righe; `say` è la frase di Daisy. */
const pictureQuiz = (q: string, rows: readonly PictureRow[], say?: string): Q[] =>
  rows.map(([visual, a, wrong]) => ({ q, visual, a, wrong, say: say ? daisy(say) : undefined }));

/** Domande "leggi e ascolta": Daisy pronuncia la parola mostrata al centro. */
const wordQuiz = (q: string, rows: readonly PictureRow[]): Q[] =>
  rows.map(([visual, a, wrong]) => ({ q, visual, a, wrong, say: daisy(visual) }));

/** Infanzia: a 3 anni le prime `small` parole della tabella, a 4 le prime `medium`, a 5 tutte. */
const grow = (rows: readonly Vocab[], small: number, medium: number) => (ctx: Ctx) =>
  ctx.grade === "pre3" ? rows.slice(0, small) : ctx.grade === "pre4" ? rows.slice(0, medium) : rows;

const NUMBER_WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];

const ORDER_IT = { it: "Metti in ordine le parole", en: "Put the words in order" };
const LISTEN_IT = { it: "Ascolta Daisy e metti in ordine le parole", en: "Listen to Daisy and put the words in order" };
const NUMBERS_IT = { it: "Metti i numeri in ordine, dal più piccolo", en: "Put the numbers in order, from the smallest" };
const ORDER_EN = EN("Put the words in order");
const CHOOSE_EN = EN("Choose the right word");

// =============================================================================================
// INFANZIA (3–5 anni): solo parole illustrate, da ascoltare e toccare
// =============================================================================================

const PRE_HELLO: Vocab[] = [
  ["hello", "👋", "ciao"],
  ["good morning", "☀️", "buongiorno"],
  ["good night", "🌙", "buonanotte"],
  ["yes", "👍", "sì"],
  ["no", "👎", "no"],
  ["happy birthday", "🎂", "buon compleanno"],
  ["well done", "👏", "bravo"],
];

const PRE_COLOURS: Vocab[] = [
  ["red", "🔴", "rosso"],
  ["blue", "🔵", "blu"],
  ["yellow", "🟡", "giallo"],
  ["green", "🟢", "verde"],
  ["orange", "🟠", "arancione"],
  ["purple", "🟣", "viola"],
  ["black", "⚫", "nero"],
  ["white", "⚪", "bianco"],
  ["brown", "🟤", "marrone"],
];

const PRE_NUMBERS: Vocab[] = [
  ["one", "1", "uno"],
  ["two", "2", "due"],
  ["three", "3", "tre"],
  ["four", "4", "quattro"],
  ["five", "5", "cinque"],
  ["six", "6", "sei"],
  ["seven", "7", "sette"],
  ["eight", "8", "otto"],
  ["nine", "9", "nove"],
  ["ten", "10", "dieci"],
];

const PRE_PETS: Vocab[] = [
  ["dog", "🐶", "cane"],
  ["cat", "🐱", "gatto"],
  ["fish", "🐟", "pesce"],
  ["bird", "🐦", "uccellino"],
  ["rabbit", "🐰", "coniglio"],
  ["turtle", "🐢", "tartaruga"],
  ["mouse", "🐭", "topolino"],
  ["frog", "🐸", "rana"],
];

const PRE_FRUIT: Vocab[] = [
  ["apple", "🍎", "mela"],
  ["banana", "🍌", "banana"],
  ["orange", "🍊", "arancia"],
  ["pear", "🍐", "pera"],
  ["strawberry", "🍓", "fragola"],
  ["grapes", "🍇", "uva"],
  ["lemon", "🍋", "limone"],
  ["cherries", "🍒", "ciliegie"],
  ["watermelon", "🍉", "anguria"],
  ["pineapple", "🍍", "ananas"],
];

const PRE_TOYS: Vocab[] = [
  ["ball", "⚽", "palla"],
  ["teddy bear", "🧸", "orsacchiotto"],
  ["car", "🚗", "macchinina"],
  ["train", "🚂", "trenino"],
  ["balloon", "🎈", "palloncino"],
  ["robot", "🤖", "robot"],
  ["kite", "🪁", "aquilone"],
  ["bike", "🚲", "bicicletta"],
  ["boat", "⛵", "barca"],
  ["drum", "🥁", "tamburo"],
];

const PRE_FARM: Vocab[] = [
  ["cow", "🐮", "mucca"],
  ["pig", "🐷", "maiale"],
  ["horse", "🐴", "cavallo"],
  ["sheep", "🐑", "pecora"],
  ["hen", "🐔", "gallina"],
  ["duck", "🦆", "anatra"],
  ["chick", "🐥", "pulcino"],
  ["goat", "🐐", "capra"],
];

const PRE_SNACK: Vocab[] = [
  ["milk", "🥛", "latte"],
  ["cake", "🍰", "torta"],
  ["pizza", "🍕", "pizza"],
  ["bread", "🍞", "pane"],
  ["egg", "🥚", "uovo"],
  ["ice cream", "🍦", "gelato"],
  ["biscuit", "🍪", "biscotto"],
  ["cheese", "🧀", "formaggio"],
];

const PRE: readonly Grade[] = ["pre3", "pre4", "pre5"];

const preSkills: Skill[] = [
  skill(topic("en-hello-pre", PRE, 1, "👋", "Ciao, Daisy!", "Hello, Daisy!"), vocabBank(grow(PRE_HELLO, 6, 7))),
  skill(topic("en-colours-pre", PRE, 2, "🎨", "I colori", "Colours"), vocabBank(grow(PRE_COLOURS, 6, 8))),
  skill(topic("en-numbers-pre", PRE, 3, "🔢", "I numeri", "Numbers"), vocabBank(grow(PRE_NUMBERS, 5, 5))),
  skill(topic("en-pets-pre", PRE, 4, "🐶", "Gli animali", "Animals"), vocabBank(grow(PRE_PETS, 6, 8))),
  skill(topic("en-fruit-pre", PRE, 5, "🍎", "La frutta", "Fruit"), vocabBank(grow(PRE_FRUIT, 6, 8))),
  skill(topic("en-toys-pre", PRE, 6, "🧸", "I giocattoli", "Toys"), vocabBank(grow(PRE_TOYS, 6, 8))),
  skill(topic("en-farm-pre", PRE, 8, "🐮", "Gli animali della fattoria", "Farm animals"), vocabBank(grow(PRE_FARM, 6, 6))),
  skill(topic("en-snack-pre", PRE, 9, "🍪", "La merenda", "Snack time"), vocabBank(grow(PRE_SNACK, 6, 8))),
];

// =============================================================================================
// PRIMA ELEMENTARE: prime parole e saluti (3 opzioni per domanda; spelling solo da gennaio)
// =============================================================================================

const G1_GREETINGS: Q[] = [
  { q: "Daisy arriva a scuola e saluta. Che cosa dice?", a: "Hello!", wrong: ["Goodbye!", "Good night!", "Thank you!"] },
  { q: "Daisy torna a casa e saluta gli amici. Che cosa dice?", a: "Goodbye!", wrong: ["Hello!", "Good morning!", "Please!"] },
  { q: "È mattina. Come saluta Daisy?", visual: "☀️", a: "Good morning!", wrong: ["Good night!", "Good afternoon!", "Good evening!"] },
  { q: "È ora di dormire. Che cosa dice Daisy?", visual: "🌙", a: "Good night!", wrong: ["Good morning!", "Good afternoon!", "Hello!"] },
  { q: "È pomeriggio. Come saluta Daisy?", a: "Good afternoon!", wrong: ["Good morning!", "Good night!", "Good evening!"] },
  { q: "È sera e Daisy arriva alla festa. Come saluta?", a: "Good evening!", wrong: ["Good morning!", "Good afternoon!", "Good night!"] },
  { q: "Come si dice «grazie» in inglese?", a: "Thank you", wrong: ["Please", "Sorry", "Hello"] },
  { q: "Come si dice «per favore» in inglese?", a: "Please", wrong: ["Thank you", "Sorry", "Goodbye"] },
  { q: "Come si dice «scusa» in inglese?", a: "Sorry", wrong: ["Please", "Thank you", "Hello"] },
  { q: "Come si dice «sì» in inglese?", a: "Yes", wrong: ["No", "Hello", "Please"] },
  { q: "Come si dice «no» in inglese?", a: "No", wrong: ["Yes", "Bye", "Sorry"] },
  { q: "Come si dice «ciao» quando si arriva?", a: "Hello", wrong: ["Goodbye", "Good night", "Sorry"] },
  { q: "Come si dice «ciao» quando si va via?", a: "Bye-bye", wrong: ["Hello", "Please", "Good morning"] },
  { q: "Che cosa vuol dire «Hello»?", a: "Ciao", wrong: ["Grazie", "Buonanotte", "Per favore"], say: daisy("Hello!") },
  { q: "Che cosa vuol dire «Goodbye»?", a: "Arrivederci", wrong: ["Buongiorno", "Grazie", "Per favore"], say: daisy("Goodbye!") },
  { q: "Che cosa vuol dire «Good morning»?", a: "Buongiorno", wrong: ["Buonanotte", "Buonasera", "Arrivederci"], say: daisy("Good morning!") },
  { q: "Che cosa vuol dire «Good night»?", a: "Buonanotte", wrong: ["Buongiorno", "Buon pomeriggio", "Grazie"], say: daisy("Good night!") },
  { q: "Che cosa vuol dire «Thank you»?", a: "Grazie", wrong: ["Per favore", "Scusa", "Ciao"], say: daisy("Thank you!") },
  { q: "Che cosa vuol dire «Please»?", a: "Per favore", wrong: ["Grazie", "Scusa", "Ciao"], say: daisy("Please!") },
  { q: "Che cosa vuol dire «Sorry»?", a: "Scusa", wrong: ["Grazie", "Per favore", "Buongiorno"], say: daisy("Sorry!") },
  { q: "Daisy riceve un regalo. Che cosa dice?", visual: "🎁", a: "Thank you!", wrong: ["Sorry!", "Goodbye!", "Good night!"] },
  { q: "Daisy rovescia l'acqua. Che cosa dice?", visual: "💦", a: "Sorry!", wrong: ["Thank you!", "Hello!", "Good morning!"] },
  { q: "Daisy chiede un biscotto. Che parola gentile aggiunge?", visual: "🍪", a: "Please!", wrong: ["Sorry!", "Goodbye!", "Good night!"] },
  { q: "È il compleanno del gatto. Che cosa dice Daisy?", visual: "🎂", a: "Happy birthday!", wrong: ["Good night!", "Sorry!", "Goodbye!"] },
];

const G1_GREETING_PAIRS: Pair[] = [
  ["Hello", "Ciao"],
  ["Goodbye", "Arrivederci"],
  ["Good morning", "Buongiorno"],
  ["Good afternoon", "Buon pomeriggio"],
  ["Good evening", "Buonasera"],
  ["Good night", "Buonanotte"],
  ["Thank you", "Grazie"],
  ["Please", "Per favore"],
  ["Sorry", "Scusa"],
  ["Yes", "Sì"],
];

const G1_COLOURS: Vocab[] = PRE_COLOURS;

const G1_NUMBERS: Vocab[] = PRE_NUMBERS;

const G1_COUNTING: Seq[] = [
  row("one", "two", "three"),
  row("two", "three", "four"),
  row("three", "four", "five"),
  row("four", "five", "six"),
  row("five", "six", "seven"),
  row("six", "seven", "eight"),
  row("seven", "eight", "nine"),
  row("eight", "nine", "ten"),
  row("one", "two", "three", "four", "five"),
  row("six", "seven", "eight", "nine", "ten"),
];

const G1_SCHOOL: Vocab[] = [
  ["pen", "🖊️", "penna"],
  ["pencil", "✏️", "matita"],
  ["book", "📖", "libro"],
  ["bag", "🎒", "zaino"],
  ["ruler", "📏", "righello"],
  ["scissors", "✂️", "forbici"],
  ["crayon", "🖍️", "pastello"],
  ["chair", "🪑", "sedia"],
  ["computer", "💻", "computer"],
];

const G1_TOYS: Vocab[] = [
  ...PRE_TOYS,
  ["puzzle", "🧩", "puzzle"],
  ["plane", "✈️", "aeroplano"],
];

const G1_FAMILY: Vocab[] = [
  ["mum", "👩", "mamma"],
  ["dad", "👨", "papà"],
  ["sister", "👧", "sorella"],
  ["brother", "👦", "fratello"],
  ["grandma", "👵", "nonna"],
  ["grandpa", "👴", "nonno"],
  ["baby", "👶", "bebè"],
  ["family", "👪", "famiglia"],
];

const G1_PETS: Vocab[] = [
  ["dog", "🐶", "cane"],
  ["cat", "🐱", "gatto"],
  ["fish", "🐟", "pesce"],
  ["bird", "🐦", "uccellino"],
  ["rabbit", "🐰", "coniglio"],
  ["hamster", "🐹", "criceto"],
  ["turtle", "🐢", "tartaruga"],
  ["frog", "🐸", "rana"],
];

const G1_FARM: Vocab[] = [
  ...PRE_FARM,
  ["mouse", "🐭", "topo"],
  ["bee", "🐝", "ape"],
];

const G1_BODY: Vocab[] = [
  ["eye", "👁️", "occhio"],
  ["ear", "👂", "orecchio"],
  ["nose", "👃", "naso"],
  ["mouth", "👄", "bocca"],
  ["hand", "✋", "mano"],
  ["arm", "💪", "braccio"],
  ["leg", "🦵", "gamba"],
  ["foot", "🦶", "piede"],
  ["tooth", "🦷", "dente"],
];

const G1_FOOD: Vocab[] = [
  ["apple", "🍎", "mela"],
  ["banana", "🍌", "banana"],
  ["bread", "🍞", "pane"],
  ["milk", "🥛", "latte"],
  ["cheese", "🧀", "formaggio"],
  ["egg", "🥚", "uovo"],
  ["pizza", "🍕", "pizza"],
  ["cake", "🍰", "torta"],
  ["ice cream", "🍦", "gelato"],
  ["water", "💧", "acqua"],
];

const G1_SHAPES: Vocab[] = [
  ["circle", "🔵", "cerchio"],
  ["square", "🟩", "quadrato"],
  ["triangle", "🔺", "triangolo"],
  ["star", "⭐", "stella"],
  ["heart", "💜", "cuore"],
  ["diamond", "🔶", "rombo"],
  ["arrow", "➡️", "freccia"],
  ["cross", "❌", "croce"],
];

const g1Skills: Skill[] = [
  skill(topic("en-greetings-g1", ["g1"], 1, "👋", "I saluti", "Greetings"), quizBank(G1_GREETINGS), pairBank(G1_GREETING_PAIRS)),
  skill(topic("en-colours-g1", ["g1"], 2, "🎨", "I colori", "Colours"), vocabBank(G1_COLOURS)),
  skill(
    topic("en-numbers-g1", ["g1"], 3, "🔢", "I numeri da 1 a 10", "Numbers 1 to 10"),
    vocabBank(G1_NUMBERS),
    seqBank(G1_COUNTING, { it: "Conta con Daisy: metti i numeri in ordine", en: "Count with Daisy: put the numbers in order" }),
  ),
  skill(topic("en-school-g1", ["g1"], 3, "🎒", "Le cose di scuola", "School things"), vocabBank(G1_SCHOOL)),
  skill(topic("en-toys-g1", ["g1"], 4, "🧸", "I giocattoli", "Toys"), vocabBank(G1_TOYS)),
  skill(topic("en-family-g1", ["g1"], 5, "👪", "La famiglia", "Family"), vocabBank(G1_FAMILY, { spelling: true })),
  skill(topic("en-pets-g1", ["g1"], 6, "🐶", "Gli animali di casa", "Pets"), vocabBank(G1_PETS, { spelling: true })),
  skill(topic("en-farm-g1", ["g1"], 7, "🐮", "Gli animali della fattoria", "Farm animals"), vocabBank(G1_FARM, { spelling: true })),
  skill(topic("en-body-g1", ["g1"], 8, "🖐️", "Il corpo", "The body"), vocabBank(G1_BODY, { spelling: true })),
  skill(topic("en-food-g1", ["g1"], 9, "🍕", "Il cibo", "Food"), vocabBank(G1_FOOD, { spelling: true })),
  skill(topic("en-shapes-g1", ["g1"], 10, "🔷", "Le forme", "Shapes"), vocabBank(G1_SHAPES, { spelling: true })),
];

// =============================================================================================
// SECONDA ELEMENTARE: il vocabolario di base e le prime frasi (I like, I've got, It's a/an)
// =============================================================================================

const G2_NUMBERS: Vocab[] = [
  ["eleven", "11", "undici"],
  ["twelve", "12", "dodici"],
  ["thirteen", "13", "tredici"],
  ["fourteen", "14", "quattordici"],
  ["fifteen", "15", "quindici"],
  ["sixteen", "16", "sedici"],
  ["seventeen", "17", "diciassette"],
  ["eighteen", "18", "diciotto"],
  ["nineteen", "19", "diciannove"],
  ["twenty", "20", "venti"],
];

const G2_NUMBER_ORDER: Seq[] = [
  row("ten", "eleven", "twelve"),
  row("eleven", "twelve", "thirteen"),
  row("twelve", "thirteen", "fourteen", "fifteen"),
  row("thirteen", "fourteen", "fifteen", "sixteen"),
  row("fifteen", "sixteen", "seventeen"),
  row("sixteen", "seventeen", "eighteen", "nineteen"),
  row("eighteen", "nineteen", "twenty"),
  row("eleven", "thirteen", "fifteen", "seventeen"),
  row("twelve", "fourteen", "sixteen", "eighteen", "twenty"),
  row("ten", "fifteen", "twenty"),
];

const G2_SCHOOL: Vocab[] = [
  ["pen", "🖊️", "penna"],
  ["pencil", "✏️", "matita"],
  ["book", "📖", "libro"],
  ["school bag", "🎒", "zaino"],
  ["ruler", "📏", "righello"],
  ["scissors", "✂️", "forbici"],
  ["crayon", "🖍️", "pastello"],
  ["chair", "🪑", "sedia"],
  ["computer", "💻", "computer"],
  ["paintbrush", "🖌️", "pennello"],
];

const G2_COLOURS: Vocab[] = [
  ["red", "❤️", "rosso"],
  ["blue", "💙", "blu"],
  ["yellow", "💛", "giallo"],
  ["green", "💚", "verde"],
  ["orange", "🧡", "arancione"],
  ["purple", "💜", "viola"],
  ["pink", "💗", "rosa"],
  ["brown", "🤎", "marrone"],
  ["black", "🖤", "nero"],
  ["white", "🤍", "bianco"],
];

// Disegni con un colore solo e uguale su tutti i dispositivi; tra i distrattori non c'è mai un colore "vicino".
const G2_COLOUR_OF: PictureRow[] = [
  ["🐘", "grey", ["pink", "green", "yellow"]],
  ["🐭", "grey", ["red", "blue", "orange"]],
  ["🐷", "pink", ["grey", "green", "blue"]],
  ["🌸", "pink", ["yellow", "brown", "black"]],
  ["🦩", "pink", ["white", "green", "blue"]],
  ["🍌", "yellow", ["red", "purple", "grey"]],
  ["🐥", "yellow", ["pink", "blue", "black"]],
  ["🍋", "yellow", ["purple", "blue", "brown"]],
  ["🍓", "red", ["yellow", "blue", "grey"]],
  ["🍅", "red", ["purple", "white", "blue"]],
  ["🚒", "red", ["blue", "yellow", "pink"]],
  ["🐸", "green", ["red", "brown", "pink"]],
  ["🥦", "green", ["orange", "white", "purple"]],
  ["🐊", "green", ["grey", "yellow", "pink"]],
  ["🥕", "orange", ["blue", "grey", "pink"]],
  ["🎃", "orange", ["blue", "pink", "grey"]],
  ["🍇", "purple", ["yellow", "orange", "white"]],
  ["🍆", "purple", ["red", "yellow", "white"]],
  ["🐻", "brown", ["blue", "green", "pink"]],
  ["🌰", "brown", ["blue", "pink", "green"]],
  ["🥛", "white", ["red", "green", "purple"]],
  ["⛄", "white", ["green", "purple", "pink"]],
  ["🕷️", "black", ["white", "pink", "yellow"]],
  ["🎩", "black", ["white", "yellow", "green"]],
  ["🐳", "blue", ["red", "yellow", "brown"]],
  ["👖", "blue", ["red", "green", "yellow"]],
];

const G2_COLOUR_PAIRS: Pair[] = [
  ["red", "rosso"],
  ["blue", "blu"],
  ["yellow", "giallo"],
  ["green", "verde"],
  ["orange", "arancione"],
  ["purple", "viola"],
  ["pink", "rosa"],
  ["brown", "marrone"],
  ["black", "nero"],
  ["white", "bianco"],
  ["grey", "grigio"],
];

const G2_FAMILY: Q[] = [
  { q: "Come si dice «mamma» in inglese?", a: "mum", wrong: ["dad", "sister", "grandma"] },
  { q: "Come si dice «papà» in inglese?", a: "dad", wrong: ["mum", "brother", "grandpa"] },
  { q: "Come si dice «sorella» in inglese?", a: "sister", wrong: ["brother", "mum", "aunt"] },
  { q: "Come si dice «fratello» in inglese?", a: "brother", wrong: ["sister", "dad", "uncle"] },
  { q: "Come si dice «nonna» in inglese?", a: "grandma", wrong: ["grandpa", "mum", "aunt"] },
  { q: "Come si dice «nonno» in inglese?", a: "grandpa", wrong: ["grandma", "dad", "uncle"] },
  { q: "Come si dice «zia» in inglese?", a: "aunt", wrong: ["uncle", "sister", "grandma"] },
  { q: "Come si dice «zio» in inglese?", a: "uncle", wrong: ["aunt", "brother", "grandpa"] },
  { q: "Come si dice «cugino» in inglese?", a: "cousin", wrong: ["uncle", "brother", "baby"] },
  { q: "Come si dice «famiglia» in inglese?", a: "family", wrong: ["friends", "house", "baby"] },
  { q: "Come si dice «genitori» in inglese?", a: "parents", wrong: ["grandparents", "brothers", "friends"] },
  { q: "Come si dice «nonni» in inglese?", a: "grandparents", wrong: ["parents", "uncles", "babies"] },
  { q: "La mamma della mamma è la…", a: "grandma", wrong: ["aunt", "sister", "cousin"] },
  { q: "Il papà del papà è il…", a: "grandpa", wrong: ["uncle", "brother", "cousin"] },
  { q: "Il fratello della mamma è lo…", a: "uncle", wrong: ["grandpa", "dad", "cousin"] },
  { q: "La sorella del papà è la…", a: "aunt", wrong: ["grandma", "mum", "cousin"] },
  { q: "Il figlio degli zii è il…", a: "cousin", wrong: ["brother", "uncle", "grandpa"] },
  { q: "«Mum» e «dad» insieme sono i…", a: "parents", wrong: ["grandparents", "cousins", "sisters"] },
  { q: "«Grandma» e «grandpa» insieme sono i…", a: "grandparents", wrong: ["parents", "uncles", "brothers"] },
  { q: "Che cosa vuol dire «brother»?", a: "fratello", wrong: ["sorella", "zio", "nonno"], say: daisy("brother") },
  { q: "Che cosa vuol dire «sister»?", a: "sorella", wrong: ["fratello", "zia", "mamma"], say: daisy("sister") },
  { q: "Che cosa vuol dire «aunt»?", a: "zia", wrong: ["zio", "nonna", "cugina"], say: daisy("aunt") },
  { q: "Che cosa vuol dire «uncle»?", a: "zio", wrong: ["zia", "nonno", "papà"], say: daisy("uncle") },
  { q: "Che cosa vuol dire «grandma»?", a: "nonna", wrong: ["nonno", "mamma", "zia"], say: daisy("grandma") },
];

const G2_FAMILY_PAIRS: Pair[] = [
  ["👩", "mum"],
  ["👨", "dad"],
  ["👧", "sister"],
  ["👦", "brother"],
  ["👵", "grandma"],
  ["👴", "grandpa"],
  ["👶", "baby"],
  ["👪", "family"],
];

const G2_FAMILY_SPELLING: Word[] = [
  ["mum", "👩"],
  ["dad", "👨"],
  ["sister", "👧"],
  ["brother", "👦"],
  ["grandma", "👵"],
  ["grandpa", "👴"],
  ["baby", "👶"],
  ["family", "👪"],
];

const G2_BODY: Vocab[] = [
  ["eye", "👁️", "occhio"],
  ["ear", "👂", "orecchio"],
  ["nose", "👃", "naso"],
  ["mouth", "👄", "bocca"],
  ["tooth", "🦷", "dente"],
  ["hand", "✋", "mano"],
  ["arm", "💪", "braccio"],
  ["leg", "🦵", "gamba"],
  ["foot", "🦶", "piede"],
  ["bone", "🦴", "osso"],
];

const G2_HEAD_OR_BODY: Sorted[] = [
  ...inBin(0, "eyes", "ears", "nose", "mouth", "teeth", "hair", "tongue", "face"),
  ...inBin(1, "arms", "hands", "fingers", "legs", "feet", "toes", "knees", "shoulders"),
];

const G2_FOOD: Vocab[] = [
  ["bread", "🍞", "pane"],
  ["cheese", "🧀", "formaggio"],
  ["egg", "🥚", "uovo"],
  ["milk", "🥛", "latte"],
  ["water", "💧", "acqua"],
  ["juice", "🧃", "succo"],
  ["pasta", "🍝", "pasta"],
  ["rice", "🍚", "riso"],
  ["chicken", "🍗", "pollo"],
  ["chips", "🍟", "patatine fritte"],
  ["sandwich", "🥪", "panino"],
  ["biscuit", "🍪", "biscotto"],
  ["chocolate", "🍫", "cioccolato"],
  ["salad", "🥗", "insalata"],
];

const G2_FOOD_OR_DRINK: Sorted[] = [
  ...inBin(0, "bread", "cheese", "pasta", "rice", "chicken", "chips", "a sandwich", "salad", "cake", "an egg"),
  ...inBin(1, "milk", "water", "juice", "tea", "lemonade", "hot chocolate", "orange juice", "a milkshake"),
];

const G2_FRUIT_VEG: Vocab[] = [
  ["apple", "🍎", "mela"],
  ["banana", "🍌", "banana"],
  ["orange", "🍊", "arancia"],
  ["pear", "🍐", "pera"],
  ["strawberry", "🍓", "fragola"],
  ["grapes", "🍇", "uva"],
  ["lemon", "🍋", "limone"],
  ["cherries", "🍒", "ciliegie"],
  ["carrot", "🥕", "carota"],
  ["tomato", "🍅", "pomodoro"],
  ["potato", "🥔", "patata"],
  ["broccoli", "🥦", "broccoli"],
  ["cucumber", "🥒", "cetriolo"],
  ["onion", "🧅", "cipolla"],
];

const G2_FRUIT_OR_VEG: Sorted[] = [
  ...inBin(0, "apple", "banana", "orange", "pear", "strawberry", "grapes", "lemon", "cherries", "peach"),
  ...inBin(1, "carrot", "potato", "broccoli", "cucumber", "onion", "peas", "beans", "spinach", "lettuce"),
];

const G2_WILD: Vocab[] = [
  ["lion", "🦁", "leone"],
  ["tiger", "🐯", "tigre"],
  ["elephant", "🐘", "elefante"],
  ["monkey", "🐵", "scimmia"],
  ["giraffe", "🦒", "giraffa"],
  ["zebra", "🦓", "zebra"],
  ["crocodile", "🐊", "coccodrillo"],
  ["snake", "🐍", "serpente"],
  ["hippo", "🦛", "ippopotamo"],
  ["bear", "🐻", "orso"],
  ["parrot", "🦜", "pappagallo"],
  ["kangaroo", "🦘", "canguro"],
];

const G2_CLOTHES: Vocab[] = [
  ["T-shirt", "👕", "maglietta"],
  ["trousers", "👖", "pantaloni"],
  ["dress", "👗", "vestito"],
  ["shoes", "👟", "scarpe"],
  ["socks", "🧦", "calzini"],
  ["hat", "🎩", "cappello"],
  ["cap", "🧢", "berretto"],
  ["coat", "🧥", "cappotto"],
  ["scarf", "🧣", "sciarpa"],
  ["gloves", "🧤", "guanti"],
  ["shorts", "🩳", "pantaloncini"],
  ["boots", "🥾", "scarponi"],
];

const G2_WEATHER: Vocab[] = [
  ["sunny", "☀️", "soleggiato"],
  ["cloudy", "☁️", "nuvoloso"],
  ["rainy", "🌧️", "piovoso"],
  ["snowy", "🌨️", "nevoso"],
  ["windy", "🌬️", "ventoso"],
  ["stormy", "🌩️", "temporalesco"],
  ["foggy", "🌫️", "nebbioso"],
  ["rainbow", "🌈", "arcobaleno"],
];

const G2_WEATHER_SENTENCES = dictation(
  "It's sunny today.",
  "It's a rainy day.",
  "It's very windy.",
  "The sky is grey.",
  "I can see a rainbow.",
  "Daisy likes the snow.",
  "It isn't cold today.",
  "It's too hot today.",
);

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const DAYS_IT = ["lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato", "domenica"];

const G2_DAYS: Q[] = [
  ...DAYS.map((day, i): Q => ({ q: `Che giorno viene dopo ${day}?`, a: DAYS[(i + 1) % 7], wrong: DAYS.filter((d) => d !== day) })),
  ...DAYS.map((day, i): Q => ({ q: `Che giorno viene prima di ${day}?`, a: DAYS[(i + 6) % 7], wrong: DAYS.filter((d) => d !== day) })),
  ...DAYS.map((day, i): Q => ({ q: `Come si dice «${DAYS_IT[i]}» in inglese?`, a: day, wrong: DAYS })),
  ...DAYS.map((day, i): Q => ({ q: `Che giorno è «${day}»?`, a: DAYS_IT[i], wrong: DAYS_IT, say: daisy(day) })),
  { q: "Quali sono i giorni del fine settimana?", a: "Saturday and Sunday", wrong: ["Monday and Tuesday", "Friday and Monday", "Sunday and Monday"] },
];

const G2_DAYS_ORDER: Seq[] = [
  { tokens: DAYS, prompt: "Metti in ordine tutta la settimana, da Monday a Sunday" },
  row("Monday", "Tuesday", "Wednesday"),
  row("Tuesday", "Wednesday", "Thursday"),
  row("Wednesday", "Thursday", "Friday"),
  row("Thursday", "Friday", "Saturday"),
  row("Friday", "Saturday", "Sunday"),
  row("Monday", "Tuesday", "Wednesday", "Thursday", "Friday"),
  row("Thursday", "Friday", "Saturday", "Sunday"),
];

const G2_DAYS_PAIRS: Pair[] = DAYS.map((day, i): Pair => [day, DAYS_IT[i]]);

const G2_TOYS: Vocab[] = [
  ["ball", "⚽", "palla"],
  ["teddy bear", "🧸", "orsacchiotto"],
  ["kite", "🪁", "aquilone"],
  ["robot", "🤖", "robot"],
  ["bike", "🚲", "bicicletta"],
  ["scooter", "🛴", "monopattino"],
  ["skateboard", "🛹", "skateboard"],
  ["puzzle", "🧩", "puzzle"],
  ["guitar", "🎸", "chitarra"],
  ["video game", "🎮", "videogioco"],
  ["rocket", "🚀", "razzo"],
  ["dice", "🎲", "dado"],
];

const G2_FEELINGS: Vocab[] = [
  ["happy", "😀", "felice"],
  ["sad", "😢", "triste"],
  ["angry", "😠", "arrabbiato"],
  ["tired", "😴", "stanco"],
  ["hungry", "😋", "affamato"],
  ["scared", "😱", "spaventato"],
  ["hot", "🥵", "accaldato"],
  ["cold", "🥶", "infreddolito"],
  ["ill", "🤒", "malato"],
];

const G2_FEELINGS_SENTENCES = dictation(
  "Daisy is happy today.",
  "The cat is very tired.",
  "I am hungry.",
  "The baby is sad.",
  "I'm not scared.",
  "Is Daisy cold?",
  "The lion is angry.",
  "My teddy bear is ill.",
);

const WHICH_ROOM = "In quale stanza si trova?";

const G2_ROOMS: Q[] = [
  ...pictureQuiz(WHICH_ROOM, [
    ["🛏️", "bedroom", ["kitchen", "bathroom", "garage"]],
    ["🧸", "bedroom", ["bathroom", "garage", "kitchen"]],
    ["🛁", "bathroom", ["kitchen", "bedroom", "garden"]],
    ["🚿", "bathroom", ["living room", "kitchen", "garage"]],
    ["🚽", "bathroom", ["bedroom", "kitchen", "garden"]],
    ["🍳", "kitchen", ["bedroom", "bathroom", "garage"]],
    ["🛋️", "living room", ["bathroom", "garage", "garden"]],
    ["📺", "living room", ["bathroom", "garage", "garden"]],
    ["🚗", "garage", ["kitchen", "bedroom", "bathroom"]],
    ["🌳", "garden", ["kitchen", "bathroom", "bedroom"]],
    ["🌷", "garden", ["garage", "bathroom", "living room"]],
  ]),
  { q: "Dove si cucina?", a: "kitchen", wrong: ["bedroom", "bathroom", "garden"] },
  { q: "Dove si dorme?", a: "bedroom", wrong: ["kitchen", "bathroom", "garage"] },
  { q: "Dove ci si lava?", a: "bathroom", wrong: ["bedroom", "garage", "garden"] },
  { q: "Dove si guarda la TV seduti sul divano?", a: "living room", wrong: ["bathroom", "garage", "garden"] },
  { q: "Dove crescono i fiori e gli alberi?", a: "garden", wrong: ["garage", "bathroom", "bedroom"] },
  { q: "Dove si mette la macchina?", a: "garage", wrong: ["kitchen", "bedroom", "bathroom"] },
  { q: "Come si dice «cucina» in inglese?", a: "kitchen", wrong: ["chicken", "bedroom", "garden"] },
  { q: "Come si dice «camera da letto» in inglese?", a: "bedroom", wrong: ["bathroom", "living room", "kitchen"] },
  { q: "Come si dice «bagno» in inglese?", a: "bathroom", wrong: ["bedroom", "garden", "kitchen"] },
  { q: "Come si dice «salotto» in inglese?", a: "living room", wrong: ["bedroom", "bathroom", "garage"] },
  { q: "Come si dice «giardino» in inglese?", a: "garden", wrong: ["garage", "kitchen", "bedroom"] },
  { q: "Che cosa vuol dire «kitchen»?", a: "cucina", wrong: ["pollo", "bagno", "camera"], say: daisy("kitchen") },
  { q: "Che cosa vuol dire «bathroom»?", a: "bagno", wrong: ["camera", "cucina", "giardino"], say: daisy("bathroom") },
  { q: "Che cosa vuol dire «bedroom»?", a: "camera da letto", wrong: ["bagno", "cucina", "salotto"], say: daisy("bedroom") },
];

const G2_ROOM_PAIRS: Pair[] = [
  ["house", "casa"],
  ["kitchen", "cucina"],
  ["bedroom", "camera da letto"],
  ["bathroom", "bagno"],
  ["living room", "salotto"],
  ["garden", "giardino"],
  ["door", "porta"],
  ["window", "finestra"],
  ["stairs", "scale"],
  ["roof", "tetto"],
];

const G2_ROOM_SPELLING: Word[] = [
  ["house", "🏠"],
  ["door", "🚪"],
  ["kitchen", "🍳"],
  ["bedroom", "🛏️"],
  ["garden", "🌷"],
  ["bath", "🛁"],
  ["sofa", "🛋️"],
  ["key", "🔑"],
];

const G2_A_AN: Sorted[] = [
  ...inBin(0, "banana 🍌", "cat 🐱", "dog 🐶", "pencil ✏️", "book 📖", "lemon 🍋", "ball ⚽", "hat 🎩", "robot 🤖", "kite 🪁", "pear 🍐", "tiger 🐯"),
  ...inBin(1, "apple 🍎", "orange 🍊", "egg 🥚", "elephant 🐘", "umbrella ☂️", "ice cream 🍦", "owl 🦉", "ant 🐜", "octopus 🐙", "eye 👁️", "ear 👂", "onion 🧅"),
];

const G2_A_AN_SENTENCES = dictation(
  "It's an apple.",
  "It's a banana.",
  "It's an egg.",
  "It's a big elephant.",
  "This is an umbrella.",
  "This is a robot.",
  "Is it an owl?",
  "It's an ice cream.",
);

const G2_I_LIKE: PictureRow[] = [
  ["👍 🍎", "I like apples.", ["I don't like apples.", "I like bananas.", "I don't like bananas."]],
  ["👍 🍌", "I like bananas.", ["I don't like bananas.", "I like apples.", "I don't like lemons."]],
  ["👍 🍕", "I like pizza.", ["I don't like pizza.", "I like pasta.", "I don't like pasta."]],
  ["👍 🍰", "I like cake.", ["I don't like cake.", "I like cheese.", "I don't like cheese."]],
  ["👍 🥛", "I like milk.", ["I don't like milk.", "I like water.", "I don't like water."]],
  ["👍 🍦", "I like ice cream.", ["I don't like ice cream.", "I like bread.", "I don't like bread."]],
  ["👍 🥕", "I like carrots.", ["I don't like carrots.", "I like tomatoes.", "I don't like tomatoes."]],
  ["👍 🍫", "I like chocolate.", ["I don't like chocolate.", "I like cheese.", "I don't like cheese."]],
  ["👍 🍓", "I like strawberries.", ["I don't like strawberries.", "I like cherries.", "I don't like cherries."]],
  ["👍 🐱", "I like cats.", ["I don't like cats.", "I like dogs.", "I don't like dogs."]],
  ["👍 ⚽", "I like football.", ["I don't like football.", "I like tennis.", "I don't like tennis."]],
  ["👍 🎵", "I like music.", ["I don't like music.", "I like milk.", "I don't like milk."]],
  ["👎 🧀", "I don't like cheese.", ["I like cheese.", "I don't like cake.", "I like cake."]],
  ["👎 🥦", "I don't like broccoli.", ["I like broccoli.", "I don't like carrots.", "I like carrots."]],
  ["👎 🍋", "I don't like lemons.", ["I like lemons.", "I don't like bananas.", "I like bananas."]],
  ["👎 🧅", "I don't like onions.", ["I like onions.", "I don't like oranges.", "I like oranges."]],
  ["👎 🥚", "I don't like eggs.", ["I like eggs.", "I don't like apples.", "I like apples."]],
  ["👎 🕷️", "I don't like spiders.", ["I like spiders.", "I don't like snakes.", "I like snakes."]],
  ["👎 🌧️", "I don't like rain.", ["I like rain.", "I don't like snow.", "I like snow."]],
  ["👎 🐍", "I don't like snakes.", ["I like snakes.", "I don't like spiders.", "I like spiders."]],
  ["👎 🍅", "I don't like tomatoes.", ["I like tomatoes.", "I don't like potatoes.", "I like potatoes."]],
  ["👎 🐟", "I don't like fish.", ["I like fish.", "I don't like chicken.", "I like chicken."]],
  ["👎 🍄", "I don't like mushrooms.", ["I like mushrooms.", "I don't like carrots.", "I like carrots."]],
  ["👎 🥒", "I don't like cucumber.", ["I like cucumber.", "I don't like bread.", "I like bread."]],
];

const G2_I_LIKE_SENTENCES = dictation(
  "I like red apples.",
  "I don't like onions.",
  "I like my teddy bear.",
  "I don't like the rain.",
  "I like chocolate cake.",
  "I really like pizza.",
  "I like playing football.",
  "I don't like cold milk.",
);

const G2_IVE_GOT: PictureRow[] = [
  ["🐶", "I've got a dog.", ["I've got a cat.", "I've got two dogs.", "I've got a frog."]],
  ["🐱 🐱", "I've got two cats.", ["I've got a cat.", "I've got two dogs.", "I've got three cats."]],
  ["✏️ ✏️ ✏️", "I've got three pencils.", ["I've got a pencil.", "I've got three pens.", "I've got two pencils."]],
  ["📖", "I've got a book.", ["I've got two books.", "I've got a bag.", "I've got a ball."]],
  ["🎈 🎈", "I've got two balloons.", ["I've got a balloon.", "I've got two balls.", "I've got four balloons."]],
  ["⚽", "I've got a ball.", ["I've got two balls.", "I've got a balloon.", "I've got a bike."]],
  ["🍎 🍎 🍎 🍎", "I've got four apples.", ["I've got an apple.", "I've got four oranges.", "I've got five apples."]],
  ["🚲", "I've got a bike.", ["I've got two bikes.", "I've got a kite.", "I've got a car."]],
  ["🧸", "I've got a teddy bear.", ["I've got two teddy bears.", "I've got a robot.", "I've got a doll."]],
  ["🐟 🐟 🐟", "I've got three fish.", ["I've got a fish.", "I've got three frogs.", "I've got two fish."]],
  ["🪁", "I've got a kite.", ["I've got two kites.", "I've got a bike.", "I've got a cat."]],
  ["🍌 🍌", "I've got two bananas.", ["I've got a banana.", "I've got two lemons.", "I've got three bananas."]],
  ["🎒", "I've got a school bag.", ["I've got two school bags.", "I've got a book.", "I've got a ball."]],
  ["🤖", "I've got a robot.", ["I've got two robots.", "I've got a rabbit.", "I've got a rocket."]],
  ["🖍️ 🖍️ 🖍️ 🖍️ 🖍️", "I've got five crayons.", ["I've got a crayon.", "I've got five pens.", "I've got four crayons."]],
  ["🐰", "I've got a rabbit.", ["I've got two rabbits.", "I've got a robot.", "I've got a hamster."]],
  ["🍪 🍪 🍪", "I've got three biscuits.", ["I've got a biscuit.", "I've got three cakes.", "I've got two biscuits."]],
  ["☂️", "I've got an umbrella.", ["I've got a umbrella.", "I've got two umbrellas.", "I've got an apple."]],
  ["🍊", "I've got an orange.", ["I've got a orange.", "I've got two oranges.", "I've got an egg."]],
  ["🥚 🥚", "I've got two eggs.", ["I've got an egg.", "I've got two apples.", "I've got three eggs."]],
  ["🎩", "I've got a hat.", ["I've got two hats.", "I've got a cat.", "I've got a coat."]],
  ["🚗 🚗 🚗", "I've got three cars.", ["I've got a car.", "I've got three bikes.", "I've got two cars."]],
];

const G2_IVE_GOT_SENTENCES = dictation(
  "I've got a brown dog.",
  "I've got two sisters.",
  "I've got a new bike.",
  "I've got blue eyes.",
  "I haven't got a cat.",
  "I've got three red pens.",
  "I've got a big family.",
  "I haven't got a kite.",
);

const G2_PLURALS: PictureRow[] = [
  ["🐱 🐱 🐱", "three cats", ["three cat", "one cats", "three dogs"]],
  ["🐶", "one dog", ["one dogs", "two dogs", "one cat"]],
  ["🍎 🍎", "two apples", ["two apple", "one apples", "two eggs"]],
  ["📖 📖 📖 📖", "four books", ["four book", "a books", "four pens"]],
  ["⭐", "one star", ["one stars", "two star", "one sun"]],
  ["🎈 🎈 🎈", "three balloons", ["three balloon", "one balloons", "three balls"]],
  ["🚗 🚗", "two cars", ["two car", "a cars", "two bikes"]],
  ["🥚 🥚 🥚 🥚 🥚", "five eggs", ["five egg", "an eggs", "five apples"]],
  ["🐸", "one frog", ["one frogs", "two frog", "one fish"]],
  ["🌳 🌳", "two trees", ["two tree", "a trees", "two flowers"]],
  ["✏️ ✏️ ✏️", "three pencils", ["three pencil", "one pencils", "three pens"]],
  ["🎩 🎩", "two hats", ["two hat", "a hats", "two caps"]],
  ["🍌 🍌 🍌 🍌", "four bananas", ["four banana", "a bananas", "four lemons"]],
  ["🐦 🐦", "two birds", ["two bird", "one birds", "two ducks"]],
  ["⚽", "one ball", ["one balls", "two ball", "one kite"]],
  ["🪁 🪁 🪁", "three kites", ["three kite", "a kites", "three bikes"]],
  ["🐝 🐝", "two bees", ["two bee", "one bees", "two birds"]],
  ["🍪 🍪 🍪 🍪", "four biscuits", ["four biscuit", "a biscuits", "four cakes"]],
  ["🌸 🌸 🌸", "three flowers", ["three flower", "one flowers", "three trees"]],
  ["🧸", "one teddy bear", ["one teddy bears", "two teddy bear", "one robot"]],
];

const G2_PLURAL_PAIRS: Pair[] = [
  ["cat", "cats"],
  ["dog", "dogs"],
  ["book", "books"],
  ["pen", "pens"],
  ["apple", "apples"],
  ["car", "cars"],
  ["egg", "eggs"],
  ["tree", "trees"],
  ["bird", "birds"],
  ["star", "stars"],
];

const G2_ONE_OR_MANY: Sorted[] = [
  ...inBin(0, "a cat", "a tree", "a bird", "a hat", "an egg", "a star", "a book", "an apple"),
  ...inBin(1, "dogs", "pens", "cars", "balls", "bananas", "flowers", "kites", "bees"),
];

/** "How many apples?" con il disegno ripetuto `n` volte. */
const howMany = (emoji: string, noun: string, it: string, n: number): Q => ({
  q: `How many ${noun}? (${it})`,
  visual: Array(n).fill(emoji).join(" "),
  a: NUMBER_WORDS[n],
  wrong: [n - 2, n - 1, n + 1, n + 2].filter((k) => k >= 1 && k <= 12).map((k) => NUMBER_WORDS[k]),
  say: daisy(`How many ${noun}?`),
});

const G2_HOW_MANY: Q[] = [
  howMany("🚗", "cars", "Quante macchine?", 1),
  howMany("🧸", "teddy bears", "Quanti orsacchiotti?", 1),
  howMany("🐱", "cats", "Quanti gatti?", 2),
  howMany("📖", "books", "Quanti libri?", 2),
  howMany("🍎", "apples", "Quante mele?", 3),
  howMany("⚽", "balls", "Quante palle?", 3),
  howMany("🎈", "balloons", "Quanti palloncini?", 4),
  howMany("🦆", "ducks", "Quante anatre?", 4),
  howMany("⭐", "stars", "Quante stelle?", 5),
  howMany("🥚", "eggs", "Quante uova?", 5),
  howMany("🐟", "fish", "Quanti pesci?", 6),
  howMany("🌸", "flowers", "Quanti fiori?", 6),
  howMany("🍌", "bananas", "Quante banane?", 7),
  howMany("🐸", "frogs", "Quante rane?", 7),
  howMany("✏️", "pencils", "Quante matite?", 8),
  howMany("🎁", "presents", "Quanti regali?", 8),
  howMany("🐝", "bees", "Quante api?", 9),
  howMany("🍓", "strawberries", "Quante fragole?", 9),
  howMany("🍪", "biscuits", "Quanti biscotti?", 10),
  howMany("🍋", "lemons", "Quanti limoni?", 10),
];

const G2_HOW_MANY_ORDER: Seq[] = [
  row("one", "two", "three", "four", "five"),
  row("six", "seven", "eight", "nine", "ten"),
  row("three", "four", "five", "six"),
  row("seven", "eight", "nine", "ten"),
  row("two", "four", "six", "eight", "ten"),
  row("one", "three", "five", "seven", "nine"),
  row("four", "five", "six", "seven", "eight"),
  row("nine", "ten", "eleven", "twelve"),
];

const G2_NUMBER_PAIRS: Pair[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n): Pair => [String(n), NUMBER_WORDS[n]]);

const G2_HALLOWEEN: Vocab[] = [
  ["pumpkin", "🎃", "zucca"],
  ["ghost", "👻", "fantasma"],
  ["witch", "🧙‍♀️", "strega"],
  ["bat", "🦇", "pipistrello"],
  ["spider", "🕷️", "ragno"],
  ["web", "🕸️", "ragnatela"],
  ["sweets", "🍬", "caramelle"],
  ["broom", "🧹", "scopa"],
  ["moon", "🌙", "luna"],
  ["owl", "🦉", "gufo"],
];

const G2_CHRISTMAS: Vocab[] = [
  ["Christmas tree", "🎄", "albero di Natale"],
  ["present", "🎁", "regalo"],
  ["Father Christmas", "🎅", "Babbo Natale"],
  ["snowman", "⛄", "pupazzo di neve"],
  ["star", "⭐", "stella"],
  ["bell", "🔔", "campanella"],
  ["reindeer", "🦌", "renna"],
  ["snowflake", "❄️", "fiocco di neve"],
  ["candle", "🕯️", "candela"],
  ["sleigh", "🛷", "slitta"],
];

const G2_CHRISTMAS_SPELLING: Word[] = [
  ["star", "⭐"],
  ["bell", "🔔"],
  ["candle", "🕯️"],
  ["sleigh", "🛷"],
  ["present", "🎁"],
  ["snowman", "⛄"],
  ["tree", "🎄"],
  ["snow", "❄️"],
];

const G2_EASTER: Vocab[] = [
  ["egg", "🥚", "uovo"],
  ["bunny", "🐰", "coniglietto"],
  ["chick", "🐣", "pulcino"],
  ["basket", "🧺", "cestino"],
  ["chocolate", "🍫", "cioccolato"],
  ["flower", "🌷", "fiore"],
  ["lamb", "🐑", "agnellino"],
  ["butterfly", "🦋", "farfalla"],
  ["bee", "🐝", "ape"],
  ["carrot", "🥕", "carota"],
];

const G2_ACTIONS: Vocab[] = [
  ["run", "🏃", "correre"],
  ["walk", "🚶", "camminare"],
  ["swim", "🏊", "nuotare"],
  ["dance", "💃", "ballare"],
  ["sing", "🎤", "cantare"],
  ["read", "📖", "leggere"],
  ["write", "✍️", "scrivere"],
  ["paint", "🎨", "dipingere"],
  ["sleep", "😴", "dormire"],
  ["eat", "🍽️", "mangiare"],
  ["drink", "🥤", "bere"],
  ["climb", "🧗", "arrampicarsi"],
  ["clap", "👏", "battere le mani"],
  ["cook", "🍳", "cucinare"],
];

const G2_ACTION_SENTENCES = dictation(
  "Clap your hands!",
  "Touch your nose!",
  "Jump like a frog!",
  "Swim like a fish!",
  "Fly like a bird!",
  "Stand up, please!",
  "Sit down, please!",
  "Open your book!",
  "Run to the tree!",
  "Dance with Daisy!",
);

const g2Skills: Skill[] = [
  skill(topic("en-numbers-11-20", ["g2"], 1, "🔢", "I numeri da 11 a 20", "Numbers 11 to 20"), vocabBank(G2_NUMBERS), seqBank(G2_NUMBER_ORDER, NUMBERS_IT)),
  skill(topic("en-school-g2", ["g2"], 1, "🎒", "Le cose di scuola", "School things"), vocabBank(G2_SCHOOL, { spelling: true })),
  skill(topic("en-colours-g2", ["g2"], 2, "🎨", "Tutti i colori", "All the colours"), vocabBank(G2_COLOURS, { spelling: true })),
  skill(topic("en-halloween", ["g2"], 2, "🎃", "Halloween", "Halloween"), vocabBank(G2_HALLOWEEN, { spelling: true })),
  skill(
    topic("en-what-colour", ["g2"], 3, "🌈", "Di che colore è?", "What colour is it?"),
    quizBank(pictureQuiz("What colour is it? Di che colore è?", G2_COLOUR_OF, "What colour is it?")),
    pairBank(G2_COLOUR_PAIRS),
  ),
  skill(
    topic("en-family-g2", ["g2"], 3, "👪", "La famiglia di Daisy", "Daisy's family"),
    quizBank(G2_FAMILY),
    pairBank(G2_FAMILY_PAIRS),
    spellingBank(G2_FAMILY_SPELLING),
  ),
  skill(topic("en-toys-g2", ["g2"], 4, "🪁", "I giocattoli", "Toys"), vocabBank(G2_TOYS, { spelling: true })),
  skill(topic("en-christmas", ["g2"], 4, "🎄", "Natale", "Christmas"), vocabBank(G2_CHRISTMAS), spellingBank(G2_CHRISTMAS_SPELLING)),
  skill(topic("en-clothes", ["g2"], 5, "👕", "I vestiti", "Clothes"), vocabBank(G2_CLOTHES, { spelling: true })),
  skill(topic("en-weather", ["g2"], 5, "☀️", "Che tempo fa?", "The weather"), vocabBank(G2_WEATHER), seqBank(G2_WEATHER_SENTENCES, LISTEN_IT)),
  skill(
    topic("en-days", ["g2"], 5, "📅", "I giorni della settimana", "Days of the week"),
    quizBank(G2_DAYS),
    pairBank(G2_DAYS_PAIRS),
    seqBank(G2_DAYS_ORDER, { it: "Metti i giorni in ordine", en: "Put the days in order" }),
  ),
  skill(
    topic("en-body-g2", ["g2"], 6, "🙂", "Il corpo e il viso", "Body and face"),
    vocabBank(G2_BODY, { spelling: true }),
    sortBank(["head", "body"], G2_HEAD_OR_BODY, {
      prompt: { it: "Dove si trova? Sulla testa (head) o sul corpo (body)?", en: "Where is it? On the head or on the body?" },
    }),
  ),
  skill(topic("en-feelings", ["g2"], 6, "😀", "Come sta Daisy?", "How is Daisy?"), vocabBank(G2_FEELINGS), seqBank(G2_FEELINGS_SENTENCES, LISTEN_IT)),
  skill(
    topic("en-a-an", ["g2"], 6, "🍎", "A oppure an?", "A or an?"),
    sortBank(["a", "an"], G2_A_AN, {
      prompt: { it: "A oppure an? Metti ogni parola nel cestino giusto", en: "A or an? Put each word in the right basket" },
      ask: (t) => `A oppure an? It's ___ ${t}`,
    }),
    seqBank(G2_A_AN_SENTENCES, LISTEN_IT),
  ),
  skill(
    topic("en-food-drink", ["g2"], 7, "🥪", "Cibi e bevande", "Food and drink"),
    vocabBank(G2_FOOD, { spelling: true }),
    sortBank(["food 🍽️", "drink 🥤"], G2_FOOD_OR_DRINK, {
      prompt: { it: "Si mangia (food) o si beve (drink)?", en: "Food or drink?" },
    }),
  ),
  skill(
    topic("en-fruit-veg", ["g2"], 7, "🥕", "Frutta e verdura", "Fruit and vegetables"),
    vocabBank(G2_FRUIT_VEG, { spelling: true }),
    sortBank(["fruit 🍎", "vegetables 🥕"], G2_FRUIT_OR_VEG, {
      prompt: { it: "È un frutto (fruit) o una verdura (vegetables)?", en: "Fruit or vegetables?" },
    }),
  ),
  skill(
    topic("en-i-like", ["g2"], 7, "😋", "I like / I don't like", "I like / I don't like"),
    quizBank(pictureQuiz("Che cosa dice Daisy?", G2_I_LIKE)),
    seqBank(G2_I_LIKE_SENTENCES, LISTEN_IT),
  ),
  skill(topic("en-easter", ["g2"], 8, "🐣", "Pasqua e primavera", "Easter and spring"), vocabBank(G2_EASTER, { spelling: true })),
  skill(topic("en-wild-animals", ["g2"], 8, "🦁", "Gli animali selvatici", "Wild animals"), vocabBank(G2_WILD, { spelling: true })),
  skill(
    topic("en-ive-got", ["g2"], 8, "🎒", "I've got…", "I've got…"),
    quizBank(pictureQuiz("Che cosa dice Daisy?", G2_IVE_GOT)),
    seqBank(G2_IVE_GOT_SENTENCES, LISTEN_IT),
  ),
  skill(
    topic("en-plurals", ["g2"], 9, "🐱", "Uno o tanti? Il plurale", "One or many? Plurals"),
    quizBank(pictureQuiz("Guarda il disegno: qual è la scritta giusta?", G2_PLURALS)),
    pairBank(G2_PLURAL_PAIRS),
    sortBank(["one", "many"], G2_ONE_OR_MANY, {
      prompt: { it: "Uno (one) o tanti (many)? Guarda se c'è la -s finale", en: "One or many? Look for the final -s" },
    }),
  ),
  skill(
    topic("en-how-many", ["g2"], 9, "🖐️", "How many? Quanti sono?", "How many?"),
    quizBank(G2_HOW_MANY),
    pairBank(G2_NUMBER_PAIRS),
    seqBank(G2_HOW_MANY_ORDER, NUMBERS_IT),
  ),
  skill(
    topic("en-rooms", ["g2"], 9, "🏠", "Le stanze della casa", "Rooms of the house"),
    quizBank(G2_ROOMS),
    pairBank(G2_ROOM_PAIRS),
    spellingBank(G2_ROOM_SPELLING),
  ),
  skill(topic("en-actions", ["g2"], 10, "🏃", "Le azioni", "Actions"), vocabBank(G2_ACTIONS), seqBank(G2_ACTION_SENTENCES, LISTEN_IT)),
];

// =============================================================================================
// TERZA ELEMENTARE: numeri fino a 100, l'ora, le prime regole (have got, can, like, there is)
// =============================================================================================

const G3_NUMBERS: Vocab[] = [
  ["twenty", "20", "venti"],
  ["thirty", "30", "trenta"],
  ["forty", "40", "quaranta"],
  ["fifty", "50", "cinquanta"],
  ["sixty", "60", "sessanta"],
  ["seventy", "70", "settanta"],
  ["eighty", "80", "ottanta"],
  ["ninety", "90", "novanta"],
  ["one hundred", "100", "cento"],
  ["twenty-one", "21", "ventuno"],
  ["thirty-five", "35", "trentacinque"],
  ["forty-eight", "48", "quarantotto"],
  ["sixty-two", "62", "sessantadue"],
  ["seventy-six", "76", "settantasei"],
  ["eighty-four", "84", "ottantaquattro"],
  ["ninety-nine", "99", "novantanove"],
];

const G3_TENS_ORDER: Seq[] = [
  row("ten", "twenty", "thirty", "forty", "fifty"),
  row("sixty", "seventy", "eighty", "ninety"),
  row("twenty", "forty", "sixty", "eighty"),
  row("thirty", "fifty", "seventy", "ninety"),
  row("fifty", "sixty", "seventy", "eighty"),
  row("twenty-one", "twenty-two", "twenty-three"),
  row("forty-eight", "forty-nine", "fifty"),
  row("ninety-eight", "ninety-nine", "one hundred"),
];

const G3_TEENS_TENS: Q[] = [
  ...wordQuiz("Ascolta Daisy e leggi: che numero è?", [
    ["thirteen", "13", ["30", "3", "31"]],
    ["thirty", "30", ["13", "3", "33"]],
    ["fourteen", "14", ["40", "4", "41"]],
    ["forty", "40", ["14", "4", "44"]],
    ["fifteen", "15", ["50", "5", "51"]],
    ["fifty", "50", ["15", "5", "55"]],
    ["sixteen", "16", ["60", "6", "61"]],
    ["sixty", "60", ["16", "6", "66"]],
    ["seventeen", "17", ["70", "7", "71"]],
    ["seventy", "70", ["17", "7", "77"]],
    ["eighteen", "18", ["80", "8", "81"]],
    ["eighty", "80", ["18", "8", "88"]],
    ["nineteen", "19", ["90", "9", "91"]],
    ["ninety", "90", ["19", "9", "99"]],
  ]),
  ...pictureQuiz("Come si scrive questo numero in inglese?", [
    ["13", "thirteen", ["thirty", "three", "thirty-one"]],
    ["30", "thirty", ["thirteen", "three", "thirty-three"]],
    ["15", "fifteen", ["fifty", "five", "fiveteen"]],
    ["50", "fifty", ["fifteen", "five", "fivety"]],
    ["40", "forty", ["fourteen", "four", "fourty"]],
    ["18", "eighteen", ["eighty", "eight", "eightteen"]],
    ["80", "eighty", ["eighteen", "eight", "eightty"]],
    ["12", "twelve", ["twenty", "two", "twoteen"]],
    ["20", "twenty", ["twelve", "two", "twoty"]],
  ]),
];

const G3_TEENS_TENS_PAIRS: Pair[] = [
  ["13", "thirteen"],
  ["30", "thirty"],
  ["14", "fourteen"],
  ["40", "forty"],
  ["15", "fifteen"],
  ["50", "fifty"],
  ["16", "sixteen"],
  ["60", "sixty"],
  ["17", "seventeen"],
  ["70", "seventy"],
];

// Nome inglese delle lettere scritto "all'italiana", con le lettere che si confondono di più come distrattori.
const G3_LETTERS: PictureRow[] = [
  ["«ei»", "A", ["E", "I", "H"]],
  ["«bi»", "B", ["P", "D", "V"]],
  ["«si»", "C", ["S", "K", "Z"]],
  ["«di»", "D", ["B", "T", "G"]],
  ["«i»", "E", ["I", "A", "Y"]],
  ["«ef»", "F", ["S", "V", "X"]],
  ["«gi»", "G", ["J", "C", "Y"]],
  ["«eich»", "H", ["A", "K", "X"]],
  ["«ai»", "I", ["E", "A", "Y"]],
  ["«gei»", "J", ["G", "K", "I"]],
  ["«chei»", "K", ["C", "Q", "H"]],
  ["«el»", "L", ["M", "N", "R"]],
  ["«em»", "M", ["N", "L", "W"]],
  ["«en»", "N", ["M", "L", "H"]],
  ["«ou»", "O", ["U", "A", "Q"]],
  ["«pi»", "P", ["B", "T", "D"]],
  ["«chiù»", "Q", ["K", "U", "C"]],
  ["«ar»", "R", ["A", "L", "H"]],
  ["«es»", "S", ["C", "X", "F"]],
  ["«ti»", "T", ["D", "P", "C"]],
  ["«iù»", "U", ["Y", "O", "I"]],
  ["«vi»", "V", ["B", "W", "F"]],
  ["«dabliu»", "W", ["V", "U", "M"]],
  ["«ex»", "X", ["S", "H", "K"]],
  ["«uai»", "Y", ["I", "U", "J"]],
  ["«zed»", "Z", ["S", "X", "C"]],
];

const G3_ALPHABET: Q[] = G3_LETTERS.map(([sound, letter, wrong]) => ({
  q: `Daisy dice ${sound}. Che lettera è?`,
  a: letter,
  wrong,
  say: daisy(letter),
}));

const G3_LETTER_PAIRS: Pair[] = [
  ["A", "«ei»"],
  ["E", "«i»"],
  ["I", "«ai»"],
  ["G", "«gi»"],
  ["J", "«gei»"],
  ["H", "«eich»"],
  ["K", "«chei»"],
  ["Q", "«chiù»"],
  ["R", "«ar»"],
  ["U", "«iù»"],
  ["W", "«dabliu»"],
  ["Y", "«uai»"],
];

const G3_SPELLING: Word[] = [
  ["cat", "🐱"],
  ["dog", "🐶"],
  ["sun", "☀️"],
  ["book", "📖"],
  ["fish", "🐟"],
  ["star", "⭐"],
  ["moon", "🌙"],
  ["tree", "🌳"],
  ["frog", "🐸"],
  ["milk", "🥛"],
  ["cake", "🍰"],
  ["apple", "🍎"],
  ["house", "🏠"],
  ["robot", "🤖"],
  ["pencil", "✏️"],
  ["flower", "🌷"],
];

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const MONTHS_IT = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];
const SEASONS: Vocab[] = [
  ["spring", "🌷", "primavera"],
  ["summer", "🏖️", "estate"],
  ["autumn", "🍂", "autunno"],
  ["winter", "⛄", "inverno"],
];
const SEASON_NAMES = SEASONS.map(([en]) => en);
// Solo i mesi che stanno tutti dentro una stagione (marzo, giugno, settembre e dicembre sono a cavallo).
const MONTH_SEASON: Pair[] = [
  ["January", "winter"],
  ["February", "winter"],
  ["April", "spring"],
  ["May", "spring"],
  ["July", "summer"],
  ["August", "summer"],
  ["October", "autumn"],
  ["November", "autumn"],
];

const G3_MONTHS: Q[] = [
  ...MONTHS.map((month, i): Q => ({ q: `Che mese viene dopo ${month}?`, a: MONTHS[(i + 1) % 12], wrong: MONTHS.filter((m) => m !== month) })),
  ...MONTHS.map((month, i): Q => ({ q: `Come si dice «${MONTHS_IT[i]}» in inglese?`, a: month, wrong: MONTHS })),
  ...SEASONS.map(([en, emoji, it]): Q => ({ q: `Come si dice «${it}» in inglese?`, visual: emoji, a: en, wrong: SEASON_NAMES })),
  ...MONTH_SEASON.map(([month, season]): Q => ({ q: `In Italia, in che stagione è ${month}?`, a: season, wrong: SEASON_NAMES })),
  { q: "Qual è il primo mese dell'anno?", a: "January", wrong: ["December", "June", "March"] },
  { q: "Qual è l'ultimo mese dell'anno?", a: "December", wrong: ["January", "November", "October"] },
];

const G3_MONTHS_ORDER: Seq[] = [
  row("January", "February", "March", "April"),
  row("May", "June", "July", "August"),
  row("September", "October", "November", "December"),
  row("March", "April", "May"),
  row("June", "July", "August"),
  row("October", "November", "December"),
  row("February", "March", "April", "May", "June"),
  row("July", "August", "September", "October"),
];

const G3_MONTH_PAIRS: Pair[] = [...MONTHS.map((month, i): Pair => [month, MONTHS_IT[i]]), ...SEASONS.map(([en, , it]): Pair => [en, it])];

const G3_DAY_OR_MONTH: Sorted[] = [...inBin(0, ...DAYS), ...inBin(1, ...MONTHS)];

const TWELVE = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const nextHour = (h: number) => (h % 12) + 1;
const prevHour = (h: number) => ((h + 10) % 12) + 1;
/** Emoji dell'orologio che segna l'ora in punto (🕐…🕛) o la mezza (🕜…🕧). */
const clockFace = (h: number, half: boolean) => String.fromCodePoint((half ? 0x1f55c : 0x1f550) + h - 1);
const timeText = (h: number, half: boolean) => (half ? `It's half past ${NUMBER_WORDS[h]}.` : `It's ${NUMBER_WORDS[h]} o'clock.`);
const timeDigits = (h: number, half: boolean) => `${h}:${half ? "30" : "00"}`;

/** Dall'orologio alla frase: i distrattori sono l'altra mezz'ora e le ore vicine. */
const readClock = (h: number, half: boolean): Q => ({
  q: "What time is it? Che ore sono?",
  visual: `${clockFace(h, half)} ${timeDigits(h, half)}`,
  a: timeText(h, half),
  wrong: [timeText(h, !half), timeText(nextHour(h), half), timeText(prevHour(h), half)],
  say: daisy("What time is it?"),
});

/** Dalla frase di Daisy all'orario scritto. */
const findClock = (h: number, half: boolean): Q => ({
  q: "Daisy dice l'ora. Qual è l'orario giusto?",
  visual: timeText(h, half),
  a: timeDigits(h, half),
  wrong: [timeDigits(h, !half), timeDigits(nextHour(h), half), timeDigits(prevHour(h), half)],
  say: daisy(timeText(h, half)),
});

const G3_TIME: Q[] = TWELVE.flatMap((h) => [readClock(h, false), readClock(h, true), findClock(h, h % 2 === 0)]);

const G3_TIME_PAIRS: Pair[] = [
  ["1:00", "one o'clock"],
  ["2:30", "half past two"],
  ["3:00", "three o'clock"],
  ["4:30", "half past four"],
  ["5:30", "half past five"],
  ["6:00", "six o'clock"],
  ["7:30", "half past seven"],
  ["9:00", "nine o'clock"],
  ["10:30", "half past ten"],
  ["12:00", "twelve o'clock"],
];

const G3_TIME_SENTENCES = dictation(
  "It's seven o'clock.",
  "It's half past three.",
  "What time is it?",
  "It's time for lunch.",
  "I get up at seven o'clock.",
  "School starts at half past eight.",
  "It's time to go to bed.",
  "Lunch is at one o'clock.",
);

type TranslateRow = readonly [it: string, en: string, answer: string, wrong: readonly string[]];

/** Frase italiana da completare in inglese: la traduzione rende giusta una sola parola. */
const translateQuiz = (rows: readonly TranslateRow[]): Q[] =>
  rows.map(([it, en, a, wrong]) => ({ q: `«${it}» Completa la frase in inglese.`, visual: en, a, wrong }));

const G3_PREPOSITIONS = translateQuiz([
  ["Il gatto è sotto il tavolo.", "The cat is ___ the table.", "under", ["on", "in", "behind"]],
  ["Il libro è sul tavolo.", "The book is ___ the table.", "on", ["under", "in", "behind"]],
  ["La palla è nella scatola.", "The ball is ___ the box.", "in", ["on", "under", "next to"]],
  ["Daisy è dietro la porta.", "Daisy is ___ the door.", "behind", ["under", "in", "on"]],
  ["La lampada è accanto al letto.", "The lamp is ___ the bed.", "next to", ["under", "in", "behind"]],
  ["Le scarpe sono sotto il letto.", "The shoes are ___ the bed.", "under", ["on", "next to", "in"]],
  ["Il pesce è nell'acqua.", "The fish is ___ the water.", "in", ["on", "behind", "next to"]],
  ["Il cappello è sulla sedia.", "The hat is ___ the chair.", "on", ["under", "behind", "in"]],
  ["Il topo è dietro il divano.", "The mouse is ___ the sofa.", "behind", ["on", "under", "next to"]],
  ["La scuola è accanto al parco.", "The school is ___ the park.", "next to", ["in", "under", "on"]],
  ["Il cane è davanti alla casa.", "The dog is ___ the house.", "in front of", ["behind", "under", "in"]],
  ["Daisy è tra il gatto e il coniglio.", "Daisy is ___ the cat and the rabbit.", "between", ["behind", "under", "on"]],
  ["Le matite sono nell'astuccio.", "The pencils are ___ the pencil case.", "in", ["on", "under", "behind"]],
  ["Il quadro è sul muro.", "The picture is ___ the wall.", "on", ["in", "under", "next to"]],
  ["Il gatto dorme sotto la sedia.", "The cat sleeps ___ the chair.", "under", ["on", "in", "behind"]],
  ["L'albero è dietro la casa.", "The tree is ___ the house.", "behind", ["in", "on", "under"]],
  ["La bici è accanto alla porta.", "The bike is ___ the door.", "next to", ["in", "on", "under"]],
  ["Il bambino è davanti alla TV.", "The boy is ___ the TV.", "in front of", ["behind", "in", "under"]],
  ["Le mele sono nel cestino.", "The apples are ___ the basket.", "in", ["under", "behind", "next to"]],
  ["Il giocattolo è tra due libri.", "The toy is ___ two books.", "between", ["in", "on", "under"]],
  ["La palla è sotto la macchina.", "The ball is ___ the car.", "under", ["in", "on", "next to"]],
  ["I fiori sono nel vaso.", "The flowers are ___ the vase.", "in", ["under", "behind", "next to"]],
  ["Il gatto è sul letto.", "The cat is ___ the bed.", "on", ["under", "in", "behind"]],
  ["La banca è davanti alla scuola.", "The bank is ___ the school.", "in front of", ["behind", "between", "under"]],
]);

const G3_PREPOSITION_PAIRS: Pair[] = [
  ["in", "dentro"],
  ["on", "sopra"],
  ["under", "sotto"],
  ["next to", "accanto a"],
  ["behind", "dietro"],
  ["in front of", "davanti a"],
  ["between", "in mezzo a"],
  ["here", "qui"],
  ["there", "là"],
];

const G3_PREPOSITION_SENTENCES = dictation(
  "The cat is under the table.",
  "The ball is in the box.",
  "The book is on the desk.",
  "Daisy is behind the door.",
  "The lamp is next to the bed.",
  "Where is the red ball?",
  "The mouse is in the shoe.",
  "The shoes are under the bed.",
);

const G3_HAVE_GOT: Gap[] = [
  { s: "A dog ___ four legs.", a: "has got", wrong: ["have got", "hasn't got", "haven't got"] },
  { s: "Birds ___ two wings.", a: "have got", wrong: ["has got", "haven't got", "hasn't got"] },
  { s: "A fish ___ legs.", a: "hasn't got", wrong: ["has got", "have got", "haven't got"] },
  { s: "Cats ___ wings.", a: "haven't got", wrong: ["have got", "has got", "hasn't got"] },
  { s: "An elephant ___ big ears.", a: "has got", wrong: ["have got", "hasn't got", "haven't got"] },
  { s: "Snakes ___ legs.", a: "haven't got", wrong: ["have got", "has got", "hasn't got"] },
  { s: "A spider ___ eight legs.", a: "has got", wrong: ["have got", "hasn't got", "haven't got"] },
  { s: "Rabbits ___ long ears.", a: "have got", wrong: ["has got", "haven't got", "hasn't got"] },
  { s: "A bike ___ two wheels.", a: "has got", wrong: ["have got", "hasn't got", "haven't got"] },
  { s: "A snail ___ legs.", a: "hasn't got", wrong: ["has got", "have got", "haven't got"] },
  { s: "A giraffe ___ a long neck.", a: "has got", wrong: ["have got", "hasn't got", "haven't got"] },
  { s: "Frogs ___ hair.", a: "haven't got", wrong: ["have got", "has got", "hasn't got"] },
  { s: "A week ___ seven days.", a: "has got", wrong: ["have got", "hasn't got", "haven't got"] },
  { s: "A triangle ___ three sides.", a: "has got", wrong: ["have got", "hasn't got", "haven't got"] },
  { s: "Daisy is a dog. She ___ a tail.", a: "has got", wrong: ["have got", "hasn't got", "haven't got"] },
  { s: "Monkeys ___ long tails.", a: "have got", wrong: ["has got", "haven't got", "hasn't got"] },
  { s: "A cow ___ wings.", a: "hasn't got", wrong: ["has got", "have got", "haven't got"] },
  { s: "Horses ___ four legs.", a: "have got", wrong: ["has got", "haven't got", "hasn't got"] },
  { s: "Chairs ___ ears.", a: "haven't got", wrong: ["have got", "has got", "hasn't got"] },
  { s: "A year ___ twelve months.", a: "has got", wrong: ["have got", "hasn't got", "haven't got"] },
  { s: "___ a cat got a tail? Yes, it has.", a: "Has", wrong: ["Have", "Is", "Does"] },
  { s: "___ birds got wings? Yes, they have.", a: "Have", wrong: ["Has", "Are", "Do"] },
  { s: "Has a snake got legs? No, it ___.", a: "hasn't", wrong: ["haven't", "isn't", "doesn't"] },
  { s: "Have dogs got four legs? Yes, they ___.", a: "have", wrong: ["has", "are", "do"] },
  { s: "Has a horse got a tail? Yes, it ___.", a: "has", wrong: ["have", "is", "does"] },
  { s: "Have frogs got wings? No, they ___.", a: "haven't", wrong: ["hasn't", "aren't", "don't"] },
];

const G3_HAVE_OR_HAS: Sorted[] = [
  ...inBin(0, "I", "you", "we", "they", "the dogs", "my friends", "Tom and Anna", "the children"),
  ...inBin(1, "he", "she", "it", "Daisy", "the cat", "my mum", "the teacher", "my brother"),
];

const G3_HAVE_GOT_SENTENCES = dictation(
  "Daisy has got a red ball.",
  "I have got two brothers.",
  "She hasn't got a bike.",
  "Have they got a garden?",
  "The cat has got green eyes.",
  "We have got a new teacher.",
  "Has he got a skateboard?",
  "They haven't got a car.",
);

const CAN = ["can't", "cans", "can to"];
const CANNOT = ["can", "don't can", "cans not"];

const G3_CAN: Gap[] = [
  { s: "A fish ___ swim.", a: "can", wrong: CAN },
  { s: "A fish ___ walk.", a: "can't", wrong: CANNOT },
  { s: "An eagle ___ fly.", a: "can", wrong: CAN },
  { s: "A penguin ___ fly.", a: "can't", wrong: CANNOT },
  { s: "A kangaroo ___ jump.", a: "can", wrong: CAN },
  { s: "A dog ___ read a book.", a: "can't", wrong: CANNOT },
  { s: "Monkeys ___ climb trees.", a: "can", wrong: CAN },
  { s: "A baby ___ drive a car.", a: "can't", wrong: CANNOT },
  { s: "A horse ___ run fast.", a: "can", wrong: CAN },
  { s: "A cat ___ speak English.", a: "can't", wrong: CANNOT },
  { s: "A duck ___ swim.", a: "can", wrong: CAN },
  { s: "A snake ___ ride a bike.", a: "can't", wrong: CANNOT },
  { s: "A parrot ___ fly.", a: "can", wrong: CAN },
  { s: "A snail ___ run fast.", a: "can't", wrong: CANNOT },
  { s: "A frog ___ jump.", a: "can", wrong: CAN },
  { s: "A cow ___ climb a tree.", a: "can't", wrong: CANNOT },
  { s: "A cheetah ___ run very fast.", a: "can", wrong: CAN },
  { s: "An elephant ___ fly.", a: "can't", wrong: CANNOT },
  { s: "___ an eagle fly? Yes, it can.", a: "Can", wrong: ["Cans", "Is", "Has"] },
  { s: "Can a fish walk? No, it ___.", a: "can't", wrong: ["can", "isn't", "hasn't"] },
  { s: "Can a dog swim? Yes, it ___.", a: "can", wrong: ["can't", "is", "has"] },
  { s: "Can penguins fly? No, they ___.", a: "can't", wrong: ["can", "aren't", "haven't"] },
  { s: "Daisy can ___ very fast.", a: "run", wrong: ["runs", "running", "to run"] },
  { s: "A small baby can't ___.", a: "walk", wrong: ["walks", "walking", "to walk"] },
];

const G3_CAT_CAN: Sorted[] = [
  ...inBin(0, "run", "jump", "climb a tree", "sleep", "eat", "drink milk", "see in the dark", "catch a mouse"),
  ...inBin(1, "fly", "read", "write", "drive a car", "ride a bike", "cook", "speak English", "play the guitar"),
];

const G3_CAN_SENTENCES = dictation(
  "Daisy can run very fast.",
  "A fish can't climb a tree.",
  "Can a penguin fly?",
  "Birds can fly very high.",
  "My cat can't open the door.",
  "Can Daisy play football?",
  "She can speak English.",
  "We can play in the garden.",
);

const G3_LIKES: Gap[] = [
  { s: "Daisy ___ bones.", a: "likes", wrong: ["like", "liking", "don't like"] },
  { s: "I ___ pizza.", a: "like", wrong: ["likes", "liking", "doesn't like"] },
  { s: "Cats ___ fish.", a: "like", wrong: ["likes", "liking", "doesn't like"] },
  { s: "My brother ___ football.", a: "likes", wrong: ["like", "liking", "don't like"] },
  { s: "We ___ ice cream.", a: "like", wrong: ["likes", "liking", "doesn't like"] },
  { s: "She ___ strawberries.", a: "likes", wrong: ["like", "liking", "don't like"] },
  { s: "They ___ music.", a: "like", wrong: ["likes", "liking", "doesn't like"] },
  { s: "The teacher ___ books.", a: "likes", wrong: ["like", "liking", "don't like"] },
  { s: "Monkeys ___ bananas.", a: "like", wrong: ["likes", "liking", "doesn't like"] },
  { s: "My sister ___ horses.", a: "likes", wrong: ["like", "liking", "don't like"] },
  { s: "You ___ chocolate.", a: "like", wrong: ["likes", "liking", "doesn't like"] },
  { s: "He ___ tennis.", a: "likes", wrong: ["like", "liking", "don't like"] },
  { s: "She ___ like spiders.", a: "doesn't", wrong: ["don't", "isn't", "not"] },
  { s: "We ___ like rain.", a: "don't", wrong: ["doesn't", "aren't", "not"] },
  { s: "Daisy ___ like baths.", a: "doesn't", wrong: ["don't", "isn't", "not"] },
  { s: "I ___ like onions.", a: "don't", wrong: ["doesn't", "am not", "not"] },
  { s: "My dad ___ like coffee.", a: "doesn't", wrong: ["don't", "isn't", "not"] },
  { s: "They ___ like snakes.", a: "don't", wrong: ["doesn't", "aren't", "not"] },
  { s: "___ Daisy like cheese? Yes, she does.", a: "Does", wrong: ["Do", "Is", "Has"] },
  { s: "___ they like music? Yes, they do.", a: "Do", wrong: ["Does", "Are", "Have"] },
  { s: "Does he like fish? No, he ___.", a: "doesn't", wrong: ["don't", "isn't", "hasn't"] },
  { s: "Do cats like milk? Yes, they ___.", a: "do", wrong: ["does", "are", "like"] },
  { s: "Does she like tennis? Yes, she ___.", a: "does", wrong: ["do", "is", "likes"] },
  { s: "Daisy doesn't ___ cats.", a: "like", wrong: ["likes", "liking", "to like"] },
];

const G3_LIKE_OR_LIKES: Sorted[] = [
  ...inBin(0, "I", "you", "we", "they", "cats", "the boys", "my cousins", "Mum and Dad"),
  ...inBin(1, "he", "she", "it", "Daisy", "my sister", "the teacher", "a cat", "my dad"),
];

const G3_LIKES_SENTENCES = dictation(
  "Daisy likes big bones.",
  "My sister likes strawberry ice cream.",
  "He doesn't like carrots.",
  "Does she like tennis?",
  "We like our school.",
  "The cat likes warm milk.",
  "They don't like spiders.",
  "Do monkeys like bananas?",
);

const G3_THERE_IS: Gap[] = [
  { s: "There ___ a cat on the sofa.", a: "is", wrong: ["are", "am", "be"] },
  { s: "There ___ two cats in the garden.", a: "are", wrong: ["is", "am", "be"] },
  { s: "There ___ a book on the desk.", a: "is", wrong: ["are", "am", "be"] },
  { s: "There ___ three apples in the bag.", a: "are", wrong: ["is", "am", "be"] },
  { s: "There ___ an egg in the box.", a: "is", wrong: ["are", "am", "be"] },
  { s: "There ___ ten children in the park.", a: "are", wrong: ["is", "am", "be"] },
  { s: "There ___ a big tree near the school.", a: "is", wrong: ["are", "am", "be"] },
  { s: "There ___ four chairs in the kitchen.", a: "are", wrong: ["is", "am", "be"] },
  { s: "There ___ one bed in the bedroom.", a: "is", wrong: ["are", "am", "be"] },
  { s: "There ___ some flowers in the garden.", a: "are", wrong: ["is", "am", "be"] },
  { s: "There ___ a ball under the table.", a: "is", wrong: ["are", "am", "be"] },
  { s: "There ___ many books in the library.", a: "are", wrong: ["is", "am", "be"] },
  { s: "___ there a dog in the garden? Yes, there is.", a: "Is", wrong: ["Are", "Am", "Has"] },
  { s: "___ there two beds? Yes, there are.", a: "Are", wrong: ["Is", "Am", "Have"] },
  { s: "Is there a TV in the kitchen? No, there ___.", a: "isn't", wrong: ["aren't", "is", "are"] },
  { s: "Are there any apples? No, there ___.", a: "aren't", wrong: ["isn't", "is", "are"] },
  { s: "Is there a park? Yes, there ___.", a: "is", wrong: ["are", "isn't", "aren't"] },
  { s: "Are there three windows? Yes, there ___.", a: "are", wrong: ["is", "isn't", "aren't"] },
  { s: "There ___ any biscuits in the box.", a: "aren't", wrong: ["isn't", "is", "are"] },
  { s: "There ___ a garage. We park in the street.", a: "isn't", wrong: ["aren't", "are", "am"] },
  { s: "There are two ___ on the table.", a: "pens", wrong: ["pen", "a pen", "pen's"] },
  { s: "There is ___ on the chair.", a: "a hat", wrong: ["hats", "two hats", "some hats"] },
  { s: "There is ___ orange in the bag.", a: "an", wrong: ["a", "two", "some"] },
  { s: "There are ___ dogs in the park.", a: "three", wrong: ["a", "an", "one"] },
];

const G3_IS_OR_ARE: Sorted[] = [
  ...inBin(0, "a book on the desk", "a dog in the garden", "an apple in my bag", "a bird in the tree", "one pencil", "a big table", "a sofa", "an orange"),
  ...inBin(1, "two books", "three chairs", "some apples", "four birds", "ten pencils", "two beds", "five children", "many flowers"),
];

const G3_THERE_IS_SENTENCES = dictation(
  "There is a cat on the sofa.",
  "There are two beds.",
  "There are three books on the desk.",
  "Is there a park?",
  "There isn't a TV.",
  "There are some apples.",
  "Are there any biscuits?",
  "There is a big garden.",
);

const G3_OPPOSITES: Pair[] = [
  ["big", "small"],
  ["tall", "short"],
  ["hot", "cold"],
  ["happy", "sad"],
  ["fast", "slow"],
  ["old", "new"],
  ["good", "bad"],
  ["clean", "dirty"],
  ["open", "closed"],
  ["heavy", "light"],
  ["full", "empty"],
  ["wet", "dry"],
  ["easy", "difficult"],
  ["strong", "weak"],
];

const G3_BIG_OR_SMALL: Sorted[] = [
  ...inBin(0, "an elephant", "a whale", "a bus", "a mountain", "a giraffe", "a house", "a lorry", "a hippo"),
  ...inBin(1, "an ant", "a mouse", "a bee", "a coin", "a button", "a ladybird", "a key", "a pea"),
];

const G3_ADJECTIVE_SENTENCES = dictation(
  "The elephant is very big.",
  "A mouse is small.",
  "The giraffe is tall.",
  "My bag is very heavy.",
  "A snail is very slow.",
  "The soup is too hot.",
  "This box is empty.",
  "Daisy has got a new ball.",
);

const G3_SPORTS: Vocab[] = [
  ["football", "⚽", "calcio"],
  ["basketball", "🏀", "pallacanestro"],
  ["tennis", "🎾", "tennis"],
  ["volleyball", "🏐", "pallavolo"],
  ["rugby", "🏉", "rugby"],
  ["swimming", "🏊", "nuoto"],
  ["skiing", "⛷️", "sci"],
  ["cycling", "🚴", "ciclismo"],
  ["ice skating", "⛸️", "pattinaggio sul ghiaccio"],
  ["dancing", "💃", "ballo"],
  ["fishing", "🎣", "pesca"],
  ["painting", "🎨", "pittura"],
  ["table tennis", "🏓", "ping-pong"],
  ["chess", "♟️", "scacchi"],
];

const G3_SPORT_SENTENCES = dictation(
  "We play tennis at school.",
  "She goes swimming on Mondays.",
  "My hobby is painting.",
  "Daisy loves playing football.",
  "He can play table tennis.",
  "They go skiing in winter.",
  "I like reading comics.",
  "Let's play basketball together!",
);

const G3_TOWN: Vocab[] = [
  ["school", "🏫", "scuola"],
  ["hospital", "🏥", "ospedale"],
  ["bank", "🏦", "banca"],
  ["castle", "🏰", "castello"],
  ["station", "🚉", "stazione"],
  ["supermarket", "🛒", "supermercato"],
  ["cinema", "🎬", "cinema"],
  ["library", "📚", "biblioteca"],
  ["park", "🌳", "parco"],
  ["restaurant", "🍽️", "ristorante"],
  ["stadium", "🏟️", "stadio"],
  ["museum", "🏛️", "museo"],
];

const G3_TOWN_SENTENCES = dictation(
  "We buy bread at the supermarket.",
  "The train is at the station.",
  "Let's go to the park!",
  "There is a castle on the hill.",
  "I read books in the library.",
  "Where is the hospital, please?",
  "The museum is closed today.",
  "We eat pizza at the restaurant.",
);

const G3_HOUSE: Vocab[] = [
  ["bed", "🛏️", "letto"],
  ["sofa", "🛋️", "divano"],
  ["chair", "🪑", "sedia"],
  ["door", "🚪", "porta"],
  ["bath", "🛁", "vasca da bagno"],
  ["shower", "🚿", "doccia"],
  ["toilet", "🚽", "water"],
  ["TV", "📺", "televisione"],
  ["clock", "⏰", "sveglia"],
  ["light", "💡", "luce"],
  ["key", "🔑", "chiave"],
  ["picture", "🖼️", "quadro"],
  ["bin", "🗑️", "cestino"],
  ["phone", "📱", "telefono"],
];

const G3_WHICH_ROOM: Sorted[] = [
  ...inBin(0, "fridge", "cooker", "oven", "kettle", "toaster", "dishwasher"),
  ...inBin(1, "bed", "wardrobe", "pillow", "blanket", "alarm clock", "duvet"),
  ...inBin(2, "bath", "shower", "toilet", "towel", "soap", "toothbrush"),
];

const G3_ANIMALS: Vocab[] = [
  ["shark", "🦈", "squalo"],
  ["dolphin", "🐬", "delfino"],
  ["whale", "🐳", "balena"],
  ["octopus", "🐙", "polpo"],
  ["crab", "🦀", "granchio"],
  ["turtle", "🐢", "tartaruga"],
  ["penguin", "🐧", "pinguino"],
  ["gorilla", "🦍", "gorilla"],
  ["leopard", "🐆", "leopardo"],
  ["fox", "🦊", "volpe"],
  ["owl", "🦉", "gufo"],
  ["squirrel", "🐿️", "scoiattolo"],
];

const G3_HABITATS: Sorted[] = [
  ...inBin(0, "shark 🦈", "dolphin 🐬", "whale 🐳", "octopus 🐙", "crab 🦀", "squid 🦑", "lobster 🦞"),
  ...inBin(1, "cow 🐮", "pig 🐷", "horse 🐴", "sheep 🐑", "hen 🐔", "goat 🐐", "turkey 🦃"),
  ...inBin(2, "monkey 🐵", "tiger 🐯", "parrot 🦜", "gorilla 🦍", "leopard 🐆", "sloth 🦥", "orangutan 🦧"),
];

const G3_MEALS: Q[] = [
  { q: "Il pasto del mattino si chiama…", a: "breakfast", wrong: ["lunch", "dinner", "snack"] },
  { q: "Il pasto di mezzogiorno si chiama…", a: "lunch", wrong: ["breakfast", "dinner", "snack"] },
  { q: "Il pasto della sera si chiama…", a: "dinner", wrong: ["breakfast", "lunch", "snack"] },
  { q: "Un piccolo spuntino a metà mattina è uno…", a: "snack", wrong: ["breakfast", "lunch", "dinner"] },
  { q: "Che cosa vuol dire «breakfast»?", a: "colazione", wrong: ["pranzo", "cena", "spuntino"], say: daisy("breakfast") },
  { q: "Che cosa vuol dire «lunch»?", a: "pranzo", wrong: ["colazione", "cena", "spuntino"], say: daisy("lunch") },
  { q: "Che cosa vuol dire «dinner»?", a: "cena", wrong: ["colazione", "pranzo", "spuntino"], say: daisy("dinner") },
  { q: "Daisy mangia latte e cereali alle sette del mattino. È il suo…", visual: "🥣", a: "breakfast", wrong: ["lunch", "dinner"] },
  { q: "Daisy mangia la pasta all'una. È il suo…", visual: "🍝", a: "lunch", wrong: ["breakfast", "dinner"] },
  { q: "Daisy mangia la zuppa alle otto di sera. È la sua…", visual: "🍲", a: "dinner", wrong: ["breakfast", "lunch"] },
  { q: "Come si dice «Ho fame»?", a: "I'm hungry.", wrong: ["I'm thirsty.", "I'm tired.", "I'm happy."] },
  { q: "Come si dice «Ho sete»?", a: "I'm thirsty.", wrong: ["I'm hungry.", "I'm sleepy.", "I'm sad."] },
  { q: "Quale di queste cose si beve?", a: "orange juice", wrong: ["bread", "cheese", "rice"] },
  { q: "Quale di queste cose si mangia?", a: "a sandwich", wrong: ["water", "milk", "tea"] },
  { q: "Come si chiede gentilmente dell'acqua?", a: "Can I have some water, please?", wrong: ["Give me water!", "I am water.", "Water is blue."] },
  { q: "Daisy riceve un biscotto. Che cosa risponde?", a: "Thank you!", wrong: ["Good night!", "I'm seven.", "It's Monday."] },
  { q: "Come si dice «È buonissimo!»?", a: "It's delicious!", wrong: ["It's raining!", "It's late!", "It's big!"] },
  { q: "Come si dice «forchetta» in inglese?", a: "fork", wrong: ["spoon", "knife", "plate"] },
  { q: "Come si dice «cucchiaio» in inglese?", a: "spoon", wrong: ["fork", "glass", "plate"] },
  { q: "Come si dice «piatto» in inglese?", a: "plate", wrong: ["glass", "cup", "fork"] },
  { q: "Come si dice «bicchiere» in inglese?", a: "glass", wrong: ["plate", "spoon", "bottle"] },
  { q: "Che cosa vuol dire «I have breakfast at seven»?", a: "Faccio colazione alle sette", wrong: ["Pranzo alle sette", "Ceno alle sette", "Mi sveglio alle sette"] },
  { q: "Che cosa vuol dire «We have lunch at school»?", a: "Pranziamo a scuola", wrong: ["Ceniamo a scuola", "Giochiamo a scuola", "Facciamo colazione a scuola"] },
  { q: "In Inghilterra a colazione si mangia spesso…", a: "toast with jam", wrong: ["pizza", "ice cream", "soup"] },
];

const G3_MEAL_PAIRS: Pair[] = [
  ["breakfast", "colazione"],
  ["lunch", "pranzo"],
  ["dinner", "cena"],
  ["snack", "spuntino"],
  ["hungry", "affamato"],
  ["thirsty", "assetato"],
  ["plate", "piatto"],
  ["glass", "bicchiere"],
  ["fork", "forchetta"],
  ["spoon", "cucchiaio"],
  ["cup", "tazza"],
  ["bottle", "bottiglia"],
];

const G3_MEAL_SENTENCES = dictation(
  "I have breakfast at seven o'clock.",
  "We have lunch at school.",
  "Dinner is ready!",
  "Daisy has toast for breakfast.",
  "Can I have some water, please?",
  "What's for dinner tonight?",
  "I'm very hungry today.",
  "They eat soup for lunch.",
);

const G3_QUESTION_WORDS: Q[] = [
  { q: "Come si dice «Che cosa?» in inglese?", a: "What?", wrong: ["Where?", "Who?", "When?"] },
  { q: "Come si dice «Dove?» in inglese?", a: "Where?", wrong: ["What?", "Who?", "When?"] },
  { q: "Come si dice «Chi?» in inglese?", a: "Who?", wrong: ["What?", "Where?", "How?"] },
  { q: "Che cosa vuol dire «Where?»", a: "Dove?", wrong: ["Chi?", "Che cosa?", "Quando?"], say: daisy("Where?") },
  { q: "Che cosa vuol dire «Who?»", a: "Chi?", wrong: ["Dove?", "Che cosa?", "Come?"], say: daisy("Who?") },
  { q: "Che cosa vuol dire «What?»", a: "Che cosa?", wrong: ["Chi?", "Dove?", "Quando?"], say: daisy("What?") },
  ...pictureQuiz("Scegli la parola giusta per fare la domanda", [
    ["___ is the cat? Under the bed.", "Where", ["Who", "What", "When"]],
    ["___ are the books? In the bag.", "Where", ["Who", "What", "When"]],
    ["___ is Daisy? In the garden.", "Where", ["Who", "What", "When"]],
    ["___ is the ball? Behind the tree.", "Where", ["Who", "What", "When"]],
    ["___ are the keys? On the table.", "Where", ["Who", "What", "When"]],
    ["___ is the teacher? At school.", "Where", ["Who", "What", "When"]],
    ["___ is it? It's a kite.", "What", ["Who", "Where", "When"]],
    ["___ is in the box? A teddy bear.", "What", ["Who", "Where", "When"]],
    ["___ colour is the bus? It's red.", "What", ["Who", "Where", "When"]],
    ["___ is Daisy eating? A biscuit.", "What", ["Who", "Where", "When"]],
    ["___ day is it? It's Monday.", "What", ["Who", "Where", "How"]],
    ["___ is on the chair? A hat.", "What", ["Who", "Where", "When"]],
    ["___ is that boy? He's Tom's brother.", "Who", ["What", "Where", "When"]],
    ["___ is in the kitchen? Grandpa.", "Who", ["What", "Where", "When"]],
    ["___ is the girl? She's Anna.", "Who", ["What", "Where", "When"]],
    ["___ has got the ball? Daisy!", "Who", ["What", "Where", "When"]],
    ["___ is singing? The teacher.", "Who", ["What", "Where", "When"]],
    ["___ are they? They're Tom and Anna.", "Who", ["What", "Where", "When"]],
  ]),
];

const G3_WHO_WHERE_WHAT: Sorted[] = [
  ...inBin(0, "my sister", "the teacher", "Daisy", "a boy", "grandpa", "Tom and Anna"),
  ...inBin(1, "in the park", "at school", "under the bed", "in London", "on the table", "behind the door"),
  ...inBin(2, "a ball", "an apple", "a book", "a kite", "a red hat", "two pencils"),
];

const G3_QUESTION_SENTENCES = dictation(
  "Where is the cat?",
  "Who is that girl?",
  "What is in the box?",
  "Where are my shoes?",
  "What colour is the kite?",
  "Who has got the ball?",
  "What is Daisy eating?",
  "Where does the bird live?",
);

const g3Skills: Skill[] = [
  skill(topic("en-numbers-20-100", ["g3"], 1, "💯", "I numeri da 20 a 100", "Numbers 20 to 100"), vocabBank(G3_NUMBERS), seqBank(G3_TENS_ORDER, NUMBERS_IT)),
  skill(
    topic("en-alphabet", ["g3"], 1, "🔤", "L'alfabeto e lo spelling", "Alphabet and spelling"),
    quizBank(G3_ALPHABET),
    pairBank(G3_LETTER_PAIRS),
    spellingBank(G3_SPELLING),
  ),
  skill(topic("en-teens-tens", ["g3"], 2, "🔢", "Thirteen o thirty?", "Thirteen or thirty?"), quizBank(G3_TEENS_TENS), pairBank(G3_TEENS_TENS_PAIRS)),
  skill(
    topic("en-months-seasons", ["g3"], 2, "📆", "Mesi e stagioni", "Months and seasons"),
    quizBank(G3_MONTHS),
    pairBank(G3_MONTH_PAIRS),
    seqBank(G3_MONTHS_ORDER, { it: "Metti i mesi in ordine", en: "Put the months in order" }),
    sortBank(["day", "month"], G3_DAY_OR_MONTH, {
      prompt: { it: "È un giorno (day) o un mese (month)?", en: "Is it a day or a month?" },
    }),
  ),
  skill(
    topic("en-opposites", ["g3"], 3, "🐘", "Gli opposti: big e small", "Opposites: big and small"),
    pairBank(G3_OPPOSITES, { ask: (a) => `Qual è il contrario di «${a}»?`, say: { side: "a", lang: "en" } }),
    sortBank(["big", "small"], G3_BIG_OR_SMALL, {
      prompt: { it: "È grande (big) o piccolo (small)?", en: "Is it big or small?" },
    }),
    seqBank(G3_ADJECTIVE_SENTENCES, LISTEN_IT),
  ),
  skill(
    topic("en-have-got", ["g3"], 3, "🐕", "Have got / has got", "Have got / has got"),
    gapBank(G3_HAVE_GOT),
    sortBank(["have got", "has got"], G3_HAVE_OR_HAS, {
      prompt: { it: "Con chi si usa? Have got o has got?", en: "Have got or has got?" },
    }),
    seqBank(G3_HAVE_GOT_SENTENCES, LISTEN_IT),
  ),
  skill(
    topic("en-house-furniture", ["g3"], 4, "🛋️", "La casa e i mobili", "House and furniture"),
    vocabBank(G3_HOUSE, { spelling: true }),
    sortBank(["kitchen", "bedroom", "bathroom"], G3_WHICH_ROOM, {
      prompt: { it: "In quale stanza si trova? Kitchen, bedroom o bathroom?", en: "Which room is it in?" },
    }),
  ),
  skill(
    topic("en-prepositions-place", ["g3"], 4, "📦", "Dov'è? In, on, under", "Where is it? In, on, under"),
    quizBank(G3_PREPOSITIONS),
    pairBank(G3_PREPOSITION_PAIRS),
    seqBank(G3_PREPOSITION_SENTENCES, LISTEN_IT),
  ),
  skill(
    topic("en-there-is-are", ["g3"], 5, "🏠", "There is / there are", "There is / there are"),
    gapBank(G3_THERE_IS),
    sortBank(["There is…", "There are…"], G3_IS_OR_ARE, {
      prompt: { it: "Come comincia la frase? There is… o There are…?", en: "There is… or There are…?" },
    }),
    seqBank(G3_THERE_IS_SENTENCES, LISTEN_IT),
  ),
  skill(
    topic("en-time-g3", ["g3"], 5, "🕒", "Che ore sono?", "What time is it?"),
    quizBank(G3_TIME),
    pairBank(G3_TIME_PAIRS),
    seqBank(G3_TIME_SENTENCES, LISTEN_IT),
  ),
  skill(
    topic("en-meals", ["g3"], 6, "🍽️", "I pasti della giornata", "Meals of the day"),
    quizBank(G3_MEALS),
    pairBank(G3_MEAL_PAIRS),
    seqBank(G3_MEAL_SENTENCES, LISTEN_IT),
  ),
  skill(
    topic("en-like-likes", ["g3"], 6, "🍓", "Like / likes", "Like / likes"),
    gapBank(G3_LIKES),
    sortBank(["like", "likes"], G3_LIKE_OR_LIKES, {
      prompt: { it: "Con chi si usa? Like o likes?", en: "Like or likes?" },
    }),
    seqBank(G3_LIKES_SENTENCES, LISTEN_IT),
  ),
  skill(
    topic("en-can", ["g3"], 7, "🏊", "Can / can't", "Can / can't"),
    gapBank(G3_CAN),
    sortBank(["A cat can…", "A cat can't…"], G3_CAT_CAN, {
      prompt: { it: "Che cosa sa fare un gatto? A cat can… o A cat can't…?", en: "What can a cat do?" },
    }),
    seqBank(G3_CAN_SENTENCES, LISTEN_IT),
  ),
  skill(topic("en-sports-hobbies", ["g3"], 7, "⚽", "Sport e passatempi", "Sports and hobbies"), vocabBank(G3_SPORTS), seqBank(G3_SPORT_SENTENCES, LISTEN_IT)),
  skill(
    topic("en-animal-homes", ["g3"], 8, "🌊", "Dove vivono gli animali?", "Where do animals live?"),
    vocabBank(G3_ANIMALS, { spelling: true }),
    sortBank(["sea 🌊", "farm 🚜", "jungle 🌴"], G3_HABITATS, {
      prompt: { it: "Dove vive? Nel mare (sea), in fattoria (farm) o nella giungla (jungle)?", en: "Where does it live?" },
    }),
  ),
  skill(topic("en-town", ["g3"], 9, "🏙️", "I posti della città", "Places in town"), vocabBank(G3_TOWN), seqBank(G3_TOWN_SENTENCES, LISTEN_IT)),
  skill(
    topic("en-question-words-g3", ["g3"], 10, "❓", "What, Where, Who", "What, Where, Who"),
    quizBank(G3_QUESTION_WORDS),
    sortBank(["Who?", "Where?", "What?"], G3_WHO_WHERE_WHAT, {
      prompt: { it: "A quale domanda risponde? Who, Where o What?", en: "Which question does it answer?" },
    }),
    seqBank(G3_QUESTION_SENTENCES, LISTEN_IT),
  ),
];

// =============================================================================================
// QUARTA ELEMENTARE: present simple e continuous, la giornata, l'ora, il mondo intorno
// (da qui le consegne sono in inglese semplice)
// =============================================================================================

const G4_PRESENT_SIMPLE: Gap[] = [
  { s: "She ___ tennis every Saturday.", a: "plays", wrong: ["play", "playing", "is play"] },
  { s: "I ___ to school by bus.", a: "go", wrong: ["goes", "going", "am go"] },
  { s: "My dad ___ in a hospital.", a: "works", wrong: ["work", "working", "is work"] },
  { s: "We ___ lunch at one o'clock.", a: "have", wrong: ["has", "having", "are have"] },
  { s: "Daisy ___ in a basket.", a: "sleeps", wrong: ["sleep", "sleeping", "is sleep"] },
  { s: "They ___ in London.", a: "live", wrong: ["lives", "living", "are live"] },
  { s: "He ___ TV after dinner.", a: "watches", wrong: ["watch", "watchs", "watching"] },
  { s: "My sister ___ to school by bike.", a: "goes", wrong: ["go", "gos", "going"] },
  { s: "Tom ___ English at school.", a: "studies", wrong: ["study", "studys", "studying"] },
  { s: "The baby ___ a lot.", a: "cries", wrong: ["cry", "crys", "crying"] },
  { s: "She ___ her homework after school.", a: "does", wrong: ["do", "dos", "doing"] },
  { s: "My brother ___ two cats.", a: "has", wrong: ["have", "haves", "having"] },
  { s: "The bird ___ over the house.", a: "flies", wrong: ["fly", "flys", "flying"] },
  { s: "Mum ___ the car on Sundays.", a: "washes", wrong: ["wash", "washs", "washing"] },
  { s: "You ___ English very well.", a: "speak", wrong: ["speaks", "speaking", "are speak"] },
  { s: "The shop ___ at nine o'clock.", a: "opens", wrong: ["open", "opening", "openes"] },
  { s: "Cats ___ milk.", a: "like", wrong: ["likes", "liking", "is like"] },
  { s: "My grandparents ___ in the country.", a: "live", wrong: ["lives", "living", "is live"] },
  { s: "Anna ___ the guitar.", a: "plays", wrong: ["play", "plaies", "playing"] },
  { s: "He ___ his teeth every morning.", a: "brushes", wrong: ["brush", "brushs", "brushing"] },
  { s: "School ___ at half past eight.", a: "starts", wrong: ["start", "starting", "startes"] },
  { s: "I ___ up at seven o'clock.", a: "get", wrong: ["gets", "getting", "am get"] },
  { s: "The teacher ___ us a story.", a: "reads", wrong: ["read", "reading", "is read"] },
  { s: "Daisy and I ___ in the park.", a: "play", wrong: ["plays", "playing", "is play"] },
];

const G4_THIRD_PERSON_PAIRS: Pair[] = [
  ["play", "plays"],
  ["go", "goes"],
  ["watch", "watches"],
  ["study", "studies"],
  ["have", "has"],
  ["do", "does"],
  ["fly", "flies"],
  ["wash", "washes"],
  ["eat", "eats"],
  ["read", "reads"],
];

const G4_WHICH_SUBJECT: Sorted[] = [
  ...inBin(0, "play", "go", "watch", "study", "have", "do", "like", "live"),
  ...inBin(1, "plays", "goes", "watches", "studies", "has", "does", "likes", "lives"),
];

const G4_PRESENT_SIMPLE_SENTENCES = sentences(
  "She plays tennis on Mondays.",
  "My dad works in a hospital.",
  "I get up at seven o'clock.",
  "Daisy sleeps in the kitchen.",
  "He watches TV after dinner.",
  "We live in a small town.",
  "My friend studies English.",
  "The shop opens at nine.",
);

const G4_DO_DOES: Gap[] = [
  { s: "___ the children like pizza?", a: "Do", wrong: ["Does", "Are", "Is"] },
  { s: "___ she play tennis?", a: "Does", wrong: ["Do", "Is", "Are"] },
  { s: "___ they live in Rome?", a: "Do", wrong: ["Does", "Are", "Is"] },
  { s: "___ Daisy like bones?", a: "Does", wrong: ["Do", "Is", "Are"] },
  { s: "___ his friends play football?", a: "Do", wrong: ["Does", "Is", "Has"] },
  { s: "___ he go to school by bus?", a: "Does", wrong: ["Do", "Is", "Are"] },
  { s: "I ___ like spiders.", a: "don't", wrong: ["doesn't", "am not", "isn't"] },
  { s: "She ___ like carrots.", a: "doesn't", wrong: ["don't", "isn't", "aren't"] },
  { s: "We ___ go to school on Sundays.", a: "don't", wrong: ["doesn't", "aren't", "isn't"] },
  { s: "My brother ___ play the piano.", a: "doesn't", wrong: ["don't", "isn't", "aren't"] },
  { s: "They ___ watch TV in the morning.", a: "don't", wrong: ["doesn't", "aren't", "isn't"] },
  { s: "Daisy ___ eat vegetables.", a: "doesn't", wrong: ["don't", "isn't", "aren't"] },
  { s: "Does she like tea? Yes, she ___.", a: "does", wrong: ["do", "is", "likes"] },
  { s: "Do they play chess? No, they ___.", a: "don't", wrong: ["doesn't", "aren't", "not"] },
  { s: "Does he live here? No, he ___.", a: "doesn't", wrong: ["don't", "isn't", "not"] },
  { s: "Do cats like fish? Yes, they ___.", a: "do", wrong: ["does", "are", "like"] },
  { s: "Does Tom ___ football?", a: "play", wrong: ["plays", "playing", "to play"] },
  { s: "She doesn't ___ meat.", a: "eat", wrong: ["eats", "eating", "to eat"] },
  { s: "Where ___ she live?", a: "does", wrong: ["do", "is", "are"] },
  { s: "What ___ they eat for breakfast?", a: "do", wrong: ["does", "are", "is"] },
  { s: "What time ___ the film start?", a: "does", wrong: ["do", "is", "are"] },
  { s: "When ___ we have English?", a: "do", wrong: ["does", "are", "is"] },
  { s: "He ___ not like fish.", a: "does", wrong: ["do", "is", "are"] },
  { s: "We ___ not play tennis.", a: "do", wrong: ["does", "are", "is"] },
];

const G4_DO_OR_DOES: Sorted[] = [
  ...inBin(0, "I", "you", "we", "they", "my friends", "the children", "cats", "Tom and Anna"),
  ...inBin(1, "he", "she", "it", "Daisy", "my brother", "the teacher", "the cat", "his sister"),
];

const G4_DO_DOES_SENTENCES = sentences(
  "Does he like pizza?",
  "They don't watch TV.",
  "He doesn't eat meat.",
  "Where does she live?",
  "Do they play the piano?",
  "What does Daisy eat?",
  "We don't have school on Sundays.",
  "Does the shop open at nine?",
);

const G4_ROUTINE: Vocab[] = [
  ["wake up", "⏰", "svegliarsi"],
  ["have a shower", "🚿", "fare la doccia"],
  ["get dressed", "👕", "vestirsi"],
  ["have breakfast", "🥣", "fare colazione"],
  ["go to school", "🏫", "andare a scuola"],
  ["do homework", "📝", "fare i compiti"],
  ["watch TV", "📺", "guardare la TV"],
  ["read a book", "📖", "leggere un libro"],
  ["have dinner", "🍽️", "cenare"],
  ["go to bed", "🛏️", "andare a letto"],
  ["play football", "⚽", "giocare a calcio"],
  ["ride a bike", "🚴", "andare in bici"],
];

const G4_DAY_ORDER: Seq[] = [
  row("wake up", "have breakfast", "go to school"),
  row("get up", "have a shower", "get dressed"),
  row("have breakfast", "have lunch", "have dinner"),
  row("morning", "afternoon", "evening", "night"),
  row("go to school", "come home", "do homework"),
  row("have dinner", "brush my teeth", "go to bed"),
  row("have lunch", "do homework", "have dinner", "go to bed"),
  row("wake up", "get dressed", "go to school", "come home"),
];

const MINUTE_WORDS: Record<number, string> = { 5: "five", 10: "ten", 15: "quarter", 20: "twenty", 25: "twenty-five" };

/** L'ora in parole: "quarter past three", "twenty to nine", "half past six", "five o'clock". */
const clockWords = (h: number, m: number) => {
  if (m === 0) return `${NUMBER_WORDS[h]} o'clock`;
  if (m === 30) return `half past ${NUMBER_WORDS[h]}`;
  return m < 30 ? `${MINUTE_WORDS[m]} past ${NUMBER_WORDS[h]}` : `${MINUTE_WORDS[60 - m]} to ${NUMBER_WORDS[nextHour(h)]}`;
};
const clockDigits = (h: number, m: number) => `${h}:${String(m).padStart(2, "0")}`;
/** I minuti "allo specchio": 3:15 ↔ 3:45, 4:10 ↔ 4:50, l'ora in punto ↔ la mezza. */
const mirror = (m: number) => (m === 0 ? 30 : m === 30 ? 0 : 60 - m);

/** Dall'orario alla frase: i distrattori scambiano past/to oppure sbagliano l'ora. */
const readTime = (h: number, m: number): Q => ({
  q: "What time is it?",
  visual: clockDigits(h, m),
  a: `It's ${clockWords(h, m)}.`,
  wrong: [`It's ${clockWords(h, mirror(m))}.`, `It's ${clockWords(nextHour(h), m)}.`, `It's ${clockWords(prevHour(h), m)}.`],
  say: daisy("What time is it?"),
});

/** Dalla frase all'orario. */
const findTime = (h: number, m: number): Q => ({
  q: "Listen to Daisy. What time is it?",
  visual: `It's ${clockWords(h, m)}.`,
  a: clockDigits(h, m),
  wrong: [clockDigits(nextHour(h), m), clockDigits(h, mirror(m)), clockDigits(nextHour(h), mirror(m))],
  say: daisy(`It's ${clockWords(h, m)}.`),
});

const G4_TIMES: readonly (readonly [h: number, m: number])[] = [
  [3, 15], [7, 15], [9, 15], [12, 15],
  [2, 45], [4, 45], [8, 45], [10, 45],
  [1, 30], [6, 30], [5, 0], [11, 0],
  [4, 10], [8, 20], [6, 5], [10, 25],
  [1, 50], [3, 40], [9, 55], [7, 35],
  [2, 5], [5, 20], [11, 50], [12, 40],
];

const G4_TIME: Q[] = G4_TIMES.flatMap(([h, m]) => [readTime(h, m), findTime(h, m)]);

const G4_TIME_PAIRS: Pair[] = [
  ["1:15", "quarter past one"],
  ["2:45", "quarter to three"],
  ["6:15", "quarter past six"],
  ["9:45", "quarter to ten"],
  ["4:30", "half past four"],
  ["8:00", "eight o'clock"],
  ["5:10", "ten past five"],
  ["7:40", "twenty to eight"],
  ["11:55", "five to twelve"],
  ["10:20", "twenty past ten"],
];

const G4_TIME_SENTENCES = sentences(
  "It's quarter past seven.",
  "The film starts at half past eight.",
  "What time does school start?",
  "The bus leaves at ten to nine.",
  "It's twenty to five.",
  "We have lunch at quarter to one.",
  "Is it six o'clock?",
  "My lesson ends at four o'clock.",
);

const G4_JOBS: Q[] = [
  { q: "Who works in a school and teaches children?", a: "a teacher", wrong: ["a farmer", "a pilot", "a chef"] },
  { q: "Who puts out fires?", a: "a firefighter", wrong: ["a baker", "a dentist", "a singer"] },
  { q: "Who flies planes?", a: "a pilot", wrong: ["a bus driver", "a farmer", "a vet"] },
  { q: "Who cooks food in a restaurant?", a: "a chef", wrong: ["a builder", "a pilot", "a dentist"] },
  { q: "Who looks after sick animals?", a: "a vet", wrong: ["a farmer", "a teacher", "a baker"] },
  { q: "Who looks after people's teeth?", a: "a dentist", wrong: ["a hairdresser", "a builder", "a writer"] },
  { q: "Who works on a farm?", a: "a farmer", wrong: ["a pilot", "a librarian", "an actor"] },
  { q: "Who travels into space?", a: "an astronaut", wrong: ["a bus driver", "a baker", "a vet"] },
  { q: "Who paints pictures?", a: "an artist", wrong: ["a mechanic", "a dentist", "a pilot"] },
  { q: "Who repairs cars?", a: "a mechanic", wrong: ["a hairdresser", "a writer", "a singer"] },
  { q: "Who builds houses?", a: "a builder", wrong: ["a baker", "a teacher", "a vet"] },
  { q: "Who helps sick people in a hospital?", a: "a doctor", wrong: ["a pilot", "a farmer", "a builder"] },
  { q: "Who sings songs on a stage?", a: "a singer", wrong: ["a dentist", "a mechanic", "a farmer"] },
  { q: "Who writes books?", a: "a writer", wrong: ["a builder", "a pilot", "a hairdresser"] },
  { q: "Who drives a bus?", a: "a bus driver", wrong: ["a pilot", "a chef", "an artist"] },
  { q: "Who cuts people's hair?", a: "a hairdresser", wrong: ["a dentist", "a baker", "a mechanic"] },
  { q: "Who makes bread?", a: "a baker", wrong: ["a builder", "a vet", "a writer"] },
  { q: "Who works in a shop?", a: "a shop assistant", wrong: ["a firefighter", "a pilot", "a farmer"] },
  { q: "Who does experiments in a laboratory?", a: "a scientist", wrong: ["a bus driver", "a singer", "a baker"] },
  { q: "Who keeps people safe in the street?", a: "a police officer", wrong: ["a chef", "a writer", "an artist"] },
  { q: "Who takes photos?", a: "a photographer", wrong: ["a dentist", "a farmer", "a mechanic"] },
  { q: "Who works in a library?", a: "a librarian", wrong: ["a chef", "a pilot", "a builder"] },
  { q: "Who acts in films?", a: "an actor", wrong: ["a vet", "a baker", "a mechanic"] },
  { q: "Where does a teacher work?", a: "in a school", wrong: ["in a hospital", "on a farm", "in a kitchen"] },
  { q: "Where does a doctor work?", a: "in a hospital", wrong: ["in a school", "on a farm", "in a library"] },
  { q: "Where does a chef work?", a: "in a kitchen", wrong: ["in a garage", "on a plane", "in a library"] },
  { q: "Where does a farmer work?", a: "on a farm", wrong: ["in a shop", "in a hospital", "in a school"] },
];

const G4_JOB_PAIRS: Pair[] = [
  ["👨‍🏫", "teacher"],
  ["👩‍⚕️", "doctor"],
  ["👩‍🚒", "firefighter"],
  ["👨‍🍳", "chef"],
  ["👩‍✈️", "pilot"],
  ["👩‍🌾", "farmer"],
  ["👩‍🚀", "astronaut"],
  ["👨‍🎨", "artist"],
  ["👩‍🔧", "mechanic"],
  ["👩‍🔬", "scientist"],
  ["👨‍🎤", "singer"],
  ["👮", "police officer"],
];

const G4_JOB_SENTENCES = sentences(
  "My aunt is a firefighter.",
  "He wants to be a pilot.",
  "A vet looks after animals.",
  "She works in a hospital.",
  "What does a baker do?",
  "The chef is in the kitchen.",
  "My uncle is a nurse.",
  "A farmer gets up very early.",
);

const G4_SUBJECTS: Q[] = [
  { q: "In which lesson do children paint and draw?", a: "Art", wrong: ["Maths", "History", "PE"] },
  { q: "In which lesson do children work with numbers?", a: "Maths", wrong: ["Art", "Music", "Geography"] },
  { q: "In which lesson do children learn about plants and animals?", a: "Science", wrong: ["Music", "Maths", "PE"] },
  { q: "In which lesson do children learn about the past?", a: "History", wrong: ["Maths", "PE", "Music"] },
  { q: "In which lesson do children learn about countries, rivers and mountains?", a: "Geography", wrong: ["Maths", "Music", "PE"] },
  { q: "In which lesson do children sing and play instruments?", a: "Music", wrong: ["Science", "History", "Maths"] },
  { q: "In which lesson do children run, jump and play games?", a: "PE", wrong: ["Art", "History", "Maths"] },
  { q: "In which lesson do children use a computer?", a: "IT", wrong: ["PE", "Art", "Music"] },
  { q: "In which lesson do children speak with Daisy?", a: "English", wrong: ["Maths", "PE", "Art"] },
  { q: "What is «Storia» in English?", a: "History", wrong: ["Story", "Geography", "Science"] },
  { q: "What is «Matematica» in English?", a: "Maths", wrong: ["Music", "Art", "Science"] },
  { q: "What is «Scienze» in English?", a: "Science", wrong: ["History", "Geography", "Maths"] },
  { q: "What is «Geografia» in English?", a: "Geography", wrong: ["History", "Science", "Art"] },
  { q: "What is «Educazione fisica» in English?", a: "PE", wrong: ["IT", "Art", "Music"] },
  { q: "What is «Informatica» in English?", a: "IT", wrong: ["PE", "Maths", "Science"] },
  { q: "What is «Arte» in English?", a: "Art", wrong: ["Music", "PE", "History"] },
  { q: "What do children need for Art?", a: "a paintbrush", wrong: ["a football", "a map", "a calculator"] },
  { q: "What do children need for PE?", a: "trainers", wrong: ["a paintbrush", "a map", "a calculator"] },
  { q: "What do children need for Maths?", a: "a calculator", wrong: ["a football", "a paintbrush", "a guitar"] },
  { q: "What do children need for Geography?", a: "a map", wrong: ["a guitar", "a football", "a paintbrush"] },
  { q: "What do children need for Music?", a: "a guitar", wrong: ["a map", "a calculator", "a football"] },
  { q: "What do children need for Science?", a: "a microscope", wrong: ["a guitar", "a football", "a paintbrush"] },
  { q: "What is «break time»?", a: "a short rest between lessons", wrong: ["a very long lesson", "a school subject", "the end of the school year"] },
  { q: "What is a «timetable»?", a: "the list of lessons for the week", wrong: ["a table in the kitchen", "a big clock", "a kind of desk"] },
];

const G4_SUBJECT_PAIRS: Pair[] = [
  ["🧮", "Maths"],
  ["🔬", "Science"],
  ["🗺️", "Geography"],
  ["🏺", "History"],
  ["🎨", "Art"],
  ["🎵", "Music"],
  ["🤸", "PE"],
  ["💻", "IT"],
  ["🇬🇧", "English"],
  ["🇮🇹", "Italian"],
];

const G4_SUBJECT_SENTENCES = sentences(
  "We have Maths on Monday morning.",
  "My favourite subject is Art.",
  "Science is very interesting.",
  "We don't have school on Sundays.",
  "PE is after lunch.",
  "What lesson is next?",
  "Is History her favourite subject?",
  "They study English at school.",
);

const G4_DIRECTIONS: Q[] = [
  ...pictureQuiz("What does the sign say?", [
    ["⬅️", "Turn left.", ["Turn right.", "Go straight on.", "Stop."]],
    ["➡️", "Turn right.", ["Turn left.", "Go straight on.", "Stop."]],
    ["⬆️", "Go straight on.", ["Turn left.", "Turn right.", "Stop."]],
    ["🛑", "Stop.", ["Turn left.", "Turn right.", "Go straight on."]],
  ]),
  { q: "Daisy wants to buy bread. Where does she go?", a: "to the baker's", wrong: ["to the bank", "to the cinema", "to the station"] },
  { q: "Daisy wants to post a letter. Where does she go?", a: "to the post office", wrong: ["to the park", "to the museum", "to the baker's"] },
  { q: "Daisy wants to see a film. Where does she go?", a: "to the cinema", wrong: ["to the bank", "to the library", "to the chemist's"] },
  { q: "Daisy wants to borrow a book. Where does she go?", a: "to the library", wrong: ["to the bank", "to the station", "to the stadium"] },
  { q: "Daisy wants to catch a train. Where does she go?", a: "to the station", wrong: ["to the airport", "to the park", "to the museum"] },
  { q: "Daisy's paw hurts. Where does she go?", a: "to the vet's", wrong: ["to the bank", "to the cinema", "to the baker's"] },
  { q: "Daisy wants to play on the swings. Where does she go?", a: "to the park", wrong: ["to the bank", "to the post office", "to the library"] },
  { q: "Tom needs some medicine. Where does he go?", a: "to the chemist's", wrong: ["to the cinema", "to the toy shop", "to the stadium"] },
  { q: "Daisy wants to see dinosaur bones. Where does she go?", a: "to the museum", wrong: ["to the bank", "to the baker's", "to the station"] },
  { q: "Anna wants to swim. Where does she go?", a: "to the swimming pool", wrong: ["to the library", "to the bank", "to the cinema"] },
  { q: "Tom wants to watch a football match. Where does he go?", a: "to the stadium", wrong: ["to the library", "to the bank", "to the museum"] },
  { q: "Anna wants to fly to London. Where does she go?", a: "to the airport", wrong: ["to the station", "to the bus stop", "to the park"] },
  { q: "Daisy wants a new ball. Where does she go?", a: "to the toy shop", wrong: ["to the bank", "to the chemist's", "to the library"] },
  { q: "«Excuse me, where is the station?» Choose the best answer.", a: "Go straight on, then turn left.", wrong: ["Yes, please.", "It's half past two.", "I'm fine, thanks."] },
  { q: "How do you politely stop a person in the street?", a: "Excuse me!", wrong: ["Good night!", "See you!", "Well done!"] },
  { q: "What is the opposite of «left»?", a: "right", wrong: ["straight", "near", "next"] },
  { q: "What is the opposite of «near»?", a: "far", wrong: ["left", "next", "between"] },
  ...pictureQuiz("Choose the right word.", [
    ["The café is next ___ the bank.", "to", ["of", "at", "on"]],
    ["The shop is in front ___ the station.", "of", ["to", "at", "on"]],
    ["The park is ___ the school and the bank.", "between", ["next", "in front", "straight"]],
    ["The cinema is ___ the left.", "on", ["in", "at", "to"]],
    ["Turn right ___ the traffic lights.", "at", ["in", "of", "between"]],
    ["Go ___ on and then turn left.", "straight", ["near", "next", "front"]],
    ["«Is it far?» «No, it's very ___.»", "near", ["far", "left", "long"]],
  ]),
];

const G4_DIRECTION_PAIRS: Pair[] = [
  ["⬅️", "turn left"],
  ["➡️", "turn right"],
  ["⬆️", "go straight on"],
  ["🛑", "stop"],
  ["🚦", "traffic lights"],
  ["🌉", "bridge"],
  ["🚏", "bus stop"],
  ["🏥", "hospital"],
  ["🏫", "school"],
  ["🚉", "station"],
  ["🗺️", "map"],
];

const G4_DIRECTION_SENTENCES = sentences(
  "Turn left at the traffic lights.",
  "Go straight on, then turn right.",
  "Excuse me, where is the station?",
  "The museum is on the left.",
  "Take the second street on the right.",
  "Is there a chemist's near here?",
  "It's opposite the cinema.",
  "Walk past the supermarket.",
);

const G4_CONTINUOUS: Gap[] = [
  { s: "Daisy ___ running in the park.", a: "is", wrong: ["am", "are", "be"] },
  { s: "I ___ reading a book.", a: "am", wrong: ["is", "are", "be"] },
  { s: "They ___ playing football.", a: "are", wrong: ["is", "am", "be"] },
  { s: "We ___ having lunch.", a: "are", wrong: ["is", "am", "be"] },
  { s: "The baby ___ sleeping.", a: "is", wrong: ["am", "are", "be"] },
  { s: "You ___ doing very well!", a: "are", wrong: ["is", "am", "be"] },
  { s: "She is ___ a sandwich.", a: "eating", wrong: ["eat", "eats", "eated"] },
  { s: "He is ___ in the pool.", a: "swimming", wrong: ["swiming", "swim", "swims"] },
  { s: "They are ___ a letter.", a: "writing", wrong: ["writeing", "write", "writting"] },
  { s: "The dog is ___ fast.", a: "running", wrong: ["runing", "run", "runs"] },
  { s: "We are ___ a cake.", a: "making", wrong: ["makeing", "make", "makes"] },
  { s: "I am ___ on the sofa.", a: "sitting", wrong: ["siting", "sit", "sits"] },
  { s: "She is ___ to music.", a: "listening", wrong: ["listen", "listens", "listenning"] },
  { s: "The children are ___ in the garden.", a: "playing", wrong: ["play", "plays", "plaing"] },
  { s: "We ___ not watching TV.", a: "are", wrong: ["is", "am", "do"] },
  { s: "He ___ not wearing a hat.", a: "is", wrong: ["are", "am", "does"] },
  { s: "I ___ not sleeping.", a: "am", wrong: ["is", "are", "do"] },
  { s: "___ she sleeping?", a: "Is", wrong: ["Are", "Am", "Does"] },
  { s: "___ they doing their homework?", a: "Are", wrong: ["Is", "Am", "Do"] },
  { s: "What ___ Daisy doing?", a: "is", wrong: ["are", "does", "do"] },
  { s: "What ___ the children eating?", a: "are", wrong: ["is", "do", "does"] },
  { s: "Is he reading? Yes, he ___.", a: "is", wrong: ["are", "does", "reads"] },
  { s: "Are they dancing? No, they ___.", a: "aren't", wrong: ["isn't", "don't", "not"] },
  { s: "Look! It ___ snowing.", a: "is", wrong: ["are", "am", "does"] },
];

const G4_ING_PAIRS: Pair[] = [
  ["run", "running"],
  ["swim", "swimming"],
  ["write", "writing"],
  ["dance", "dancing"],
  ["sit", "sitting"],
  ["play", "playing"],
  ["read", "reading"],
  ["make", "making"],
  ["eat", "eating"],
  ["sleep", "sleeping"],
  ["ride", "riding"],
  ["stop", "stopping"],
];

const G4_ING_RULES: Sorted[] = [
  ...inBin(0, "play", "read", "eat", "sleep", "jump", "sing", "cook"),
  ...inBin(1, "run", "swim", "sit", "stop", "clap", "cut", "get"),
  ...inBin(2, "write", "dance", "make", "ride", "smile", "come", "have"),
];

const G4_CONTINUOUS_SENTENCES = sentences(
  "Daisy is playing in the garden.",
  "The children are eating ice cream.",
  "What are they doing?",
  "I am not sleeping.",
  "Is Dad cooking dinner tonight?",
  "She isn't wearing a hat.",
  "We are watching a film.",
  "The birds are singing.",
);

const G4_POSSESSIVES: Gap[] = [
  { s: "I've got a dog. ___ dog is brown.", a: "My", wrong: ["Your", "His", "Her"] },
  { s: "You've got a pen. ___ pen is green.", a: "Your", wrong: ["My", "His", "Our"] },
  { s: "Tom has got a bike. ___ bike is red.", a: "His", wrong: ["Her", "My", "Their"] },
  { s: "Anna has got a cat. ___ cat is white.", a: "Her", wrong: ["His", "Our", "Their"] },
  { s: "We've got a house. ___ house is big.", a: "Our", wrong: ["Their", "My", "Her"] },
  { s: "They've got a car. ___ car is fast.", a: "Their", wrong: ["Our", "His", "Her"] },
  { s: "The dog has got a ball. ___ ball is blue.", a: "Its", wrong: ["It's", "Their", "Our"] },
  { s: "This is Tom. ___ sister is Emma.", a: "His", wrong: ["Her", "Its", "Their"] },
  { s: "This is Lucy. ___ brother is Jack.", a: "Her", wrong: ["His", "Its", "Their"] },
  { s: "Tom and Lucy have got a dog. ___ dog is Rex.", a: "Their", wrong: ["His", "Her", "Its"] },
  { s: "My mum has got a new phone. ___ phone is black.", a: "Her", wrong: ["His", "Their", "Its"] },
  { s: "My dad has got a guitar. ___ guitar is old.", a: "His", wrong: ["Her", "Their", "Its"] },
  { s: "The cats have got a basket. ___ basket is soft.", a: "Their", wrong: ["Its", "His", "Her"] },
  { s: "Daisy and I have got a kite. ___ kite is red.", a: "Our", wrong: ["Their", "Your", "Its"] },
  { s: "The bird has got a nest. ___ nest is in the tree.", a: "Its", wrong: ["It's", "Their", "Our"] },
  { s: "It's ___ ball.", a: "Daisy's", wrong: ["Daisy", "Daisys", "Daisy is"] },
  { s: "This is my ___ car.", a: "dad's", wrong: ["dad", "dads", "dad is"] },
  { s: "The ___ tail is long.", a: "cat's", wrong: ["cat", "cats", "cat is"] },
  { s: "That is ___ school bag.", a: "Anna's", wrong: ["Anna", "Annas", "Anna is"] },
  { s: "My ___ name is Emma.", a: "sister's", wrong: ["sister", "sisters", "sister is"] },
  { s: "The ___ desk is near the window.", a: "teacher's", wrong: ["teacher", "teachers", "teacher is"] },
  { s: "___ bike is this? It's Tom's.", a: "Whose", wrong: ["Who", "Who's", "What is"] },
  { s: "Whose hat is this? It's ___.", a: "Lucy's", wrong: ["Lucy", "Lucys", "of Lucy"] },
  { s: "Whose books are these? They're ___.", a: "Jack's", wrong: ["Jack", "Jacks", "of Jack"] },
];

const G4_POSSESSIVE_PAIRS: Pair[] = [
  ["I", "my"],
  ["you", "your"],
  ["he", "his"],
  ["she", "her"],
  ["it", "its"],
  ["we", "our"],
  ["they", "their"],
  ["Daisy", "Daisy's"],
];

const G4_POSSESSIVE_SENTENCES = sentences(
  "This is Daisy's red ball.",
  "Her brother is ten years old.",
  "Our teacher is very kind.",
  "Their house has got a garden.",
  "Is this Tom's school bag?",
  "His favourite colour is green.",
  "My sister's bike is new.",
  "The dog is in its bed.",
);

const G4_ORDINALS: Q[] = [
  ...pictureQuiz("How do you write it in words?", [
    ["1st", "first", ["oneth", "firsth", "one"]],
    ["2nd", "second", ["twoth", "secondth", "two"]],
    ["3rd", "third", ["threeth", "thirth", "three"]],
    ["4th", "fourth", ["forth", "fourd", "four"]],
    ["5th", "fifth", ["fiveth", "fifeth", "five"]],
    ["8th", "eighth", ["eightth", "eigth", "eight"]],
    ["9th", "ninth", ["nineth", "nint", "nine"]],
    ["12th", "twelfth", ["twelveth", "twelfeth", "twelve"]],
    ["20th", "twentieth", ["twentyth", "twentith", "twenty"]],
    ["21st", "twenty-first", ["twenty-oneth", "twentieth-first", "twenty-one"]],
    ["22nd", "twenty-second", ["twenty-twoth", "twentieth-second", "twenty-two"]],
    ["30th", "thirtieth", ["thirtyth", "thirteenth", "thirty"]],
  ]),
  { q: "What is the first month of the year?", a: "January", wrong: ["December", "March", "February"] },
  { q: "What is the third month of the year?", a: "March", wrong: ["May", "April", "February"] },
  { q: "What is the fifth month of the year?", a: "May", wrong: ["April", "June", "March"] },
  { q: "What is the eighth month of the year?", a: "August", wrong: ["July", "September", "October"] },
  { q: "What is the twelfth month of the year?", a: "December", wrong: ["November", "October", "January"] },
  { q: "How do you say «3rd May»?", a: "the third of May", wrong: ["the three of May", "the thirty of May", "May the three"] },
  { q: "How do you say «1st June»?", a: "the first of June", wrong: ["the one of June", "June the one", "the oneth of June"] },
  { q: "How do you say «22nd April»?", a: "the twenty-second of April", wrong: ["the twenty-two of April", "the twenty-twoth of April", "the second of April"] },
  { q: "How do you write «the second of April»?", a: "2nd April", wrong: ["2th April", "2st April", "2rd April"] },
  { q: "How do you write «the first of June»?", a: "1st June", wrong: ["1th June", "1nd June", "1rd June"] },
  { q: "How do you write «the third of March»?", a: "3rd March", wrong: ["3th March", "3st March", "3nd March"] },
  { q: "New Year's Day is on the ___ of January.", a: "first", wrong: ["one", "last", "second"] },
  { q: "Halloween is on the thirty-___ of October.", a: "first", wrong: ["one", "oneth", "second"] },
  { q: "Which day comes after the ninth?", a: "the tenth", wrong: ["the eighth", "the nineteenth", "the ninetieth"] },
  { q: "Which day comes before the third?", a: "the second", wrong: ["the fourth", "the first", "the thirteenth"] },
  { q: "Daisy's birthday is ___ 5th May.", a: "on", wrong: ["in", "at", "of"] },
  { q: "C is the ___ letter of the alphabet.", a: "third", wrong: ["second", "fourth", "three"] },
  { q: "A is the ___ letter of the alphabet.", a: "first", wrong: ["one", "second", "last"] },
  { q: "Z is the ___ letter of the alphabet.", a: "last", wrong: ["first", "second", "tenth"] },
];

const G4_ORDINAL_PAIRS: Pair[] = [
  ["1st", "first"],
  ["2nd", "second"],
  ["3rd", "third"],
  ["4th", "fourth"],
  ["5th", "fifth"],
  ["8th", "eighth"],
  ["9th", "ninth"],
  ["12th", "twelfth"],
  ["20th", "twentieth"],
  ["21st", "twenty-first"],
];

const G4_ORDINAL_ORDER: Seq[] = [
  row("first", "second", "third", "fourth"),
  row("fifth", "sixth", "seventh", "eighth"),
  row("ninth", "tenth", "eleventh", "twelfth"),
  row("1st", "2nd", "3rd", "4th", "5th"),
  row("tenth", "twentieth", "thirtieth"),
  row("third", "fifth", "seventh", "ninth"),
  row("second", "fourth", "sixth", "eighth", "tenth"),
  row("19th", "20th", "21st", "22nd", "23rd"),
];

const G4_COUNTRIES: Q[] = [
  ...pictureQuiz("Which country is it?", [
    ["🇮🇹", "Italy", ["France", "Spain", "Germany"]],
    ["🇫🇷", "France", ["Spain", "Germany", "Japan"]],
    ["🇪🇸", "Spain", ["Italy", "France", "Greece"]],
    ["🇩🇪", "Germany", ["France", "Spain", "Italy"]],
    ["🇬🇧", "the UK", ["the USA", "France", "Greece"]],
    ["🇺🇸", "the USA", ["the UK", "Brazil", "China"]],
    ["🇯🇵", "Japan", ["China", "Brazil", "Italy"]],
    ["🇨🇳", "China", ["Japan", "Spain", "Brazil"]],
    ["🇧🇷", "Brazil", ["Spain", "Japan", "Greece"]],
    ["🇬🇷", "Greece", ["Italy", "Germany", "China"]],
  ]),
  { q: "Pierre is from France. He is…", a: "French", wrong: ["France", "Spanish", "German"] },
  { q: "Yuki is from Japan. She is…", a: "Japanese", wrong: ["Japan", "Chinese", "Japanish"] },
  { q: "Carlos is from Spain. He is…", a: "Spanish", wrong: ["Spain", "Italian", "Spanese"] },
  { q: "Anna is from Italy. She is…", a: "Italian", wrong: ["Italy", "Italish", "Spanish"] },
  { q: "Hans is from Germany. He is…", a: "German", wrong: ["Germany", "Germanish", "French"] },
  { q: "Li is from China. She is…", a: "Chinese", wrong: ["China", "Japanese", "Chinish"] },
  { q: "Sofia is from Greece. She is…", a: "Greek", wrong: ["Greece", "Greecian", "German"] },
  { q: "Liam is from Ireland. He is…", a: "Irish", wrong: ["Ireland", "Irelandese", "Italian"] },
  { q: "Ana is from Brazil. She is…", a: "Brazilian", wrong: ["Brazil", "Brazilish", "Spanish"] },
  { q: "Emma is from the USA. She is…", a: "American", wrong: ["USA", "Americanese", "English"] },
  { q: "Which country is pizza from?", a: "Italy", wrong: ["Japan", "Germany", "Brazil"] },
  { q: "In France people speak…", a: "French", wrong: ["Spanish", "German", "Italian"] },
  { q: "In Spain people speak…", a: "Spanish", wrong: ["French", "Greek", "German"] },
  { q: "In Brazil people speak…", a: "Portuguese", wrong: ["Brazilian", "Spanish", "French"] },
  { q: "In the USA people speak…", a: "English", wrong: ["American", "Spanish", "French"] },
  { q: "What is the capital of France?", a: "Paris", wrong: ["Rome", "Madrid", "Berlin"] },
  { q: "What is the capital of Italy?", a: "Rome", wrong: ["Paris", "London", "Madrid"] },
  { q: "What is the capital of Spain?", a: "Madrid", wrong: ["Rome", "Berlin", "Paris"] },
  { q: "What is the capital of Germany?", a: "Berlin", wrong: ["London", "Paris", "Madrid"] },
  { q: "What is the capital of the UK?", a: "London", wrong: ["Paris", "Berlin", "Rome"] },
];

const G4_NATIONALITY_PAIRS: Pair[] = [
  ["Italy", "Italian"],
  ["England", "English"],
  ["France", "French"],
  ["Spain", "Spanish"],
  ["Germany", "German"],
  ["China", "Chinese"],
  ["Japan", "Japanese"],
  ["Brazil", "Brazilian"],
  ["Ireland", "Irish"],
  ["Scotland", "Scottish"],
  ["Wales", "Welsh"],
  ["Greece", "Greek"],
];

const G4_COUNTRY_OR_NATIONALITY: Sorted[] = [
  ...inBin(0, "Italy", "France", "Spain", "Germany", "China", "Japan", "Brazil", "Greece", "Ireland"),
  ...inBin(1, "Italian", "French", "Spanish", "German", "Chinese", "Japanese", "Brazilian", "Greek", "Irish"),
];

const G4_COUNTRY_SENTENCES = sentences(
  "She is from Spain.",
  "Where is Yuki from?",
  "Daisy is from England.",
  "Tom's dad is Scottish.",
  "We are learning English.",
  "Is Maria from Brazil?",
  "London is the capital of England.",
  "My friend Kenji is Japanese.",
);

const G4_QUESTION_WORDS: Gap[] = [
  { s: "___ is her name? It's Emma.", a: "What", wrong: ["Who", "Where", "How"] },
  { s: "___ old is he? He's nine.", a: "How", wrong: ["What", "Who", "When"] },
  { s: "___ does she live? In Rome.", a: "Where", wrong: ["What", "When", "Who"] },
  { s: "___ is his birthday? In May.", a: "When", wrong: ["Where", "Who", "How"] },
  { s: "___ is that boy? He's my cousin.", a: "Who", wrong: ["Where", "When", "How"] },
  { s: "___ is Daisy sad? Because it's raining.", a: "Why", wrong: ["What", "Where", "When"] },
  { s: "___ many apples are there? Six.", a: "How", wrong: ["What", "Who", "Which"] },
  { s: "___ much is the kite? Five pounds.", a: "How", wrong: ["What", "Who", "Where"] },
  { s: "___ colour is the bus? It's red.", a: "What", wrong: ["Who", "How", "Where"] },
  { s: "___ bag is this? It's Tom's.", a: "Whose", wrong: ["Who", "Where", "When"] },
  { s: "___ time is it? It's half past two.", a: "What", wrong: ["When", "How", "Who"] },
  { s: "___ do they go to school? By bus.", a: "How", wrong: ["Where", "Who", "What"] },
  { s: "___ does the film start? At six o'clock.", a: "When", wrong: ["Where", "Who", "Why"] },
  { s: "___ is the cat? It's under the bed.", a: "Where", wrong: ["When", "Who", "Why"] },
  { s: "___ is their teacher? Mr Brown.", a: "Who", wrong: ["Where", "When", "Why"] },
  { s: "___ are they late? Because the bus is late.", a: "Why", wrong: ["Who", "What", "Where"] },
  { s: "___ is the party? On Saturday.", a: "When", wrong: ["Who", "Why", "What"] },
  { s: "___ is in the box? A new ball.", a: "What", wrong: ["Where", "When", "Why"] },
  { s: "___ are the children? In the garden.", a: "Where", wrong: ["Who", "What", "Why"] },
  { s: "___ old is Daisy? She's three.", a: "How", wrong: ["What", "Who", "Where"] },
  { s: "___ book is hers, the red one or the blue one?", a: "Which", wrong: ["Who", "Where", "When"] },
  { s: "___ is the weather like? It's sunny.", a: "What", wrong: ["How", "Who", "Where"] },
  { s: "___ does he get up? At seven.", a: "When", wrong: ["Where", "Who", "Why"] },
  { s: "___ pencil is this? It's Anna's.", a: "Whose", wrong: ["Who", "Who's", "Where"] },
];

const G4_QUESTION_PAIRS: Pair[] = [
  ["What", "Che cosa"],
  ["Where", "Dove"],
  ["Who", "Chi"],
  ["When", "Quando"],
  ["Why", "Perché"],
  ["How", "Come"],
  ["How many", "Quanti"],
  ["How old", "Quanti anni"],
  ["Whose", "Di chi"],
  ["Which", "Quale"],
];

const G4_WHEN_WHERE_WHY: Sorted[] = [
  ...inBin(0, "at six o'clock", "on Monday", "in July", "tomorrow", "yesterday", "after lunch"),
  ...inBin(1, "at school", "in the kitchen", "under the table", "in London", "next to the bank", "at home"),
  ...inBin(2, "because it's late", "because I'm tired", "because it's hot", "because she's ill", "because it's fun"),
];

const G4_QUESTION_SENTENCES = sentences(
  "Where does Daisy sleep?",
  "What time does the film start?",
  "Who is her best friend?",
  "Why is the baby crying?",
  "How many books has he got?",
  "When is the school trip?",
  "Whose pencil case is this?",
  "How do they go to school?",
  "Which bag is Tom's?",
);

const G4_FREQUENCY: Q[] = [
  { q: "Which word means «sempre»?", a: "always", wrong: ["never", "often", "sometimes"] },
  { q: "Which word means «mai»?", a: "never", wrong: ["always", "usually", "often"] },
  { q: "Which word means «spesso»?", a: "often", wrong: ["never", "always", "sometimes"] },
  { q: "Which word means «qualche volta»?", a: "sometimes", wrong: ["always", "never", "usually"] },
  { q: "Which word means «di solito»?", a: "usually", wrong: ["never", "sometimes", "always"] },
  { q: "100% of the time. Which word is it?", a: "always", wrong: ["never", "sometimes", "often"] },
  { q: "0% of the time. Which word is it?", a: "never", wrong: ["always", "sometimes", "usually"] },
  { q: "Which sentence is correct?", a: "She always gets up early.", wrong: ["She gets always up early.", "Always she gets up early.", "She gets up always early."] },
  { q: "Which sentence is correct?", a: "He is never late.", wrong: ["He late is never.", "Never he is late.", "He is late never."] },
  { q: "Which sentence is correct?", a: "We often play chess.", wrong: ["We play often chess.", "Often play we chess.", "We often plays chess."] },
  { q: "Which sentence is correct?", a: "They are always happy.", wrong: ["They happy always are.", "Always are they happy.", "They are always happys."] },
  { q: "Which sentence is correct?", a: "I sometimes walk to school.", wrong: ["I walk sometimes to school.", "I sometimes walks to school.", "I walk to sometimes school."] },
  { q: "Which sentence is correct?", a: "Daisy usually sleeps on the sofa.", wrong: ["Daisy sleeps usually on the sofa.", "Daisy usually sleep on the sofa.", "Usually sleeps Daisy on the sofa."] },
  { q: "The sun ___ rises in the east.", a: "always", wrong: ["never", "sometimes"] },
  { q: "Dogs ___ fly.", a: "never", wrong: ["always", "often", "usually"] },
  { q: "Fish ___ live in water.", a: "always", wrong: ["never", "sometimes"] },
  { q: "Cats ___ speak English.", a: "never", wrong: ["always", "often", "usually"] },
  { q: "Tom plays football on Monday, Tuesday, Thursday and Saturday. He ___ plays football.", a: "often", wrong: ["never", "always"] },
  { q: "Anna eats fish only on Fridays. She ___ eats fish.", a: "sometimes", wrong: ["never", "always"] },
  { q: "Jack goes swimming every day. He ___ goes swimming.", a: "always", wrong: ["never", "sometimes"] },
  { q: "Lucy doesn't eat meat. She ___ eats meat.", a: "never", wrong: ["always", "often", "usually"] },
  { q: "How often? «Once a week» means…", a: "one time every week", wrong: ["one time every day", "two times every week", "never"] },
  { q: "How often? «Twice a day» means…", a: "two times every day", wrong: ["two times every week", "one time every day", "every two days"] },
  { q: "How often? «Every day» means…", a: "from Monday to Sunday", wrong: ["only on Monday", "only at the weekend", "never"] },
];

const G4_FREQUENCY_PAIRS: Pair[] = [
  ["always", "sempre"],
  ["usually", "di solito"],
  ["often", "spesso"],
  ["sometimes", "qualche volta"],
  ["never", "mai"],
  ["every day", "ogni giorno"],
  ["once", "una volta"],
  ["twice", "due volte"],
];

const G4_FREQUENCY_SENTENCES: Seq[] = [
  { tokens: ["never", "sometimes", "often", "usually", "always"], prompt: "Put them in order: from 0% to 100%" },
  ...sentences(
    "I always brush my teeth.",
    "She never eats meat.",
    "We often play chess.",
    "He is always happy.",
    "They sometimes go to the cinema.",
    "Daisy usually sleeps on the sofa.",
    "My dad never watches TV.",
    "It is often cold in winter.",
    "Does he always walk to school?",
  ),
];

const G4_SOME_ANY: Gap[] = [
  { s: "There is ___ milk in the fridge.", a: "some", wrong: ["any", "an", "many"] },
  { s: "There isn't ___ bread.", a: "any", wrong: ["some", "an", "many"] },
  { s: "There are ___ apples on the table.", a: "some", wrong: ["any", "a", "an"] },
  { s: "There aren't ___ biscuits in the box.", a: "any", wrong: ["some", "a", "an"] },
  { s: "Are there ___ eggs?", a: "any", wrong: ["a", "an", "much"] },
  { s: "Is there ___ cheese?", a: "any", wrong: ["an", "many", "a"] },
  { s: "I've got ___ sweets in my bag.", a: "some", wrong: ["any", "a", "an"] },
  { s: "We haven't got ___ sugar.", a: "any", wrong: ["some", "an", "many"] },
  { s: "I'd like ___ rice, please.", a: "some", wrong: ["any", "an", "many"] },
  { s: "There is ___ apple on the table.", a: "an", wrong: ["a", "any", "two"] },
  { s: "She's got ___ banana.", a: "a", wrong: ["an", "any", "two"] },
  { s: "He's got ___ orange.", a: "an", wrong: ["a", "any", "two"] },
  { s: "There are ___ pencils in the pencil case.", a: "some", wrong: ["any", "a", "an"] },
  { s: "They haven't got ___ pets.", a: "any", wrong: ["some", "a", "an"] },
  { s: "Daisy wants ___ water.", a: "some", wrong: ["any", "an", "many"] },
  { s: "There isn't ___ juice in the bottle.", a: "any", wrong: ["some", "an", "many"] },
  { s: "We need ___ eggs for the cake.", a: "some", wrong: ["any", "a", "an"] },
  { s: "Is there ___ butter in the fridge?", a: "any", wrong: ["an", "many", "a"] },
  { s: "There are ___ books on the shelf.", a: "some", wrong: ["any", "a", "an"] },
  { s: "Tom hasn't got ___ homework today.", a: "any", wrong: ["some", "an", "many"] },
  { s: "Have they got ___ pets?", a: "any", wrong: ["a", "an", "much"] },
  { s: "Can I have ___ egg, please?", a: "an", wrong: ["a", "any", "much"] },
  { s: "There is ___ tomato in the salad.", a: "a", wrong: ["an", "any", "many"] },
  { s: "There aren't ___ children in the park.", a: "any", wrong: ["some", "a", "an"] },
];

const G4_COUNTABLE: Sorted[] = [
  ...inBin(0, "apple", "egg", "banana", "biscuit", "sandwich", "carrot", "tomato", "orange", "potato", "sweet"),
  ...inBin(1, "milk", "water", "bread", "rice", "cheese", "sugar", "butter", "juice", "pasta", "salt"),
];

const G4_SOME_ANY_SENTENCES = sentences(
  "There is some milk in the fridge.",
  "We haven't got any eggs.",
  "Is there any cheese?",
  "I'd like some water, please.",
  "There aren't any biscuits left.",
  "Daisy has got some new toys.",
  "Are there any apples?",
  "He wants some bread with butter.",
);

const G4_SENTENCES = sentences(
  "My best friend is very funny.",
  "We walk to school every day.",
  "She can play the guitar.",
  "There are two cats in the garden.",
  "What time do they get up?",
  "He doesn't like tomato soup.",
  "I am reading a funny book.",
  "Is there a bank near here?",
  "Our teacher is from Scotland.",
  "Do they have lunch at school?",
  "My brother's bike is very fast.",
  "The children are playing outside.",
  "Where does her grandma live?",
  "It is always cold in January.",
  "Can we play in the garden?",
  "They haven't got any pets.",
  "Tom never eats fish.",
  "How many books has she got?",
  "The museum opens at ten o'clock.",
  "Daisy is sleeping under the table.",
);

const g4Skills: Skill[] = [
  skill(
    topic("en-present-simple", ["g4"], 1, "🔁", "Present simple", "Present simple"),
    gapBank(G4_PRESENT_SIMPLE, CHOOSE_EN),
    pairBank(G4_THIRD_PERSON_PAIRS),
    sortBank(["I/you/we/they", "he/she/it"], G4_WHICH_SUBJECT, { prompt: EN("Which subject goes with the verb?") }),
    seqBank(G4_PRESENT_SIMPLE_SENTENCES, ORDER_EN),
  ),
  skill(
    topic("en-daily-routine", ["g4"], 1, "⏰", "La giornata di Daisy", "Daisy's day"),
    vocabBank(G4_ROUTINE),
    seqBank(G4_DAY_ORDER, EN("Put Daisy's day in order")),
  ),
  skill(
    topic("en-do-does", ["g4"], 2, "❔", "Do / does, don't / doesn't", "Do / does, don't / doesn't"),
    gapBank(G4_DO_DOES, CHOOSE_EN),
    sortBank(["do / don't", "does / doesn't"], G4_DO_OR_DOES, { prompt: EN("Do or does? Put each subject in the right basket.") }),
    seqBank(G4_DO_DOES_SENTENCES, ORDER_EN),
  ),
  skill(
    topic("en-time-g4", ["g4"], 2, "🕓", "L'ora: quarter past e to", "The time: quarter past and to"),
    quizBank(G4_TIME),
    pairBank(G4_TIME_PAIRS),
    seqBank(G4_TIME_SENTENCES, ORDER_EN),
  ),
  skill(
    topic("en-school-subjects", ["g4"], 3, "📚", "Le materie di scuola", "School subjects"),
    quizBank(G4_SUBJECTS),
    pairBank(G4_SUBJECT_PAIRS),
    seqBank(G4_SUBJECT_SENTENCES, ORDER_EN),
  ),
  skill(
    topic("en-frequency", ["g4"], 3, "📊", "Always, often, never", "Always, often, never"),
    quizBank(G4_FREQUENCY),
    pairBank(G4_FREQUENCY_PAIRS),
    seqBank(G4_FREQUENCY_SENTENCES, ORDER_EN),
  ),
  skill(
    topic("en-ordinals-dates", ["g4"], 4, "🥇", "Numeri ordinali e date", "Ordinal numbers and dates"),
    quizBank(G4_ORDINALS),
    pairBank(G4_ORDINAL_PAIRS),
    seqBank(G4_ORDINAL_ORDER, EN("Put them in order")),
  ),
  skill(
    topic("en-jobs", ["g4"], 5, "👩‍🚒", "I mestieri", "Jobs"),
    quizBank(G4_JOBS),
    pairBank(G4_JOB_PAIRS),
    seqBank(G4_JOB_SENTENCES, ORDER_EN),
  ),
  skill(
    topic("en-possessives", ["g4"], 5, "🔑", "My, your, his, her e 's", "My, your, his, her and 's"),
    gapBank(G4_POSSESSIVES, CHOOSE_EN),
    pairBank(G4_POSSESSIVE_PAIRS),
    seqBank(G4_POSSESSIVE_SENTENCES, ORDER_EN),
  ),
  skill(
    topic("en-countries", ["g4"], 6, "🌍", "Paesi e nazionalità", "Countries and nationalities"),
    quizBank(G4_COUNTRIES),
    pairBank(G4_NATIONALITY_PAIRS),
    sortBank(["country", "nationality"], G4_COUNTRY_OR_NATIONALITY, { prompt: EN("Is it a country or a nationality?") }),
    seqBank(G4_COUNTRY_SENTENCES, ORDER_EN),
  ),
  skill(
    topic("en-present-continuous", ["g4"], 7, "🏃", "Present continuous", "Present continuous"),
    gapBank(G4_CONTINUOUS, CHOOSE_EN),
    pairBank(G4_ING_PAIRS),
    sortBank(["+ ing", "double + ing", "no e + ing"], G4_ING_RULES, { prompt: EN("How do you add -ing? Put each verb in the right basket.") }),
    seqBank(G4_CONTINUOUS_SENTENCES, ORDER_EN),
  ),
  skill(
    topic("en-directions", ["g4"], 8, "🧭", "Posti e indicazioni", "Places and directions"),
    quizBank(G4_DIRECTIONS),
    pairBank(G4_DIRECTION_PAIRS),
    seqBank(G4_DIRECTION_SENTENCES, ORDER_EN),
  ),
  skill(
    topic("en-question-words-g4", ["g4"], 8, "❓", "Le parole per domandare", "Question words"),
    gapBank(G4_QUESTION_WORDS, CHOOSE_EN),
    pairBank(G4_QUESTION_PAIRS),
    sortBank(["When?", "Where?", "Why?"], G4_WHEN_WHERE_WHY, { prompt: EN("Which question does it answer?") }),
    seqBank(G4_QUESTION_SENTENCES, ORDER_EN),
  ),
  skill(
    topic("en-some-any", ["g4"], 9, "🍞", "Some, any, a, an", "Some, any, a, an"),
    gapBank(G4_SOME_ANY, CHOOSE_EN),
    sortBank(["countable", "uncountable"], G4_COUNTABLE, { prompt: EN("Can you count it? Countable or uncountable?") }),
    seqBank(G4_SOME_ANY_SENTENCES, ORDER_EN),
  ),
  skill(topic("en-sentences-g4", ["g4"], 10, "🧩", "Frasi da riordinare", "Sentence builder"), seqBank(G4_SENTENCES, ORDER_EN)),
];

// @@NEXT@@
export const englishSkills: Skill[] = [...preSkills, ...g1Skills, ...g2Skills, ...g3Skills, ...g4Skills];
