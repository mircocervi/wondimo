import { describe, expect, it } from "vitest";
import { grades } from "@/config/grades";
import { buildRound, gameById, gamesFor, isLegacyGameId, modesOf, catalogStats } from "./registry";
import { skills } from "./skills";
import { subjects } from "./types";

describe("catalogo dei giochi", () => {
  it("ogni argomento ha almeno un modo di giocare", () => {
    for (const s of skills) expect(modesOf(s).length, s.id).toBeGreaterThan(0);
  });

  it("ogni gioco di ogni classe prepara una partita valida", () => {
    for (const grade of grades) {
      for (const game of gamesFor(grade, "it")) {
        const round = buildRound(game, { grade, locale: "it" }, 7);
        expect(round.steps, `${game.id} ${grade}`).toBeGreaterThanOrEqual(3);
        expect(gameById(game.id)?.id, game.id).toBe(game.id);
      }
    }
  });

  it("lo stesso seme dà le stesse prove (sfide tra amici)", () => {
    for (const game of gamesFor("g2", "it")) {
      const ctx = { grade: "g2", locale: "it" } as const;
      expect(JSON.stringify(buildRound(game, ctx, 42)), game.id).toBe(JSON.stringify(buildRound(game, ctx, 42)));
    }
  });

  it("i vecchi id dei giochi restano apribili", () => {
    for (const id of ["count", "sums", "times", "letters", "vocabulary", "odd-one", "colors-shapes", "science"]) {
      expect(isLegacyGameId(id)).toBe(true);
      expect(gameById(id), id).toBeTruthy();
    }
  });

  it("riepilogo per classe", () => {
    const rows = grades.map((g) => {
      const bySubject = subjects.map((s) => `${s}:${gamesFor(g, "it", s).length}`).join(" ");
      return `${g}: ${catalogStats(g, "it").skills} argomenti, ${catalogStats(g, "it").games} giochi (${bySubject})`;
    });
    console.log(rows.join("\n"));
    expect(rows.length).toBe(grades.length);
  });
});
