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

export async function recordChallengeEmail(userId: string, toEmail: string): Promise<void> {
  if (!isSupabaseConfigured()) return;
  const supabase = getSupabaseAdmin();
  await supabase.from("challenge_emails").insert({ user_id: userId, sent_to_email: toEmail });
}
