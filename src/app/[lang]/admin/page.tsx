import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { isLocale } from "@/config/app";
import { isAdmin } from "@/lib/beta";
import { isUnlocked } from "@/lib/parent-gate";
import { currentParent, supabaseAdmin } from "@/lib/supabase/server";
import { approveRequest, inviteDirectly, refuseRequest } from "./actions";
import { adminStats } from "@/lib/admin-stats";
import { hosts } from "@/config/hosts";
import type { Subject } from "@/games/types";
import { getDictionary } from "@/i18n";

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

  const [{ data: requests }, stats, t] = await Promise.all([
    admin.from("beta_requests").select("email, locale, created_at, notified_at").order("created_at", { ascending: true }),
    adminStats(),
    getDictionary("it"),
  ]);
  const k = stats.kpi;
  const day = (d: string | null) => (d ? new Date(d).toLocaleDateString("it-IT", { day: "numeric", month: "short" }) : "—");
  const grades = t.grades as Record<string, string>;
  const mech = t.games.mechanics as Record<string, { name: string }>;
  const maxDay = Math.max(1, ...stats.perDay.map((d) => d.games + d.chats));
  const kpis: [string | number, string, string?][] = [
    [k.families, "famiglie registrate", `${k.onboarded} hanno completato l'iscrizione`],
    [k.children, "bambini", `${k.chatEnabled} con la chat accesa`],
    [k.active7, "famiglie attive 7 gg", `${k.active30} negli ultimi 30 giorni`],
    [k.childActive7, "bambini attivi 7 gg", `${k.minutesPerActiveChild} min a testa`],
    [k.games7, "partite 7 gg", `${k.minutes7} minuti in tutto`],
    [k.accuracy7 === null ? "—" : `${k.accuracy7}%`, "risposte giuste 7 gg", "al primo tentativo"],
    [k.chats7, "domande in chat 7 gg"],
    [k.alerts30, "avvisi importanti 30 gg", `${k.urgent30} urgenti`],
    [k.waiting, "in lista d'attesa"],
    [k.invited, "email invitate", `${k.invitedNotRegistered} non ancora entrate`],
    [k.friendships, "amicizie attive"],
    [k.withLimit, "famiglie con limite di tempo"],
  ];
  const when = (d: string) => new Date(d).toLocaleString("it-IT", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

  return (
    <main className="safe-area mx-auto flex min-h-dvh max-w-5xl flex-col gap-6 pb-10">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-extrabold">🛠️ Amministrazione</h1>
        <Link href={`/${lang}/parent`} className="btn btn-ghost !min-h-11 !text-base">← Area genitori</Link>
      </header>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {kpis.map(([n, label, sub]) => (
          <div key={label} className="card flex flex-col p-4">
            <span className="font-display text-4xl font-extrabold text-brand">{n}</span>
            <span className="text-sm font-bold">{label}</span>
            {sub && <span className="text-xs text-ink-soft">{sub}</span>}
          </div>
        ))}
      </section>

      <section className="card flex flex-col gap-4 p-6">
        <h2 className="font-display text-2xl font-bold">📬 Account da attivare</h2>
        {!requests?.length ? (
          <p className="text-ink-soft">Nessun account in attesa. 🌿</p>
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
                    <button className="btn btn-primary !min-h-11 !text-base">✔ Attiva</button>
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
          Chiunque può creare un account col codice, ma finché non lo attivi vede solo la pagina di attesa. Attivando, l&apos;email entra tra gli invitati e la persona riceve un&apos;email di benvenuto. Rifiutando, la richiesta e l&apos;account vengono cancellati senza avvisi. Le richieste non decise escono dalla lista dopo 90 giorni (l&apos;account resta in attesa e torna in lista al prossimo accesso).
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
      <section className="card flex flex-col gap-4 p-6">
        <h2 className="font-display text-2xl font-bold">📈 Ultimi 14 giorni</h2>
        <div className="flex h-40 items-end gap-1.5">
          {stats.perDay.map((d) => (
            <div key={d.day} className="flex flex-1 flex-col items-center gap-1" title={`${d.day}: ${d.games} partite, ${d.chats} domande`}>
              <div className="flex w-full flex-col justify-end" style={{ height: "8.5rem" }}>
                <span className="w-full rounded-t bg-coral" style={{ height: `${(d.chats / maxDay) * 100}%` }} />
                <span className="w-full bg-brand" style={{ height: `${(d.games / maxDay) * 100}%` }} />
              </div>
              <span className="text-[10px] text-ink-soft">{d.day.slice(8)}</span>
            </div>
          ))}
        </div>
        <p className="text-sm text-ink-soft"><span className="font-bold text-brand">■</span> partite · <span className="font-bold text-coral">■</span> domande in chat</p>
      </section>

      <div className="grid gap-4 md:grid-cols-2">
        <Bars title="🎒 Bambini per classe" rows={stats.byGrade.map(([g, n]) => [grades[g] ?? g, n])} />
        <Bars title="🗺️ Partite per materia (30 gg)" rows={stats.bySubject.map(([s, n]) => [hosts[s as Subject]?.label.it ?? s, n])} />
        <Bars title="⭐ Argomenti più giocati (30 gg)" rows={stats.topGames} />
        <Bars title="🎮 Tipi di gioco (30 gg)" rows={stats.byMechanic.map(([m, n]) => [mech[m]?.name ?? m, n])} />
        <Bars title="🌍 Famiglie per Paese" rows={stats.byCountry} />
        <Bars title="🔔 Avvisi per gravità (30 gg)" rows={stats.alertsBySeverity.map(([s, n]) => [({ urgent: "urgenti", warning: "importanti", info: "informativi" } as Record<string, string>)[s] ?? s, n])} />
      </div>

      <section className="card flex flex-col gap-4 p-6">
        <h2 className="font-display text-2xl font-bold">👨‍👩‍👧 Famiglie</h2>
        <div className="-mx-2 overflow-x-auto">
          <table className="w-full min-w-[46rem] text-left text-sm">
            <thead className="text-ink-soft">
              <tr>
                {["Email", "Paese", "Iscritta", "Ultimo accesso", "Figli (classe)", "Partite 30gg", "Min 30gg", "Chat 30gg", "Avvisi 30gg"].map((h) => (
                  <th key={h} className="px-2 py-2 font-bold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {stats.families.map((f) => (
                <tr key={f.id} className="border-t-2 border-line">
                  <td className="px-2 py-2 font-bold break-all">{f.email}{!f.onboarded && <span className="ml-1 rounded-full bg-sun/40 px-2 text-xs">iscrizione incompleta</span>}</td>
                  <td className="px-2 py-2">{f.country ?? "—"}</td>
                  <td className="px-2 py-2">{day(f.createdAt)}</td>
                  <td className="px-2 py-2">{day(f.lastSignIn)}</td>
                  <td className="px-2 py-2">{f.kids.length ? f.kids.map((g) => grades[g] ?? g).join(", ") : "—"}</td>
                  <td className="px-2 py-2">{f.games30}</td>
                  <td className="px-2 py-2">{f.minutes30}</td>
                  <td className="px-2 py-2">{f.chats30}</td>
                  <td className={`px-2 py-2 ${f.alerts30 ? "font-bold text-danger" : ""}`}>{f.alerts30}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-sm text-ink-soft">
          Qui ci sono solo dati dell&apos;account del genitore e conteggi. Le conversazioni, i messaggi e i soprannomi dei bambini restano visibili solo ai loro genitori.
        </p>
      </section>
    </main>
  );
}

function Bars({ title, rows }: { title: string; rows: [string, number][] }) {
  const max = Math.max(1, ...rows.map((r) => r[1]));
  return (
    <section className="card flex flex-col gap-3 p-5">
      <h2 className="font-display text-xl font-bold">{title}</h2>
      {!rows.length ? (
        <p className="text-sm text-ink-soft">Ancora nessun dato.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {rows.map(([label, n]) => (
            <li key={label} className="flex flex-col gap-0.5">
              <span className="flex justify-between text-sm"><span className="font-bold">{label}</span><span>{n}</span></span>
              <span className="h-2.5 overflow-hidden rounded-full bg-cream"><span className="block h-full rounded-full bg-brand" style={{ width: `${(n / max) * 100}%` }} /></span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
