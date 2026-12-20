import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { appName, isLocale } from "@/config/app";
import { getDictionary } from "@/i18n";
import { fmt } from "@/i18n/format";
import { requestAccess } from "@/lib/beta";
import { currentUser, isActiveMember } from "@/lib/supabase/server";
import { signOut } from "../parent/actions";

// Account creato col codice ma non ancora attivato: la richiesta finisce in lista d'attesa
// (l'amministratore viene avvisato una volta sola) e qui non si vede nient'altro.
export default async function PendingPage({ params }: PageProps<"/[lang]/pending">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const session = await currentUser();
  if (!session?.user.email) redirect(`/${lang}/login`);
  if (await isActiveMember(session.user.email)) redirect(`/${lang}/onboarding`);

  await requestAccess(session.user.email, lang, session.user.id).catch((e) =>
    console.error("[beta] richiesta", e instanceof Error ? e.message : e),
  );
  const t = await getDictionary(lang);

  return (
    <main className="safe-area mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-8">
      <Link href={`/${lang}`} className="flex items-center gap-2 self-center font-display text-2xl font-extrabold">
        <img src="/icons/icon-192.png" alt="" className="h-12 w-12 rounded-2xl" />
        {appName}
      </Link>
      <div className="card flex flex-col gap-5 p-7">
        <h1 className="font-display text-3xl font-extrabold">⏳ {t.login.pendingTitle}</h1>
        <p className="rounded-2xl bg-brand-soft p-4 text-brand">{fmt(t.login.pendingText, { email: session.user.email })}</p>
        <form action={signOut.bind(null, lang)}>
          <button className="w-full text-sm text-ink-soft underline">{t.login.pendingOther}</button>
        </form>
      </div>
    </main>
  );
}
