import "server-only";

// Invio delle email transazionali con Brevo (fornitore UE, lo stesso dei codici di accesso).
// Niente librerie: una chiamata HTTP. Ogni tipo di email ha il suo interruttore (vedi chi chiama),
// così in sviluppo non partono email vere da dati di prova.

export type Mail = { to: string; subject: string; text: string };

export async function sendMail(mail: Mail): Promise<boolean> {
  const key = process.env.BREVO_API_KEY;
  if (!key) {
    console.info(`[email] non inviata (manca BREVO_API_KEY): «${mail.subject}»`);
    return false;
  }
  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    signal: AbortSignal.timeout(10_000),
    headers: { "api-key": key, "Content-Type": "application/json" },
    body: JSON.stringify({
      sender: { email: process.env.MAIL_FROM ?? "noreply@wondimo.com", name: "Wondimo" },
      to: [{ email: mail.to }],
      subject: mail.subject,
      textContent: mail.text,
    }),
  }).catch(() => null);
  if (!res?.ok) console.error(`[email] invio fallito: ${res?.status ?? "rete"}`);
  return !!res?.ok;
}

export const siteUrl = () => process.env.NEXT_PUBLIC_SITE_URL ?? "https://wondimo.com";
