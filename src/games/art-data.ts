// Dati condivisi tra gli argomenti di arte e i giochi che li disegnano (nessuna logica di gioco qui).

export type Pot = "red" | "yellow" | "blue" | "white" | "black";

export const pots: Record<Pot, { it: string; en: string; hex: string }> = {
  red: { it: "rosso", en: "red", hex: "#e5484d" },
  yellow: { it: "giallo", en: "yellow", hex: "#ffcf4a" },
  blue: { it: "blu", en: "blue", hex: "#3b6fe0" },
  white: { it: "bianco", en: "white", hex: "#ffffff" },
  black: { it: "nero", en: "black", hex: "#2b2a4c" },
};

/** Ricette dei colori: i barattoli (in ordine alfabetico) e il colore che ne esce. `level` = da quale difficoltà compare. */
export const mixes: { recipe: Pot[]; it: string; en: string; hex: string; level: number }[] = [
  { recipe: ["red", "yellow"], it: "arancione", en: "orange", hex: "#ff8a1f", level: 0 },
  { recipe: ["blue", "yellow"], it: "verde", en: "green", hex: "#2bb673", level: 0 },
  { recipe: ["blue", "red"], it: "viola", en: "purple", hex: "#8e44c9", level: 0 },
  { recipe: ["red", "white"], it: "rosa", en: "pink", hex: "#ff9ec4", level: 1 },
  { recipe: ["blue", "white"], it: "azzurro", en: "light blue", hex: "#8fd0f2", level: 1 },
  { recipe: ["black", "white"], it: "grigio", en: "grey", hex: "#9aa0a6", level: 1 },
  { recipe: ["blue", "red", "yellow"], it: "marrone", en: "brown", hex: "#8a5a3c", level: 2 },
  { recipe: ["black", "red"], it: "rosso scuro", en: "dark red", hex: "#8b1e2d", level: 2 },
  { recipe: ["black", "blue"], it: "blu scuro", en: "dark blue", hex: "#1f2a6b", level: 2 },
  { recipe: ["blue", "white", "yellow"], it: "verde chiaro", en: "light green", hex: "#9be3b4", level: 2 },
];

export const recipeKey = (keys: readonly string[]) => [...keys].sort().join("+");

/** Il colore che esce mescolando questi barattoli, oppure null se non è una ricetta nota (viene un "pasticcio"). */
export function mixOf(keys: readonly string[]) {
  if (keys.length === 1) return pots[keys[0] as Pot]?.hex ?? null;
  return mixes.find((m) => recipeKey(m.recipe) === recipeKey(keys))?.hex ?? null;
}

// --- Dadi delle storie -------------------------------------------------------------------------------
export const storyDice = {
  who: ["🐉", "🦊", "🐸", "🧙", "👸", "🤖", "🐻", "🦄", "🐧", "🧚", "🐵", "🦖", "🐙", "🦉"],
  where: ["🏰", "🌋", "🏝️", "🚀", "🌲", "🏠", "🎪", "🌊", "🏔️", "🌙", "🏜️", "🚂"],
  what: ["🗝️", "🎈", "🍰", "📦", "🗺️", "🎁", "☂️", "🔦", "👑", "🎸", "📚", "🧲", "🔔", "🪁"],
  twist: ["⛈️", "🌈", "❄️", "🌪️", "☀️", "🌟", "💤", "🎉", "🔥", "🍀"],
  extra: ["🐢", "🐝", "🦋", "🐳", "🦁", "🐭", "🦜", "🐌", "🦀", "🐿️"],
} as const;

/** L'ordine dei dadi: i primi tre per i piccoli, poi se ne aggiungono. */
export const diceOrder = ["who", "where", "what", "twist", "extra"] as const;

export const storyOpenings = {
  it: ["C'era una volta…", "In un posto lontano lontano…", "Un bel giorno, all'improvviso…", "Tanto tempo fa…", "Una notte di luna piena…", "Nessuno ci crederà, ma…"],
  en: ["Once upon a time…", "In a land far, far away…", "One fine day, all of a sudden…", "A long time ago…", "One night, under a full moon…", "Nobody will believe it, but…"],
};

