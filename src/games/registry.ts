import type { Locale } from "@/config/app";
import { gradeIndex, gradeOfLegacyLevel, type Grade } from "@/config/grades";
import { skills } from "./skills";
import type { Ctx, Game, Mechanic, Round, Skill, Subject } from "./types";
import { withSeed } from "./util";

// Catalogo dei giochi: ogni argomento del programma (Skill) × i modi di giocarlo (Mechanic).

const len = (s: string) => [...s].length;

function hash(text: string) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

function can(skill: Skill, m: Mechanic) {
  if (m === "quiz" || m === "balloons" || m === "whack" || m === "frog") return !!skill.choice;
  if (m === "memory" || m === "match") return !!skill.pairs;
  if (m === "builder") return !!skill.sequence;
  if (m === "baskets") return !!skill.sort;
  if (m === "rocket") return !!skill.input;
  return skill.special?.mechanic === m;
}

const modeCache = new Map<string, Mechanic[]>();

/** I modi di giocare un argomento: quelli dichiarati, oppure scelti in automatico guardando il materiale. */
export function modesOf(skill: Skill): Mechanic[] {
  const cached = modeCache.get(skill.id);
  if (cached) return cached;
  let modes: Mechanic[];
  if (skill.modes) {
    modes = skill.modes.filter((m) => can(skill, m));
    if (skill.special && !modes.includes(skill.special.mechanic)) modes.unshift(skill.special.mechanic);
  } else {
    modes = [];
    const h = hash(skill.id);
    const ctx: Ctx = { grade: skill.grades[0], locale: skill.locales?.[0] ?? "it" };
    withSeed(h, () => {
      if (skill.special) modes.push(skill.special.mechanic);
      if (skill.sort) modes.push("baskets");
      if (skill.sequence) modes.push("builder");
      if (skill.pairs) {
        const pairs = skill.pairs(ctx, 6);
        const short = pairs.every((p) => len(p.a) <= 9 && len(p.b) <= 9);
        modes.push(short ? "memory" : "match");
        if (short && h % 2) modes.push("match");
      }
      if (skill.choice) {
        const items = skill.choice(ctx, 8);
        // i giochi d'azione vogliono opzioni corte: le frasi lunghe restano al quiz
        const short = items.every((q) => q.options.every((o) => len(o) <= 12) && len(q.visual ?? "") <= 26);
        if (short) modes.push((["balloons", "whack", "frog"] as const)[h % 3]);
        modes.push("quiz");
      }
      if (skill.input) modes.push("rocket");
    });
  }
  modeCache.set(skill.id, modes);
  return modes;
}

const forChild = (skill: Skill, grade: Grade, locale: Locale) => skill.grades.includes(grade) && (!skill.locales || skill.locales.includes(locale));

/** Argomenti del programma di una classe (in una lingua), nell'ordine dell'anno scolastico. */
export function skillsFor(grade: Grade, locale: Locale, subject?: Subject): Skill[] {
  return skills
    .filter((s) => forChild(s, grade, locale) && (!subject || s.subject === subject))
    .sort((a, b) => a.step - b.step);
}

export const gameId = (skill: Skill, mechanic: Mechanic) => `${skill.id}~${mechanic}`;

export function gamesOf(skill: Skill): Game[] {
  return modesOf(skill).map((mechanic) => ({ id: gameId(skill, mechanic), skill, mechanic }));
}

export function gamesFor(grade: Grade, locale: Locale, subject?: Subject): Game[] {
  return skillsFor(grade, locale, subject).flatMap(gamesOf);
}

// Giochi di prima del programma per classe: le sfide e i risultati già salvati li citano ancora.
const legacy: Record<string, string> = {
  count: "mat-conta~quiz",
  sums: "mat-addizioni~quiz",
  times: "mat-tabelline-miste~balloons",
  letters: "log-intruso~quiz",
  vocabulary: "log-memoria~memory",
  "odd-one": "log-intruso~quiz",
  "colors-shapes": "mat-forme~quiz",
  science: "log-sequenze~quiz",
};

export const isLegacyGameId = (id: string) => id in legacy;

export function gameById(id: string): Game | undefined {
  const [skillId, mechanic] = (legacy[id] ?? id).split("~") as [string, Mechanic | undefined];
  const skill = skills.find((s) => s.id === skillId);
  if (!skill || !mechanic || !modesOf(skill).includes(mechanic)) return undefined;
  return { id: gameId(skill, mechanic), skill, mechanic };
}

