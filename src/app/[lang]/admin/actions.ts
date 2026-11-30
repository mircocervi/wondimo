"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { approve, isAdmin, refuse } from "@/lib/beta";
import { currentParent, supabaseAdmin } from "@/lib/supabase/server";
import { isUnlocked } from "@/lib/parent-gate";

/** Solo un amministratore, con l'area sbloccata dal PIN se ne ha uno. */
async function requireAdmin(lang: string) {
  const s = await currentParent();
  if (!s || !isAdmin(s.user.email)) redirect(`/${lang}`);
  const { data } = await supabaseAdmin().from("parents").select("pin_hash").eq("id", s.user.id).maybeSingle();
  if (data?.pin_hash && !(await isUnlocked(s.user.id))) redirect(`/${lang}/parent`);
  return s.user.email!;
}

const email = z.email().max(254).transform((e) => e.toLowerCase());

export async function approveRequest(lang: string, target: string) {
  const by = await requireAdmin(lang);
  const parsed = email.safeParse(target);
  if (parsed.success) await approve(parsed.data, by);
  revalidatePath(`/${lang}/admin`);
}

export async function refuseRequest(lang: string, target: string) {
  await requireAdmin(lang);
  const parsed = email.safeParse(target);
  if (parsed.success) await refuse(parsed.data);
  revalidatePath(`/${lang}/admin`);
}

export async function inviteDirectly(lang: string, form: FormData) {
  const by = await requireAdmin(lang);
  const parsed = email.safeParse(String(form.get("email") ?? "").trim());
  if (!parsed.success) redirect(`/${lang}/admin?invite=invalid`);
  await approve(parsed.data, by);
  revalidatePath(`/${lang}/admin`);
  redirect(`/${lang}/admin?invite=ok`);
}
