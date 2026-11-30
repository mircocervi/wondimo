import { notFound } from "next/navigation";
import { isLocale } from "@/config/app";
import { gradeAt, isVoiceFirst } from "@/config/grades";
import { gameById, isLegacyGameId, legacyGrade, nearestGrade } from "@/games/registry";
import { getDictionary } from "@/i18n";
import { requireChild } from "@/lib/kid";
import { supabaseAdmin } from "@/lib/supabase/server";
import { KidGate } from "@/components/kid-gate";
import { GameLoader } from "./game-loader";

export default async function GamePage({ params, searchParams }: PageProps<"/[lang]/play/[childId]/games/[gameId]">) {
  const { lang, childId, gameId: rawId } = await params;
  const { challenge: challengeId } = (await searchParams) as { challenge?: string };
  if (!isLocale(lang)) notFound();
  const gameId = decodeURIComponent(rawId);
  const game = gameById(gameId);
  if (!game) notFound();
  const t = await getDictionary(lang);
  const { child, parent } = await requireChild(lang, childId);

  // Sfida tra amici: stesso seme e stessa classe per entrambi, giocabile una sola volta.
  let challenge: { id: string; seed: number } | null = null;
  let grade = nearestGrade(game.skill, child.grade);
  if (challengeId && /^[0-9a-f-]{36}$/.test(challengeId)) {
    const { data: ch } = await supabaseAdmin()
      .from("challenges")
      .select("id, seed, level, game_id, from_child, to_child, from_correct, to_correct, expires_at")
      .eq("id", challengeId)
      .maybeSingle();
    const mine = ch && (ch.from_child === childId ? ch.from_correct : ch.to_child === childId ? ch.to_correct : -1);
    if (ch && gameById(ch.game_id)?.id === game.id && mine === null && new Date(ch.expires_at) > new Date()) {
      challenge = { id: ch.id, seed: ch.seed };
      // le sfide create prima del programma per classe salvavano un "livello" 0–6
      grade = nearestGrade(game.skill, isLegacyGameId(ch.game_id) ? legacyGrade(ch.level) : gradeAt(ch.level));
    }
  }

  return (
    <KidGate
      childId={childId}
      lang={lang}
      dailyLimitMinutes={parent.daily_limit_minutes}
      quietStart={parent.quiet_hours_start}
      quietEnd={parent.quiet_hours_end}
      texts={{ timeUp: t.kid.timeUp, quietHours: t.kid.quietHours, parentArea: t.kid.parentArea }}
    >
      <GameLoader
        lang={lang}
        childId={childId}
        parentId={parent.id}
        gameId={game.id}
        grade={grade}
        challenge={challenge}
        readAloud={isVoiceFirst(child.grade)}
        t={t.games}
        backToFriends={t.kid.friends.title}
      />
    </KidGate>
  );
}