/** Classe più vicina in cui l'argomento esiste (per le sfide tra amici di classi diverse). */
export function nearestGrade(skill: Skill, grade: Grade): Grade {
  if (skill.grades.includes(grade)) return grade;
  const i = gradeIndex(grade);
  return [...skill.grades].sort((a, b) => Math.abs(gradeIndex(a) - i) - Math.abs(gradeIndex(b) - i))[0];
}

export const legacyGrade = gradeOfLegacyLevel;

const little = (grade: Grade) => gradeIndex(grade) <= 2;

/** Prepara una partita. Con lo stesso seme due bambini ricevono le stesse prove (sfide tra amici). */
export function buildRound(game: Game, ctx: Ctx, seed?: number | null): Round {
  const { skill, mechanic } = game;
  const g = gradeIndex(ctx.grade);
  return withSeed(seed, (): Round => {
    switch (mechanic) {
      case "quiz":
      case "balloons":
      case "whack":
      case "frog": {
        const items = skill.choice!(ctx, little(ctx.grade) ? 6 : 8);
        return { mechanic, steps: items.length, items };
      }
      case "memory": {
        const pairs = skill.pairs!(ctx, g <= 2 ? 4 : g <= 4 ? 6 : 8);
        return { mechanic, steps: pairs.length, pairs };
      }
      case "match": {
        const pairs = skill.pairs!(ctx, g <= 2 ? 4 : 5).slice(0, 5);
        return { mechanic, steps: pairs.length, pairs };
      }
      case "builder": {
        const items = skill.sequence!(ctx, g <= 3 ? 5 : 6);
        return { mechanic, steps: items.length, items };
      }
      case "baskets": {
        const sort = skill.sort!(ctx, g <= 2 ? 8 : 10);
        return { mechanic, steps: sort.items.length, sort };
      }
      case "rocket": {
        const items = skill.input!(ctx, 8);
        return { mechanic, steps: items.length, items };
      }
      default: {
        const special = skill.special!;
        const sizes: Partial<Record<Mechanic, number>> = { numberline: 8, shop: 5, path: 5, canvas: 3, maker: 3, story: 3, mosaic: 4, dots: 4, melody: 5 };
        const n = sizes[special.mechanic] ?? 6;
        const items = special.make(ctx, n);
        return { mechanic: special.mechanic, steps: items.length, items } as Round;
      }
    }
  });
}

/** Numero di argomenti e di giochi per materia: serve alle schermate e alla landing. */
export function catalogStats(grade: Grade, locale: Locale) {
  const list = skillsFor(grade, locale);
  return { skills: list.length, games: list.reduce((n, s) => n + modesOf(s).length, 0) };
}

export const mechanicIcons: Record<Mechanic, string> = {
  quiz: "❓", balloons: "🎈", whack: "🐹", frog: "🐸", memory: "🃏", match: "🔗", builder: "🧱", baskets: "🧺",
  rocket: "🚀", clock: "🕒", shop: "🛒", abacus: "🧮", pizza: "🍕", numberline: "📏", path: "🧭",
  canvas: "🖌️", mosaic: "🟦", mixer: "🎨", melody: "🎵", dots: "✏️", maker: "👾", story: "🎲",
};

const allSubjects: Subject[] = ["math", "italian", "english", "science", "world", "art", "logic"];

/**
 * "Oggi per te": un gioco per materia, a rotazione. Nessuna serie da mantenere e nessun premio per
 * tornare ogni giorno: è solo un suggerimento che cambia, partendo dagli argomenti meno giocati.
 */
export function dailyPicks(grade: Grade, locale: Locale, played: Map<string, number>, day: number, count = 4): Game[] {
  const order = allSubjects.map((_, i) => allSubjects[(i + day) % allSubjects.length]);
  const picks: Game[] = [];
  for (const subject of order) {
    const list = skillsFor(grade, locale, subject);
    if (!list.length) continue;
    const least = Math.min(...list.map((s) => played.get(s.id) ?? 0));
    const fresh = list.filter((s) => (played.get(s.id) ?? 0) === least);
    const skill = fresh[day % fresh.length];
    const modes = modesOf(skill);
    picks.push({ id: gameId(skill, modes[day % modes.length]), skill, mechanic: modes[day % modes.length] });
    if (picks.length === count) break;
  }
  return picks;
}

/** Giochi proposti per le sfide tra amici: pochi per materia, presi lungo tutto il programma. */
export function challengeGames(grade: Grade, locale: Locale, perSubject = 4): Game[] {
  return allSubjects.flatMap((subject) => {
    const list = skillsFor(grade, locale, subject);
    const every = Math.max(1, Math.floor(list.length / perSubject));
    return list.filter((_, i) => i % every === 0).slice(0, perSubject).map((skill) => gamesOf(skill)[0]);
  });
}
