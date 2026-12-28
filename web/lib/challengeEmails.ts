import "server-only";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/auth";

/** Großzügig, aber begrenzt -- deckt normale Nutzung locker ab (wer
 * verschickt an einem Tag mehr als 20 Herausforderungen?), verhindert aber
 * Massenversand über unseren Account. */
export const MAX_CHALLENGE_EMAILS_PER_DAY = 20;

export async function countTodaysChallengeEmails(userId: string): Promise<number> {
  if (!isSupabaseConfigured()) return 0;
  const supabase = getSupabaseAdmin();
  const since = new Date();
  since.setUTCHours(0, 0, 0, 0);

  const { count } = await supabase
    .from("challenge_emails")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .gte("created_at", since.toISOString());

  return count ?? 0;
}

export async function recordChallengeEmail(params: {
  challengeId: string;
  userId: string;
  toEmail: string;
  gameTitle: string;
  fromName: string;
  fromEmail: string;
  challengerPoints: number;
  challengerSeconds: number;
}): Promise<void> {
  if (!isSupabaseConfigured()) return;
  const supabase = getSupabaseAdmin();
  await supabase.from("challenge_emails").insert({
    id: params.challengeId,
    user_id: params.userId,
    sent_to_email: params.toEmail,
    game_title: params.gameTitle,
    from_name: params.fromName,
    from_email: params.fromEmail,
    challenger_points: params.challengerPoints,
    challenger_seconds: params.challengerSeconds,
  });
}

export interface ChallengeRow {
  sentToEmail: string;
  gameTitle: string;
  fromName: string;
  fromEmail: string;
  challengerPoints: number;
  challengerSeconds: number;
}

/**
 * Markiert eine Herausforderung als angenommen -- nur beim ERSTEN Aufruf
 * (per `.is("completed_at", null)` in der WHERE-Bedingung): ein erneutes
 * Abschließen derselben Runde (Neuladen, zweiter Versuch über denselben
 * Link) darf die herausfordernde Person kein zweites Mal benachrichtigen.
 * Gibt die vollständige Zeile zurück (für den Inhalt der Benachrichtigungs-
 * Mail), oder `null`, wenn die ID unbekannt ist oder schon abgeschlossen war.
 */
export async function completeChallenge(
  challengeId: string,
  opponentPoints: number,
  opponentSeconds: number,
): Promise<ChallengeRow | null> {
  if (!isSupabaseConfigured()) return null;
  const supabase = getSupabaseAdmin();

  const { data, error } = await supabase
    .from("challenge_emails")
    .update({ completed_at: new Date().toISOString(), opponent_points: opponentPoints, opponent_seconds: opponentSeconds })
    .eq("id", challengeId)
    .is("completed_at", null)
    .select("sent_to_email, game_title, from_name, from_email, challenger_points, challenger_seconds")
    .maybeSingle();

  if (error || !data || !data.from_email || !data.game_title || !data.from_name) return null;
  return {
    sentToEmail: data.sent_to_email,
    gameTitle: data.game_title,
    fromName: data.from_name,
    fromEmail: data.from_email,
    challengerPoints: data.challenger_points ?? 0,
    challengerSeconds: data.challenger_seconds ?? 0,
  };
}
