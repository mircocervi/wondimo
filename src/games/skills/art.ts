import { gradeIndex, grades, type Grade } from "@/config/grades";
import { diceOrder, dotFigures, EMPTY_TILE, melodyPads, mixes, pixelColors, pixelFigures, storyDice, storyOpenings } from "../art-data";
import type { CanvasItem, Ctx, DotsItem, MakerItem, MelodyItem, MixerItem, MosaicItem, Skill, StoryItem } from "../types";
import { pick, rand, random, shuffle } from "../util";
import { sample, skill } from "./helpers";
import { artKnowledgeSkills } from "./art-knowledge";

// ARTE E CREATIVITÀ — l'atelier di Iris 🦎
// Qui si crea: disegno, mandala, timbri, mosaico, colori, musica, personaggi, storie.
// Nei giochi liberi non ci sono risposte sbagliate: la stella premia l'aver creato qualcosa.
// I disegni restano sul dispositivo; le storie si raccontano a voce a chi è vicino (niente microfono).

const gi = (ctx: Ctx) => gradeIndex(ctx.grade);
const span = (a: Grade, b: Grade = "m3") => grades.slice(gradeIndex(a), gradeIndex(b) + 1);
const L = (ctx: Ctx, it: string, en: string) => (ctx.locale === "it" ? it : en);

// --- Disegno ------------------------------------------------------------------------------------------

const ideas = {
  little: {
    it: ["Disegna un sole grande grande", "Disegna tante palline colorate", "Disegna un fiore", "Disegna la pioggia", "Disegna un gatto", "Disegna una casetta", "Disegna un pesciolino", "Disegna quello che vuoi tu!"],
    en: ["Draw a great big sun", "Draw lots of coloured dots", "Draw a flower", "Draw the rain", "Draw a cat", "Draw a little house", "Draw a little fish", "Draw anything you like!"],
  },
  big: {
    it: [
      "Disegna un drago che mangia il gelato", "Disegna una casa sull'albero", "Disegna un animale che non esiste", "Disegna il fondo del mare",
      "Disegna un razzo che va sulla Luna", "Disegna un giardino pieno di fiori", "Disegna un robot gentile", "Disegna l'arcobaleno dopo la pioggia",
      "Disegna un castello", "Disegna una torta enorme", "Disegna un mostro buffo", "Disegna un pianeta nuovo", "Disegna un pesce con le ali",
      "Disegna una città del futuro", "Disegna una macchina che vola", "Disegna quello che vuoi tu!",
    ],
    en: [
      "Draw a dragon eating ice cream", "Draw a tree house", "Draw an animal that doesn't exist", "Draw the bottom of the sea",
      "Draw a rocket going to the Moon", "Draw a garden full of flowers", "Draw a kind robot", "Draw the rainbow after the rain",
      "Draw a castle", "Draw an enormous cake", "Draw a funny monster", "Draw a new planet", "Draw a fish with wings",
      "Draw a city of the future", "Draw a flying car", "Draw anything you like!",
    ],
  },
};

const disegno = skill(
  { id: "art-disegno", subject: "art", grades: span("pre3"), icon: "🖌️", title: { it: "Disegno libero", en: "Free drawing" }, step: 1 },
  { special: { mechanic: "canvas", make: (ctx, n) => sample(ideas[gi(ctx) <= 2 ? "little" : "big"][ctx.locale], n).map((prompt): CanvasItem => ({ mode: "free", prompt })) } },
);

const mandalaIdeas = {
  it: ["Crea un mandala con tre colori", "Crea un fiocco di neve", "Crea un fiore gigante", "Crea un sole che splende", "Crea una stella magica", "Crea una ruota colorata", "Crea un mandala con l'arcobaleno"],
  en: ["Make a mandala with three colours", "Make a snowflake", "Make a giant flower", "Make a shining sun", "Make a magic star", "Make a colourful wheel", "Make a rainbow mandala"],
};

const mandala = skill(
  { id: "art-mandala", subject: "art", grades: span("pre5"), icon: "🌸", title: { it: "Il mandala", en: "Mandala" }, step: 3 },
  { special: { mechanic: "canvas", make: (ctx, n) => sample(mandalaIdeas[ctx.locale], n).map((prompt): CanvasItem => ({ mode: "mandala", prompt })) } },
);

const scenes: { it: string; en: string; paper: string; stamps: string[] }[] = [
  { it: "Crea il fondo del mare", en: "Make an underwater scene", paper: "#cfeeff", stamps: ["🐟", "🐠", "🐙", "🦀", "🐬", "🐳", "🐚", "⛵"] },
  { it: "Crea una fattoria", en: "Make a farm", paper: "#e3f5cf", stamps: ["🐄", "🐖", "🐓", "🐑", "🚜", "🌻", "🏡", "🌳"] },
  { it: "Crea lo spazio", en: "Make outer space", paper: "#2b2a4c", stamps: ["🚀", "🪐", "⭐", "🌙", "👽", "☄️", "🛸", "🌍"] },
  { it: "Crea un giardino", en: "Make a garden", paper: "#fff3cf", stamps: ["🌷", "🌳", "🦋", "🐝", "🐞", "☀️", "🌈", "🐌"] },
  { it: "Crea una festa", en: "Make a party", paper: "#ffe3ef", stamps: ["🎈", "🎂", "🎁", "🎉", "🍭", "🧁", "🎵", "⭐"] },
];

