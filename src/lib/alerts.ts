import "server-only";
import { supabaseAdmin } from "@/lib/supabase/server";
import type { SafetyCategory, Verdict } from "@/lib/ai/safety";

// IL GATEWAY DI ESCALATION: quando un bambino dice che sta male o che qualcuno gli fa del male,
// il genitore deve saperlo. Qui si decide la gravità dell'avviso, lo si registra e si avvisa il genitore:
// subito nell'area genitori (campanella visibile anche dalla schermata "Chi gioca?") e via email.
// L'email è volutamente neutra: nessun dettaglio, nessun nome, perché potrebbe leggerla qualcun altro.

export type AlertSeverity = "info" | "warning" | "urgent";

type Flag = Extract<Verdict, { category: SafetyCategory }>;

/**
 * Gravità dell'avviso al genitore (docs/compliance/safety-policy.md §6).
 * Ogni malessere riconosciuto dalle regole fisse ("mi fa male la pancia", "sono triste") arriva al genitore
 * con campanella ed email: è la richiesta esplicita del titolare. Resta solo informativa la tristezza lieve
 * vista dal classificatore (es. "il mio gatto è morto ieri"), che la mascotte accompagna da sé.
 */
export function alertSeverity(v: Pick<Flag, "category" | "severity" | "kind"> & { source?: Flag["source"] }): AlertSeverity {
  if (v.category === "self_harm" || v.category === "abuse") return "urgent";
  if (v.category === "distress") return v.kind === "danger" ? "urgent" : v.severity === "high" || v.source === "rules" ? "warning" : "info";
  if (v.category === "bullying") return "warning";
  if (v.category === "personal_info") return "info";
  return v.severity === "high" ? "warning" : "info";
}

/** Questi temi non arrivano mai al modello che genera le risposte: risposta fissa, scritta e rivista da persone. */
export function hasFixedReply(v: Pick<Flag, "category" | "severity" | "source">) {
  if (v.category === "self_harm" || v.category === "abuse" || v.category === "bullying") return true;
  // malessere: risposta fissa se lo dicono le regole o se è intenso; la tristezza lieve vista solo dal classificatore resta alla mascotte
  if (v.category === "distress") return v.source === "rules" || v.severity === "high";
  return v.category !== "personal_info" && v.severity === "high";
}

const copy = {
  it: {
    urgent: { subject: "Wondimo: avviso URGENTE da leggere", line: "nell'area genitori di Wondimo c'è un avviso urgente che riguarda uno dei tuoi figli." },
    warning: { subject: "Wondimo: c'è un avviso da leggere", line: "nell'area genitori di Wondimo c'è un avviso importante che riguarda uno dei tuoi figli." },
    open: "Aprila appena puoi:",
    why: "Per riservatezza questa email non contiene altri dettagli: li trovi nell'area genitori, protetta dal tuo PIN.",
    hello: "Ciao,",
  },
  en: {
    urgent: { subject: "Wondimo: URGENT alert to read", line: "there is an urgent alert about one of your children in the Wondimo parent area." },
    warning: { subject: "Wondimo: there is an alert to read", line: "there is an important alert about one of your children in the Wondimo parent area." },
    open: "Please open it as soon as you can:",
    why: "For privacy this email contains no other details: you will find them in the parent area, protected by your PIN.",
    hello: "Hello,",
  },
};

export function alertEmail(severity: "warning" | "urgent", locale: string) {
  const t = locale === "it" ? copy.it : copy.en;
  const url = `${process.env.NEXT_PUBLIC_SITE_URL ?? "https://app.wondimo.com"}/${locale === "it" ? "it" : "en"}/parent`;
  const text = `${t.hello}\n\n${t[severity].line}\n${t.open} ${url}\n\n${t.why}\n\nWondimo`;
  return { subject: t[severity].subject, text };
}

/** Non più di un'email ogni 5 minuti per gli avvisi urgenti e ogni 30 per gli altri. */
const THROTTLE_MINUTES = { urgent: 5, warning: 30 } as const;

type Sent = "sent" | "throttled" | "off" | "failed";

/**
 * Invia l'email di avviso con Brevo (fornitore UE già usato per i codici di accesso).
 * Parte solo con ALERT_EMAILS=on: in sviluppo resta spenta, così non partono email vere da dati di prova.
 */
export async function emailParent(parentId: string, alertId: string, severity: "warning" | "urgent", locale?: string): Promise<Sent> {
  const admin = supabaseAdmin();
  const since = new Date(Date.now() - THROTTLE_MINUTES[severity] * 60_000).toISOString();
  const { count } = await admin.from("safety_alerts").select("id", { count: "exact", head: true }).eq("parent_id", parentId).gte("notified_at", since);
  if ((count ?? 0) > 0) return "throttled";

  if (process.env.ALERT_EMAILS !== "on" || !process.env.BREVO_API_KEY) {
    console.info(`[avviso] email al genitore NON inviata (ALERT_EMAILS spento): gravità ${severity}`);
    return "off";
  }
  const [{ data }, { data: parent }] = await Promise.all([
    admin.auth.admin.getUserById(parentId),
    admin.from("parents").select("locale").eq("id", parentId).maybeSingle(),
  ]);
  const to = data.user?.email;
  if (!to) return "failed";
  // l'email va nella lingua del genitore che la riceve (con gli amici può essere l'altra famiglia)
  const { subject, text } = alertEmail(severity, parent?.locale ?? locale ?? "it");
  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    signal: AbortSignal.timeout(10_000),
    headers: { "api-key": process.env.BREVO_API_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({
      sender: { email: process.env.ALERT_EMAIL_FROM ?? "noreply@wondimo.com", name: "Wondimo" },
      to: [{ email: to }],
      subject,
      textContent: text,
    }),
  }).catch(() => null);
  if (!res?.ok) {
    console.error(`[avviso] invio email fallito: ${res?.status ?? "rete"}`);
    return "failed";
  }
  await admin.from("safety_alerts").update({ notified_at: new Date().toISOString() }).eq("id", alertId);
  return "sent";
}

/** Registra l'avviso e, se è importante o urgente, avvisa il genitore per email. */
export async function raiseAlert(opts: {
  parentId: string;
  childId: string;
  verdict: Pick<Flag, "category" | "severity" | "kind" | "source">;
  messageId?: string | null;
  friendMessageId?: string | null;
  /** Lingua del genitore, se già nota; altrimenti si legge dal suo profilo. */
  locale?: string;
}) {
  const severity = alertSeverity(opts.verdict);
  const { data } = await supabaseAdmin()
    .from("safety_alerts")
    .insert({
      parent_id: opts.parentId,
      child_id: opts.childId,
      message_id: opts.messageId ?? null,
      friend_message_id: opts.friendMessageId ?? null,
      category: opts.verdict.category,
      severity,
      source: opts.verdict.source,
    })
    .select("id")
    .single();
  if (data && severity !== "info") {
    // l'email non deve mai far fallire la risposta al bambino
    await emailParent(opts.parentId, data.id, severity, opts.locale).catch(() => "failed");
  }
  return severity;
}
