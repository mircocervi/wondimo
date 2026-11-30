import { NextResponse } from "next/server";
import { z } from "zod";
import { requestAccess } from "@/lib/beta";

// Chi prova a registrarsi senza invito: entra in lista d'attesa e l'amministratore viene avvisato.
// La risposta è sempre la stessa, così non si può scoprire chi è già iscritto.
const body = z.object({ email: z.email().max(254), locale: z.string().max(5) });

export async function POST(request: Request) {
  const parsed = body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  await requestAccess(parsed.data.email, parsed.data.locale).catch((e) => console.error("[beta] richiesta", e instanceof Error ? e.message : e));
  return NextResponse.json({ ok: true });
}
