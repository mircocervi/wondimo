import "server-only";
import { supabaseAdmin } from "@/lib/supabase/server";
import { sendMail, siteUrl } from "@/lib/mail";

// Beta con attivazione manuale: chiunque crea l'account col codice, ma resta in attesa finché
// l'amministratore non lo attiva. Avviso all'amministratore, approvazione, rifiuto.
// Gli amministratori sono le email in ADMIN_EMAILS (separate da virgola), impostate su Vercel:
// nessun indirizzo scritto nel codice, che è pubblico.

export const adminEmails = () =>
  (process.env.ADMIN_EMAILS ?? "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);

export const isAdmin = (email: string | null | undefined) => !!email && adminEmails().includes(email.toLowerCase());

/** Le email della beta partono solo con BETA_EMAILS=on (in sviluppo restano spente). */
const betaMailOn = () => process.env.BETA_EMAILS === "on";

/** Non più di 20 email all'amministratore all'ora, qualunque cosa succeda (difesa dallo spam). */
const MAX_ADMIN_MAILS_PER_HOUR = 20;

/** Chiamata dalla pagina di attesa, quindi solo con email già verificata dal codice. */
export async function requestAccess(rawEmail: string, locale: string, userId: string) {
  const email = rawEmail.trim().toLowerCase();
  const admin = supabaseAdmin();
  const { data: invited } = await admin.from("beta_invites").select("email").eq("email", email).maybeSingle();
  if (invited) return "invited" as const;

  const { data: inserted } = await admin
    .from("beta_requests")
    .upsert({ email, locale: locale === "en" ? "en" : "it", user_id: userId }, { onConflict: "email", ignoreDuplicates: true })
    .select("email");
  // già in lista: nessuna nuova email all'amministratore
  if (!inserted?.length) return "listed" as const;

  const since = new Date(Date.now() - 3600_000).toISOString();
  const { count } = await admin.from("beta_requests").select("email", { count: "exact", head: true }).gte("notified_at", since);
  if ((count ?? 0) >= MAX_ADMIN_MAILS_PER_HOUR) return "listed" as const;

  const { count: waiting } = await admin.from("beta_requests").select("email", { count: "exact", head: true });
  const sent = betaMailOn()
    ? (
        await Promise.all(
          adminEmails().map((to) =>
            sendMail({
              to,
              subject: `Wondimo: nuovo utente da attivare (${email})`,
              text: `Ciao,\n\n${email} ha creato un account su Wondimo ed è in attesa di attivazione.\nAccount in attesa: ${waiting ?? 1}.\n\nPer attivarlo o rifiutarlo: ${siteUrl()}/it/admin\n\nWondimo`,
            }),
          ),
        )
      ).some(Boolean)
    : (console.info("[beta] email all'amministratore NON inviata (BETA_EMAILS spento)"), false);
  if (sent) await admin.from("beta_requests").update({ notified_at: new Date().toISOString() }).eq("email", email);
  return "listed" as const;
}

const welcome = {
  it: {
    subject: "Sei dentro: il tuo invito a Wondimo è attivo",
    text: (url: string) => `Ciao,\n\nil tuo accesso alla beta di Wondimo è attivo.\nEntra con la tua email da qui: ${url}\n\nTi mandiamo un codice di 6 cifre, nessuna password.\n\nA presto,\nWondimo`,
  },
  en: {
    subject: "You're in: your Wondimo invitation is active",
    text: (url: string) => `Hello,\n\nyour access to the Wondimo beta is active.\nSign in with your email here: ${url}\n\nWe'll send you a 6-digit code, no password.\n\nSee you soon,\nWondimo`,
  },
};

/** Approva: l'email passa tra gli invitati, la richiesta sparisce e chi l'ha fatta riceve il benvenuto. */
export async function approve(email: string, by: string) {
  const admin = supabaseAdmin();
  const { data: req } = await admin.from("beta_requests").select("email, locale").eq("email", email).maybeSingle();
  const { error } = await admin.from("beta_invites").upsert({ email, note: `approvata da ${by} il ${new Date().toISOString().slice(0, 10)}` }, { onConflict: "email" });
  if (error) return false;
  await admin.from("beta_requests").delete().eq("email", email);
  const lang = req?.locale === "en" ? "en" : "it";
  if (betaMailOn()) await sendMail({ to: email, subject: welcome[lang].subject, text: welcome[lang].text(`${siteUrl()}/${lang}/login`) });
  else console.info("[beta] email di benvenuto NON inviata (BETA_EMAILS spento)");
  return true;
}

/** Rifiuta: la richiesta viene cancellata, senza email, e con lei l'account mai attivato. */
export async function refuse(email: string) {
  const admin = supabaseAdmin();
  const { data: req } = await admin.from("beta_requests").select("user_id").eq("email", email).maybeSingle();
  await admin.from("beta_requests").delete().eq("email", email);
  const { data: invited } = await admin.from("beta_invites").select("email").eq("email", email).maybeSingle();
  // Mai cancellare un account attivo: solo quello creato in attesa e non approvato.
  if (req?.user_id && !invited) await admin.auth.admin.deleteUser(req.user_id);
}
