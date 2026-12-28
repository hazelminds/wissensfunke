import Link from "next/link";
import { Swords } from "lucide-react";
import { formatTimeLabel } from "@/lib/formatTime";

/** Kopfzeile eines Challenge-Links: zeigt, wer die Runde verschickt hat und
 * mit welchem Ergebnis -- bevor man selbst überhaupt angefangen hat. */
export function ChallengeBanner({ name, points, seconds }: { name: string; points: number; seconds: number }) {
  return (
    <div className="hairline flex items-center gap-2.5 rounded-2xl bg-primary-soft px-4 py-3.5 text-sm text-primary-dark">
      <Swords className="h-4 w-4 shrink-0" />
      <p>
        <strong>{name}</strong> hat dir eine Challenge geschickt: {points} Punkte in{" "}
        {formatTimeLabel(seconds)} — schlag sie!
      </p>
    </div>
  );
}

/** Ergebnis-Vergleich nach einer abgeschlossenen Challenge-Runde. */
export function ChallengeCompare({
  myPoints,
  mySeconds,
  opponentName,
  opponentPoints,
  opponentSeconds,
  showAccountCta = false,
}: {
  myPoints: number;
  mySeconds: number;
  opponentName: string;
  opponentPoints: number;
  opponentSeconds: number;
  /** True, wenn diese Runde über einen Challenge-Link gespielt wurde UND die
   * spielende Person (noch) kein eigenes Konto hat -- genau der Moment, in
   * dem "leg dir ein Konto an" am meisten Sinn ergibt: mitten im Erlebnis,
   * nicht erst in der Einladungs-Mail vorher. */
  showAccountCta?: boolean;
}) {
  const verdict =
    myPoints > opponentPoints
      ? "Du gewinnst! 🎉"
      : myPoints < opponentPoints
        ? `${opponentName} gewinnt.`
        : "Unentschieden!";

  return (
    <div className="hairline flex flex-col gap-3 rounded-2xl bg-primary-soft p-4 text-primary-dark">
      <p className="flex items-center gap-2 font-display font-bold">
        <Swords className="h-4 w-4" /> {verdict}
      </p>
      <div className="flex items-center justify-between gap-3 text-[13px]">
        <span>
          Du: <strong>{myPoints} Punkte</strong>
          <br />
          <span className="text-xs">{formatTimeLabel(mySeconds)}</span>
        </span>
        <span className="text-right">
          {opponentName}: <strong>{opponentPoints} Punkte</strong>
          <br />
          <span className="text-xs">{formatTimeLabel(opponentSeconds)}</span>
        </span>
      </div>
      {showAccountCta && (
        <Link
          href="/registrieren"
          className="rounded-full bg-primary px-4 py-2.5 text-center text-[13px] font-semibold text-white transition hover:opacity-90"
        >
          🎉 Leg dir jetzt ein Konto an, um dein Ergebnis zu speichern und selbst Freunde herauszufordern
        </Link>
      )}
    </div>
  );
}
