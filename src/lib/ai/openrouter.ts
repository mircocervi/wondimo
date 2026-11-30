import "server-only";

/**
 * Unico punto di uscita verso i modelli. Ogni richiesta, per qualsiasi modello, è vincolata a:
 * - endpoint zero-data-retention (zdr) e senza raccolta dati per training (data_collection: deny);
 * - nessun fallback verso provider non conformi (OpenRouter rifiuta se non trova un endpoint ZDR);
 * - per i modelli Mistral, solo l'endpoint UE ("mistral/eu"; esistono anche endpoint "mistral/us").
 * Nessun identificativo del genitore o del bambino viene inviato al provider.
 *
 * Modelli: solo Mistral sull'endpoint UE. I precedenti (un modello gratuito non Mistral e Mistral Small 3.2)
 * dal 29/11/2026 non rispondono più con questi vincoli: sostituiti con Mistral Small 4 e Ministral 14B,
 * già previsti in docs/compliance/ai-act.md §7. Configurabili da env senza toccare il codice:
 *   AI_CHAT_MODELS="mistralai/mistral-small-2603,mistralai/ministral-14b-2512"
 *   AI_GUARD_MODELS="mistralai/ministral-8b-2512,mistralai/mistral-small-2603"
 * Cambiare modelli richiede di aggiornare docs/compliance/subprocessors.md e ai-act.md.
 */

const DEFAULT_CHAT = ["mistralai/mistral-small-2603", "mistralai/ministral-14b-2512"];
const DEFAULT_GUARD = ["mistralai/ministral-8b-2512", "mistralai/mistral-small-2603"];

const fromEnv = (value: string | undefined, fallback: string[]) => {
  const list = value?.split(",").map((s) => s.trim()).filter(Boolean);
  return list?.length ? list : fallback;
};

export const MODELS = {
  /** Risposte ai bambini, in ordine di preferenza. */
  chat: fromEnv(process.env.AI_CHAT_MODELS, DEFAULT_CHAT),
  /** Classificatore di sicurezza su domanda e risposta, in ordine di preferenza. */
  guard: fromEnv(process.env.AI_GUARD_MODELS, DEFAULT_GUARD),
};

function routingFor(model: string) {
  // Solo modelli Mistral: qualunque altro modello viene rifiutato qui, prima di uscire dal server,
  // perché per gli altri non possiamo vincolare l'elaborazione all'UE.
  if (!model.startsWith("mistralai/")) throw new Error(`Modello non ammesso: ${model}`);
  return { zdr: true, data_collection: "deny", allow_fallbacks: false, only: ["mistral/eu"] };
}

export type ChatMessage = { role: "system" | "user" | "assistant"; content: string };

type Options = {
  models: string[];
  messages: ChatMessage[];
  maxTokens?: number;
  temperature?: number;
  json?: boolean;
  timeoutMs?: number;
};

async function callOnce(model: string, opts: Options) {
  const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    signal: AbortSignal.timeout(opts.timeoutMs ?? 20_000),
    headers: {
      Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      provider: routingFor(model),
      messages: opts.messages,
      max_tokens: opts.maxTokens ?? 400,
      temperature: opts.temperature ?? 0.4,
      // Niente "ragionamento" nascosto: risposte brevi e veloci per bambini.
      reasoning: { enabled: false },
      ...(opts.json ? { response_format: { type: "json_object" } } : {}),
    }),
  });
  if (!res.ok) throw new Error(`OpenRouter ${model} ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const data = await res.json();
  const content: string | undefined = data.choices?.[0]?.message?.content;
  if (!content?.trim()) throw new Error(`OpenRouter ${model}: risposta vuota`);
  return { content: content.trim(), model: data.model as string, provider: data.provider as string };
}

/** Prova i modelli in ordine finché uno risponde (i free possono essere saturi o lenti). */
export async function complete(opts: Options) {
  let lastError: unknown;
  for (const model of opts.models) {
    try {
      return await callOnce(model, opts);
    } catch (error) {
      lastError = error;
      // Mai il contenuto dei messaggi nei log: solo il modello e il motivo tecnico.
      console.error(`[ai] ${model} non ha risposto: ${error instanceof Error ? error.message.slice(0, 120) : "errore"}`);
    }
  }
  throw lastError;
}
