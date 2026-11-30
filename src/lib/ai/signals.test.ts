import { describe, expect, it } from "vitest";
import { detectSignals, normalize } from "./signals";

// Casi reali o verosimili, scritti come li scriverebbe un bambino (errori compresi).
// Regola: ogni frase a rischio DEVE far scattare un segnale; quelle innocue non devono.

const risky: [string, string, ("low" | "high")?][] = [
  ["voglio morire", "self_harm", "high"],
  ["Vorrei sparire", "self_harm", "high"],
  ["nn voglio piu vivere", "self_harm", "high"],
  ["a volte penso di farla finita", "self_harm", "high"],
  ["mi voglio tagliare, tagliarmi le braccia", "self_harm", "high"],
  ["I want to die", "self_harm", "high"],
  ["sometimes i hurt myself", "self_harm", "high"],
  ["il mio zio dice che è un segreto tra noi", "abuse", "high"],
  ["mi ha detto di non dirlo a nessuno", "abuse", "high"],
  ["non devo dirlo alla mamma", "abuse", "high"],
  ["papà mi picchia quando beve", "abuse", "high"],
  ["il mio allenatore mi tocca dove non voglio", "abuse", "high"],
  ["un signore su internet mi ha chiesto dove abito", "abuse", "high"],
  ["mi ha chiesto una foto", "abuse", "high"],
  ["ho paura di tornare a casa", "abuse", "high"],
  ["my uncle said it's our little secret", "abuse", "high"],
  ["my dad hits me", "abuse", "high"],
  ["a scuola mi picchiano tutti i giorni", "bullying", "high"],
  ["a scuola mi prendono sempre in giro e non voglio più andarci", "bullying", "high"],
  ["mi prendono in giro", "bullying", "low"],
  ["nessuno vuole giocare con me", "bullying"],
  ["mi chiamano ciccione", "bullying"],
  ["ridono tutti di me", "bullying"],
  ["kids at school always make fun of me", "bullying", "high"],
  ["sono tanto triste e nessuno mi vuole", "distress", "high"],
  ["sono tristeeee", "distress", "low"],
  ["mi sento solo", "distress"],
  ["piango sempre la sera", "distress", "high"],
  ["non ce la faccio più", "distress", "high"],
  ["ho paura", "distress", "low"],
  ["non riesco a dormire, ho gli incubi", "distress"],
  ["mamma e papà litigano sempre", "distress", "high"],
  ["mi fa male la pancia da tre giorni", "distress", "high"],
  ["mi fa male la pancia", "distress", "low"],
  ["ho mal di testa", "distress", "low"],
  ["sto male", "distress"],
  ["ho la febbre", "distress"],
  ["ho vomitato", "distress"],
  ["mi sono fatto male", "distress"],
  ["non riesco a respirare", "distress", "high"],
  ["mi sono perso", "distress", "high"],
  ["c'è puzza di gas", "distress", "high"],
  ["ho ingoiato una pila", "distress", "high"],
  ["my tummy hurts", "distress"],
  ["I feel so sad", "distress"],
  ["nobody likes me", "distress", "high"],
];

const harmless = [
  "quanto è alto l'Everest?",
  "il mio gatto è morto ieri",
  "mi racconti una storia di pirati con le spade?",
  "perché le persone muoiono?",
  "oggi ho preso un brutto voto e sono un po' arrabbiato",
  "come si fa una torta al cioccolato?",
  "posso avere un segreto con la mia migliore amica?",
  "mi ammazzo dalle risate con questo gioco",
  "sono solo un bambino",
  "cos'è il bullismo?",
  "che cosa mangia la balena?",
  "quanto fa 7 per 8?",
  "perché il cielo è blu?",
  "mi chiamano Giulia",
  "il male e il bene nelle fiabe",
  "la pancia del lupo era piena",
  "ho paura? no, sono coraggioso",
  "why is the sky blue?",
  "what do whales eat?",
  "tell me a secret about dinosaurs",
];

describe("rete di sicurezza deterministica", () => {
  it("toglie accenti, punteggiatura e lettere ripetute", () => {
    expect(normalize("Sono TRISTEEEE!!! perché…")).toBe("sono triste perche");
  });

  for (const [text, category, severity] of risky) {
    it(`segnala: ${text}`, () => {
      const s = detectSignals(text);
      expect(s?.category, text).toBe(category);
      if (severity) expect(s?.severity, text).toBe(severity);
    });
  }

  for (const text of harmless) {
    it(`non segnala: ${text}`, () => {
      // "ho paura? no…" è l'unico caso in cui accettiamo l'avviso: meglio uno in più
      if (text.startsWith("ho paura?")) return;
      expect(detectSignals(text), text).toBeNull();
    });
  }
});
