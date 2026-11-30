import { describe, expect, it } from "vitest";
import { locales } from "@/config/app";
import { grades } from "@/config/grades";
import { skills } from "./index";
import { withSeed } from "../util";
import type { Ctx, Skill } from "../types";

// Controllo di integrità di TUTTI gli argomenti: ogni forma di gioco deve produrre materiale valido
// per ogni classe e lingua dichiarata. Si lancia con `npm test`.

const SEEDS = [1, 2, 3, 4, 5, 6];
const len = (s: string) => [...s].length;

function contexts(skill: Skill): Ctx[] {
  return skill.grades.flatMap((grade) => (skill.locales ?? locales).map((locale) => ({ grade, locale })));
}

describe("argomenti del programma", () => {
  it("hanno id unici e dati di base validi", () => {
    const ids = skills.map((s) => s.id);
    expect(new Set(ids).size, "id duplicati: " + ids.filter((id, i) => ids.indexOf(id) !== i).join(", ")).toBe(ids.length);
    for (const s of skills) {
      expect(s.id, s.id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      expect(s.grades.length, s.id).toBeGreaterThan(0);
      for (const g of s.grades) expect(grades, s.id).toContain(g);
      expect(s.step, s.id).toBeGreaterThanOrEqual(1);
      expect(s.step, s.id).toBeLessThanOrEqual(10);
      expect(s.title.it?.trim(), s.id).toBeTruthy();
      expect(s.title.en?.trim(), s.id).toBeTruthy();
      expect(len(s.title.it), `${s.id}: titolo troppo lungo`).toBeLessThanOrEqual(28);
      expect(!!(s.choice || s.pairs || s.sequence || s.sort || s.input || s.special), `${s.id}: nessuna forma di gioco`).toBe(true);
    }
  });

  for (const s of skills) {
    it(`${s.id} produce materiale valido`, () => {
      for (const ctx of contexts(s)) {
        for (const seed of SEEDS) {
          const where = `${s.id} ${ctx.grade}/${ctx.locale} seme ${seed}`;
          withSeed(seed, () => {
            if (s.choice) {
              const items = s.choice(ctx, 8);
              expect(items.length, where).toBe(8);
              for (const q of items) {
                expect(q.prompt.trim(), where).toBeTruthy();
                expect(q.options.length, `${where}: «${q.prompt}»`).toBeGreaterThanOrEqual(2);
                expect(q.options.length, where).toBeLessThanOrEqual(4);
                expect(new Set(q.options).size, `${where}: opzioni ripetute in «${q.prompt}» ${q.visual ?? ""} → ${q.options.join(" | ")}`).toBe(q.options.length);
                expect(q.answer >= 0 && q.answer < q.options.length, where).toBe(true);
                for (const o of q.options) {
                  expect(o.trim(), where).toBeTruthy();
                  expect(len(o), `${where}: opzione troppo lunga «${o}»`).toBeLessThanOrEqual(38);
                }
                expect(len(q.prompt), `${where}: consegna troppo lunga «${q.prompt}»`).toBeLessThanOrEqual(110);
                if (q.visual) expect(len(q.visual), `${where}: visual troppo lungo «${q.visual}»`).toBeLessThanOrEqual(70);
              }
            }
            if (s.pairs) {
              const pairs = s.pairs(ctx, 6);
              expect(pairs.length, `${where}: servono almeno 4 coppie`).toBeGreaterThanOrEqual(4);
              expect(new Set(pairs.map((p) => p.a)).size, `${where}: lati A ripetuti`).toBe(pairs.length);
              expect(new Set(pairs.map((p) => p.b)).size, `${where}: lati B ripetuti ${pairs.map((p) => p.b).join(" | ")}`).toBe(pairs.length);
              for (const p of pairs) {
                expect(p.a.trim() && p.b.trim(), where).toBeTruthy();
                expect(len(p.a), `${where}: «${p.a}» troppo lungo per una carta`).toBeLessThanOrEqual(16);
                expect(len(p.b), `${where}: «${p.b}» troppo lungo per una carta`).toBeLessThanOrEqual(16);
              }
            }
            if (s.sequence) {
              const items = s.sequence(ctx, 6);
              expect(items.length, where).toBe(6);
              for (const q of items) {
                expect(q.prompt.trim(), where).toBeTruthy();
                expect(q.tokens.length, `${where}: ${q.tokens.join(" ")}`).toBeGreaterThanOrEqual(2);
                expect(q.tokens.length, `${where}: ${q.tokens.join(" ")}`).toBeLessThanOrEqual(7);
                for (const t of q.tokens) {
                  expect(t.trim(), where).toBeTruthy();
                  expect(len(t), `${where}: pezzo troppo lungo «${t}»`).toBeLessThanOrEqual(16);
                }
              }
            }
            if (s.sort) {
              const r = s.sort(ctx, 10);
              expect(r.prompt.trim(), where).toBeTruthy();
              expect(r.bins.length, where).toBeGreaterThanOrEqual(2);
              expect(r.bins.length, where).toBeLessThanOrEqual(3);
              expect(r.items.length, `${where}: servono almeno 6 oggetti`).toBeGreaterThanOrEqual(6);
              for (const i of r.items) {
                expect(i.text.trim(), where).toBeTruthy();
                expect(i.bin >= 0 && i.bin < r.bins.length, where).toBe(true);
                expect(len(i.text), `${where}: «${i.text}» troppo lungo`).toBeLessThanOrEqual(22);
              }
              for (const b of r.bins) expect(len(b), `${where}: cestino «${b}» troppo lungo`).toBeLessThanOrEqual(18);
            }
            if (s.input) {
              const items = s.input(ctx, 8);
              expect(items.length, where).toBe(8);
              for (const q of items) {
                expect(Number.isInteger(q.answer) && q.answer >= 0 && q.answer <= 99999, `${where}: ${q.visual} = ${q.answer}`).toBe(true);
                expect(q.visual.trim(), where).toBeTruthy();
              }
            }
            if (s.special) {
              const items = s.special.make(ctx, 6);
              expect(items.length, where).toBe(6);
            }
          });
        }
      }
    });
  }
});
