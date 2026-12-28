"use server";

import { getCurrentUser } from "@/lib/auth";
import {
  submitScore,
  getLeaderboard,
  type ScoreCategory,
  type LeaderboardEntry,
  type SubmitScoreResult,
} from "@/lib/scores";
import { maybeCompleteChallenge } from "@/lib/actions/challenge";

/** Wird direkt aus den Spiel-Komponenten aufgerufen, wenn eine Runde
 * abgeschlossen ist -- verschluckt jeden Fehler, damit ein DB-Hänger nie
 * das Ergebnis-Erlebnis stört. Gäste (kein User) werden übersprungen, dann
 * ohne "neue Bestleistung" (kein Konto, keine Historie zum Vergleichen).
 *
 * `challengeId` kommt nur mit, wenn diese Runde über einen per E-Mail
 * verschickten Herausforderungs-Link gespielt wurde (siehe ChallengeButton/
 * `cid`-URL-Parameter) -- die Benachrichtigung an die herausfordernde
 * Person läuft BEWUSST unabhängig vom Login-Status hier (if (!user) return
 * weiter unten betrifft nur das eigene Punkte-Speichern, nicht die
 * Challenge-Benachrichtigung), weil auch Gäste eine Herausforderung
 * annehmen können sollen. */
export async function submitScoreAction(
  category: ScoreCategory,
  slug: string,
  points: number,
  timeSeconds: number,
  moves: number | null,
  challengeId?: string | null,
): Promise<SubmitScoreResult> {
  if (challengeId) {
    await maybeCompleteChallenge(challengeId, points, timeSeconds).catch(() => null);
  }
  try {
    const user = await getCurrentUser();
    if (!user) return { isNewBest: false, previousBest: null };
    return await submitScore(user.id, category, slug, points, timeSeconds, moves);
  } catch {
    // Bestenliste ist nice-to-have, nie blockierend fürs Spielerlebnis.
    return { isNewBest: false, previousBest: null };
  }
}

export async function getLeaderboardAction(category: ScoreCategory): Promise<LeaderboardEntry[]> {
  return getLeaderboard(category);
}
