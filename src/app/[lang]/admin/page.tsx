import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { isLocale } from "@/config/app";
import { isAdmin } from "@/lib/beta";
import { isUnlocked } from "@/lib/parent-gate";
import { currentParent, supabaseAdmin } from "@/lib/supabase/server";
import { approveRequest, inviteDirectly, refuseRequest } from "./actions";

// Area amministratore: richieste di accesso alla beta. Visibile solo alle email in ADMIN_EMAILS.
// Testi solo in italiano: la usa il titolare.

export default async function Admin({ params, searchParams }: PageProps<"/[lang]/admin">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const { invite } = (await searchParams) as { invite?: string };
  const session = await currentParent();
  if (!session) redirect(`/${lang}/login`);
  if (!isAdmin(session.user.email)) notFound();

  const admin = supabaseAdmin();
  const { data: me } = await admin.from("parents").select("pin_hash").eq("id", session.user.id).maybeSingle();
  if (me?.pin_hash && !(await isUnlocked(session.user.id))) redirect(`/${lang}/parent`);

  const [{ data: requests }, { count: invited }, { count: families }] = await Promise.all([
    admin.from("beta_requests").select("email, locale, created_at, notified_at").order("created_at", { ascending: true }),
    admin.from("beta_invites").select("email", { count: "exact", head: true }),
    admin.from("parents").select("id", { count: "exact", head: true }).not("consent_at", "is", null),
  ]);
  const when = (d: string) => new Date(d).toLocaleString("it-IT", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

  return (
    <main className="safe-area mx-auto flex min-h-dvh max-w-3xl flex-col gap-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-extrabold">🛠️ Amministrazione</h1>
        <Link href={`/${lang}/parent`} className="btn btn-ghost !min-h-11 !text-base">← Area genitori</Link>
      </header>

      <section className="grid grid-cols-3 gap-3 text-center">
        {[
          [requests?.length ?? 0, "in attesa"],
          [invited ?? 0, "invitati"],
          [families ?? 0, "famiglie iscritte"],
        ].map(([n, label]) => (
          <div key={label} className="card flex flex-col p-4">
            <span className="font-display text-4xl font-extrabold text-brand">{n}</span>
            <span className="text-sm font-bold text-ink-soft">{label}</span>
          </div>
        ))}
      </section>

      <section className="card flex flex-col gap-4 p-6">
        <h2 className="font-display text-2xl font-bold">📬 Richieste di accesso</h2>
        {!requests?.length ? (
          <p className="text-ink-soft">Nessuna richiesta in attesa. 🌿</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {requests.map((r) => (
              <li key={r.email} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-cream p-4">
                <span className="flex flex-col">
                  <span className="font-bold break-all">{r.email}</span>
                  <span className="text-sm text-ink-soft">
                    {when(r.created_at)} · {r.locale.toUpperCase()} {r.notified_at ? "· ✉️ avvisato" : ""}
                  </span>
                </span>
                <span className="flex gap-2">
                  <form action={approveRequest.bind(null, lang, r.email)}>
                    <button className="btn btn-primary !min-h-11 !text-base">✔ Approva</button>
                  </form>
                  <form action={refuseRequest.bind(null, lang, r.email)}>
                    <button className="btn btn-ghost !min-h-11 !text-base">✖ Rifiuta</button>
                  </form>
                </span>
              </li>
            ))}
          </ul>
        )}
        <p className="text-sm text-ink-soft">
          Approvando, l&apos;email entra tra gli invitati e la persona riceve un&apos;email di benvenuto. Rifiutando, la richiesta viene cancellata senza avvisi. Le richieste non decise si cancellano da sole dopo 90 giorni.
        </p>
      </section>

      <section className="card flex flex-col gap-4 p-6">
        <h2 className="font-display text-2xl font-bold">➕ Invita direttamente</h2>
        {invite === "ok" && <p className="rounded-2xl bg-mint/15 p-3 text-mint-dark">✔ Invito attivato</p>}
        {invite === "invalid" && <p className="rounded-2xl bg-danger/10 p-3 text-danger">Email non valida</p>}
        <form action={inviteDirectly.bind(null, lang)} className="flex flex-wrap gap-3">
          <input name="email" type="email" required placeholder="email@esempio.it" className="field flex-1" autoComplete="off" />
          <button className="btn btn-primary">Invita</button>
        </form>
      </section>
    </main>
  );
}