const timbri = skill(
  { id: "art-timbri", subject: "art", grades: span("pre3", "g2"), icon: "⭐", title: { it: "I timbri", en: "Stamps" }, step: 2 },
  { special: { mechanic: "canvas", make: (ctx, n) => sample(scenes, n).map((s): CanvasItem => ({ mode: "stamps", prompt: s[ctx.locale], stamps: s.stamps, paper: s.paper })) } },
);

// --- Mosaico, pixel art, simmetria ----------------------------------------------------------------------

const tileColors = ["#e5484d", "#ffcf4a", "#3b6fe0", "#2bb673", "#ff8a1f", "#8e44c9", "#ff9ec4"];

function pattern(ctx: Ctx): MosaicItem {
  const g = gi(ctx);
  const size = g <= 2 ? 3 : g === 3 ? 4 : 5;
  const colors = shuffle(tileColors).slice(0, g <= 3 ? 2 : 3);
  const palette = [EMPTY_TILE, ...colors];
  const kind = pick(g <= 2 ? ["rows", "cols", "checker"] : ["rows", "cols", "checker", "frame", "diagonal", "cross"]);
  const k = colors.length;
  const target = Array.from({ length: size * size }, (_, i) => {
    const x = i % size, y = Math.floor(i / size);
    if (kind === "rows") return 1 + (y % k);
    if (kind === "cols") return 1 + (x % k);
    if (kind === "checker") return 1 + ((x + y) % 2);
    if (kind === "frame") return x === 0 || y === 0 || x === size - 1 || y === size - 1 ? 1 : 2;
    if (kind === "diagonal") return 1 + ((x + y) % k);
    return x === Math.floor(size / 2) || y === Math.floor(size / 2) ? 1 : 2;
  });
  return { prompt: L(ctx, "Copia il mosaico", "Copy the mosaic"), size, palette, target };
}

const mosaico = skill(
  { id: "art-mosaico", subject: "art", grades: span("pre5", "g3"), icon: "🟦", title: { it: "Il mosaico", en: "Mosaic" }, step: 4 },
  { special: { mechanic: "mosaic", make: (ctx, n) => Array.from({ length: n }, () => pattern(ctx)) } },
);

function figure(ctx: Ctx, f: (typeof pixelFigures)[number]): MosaicItem {
  const letters = [...new Set(f.rows.join("").replaceAll(".", ""))];
  const palette = [EMPTY_TILE, ...letters.map((l) => pixelColors[l])];
  return {
    prompt: L(ctx, `Colora i quadretti: è ${f.it}!`, `Colour the squares: it's ${f.en}!`),
    size: f.rows.length,
    palette,
    target: [...f.rows.join("")].map((ch) => (ch === "." ? 0 : letters.indexOf(ch) + 1)),
  };
}

const pixel = skill(
  { id: "art-pixel", subject: "art", grades: span("g1"), icon: "👾", title: { it: "Pixel art", en: "Pixel art" }, step: 6 },
  { special: { mechanic: "mosaic", make: (ctx, n) => sample(pixelFigures.filter((f) => (gi(ctx) <= 4 ? f.rows.length === 6 : f.rows.length === 8)), n).map((f) => figure(ctx, f)) } },
);

function mirrored(ctx: Ctx): MosaicItem {
  const size = gi(ctx) <= 4 ? 6 : 8;
  const half = size / 2;
  const colors = shuffle(tileColors).slice(0, gi(ctx) <= 4 ? 2 : 3);
  for (;;) {
    const left = Array.from({ length: size * half }, () => (random() < 0.5 ? 0 : rand(1, colors.length)));
    if (left.filter(Boolean).length < size) continue;
    const target = Array.from({ length: size * size }, (_, i) => {
      const x = i % size, y = Math.floor(i / size);
      return left[y * half + (x < half ? x : size - 1 - x)];
    });
    const given = target.map((c, i) => (i % size < half ? c : 0));
    return { prompt: L(ctx, "Completa la figura allo specchio", "Finish the mirror picture"), size, palette: [EMPTY_TILE, ...colors], target, given };
  }
}

const simmetria = skill(
  { id: "art-simmetria", subject: "art", grades: span("g1", "m1"), icon: "🦋", title: { it: "Allo specchio", en: "Mirror, mirror" }, step: 7 },
  { special: { mechanic: "mosaic", make: (ctx, n) => Array.from({ length: n }, () => mirrored(ctx)) } },
);

// --- Colori ------------------------------------------------------------------------------------------------