// --- Unisci i puntini: figure su un foglio 100×100, punti in senso orario ---------------------------------
export const dotFigures: { it: string; en: string; emoji: string; points: [number, number][] }[] = [
  { it: "un aquilone", en: "a kite", emoji: "🪁", points: [[50, 6], [86, 40], [50, 94], [14, 40]] },
  { it: "una montagna", en: "a mountain", emoji: "🏔️", points: [[5, 90], [35, 30], [50, 55], [70, 14], [95, 90]] },
  { it: "un diamante", en: "a diamond", emoji: "💎", points: [[30, 14], [70, 14], [92, 40], [50, 92], [8, 40]] },
  { it: "una casa", en: "a house", emoji: "🏠", points: [[20, 92], [20, 48], [50, 16], [80, 48], [80, 92]] },
  { it: "una corona", en: "a crown", emoji: "👑", points: [[10, 85], [10, 30], [30, 55], [50, 18], [70, 55], [90, 30], [90, 85]] },
  { it: "una freccia", en: "an arrow", emoji: "➡️", points: [[5, 40], [55, 40], [55, 18], [95, 50], [55, 82], [55, 60], [5, 60]] },
  { it: "una barca", en: "a boat", emoji: "⛵", points: [[8, 60], [48, 60], [48, 10], [86, 54], [54, 54], [54, 60], [92, 60], [76, 88], [24, 88]] },
  { it: "un pesce", en: "a fish", emoji: "🐟", points: [[8, 50], [30, 28], [58, 26], [76, 44], [94, 26], [94, 74], [76, 56], [58, 74], [30, 72]] },
  { it: "un fungo", en: "a mushroom", emoji: "🍄", points: [[38, 92], [38, 58], [10, 58], [18, 30], [50, 10], [82, 30], [90, 58], [62, 58], [62, 92]] },
  { it: "una stella", en: "a star", emoji: "⭐", points: [[50, 5], [61, 38], [95, 38], [67, 58], [78, 92], [50, 72], [22, 92], [33, 58], [5, 38], [39, 38]] },
  { it: "un cuore", en: "a heart", emoji: "❤️", points: [[50, 90], [18, 58], [8, 38], [14, 20], [30, 12], [50, 26], [70, 12], [86, 20], [92, 38], [82, 58]] },
  { it: "un razzo", en: "a rocket", emoji: "🚀", points: [[50, 5], [68, 30], [68, 68], [85, 90], [62, 82], [50, 92], [38, 82], [15, 90], [32, 68], [32, 30]] },
  { it: "un albero", en: "a tree", emoji: "🌲", points: [[42, 95], [42, 70], [15, 70], [32, 48], [22, 48], [50, 10], [78, 48], [68, 48], [85, 70], [58, 70], [58, 95]] },
];

// --- Pixel art: ogni lettera è un colore, il punto è una tessera vuota -----------------------------------------
export const pixelColors: Record<string, string> = {
  r: "#e5484d", o: "#ff8a1f", y: "#ffcf4a", g: "#2bb673", b: "#3b6fe0", p: "#8e44c9", k: "#ff9ec4", n: "#8a5a3c", d: "#2b2a4c", a: "#8fd0f2",
};
export const EMPTY_TILE = "#f4efe6";

