import "server-only";
import { supabaseAdmin } from "@/lib/supabase/server";
import { gameById } from "@/games/registry";
import { gradeIndex, type Grade } from "@/config/grades";

// Numeri per l'amministratore. Regola: solo conteggi e dati dell'account del genitore.
// Mai il contenuto delle chat o dei messaggi, mai i soprannomi dei bambini.

const DAY = 86_400_000;
const iso = (msAgo: number) => new Date(Date.now() - msAgo).toISOString();
const dayKey = (d: string | Date) => new Date(d).toISOString().slice(0, 10);

export async function adminStats() {
  const admin = supabaseAdmin();
  const since30 = iso(30 * DAY);
  const [usersRes, parentsRes, childrenRes, resultsRes, chatRes, alertsRes, invitesRes, waitingRes, friendsRes] = await Promise.all([
    admin.auth.admin.listUsers({ page: 1, perPage: 1000 }),
    admin.from("parents").select("id, country, locale, consent_at, created_at, daily_limit_minutes"),
    admin.from("children").select("id, parent_id, grade, chat_enabled, created_at"),
    admin.from("activity_results").select("child_id, parent_id, game_id, subject, correct, total, duration_seconds, created_at").gte("created_at", since30),
    admin.from("chat_messages").select("parent_id, role, created_at").eq("role", "child").gte("created_at", since30),
    admin.from("safety_alerts").select("parent_id, severity, category, created_at").gte("created_at", since30),
    admin.from("beta_invites").select("email"),
    admin.from("beta_requests").select("email", { count: "exact", head: true }),
    admin.from("friendships").select("id, status"),
  ]);
  const users = usersRes.data?.users ?? [];
  const parents = parentsRes.data ?? [];
  const children = childrenRes.data ?? [];
  const results = resultsRes.data ?? [];
  const chats = chatRes.data ?? [];
  const alerts = alertsRes.data ?? [];

  const activeSince = (ms: number) => {
    const t = Date.now() - ms;
    const set = new Set<string>();
    for (const r of results) if (Date.parse(r.created_at) >= t) set.add(r.parent_id);
    for (const c of chats) if (Date.parse(c.created_at) >= t) set.add(c.parent_id);
    return set;
  };
  const active7 = activeSince(7 * DAY);
  const active30 = activeSince(30 * DAY);
  const results7 = results.filter((r) => Date.parse(r.created_at) >= Date.now() - 7 * DAY);
  const childActive7 = new Set(results7.map((r) => r.child_id));
  const minutes7 = Math.round(results7.reduce((s, r) => s + r.duration_seconds, 0) / 60);
  const totalQ = results7.reduce((s, r) => s + r.total, 0);

  // ultimi 14 giorni: partite e domande in chat per giorno
  const days = Array.from({ length: 14 }, (_, i) => dayKey(new Date(Date.now() - (13 - i) * DAY)));
  const perDay = days.map((d) => ({
    day: d,
    games: results.filter((r) => dayKey(r.created_at) === d).length,
    chats: chats.filter((c) => dayKey(c.created_at) === d).length,
  }));

  const count = <T,>(list: T[], key: (x: T) => string) => {
    const m = new Map<string, number>();
    for (const x of list) m.set(key(x), (m.get(key(x)) ?? 0) + 1);
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  };
  const bySubject = count(results, (r) => r.subject);
  const topGames = count(results, (r) => gameById(r.game_id)?.skill.title.it ?? r.game_id).slice(0, 8);
  const byMechanic = count(results, (r) => gameById(r.game_id)?.mechanic ?? "altro").slice(0, 8);
  const byGrade = count(children, (c) => c.grade).sort((a, b) => gradeIndex(a[0] as Grade) - gradeIndex(b[0] as Grade));
  const byCountry = count(parents.filter((p) => p.consent_at), (p) => p.country ?? "—");
  const alertsBySeverity = count(alerts, (a) => a.severity);

  const emailById = new Map(users.map((u) => [u.id, u]));
  const invited = new Set((invitesRes.data ?? []).map((i) => i.email));
  const registered = new Set(users.map((u) => u.email?.toLowerCase()).filter(Boolean) as string[]);
  const families = parents
    .map((p) => {
      const u = emailById.get(p.id);
      const kids = children.filter((c) => c.parent_id === p.id);
      const games30 = results.filter((r) => r.parent_id === p.id);
      const lastGame = games30.reduce((m, r) => (r.created_at > m ? r.created_at : m), "");
      const lastChat = chats.filter((c) => c.parent_id === p.id).reduce((m, c) => (c.created_at > m ? c.created_at : m), "");
      return {
        id: p.id,
        email: u?.email ?? "—",
        country: p.country,
        createdAt: u?.created_at ?? p.created_at,
        lastSignIn: u?.last_sign_in_at ?? null,
        onboarded: !!p.consent_at,
        kids: kids.map((k) => k.grade).sort((a, b) => gradeIndex(a) - gradeIndex(b)),
        games30: games30.length,
        minutes30: Math.round(games30.reduce((s, r) => s + r.duration_seconds, 0) / 60),
        chats30: chats.filter((c) => c.parent_id === p.id).length,
        alerts30: alerts.filter((a) => a.parent_id === p.id && a.severity !== "info").length,
        lastActivity: [lastGame, lastChat].sort().at(-1) || null,
      };
    })
    .sort((a, b) => (b.lastActivity ?? b.createdAt).localeCompare(a.lastActivity ?? a.createdAt));

  return {
    kpi: {
      families: parents.length,
      onboarded: parents.filter((p) => p.consent_at).length,
      children: children.length,
      active7: active7.size,
      active30: active30.size,
      childActive7: childActive7.size,
      games7: results7.length,
      minutes7,
      minutesPerActiveChild: childActive7.size ? Math.round(minutes7 / childActive7.size) : 0,
      accuracy7: totalQ ? Math.round((results7.reduce((s, r) => s + r.correct, 0) / totalQ) * 100) : null,
      chats7: chats.filter((c) => Date.parse(c.created_at) >= Date.now() - 7 * DAY).length,
      chatEnabled: children.filter((c) => c.chat_enabled).length,
      alerts30: alerts.filter((a) => a.severity !== "info").length,
      urgent30: alerts.filter((a) => a.severity === "urgent").length,
      waiting: waitingRes.count ?? 0,
      invited: invited.size,
      invitedNotRegistered: [...invited].filter((e) => !registered.has(e)).length,
      friendships: (friendsRes.data ?? []).filter((f) => f.status === "active").length,
      withLimit: parents.filter((p) => p.daily_limit_minutes).length,
    },
    perDay,
    bySubject,
    topGames,
    byMechanic,
    byGrade,
    byCountry,
    alertsBySeverity,
    families,
  };
}
