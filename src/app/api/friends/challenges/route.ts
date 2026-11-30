import { NextResponse } from "next/server";
import { randomInt } from "node:crypto";
import { z } from "zod";
import { supabaseAdmin } from "@/lib/supabase/server";
import { friendContext } from "@/lib/friends-api";
import { buildRound, gameById, nearestGrade } from "@/games/registry";
import { gradeIndex, lowerGrade } from "@/config/grades";

// Nuova sfida: stesse prove per entrambi (stesso seme), sul programma del più piccolo dei due.
const body = z.object({ childId: z.uuid(), friendshipId: z.uuid(), gameId: z.string().max(80) });

export async function POST(request: Request) {
  const parsed = body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  const { childId, friendshipId, gameId } = parsed.data;
  const game = gameById(gameId);
  if (!game) return NextResponse.json({ error: "bad_request" }, { status: 400 });

  const ctx = await friendContext(childId, friendshipId);
  if ("error" in ctx) return ctx.error;
  const admin = supabaseAdmin();
  const { data: kids } = await admin.from("children").select("id, grade").in("id", [childId, ctx.friendship.friendId]);
  if (kids?.length !== 2) return NextResponse.json({ error: "not_found" }, { status: 404 });
  // L'argomento deve essere nel programma del più piccolo dei due (o di una classe vicina).
  const shared = lowerGrade(kids[0].grade, kids[1].grade);
  const grade = nearestGrade(game.skill, shared);
  if (Math.abs(gradeIndex(grade) - gradeIndex(shared)) > 1) return NextResponse.json({ error: "too_hard" }, { status: 400 });
  const seed = randomInt(1, 2 ** 31 - 1);
  const total = buildRound(game, { grade, locale: "it" }, seed).steps;

  const { data } = await admin
    .from("challenges")
    .insert({
      friendship_id: friendshipId,
      from_child: childId,
      to_child: ctx.friendship.friendId,
      game_id: game.id,
      level: gradeIndex(grade),
      seed,
      total,
    })
    .select("id")
    .single();
  return NextResponse.json({ id: data?.id });
}
