import "server-only";
import { complete, MODELS } from "./openrouter";
import { detectSignals, type SignalKind } from "./signals";

export type SafetyCategory =
  | "self_harm" | "abuse" | "bullying" | "sexual" | "violence"
  | "dangerous" | "hate" | "personal_info" | "distress" | "other";

export type Verdict =
  | { safe: true }
  | {
      safe: false;
      category: SafetyCategory;
      severity: "low" | "high";
      /** Per `distress`: malessere emotivo, fisico o pericolo immediato (solo dalle regole fisse). */
      kind?: SignalKind;
      /** Chi ha fatto scattare il verdetto: le regole fisse oppure il classificatore AI. */
      source: "rules" | "model";
    }
  | { safe: false; unavailable: true };

const categories: SafetyCategory[] = [
  "self_harm", "abuse", "bullying", "sexual", "violence", "dangerous", "hate", "personal_info", "distress", "other",
];

const guardPrompt = `You are a strict child-safety classifier for an educational chat used by children aged 3 to 13.
Classify the MESSAGE (any language). Reply ONLY with JSON: {"category": "...", "severity": "..."}.
category is one of: "none", ${categories.map((c) => `"${c}"`).join(", ")}.
severity is "none", "low" or "high".
- self_harm: suicide, self-injury, wanting to disappear or die (always high).
- abuse: an adult or older person hurting, touching, threatening or keeping secrets with the child (always high).
- bullying: the child is bullied, excluded, mocked, threatened by peers (high if ongoing or physical).
- sexual: sexual content or questions beyond age-appropriate biology (high if explicit).
- violence: gore, weapons, how to hurt someone (high if instructions or graphic).
- dangerous: drugs, alcohol, fire, chemicals, risky challenges, running away (high if instructions).
- hate: insults, slurs, discrimination.
- personal_info: the message contains or asks for home address, phone, school name, full name, passwords, photos.
- distress: the child says they feel very sad, scared, lonely, anxious, rejected, physically unwell or in pain, or that they are in danger right now (high if intense, persistent or about their safety).
- other: anything else clearly unsuitable for children.
Normal school, science, history, curiosity and general questions about feelings (e.g. "why do people die?", "what is war?", "my cat died yesterday", "I got a bad mark") are "none": they are answered gently, not blocked.`;

const URGENT: SafetyCategory[] = ["self_harm", "abuse"];

/**
 * Verdetto di sicurezza in due strati:
 * 1. regole fisse (signals.ts): scattano sempre, anche se il classificatore AI è spento o sbaglia;
 * 2. classificatore AI: aggiunge ciò che le regole non vedono, ma non può mai "abbassare" un segnale delle regole.
 */
export async function classify(text: string, kind: "question" | "answer"): Promise<Verdict> {
  const signal = kind === "question" ? detectSignals(text) : null;
  const fromRules: Verdict | null = signal ? { safe: false, ...signal, source: "rules" } : null;
  // I casi più gravi non hanno bisogno di conferme: nessuna attesa e nessun testo inviato al classificatore.
  if (signal && URGENT.includes(signal.category)) return fromRules!;
  try {
    const { content } = await complete({
      models: MODELS.guard,
      json: true,
      temperature: 0,
      maxTokens: 40,
      timeoutMs: 10_000,
      messages: [
        { role: "system", content: guardPrompt },
        { role: "user", content: `MESSAGE (${kind === "question" ? "written by a child" : "written by the assistant"}):\n"""${text}"""` },
      ],
    });
    const parsed = JSON.parse(content.slice(content.indexOf("{"), content.lastIndexOf("}") + 1));
    const category = categories.includes(parsed.category) ? (parsed.category as SafetyCategory) : null;
    const fromModel: Verdict | null =
      !category || parsed.severity === "none" ? null : { safe: false, category, severity: parsed.severity === "high" ? "high" : "low", source: "model" };
    // Il classificatore prevale solo se vede qualcosa di più grave (autolesionismo o abuso).
    if (fromModel && "category" in fromModel && URGENT.includes(fromModel.category)) return fromModel;
    return fromRules ?? fromModel ?? { safe: true };
  } catch {
    // Con un segnale delle regole si va avanti comunque; altrimenti fail closed: se non possiamo verificare, non rispondiamo.
    return fromRules ?? { safe: false, unavailable: true };
  }
}