const mescola = skill(
  { id: "art-mescola", subject: "art", grades: span("pre4", "g4"), icon: "🎨", title: { it: "Mescola i colori", en: "Mix the colours" }, step: 2 },
  {
    special: {
      mechanic: "mixer",
      make: (ctx, n) => {
        const level = gi(ctx) <= 2 ? 0 : gi(ctx) <= 3 ? 1 : 2;
        const pots = level === 0 ? ["red", "yellow", "blue"] : ["red", "yellow", "blue", "white", "black"];
        return sample(mixes.filter((m) => m.level <= level), n).map((m): MixerItem => ({ name: m[ctx.locale], color: m.hex, recipe: m.recipe, pots }));
      },
    },
  },
);

// --- Musica ---------------------------------------------------------------------------------------------------

const melodia = skill(
  { id: "mus-melodia", subject: "art", grades: span("pre4"), icon: "🎵", title: { it: "Ripeti la melodia", en: "Repeat the tune" }, step: 3 },
  {
    special: {
      mechanic: "melody",
      make: (ctx, n) => {
        const g = gi(ctx);
        const pads = g <= 2 ? [0, 2, 4] : melodyPads;
        const base = g <= 2 ? 2 : g <= 4 ? 3 : 4;
        // ogni melodia è un po' più lunga della precedente
        return Array.from({ length: n }, (_, i): MelodyItem => ({ mode: "repeat", notes: Array.from({ length: base + Math.floor(i / 2) }, () => pick(pads)) }));
      },
    },
  },
);

const tunes = {
  it: ["Suona una musica allegra", "Suona una ninna nanna lenta lenta", "Suona la pioggia che cade", "Suona i passi di un gigante", "Suona un uccellino che canta", "Suona una scala che sale e che scende", "Inventa una canzone tutta tua"],
  en: ["Play a happy tune", "Play a slow, slow lullaby", "Play the falling rain", "Play a giant's footsteps", "Play a singing bird", "Play a scale going up and down", "Make up a song of your own"],
};

const pianola = skill(
  { id: "mus-pianola", subject: "art", grades: span("pre3", "g5"), icon: "🎹", title: { it: "La pianola", en: "The keyboard" }, step: 1 },
  { special: { mechanic: "melody", make: (ctx, n) => sample(tunes[ctx.locale], n).map((prompt): MelodyItem => ({ mode: "free", prompt })) } },
);

// --- Puntini, personaggi, storie ---------------------------------------------------------------------------------

const puntini = skill(
  { id: "art-puntini", subject: "art", grades: span("pre4", "g3"), icon: "✏️", title: { it: "Unisci i puntini", en: "Join the dots" }, step: 5 },
  {
    special: {
      mechanic: "dots",
      make: (ctx, n) => {
        const g = gi(ctx);
        const max = g <= 1 ? 5 : g === 2 ? 7 : g === 3 ? 10 : 11;
        const by = g <= 3 ? [1] : g === 4 ? [1, 2, 5, 10] : [2, 3, 5, 10];
        return sample(dotFigures.filter((f) => f.points.length <= max), n).map((f): DotsItem => ({ name: f[ctx.locale], emoji: f.emoji, points: f.points, by: pick(by) }));
      },
    },
  },
);

const characters = {
  it: ["Crea un mostro simpatico", "Crea un mostro con tre occhi", "Crea un alieno gentile", "Crea il personaggio più buffo che puoi", "Crea un mostro elegante col cappello", "Crea un mostriciattolo arrabbiato", "Crea un personaggio per una fiaba", "Crea un mostro che fa ridere"],
  en: ["Make a friendly monster", "Make a monster with three eyes", "Make a kind alien", "Make the funniest character you can", "Make a smart monster with a hat", "Make a grumpy little monster", "Make a character for a fairy tale", "Make a monster that makes people laugh"],
};

const personaggi = skill(
  { id: "art-personaggi", subject: "art", grades: span("pre3", "g5"), icon: "👾", title: { it: "Crea il personaggio", en: "Make a character" }, step: 4 },
  { special: { mechanic: "maker", make: (ctx, n) => sample(characters[ctx.locale], n).map((prompt): MakerItem => ({ prompt })) } },
);

const storie = skill(
  { id: "art-storie", subject: "art", grades: span("pre4", "m1"), icon: "🎲", title: { it: "I dadi delle storie", en: "Story dice" }, step: 8 },
  {
    special: {
      mechanic: "story",
      make: (ctx, n) => {
        const count = gi(ctx) <= 3 ? 3 : gi(ctx) <= 5 ? 4 : 5;
        return sample(storyOpenings[ctx.locale], n).map((opening): StoryItem => ({ opening, dice: diceOrder.slice(0, count).map((k) => pick(storyDice[k])) }));
      },
    },
  },
);

export const artSkills: Skill[] = [disegno, pianola, timbri, mescola, mandala, melodia, mosaico, personaggi, puntini, pixel, simmetria, storie, ...artKnowledgeSkills];