export const pixelFigures: { it: string; en: string; rows: string[] }[] = [
  // 6×6: per chi comincia
  { it: "un cuore", en: "a heart", rows: [".r..r.", "rrrrrr", "rrrrrr", ".rrrr.", "..rr..", "......"] },
  { it: "un albero", en: "a tree", rows: ["..gg..", ".gggg.", "gggggg", ".gggg.", "..nn..", "..nn.."] },
  { it: "una casa", en: "a house", rows: ["..rr..", ".rrrr.", "rrrrrr", ".yyyy.", ".ybby.", ".ybby."] },
  { it: "una barca", en: "a boat", rows: ["..d...", "..dr..", "..drr.", "nnnnnn", ".nnnn.", "aaaaaa"] },
  { it: "un fiore", en: "a flower", rows: ["..kk..", ".kyyk.", ".kyyk.", "..kk..", "..g...", ".ggg.."] },
  { it: "un pesce", en: "a fish", rows: ["......", ".oo..o", "oooooo", "odoooo", ".oo..o", "aaaaaa"] },
  // 8×8
  { it: "un cuore", en: "a heart", rows: [".rr..rr.", "rrrrrrrr", "rrrrrrrr", "rrrrrrrr", ".rrrrrr.", "..rrrr..", "...rr...", "........"] },
  { it: "un albero", en: "a tree", rows: ["...gg...", "..gggg..", ".gggggg.", "gggggggg", ".gggggg.", "...nn...", "...nn...", "..nnnn.."] },
  { it: "una casa", en: "a house", rows: ["...rr...", "..rrrr..", ".rrrrrr.", "rrrrrrrr", ".yyyyyy.", ".ybbynn.", ".ybbynn.", ".yyyynn."] },
  { it: "un sole", en: "a sun", rows: ["y..yy..y", ".y.yy.y.", "..yyyy..", "yyyyyyyy", "yyyyyyyy", "..yyyy..", ".y.yy.y.", "y..yy..y"] },
  { it: "una mela", en: "an apple", rows: ["....n...", "...ng...", ".rr.rr..", "rrrrrrr.", "rrrrrrr.", "rrrrrrr.", ".rrrrr..", "..r.r..."] },
  { it: "un fungo", en: "a mushroom", rows: ["..rrrr..", ".ryrryr.", "rrrrrrrr", "rrryyrrr", "..nnnn..", "..nnnn..", "..nnnn..", ".gggggg."] },
  { it: "un razzo", en: "a rocket", rows: ["...rr...", "..rrrr..", "..aaaa..", "..abba..", "..aaaa..", ".raaaar.", ".r.oo.r.", "...yy..."] },
  { it: "una farfalla", en: "a butterfly", rows: ["pp....pp", "ppp..ppp", "pkpddpkp", "ppkddkpp", "ppkddkpp", "pkpddpkp", "ppp..ppp", "pp....pp"] },
  { it: "una stella", en: "a star", rows: ["...yy...", "...yy...", "yyyyyyyy", ".yyyyyy.", "..yyyy..", ".yyyyyy.", ".yy..yy.", "yy....yy"] },
  { it: "un arcobaleno", en: "a rainbow", rows: ["..rrrr..", ".roooor.", "rooyyoor", "royggyor", "roy..yor", "roy..yor", "........", "........"] },
  { it: "un gatto", en: "a cat", rows: ["o......o", "oo....oo", "oooooooo", "odoooodo", "oooooooo", "oookkooo", ".oooooo.", "..oooo.."] },
  { it: "un pulcino", en: "a chick", rows: ["..yyy...", ".yydyy..", ".yyyyoo.", "..yyy...", ".yyyyyy.", "yyyyyyyy", ".yyyyyy.", "..o..o.."] },
  { it: "un pesce", en: "a fish", rows: ["........", "..ooo..o", ".ooooooo", "oodooooo", ".ooooooo", "..ooo..o", "........", "aaaaaaaa"] },
];

// --- Pianola: scala di DO -------------------------------------------------------------------------------------
export const scale = [
  { it: "DO", hz: 261.63, color: "#e5484d" },
  { it: "RE", hz: 293.66, color: "#ff8a1f" },
  { it: "MI", hz: 329.63, color: "#ffcf4a" },
  { it: "FA", hz: 349.23, color: "#2bb673" },
  { it: "SOL", hz: 392.0, color: "#4ab3f4" },
  { it: "LA", hz: 440.0, color: "#5b4bdb" },
  { it: "SI", hz: 493.88, color: "#b58bff" },
  { it: "DO", hz: 523.25, color: "#ff9ec4" },
];
/** Tasti del gioco "ripeti la melodia": DO RE MI SOL LA (suonano bene in qualunque ordine). */
export const melodyPads = [0, 1, 2, 4, 5];
