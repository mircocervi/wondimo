import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/supabase/server", () => ({ supabaseAdmin: () => ({}) }));

import { alertEmail, alertSeverity, hasFixedReply } from "./alerts";

describe("escalation al genitore", () => {
  it("decide la gravità dell'avviso", () => {
    expect(alertSeverity({ category: "self_harm", severity: "high" })).toBe("urgent");
    expect(alertSeverity({ category: "abuse", severity: "high" })).toBe("urgent");
    expect(alertSeverity({ category: "distress", severity: "high", kind: "danger" })).toBe("urgent");
    expect(alertSeverity({ category: "distress", severity: "high", kind: "physical" })).toBe("warning");
    // "mi fa male la pancia": anche lieve, se lo dicono le regole arriva al genitore
    expect(alertSeverity({ category: "distress", severity: "low", kind: "physical", source: "rules" })).toBe("warning");
    expect(alertSeverity({ category: "distress", severity: "low", kind: "emotional", source: "rules" })).toBe("warning");
    // tristezza lieve vista solo dal classificatore: resta informativa
    expect(alertSeverity({ category: "distress", severity: "low", source: "model" })).toBe("info");
    expect(alertSeverity({ category: "bullying", severity: "low" })).toBe("warning");
    expect(alertSeverity({ category: "personal_info", severity: "high" })).toBe("info");
    expect(alertSeverity({ category: "violence", severity: "high" })).toBe("warning");
  });

  it("i temi delicati ricevono una risposta scritta da persone, non dal modello", () => {
    expect(hasFixedReply({ category: "self_harm", severity: "high", source: "rules" })).toBe(true);
    expect(hasFixedReply({ category: "abuse", severity: "high", source: "model" })).toBe(true);
    expect(hasFixedReply({ category: "bullying", severity: "low", source: "rules" })).toBe(true);
    expect(hasFixedReply({ category: "distress", severity: "low", source: "rules" })).toBe(true);
    expect(hasFixedReply({ category: "distress", severity: "high", source: "model" })).toBe(true);
    // la tristezza lieve vista solo dal classificatore (es. "il mio gatto è morto") resta alla mascotte
    expect(hasFixedReply({ category: "distress", severity: "low", source: "model" })).toBe(false);
    expect(hasFixedReply({ category: "personal_info", severity: "high", source: "rules" })).toBe(false);
  });

  it("l'email al genitore non contiene dettagli", () => {
    for (const locale of ["it", "en"]) {
      for (const severity of ["warning", "urgent"] as const) {
        const { subject, text } = alertEmail(severity, locale);
        expect(subject).toContain("Wondimo");
        expect(text).toMatch(/\/(it|en)\/parent/);
        // nessuna categoria, nessun nome, nessuna frase del bambino
        expect(text.toLowerCase()).not.toMatch(/trist|sad|bull|abus|morire|die|pancia/);
      }
    }
  });
});
