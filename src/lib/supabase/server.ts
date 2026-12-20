import "server-only";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;

/** Client con la sessione del genitore: tutte le query passano dalla RLS. */
export async function supabaseServer() {
  const cookieStore = await cookies();
  return createServerClient<Database>(url, publishableKey, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (toSet) => {
        try {
          toSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Chiamato da un Server Component: il refresh della sessione lo fa il proxy.
        }
      },
    },
  });
}

/**
 * Client con privilegi di servizio: bypassa la RLS. Usarlo SOLO dopo aver verificato
 * lato server l'identità del genitore e l'appartenenza del bambino alla famiglia.
 */
export function supabaseAdmin() {
  return createClient<Database>(url, process.env.SUPABASE_SECRET_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/** Utente autenticato (verificato col server di auth), attivo o in attesa di attivazione, oppure null. */
export async function currentUser() {
  const supabase = await supabaseServer();
  const { data } = await supabase.auth.getUser();
  return data.user ? { supabase, user: data.user } : null;
}

/** Account attivo: email tra gli invitati o approvati dall'amministratore (public.beta_invites). */
export async function isActiveMember(email: string | null | undefined) {
  if (!email) return false;
  const { data } = await supabaseAdmin().from("beta_invites").select("email").eq("email", email.toLowerCase()).maybeSingle();
  return !!data;
}

/**
 * Genitore autenticato E attivato, oppure null. Chi si è registrato ma non è ancora stato
 * attivato non passa da qui: vede solo la pagina di attesa (vedi /[lang]/pending).
 */
export async function currentParent() {
  const session = await currentUser();
  if (!session || !(await isActiveMember(session.user.email))) return null;
  return session;
}
