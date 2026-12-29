"use client";

import { useActionState, useState } from "react";
import { Check, Mail, Swords } from "lucide-react";
import { sendChallengeEmailAction, type ChallengeEmailState } from "@/lib/actions/challenge";
import { TurnstileWidget } from "@/components/TurnstileWidget";

const initialEmailState: ChallengeEmailState = { status: "idle" };

/**
 * "Freund herausfordern" -- baut den Link mit dem optional eingegebenen
 * Namen, öffnet bevorzugt den nativen Teilen-Dialog (WhatsApp/Mail/Nachrichten
 * je nach Gerät), fällt ohne `navigator.share` (z. B. Desktop) auf Kopieren
 * in die Zwischenablage zurück. Kein Konto nötig, um selbst zu challengen.
 *
 * Zusätzlich: direkter E-Mail-Versand über unseren eigenen Account (Brevo) --
 * bewusst nur für eingeloggte Nutzer:innen (serverseitig geprüft in
 * sendChallengeEmailAction), damit niemand unseren Account/unsere Domain für
 * wahllosen Massenversand missbrauchen kann. Der Link-Teilen-Button oben
 * bleibt für alle (auch Gäste) offen, der ist rein clientseitig.
 */
export function ChallengeButton({
  buildUrl,
  shareTitle,
  buildShareText,
  points,
  seconds,
}: {
  buildUrl: (name: string) => string;
  shareTitle: string;
  buildShareText: (name: string) => string;
  points: number;
  seconds: number;
}) {
  const [name, setName] = useState("");
  const [copied, setCopied] = useState(false);
  const [showEmailForm, setShowEmailForm] = useState(false);
  const [emailState, emailAction, emailPending] = useActionState(sendChallengeEmailAction, initialEmailState);
  // Einmal pro Komponenten-Instanz erzeugt (nicht bei jedem Render neu) --
  // reist im Link mit (`cid`-Parameter) und landet in derselben Form auch
  // als verstecktes Feld, damit submitScoreAction später beim Abschluss der
  // Gegenseite genau diese Herausforderung wiederfindet und die
  // Benachrichtigung auslöst. Nur die E-Mail-Variante kriegt eine ID -- der
  // reine Teilen-Link oben bleibt unverändert, da niemand benachrichtigt
  // werden muss, wenn per WhatsApp/Kopieren geteilt wird.
  const [challengeId] = useState(() => (typeof crypto !== "undefined" ? crypto.randomUUID() : ""));

  async function challenge() {
    const trimmedName = name.trim();
    const url = buildUrl(trimmedName);
    const text = buildShareText(trimmedName);

    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title: shareTitle, text, url });
      } catch {
        // Dialog abgebrochen -- kein Fehlerzustand nötig.
      }
      return;
    }

    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Zwischenablage nicht verfügbar (z. B. kein HTTPS/Berechtigung) --
      // ohne Teilen-Dialog und ohne Zwischenablage bleibt nur der erneute
      // Versuch, kein zusätzlicher Fallback nötig für diesen Rand-Fall.
    }
  }

  const nameInput = (
    <input
      value={name}
      onChange={(e) => setName(e.target.value)}
      placeholder={showEmailForm ? "Dein Name (nötig für E-Mail)" : "Dein Name (optional)"}
      required={showEmailForm}
      maxLength={24}
      className="hairline w-full max-w-[220px] rounded-full bg-surface px-4 py-2 text-center text-sm text-ink outline-none placeholder:text-muted"
    />
  );

  return (
    <div className="flex flex-col items-center gap-2.5">
      {/* Name-Feld sitzt hier oben nur, solange die E-Mail-Variante NICHT
          aufgeklappt ist -- sobald sie's ist, zieht es direkt in den
          E-Mail-Block um (siehe unten), statt optisch am "Freund
          herausfordern"-Button darüber zu hängen, mit dem es nichts zu tun
          hat (Tania hat das Feld sonst selbst übersehen). */}
      {!showEmailForm && nameInput}

      <button
        onClick={challenge}
        className="hairline inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-semibold text-ink transition hover:bg-surface"
      >
        {copied ? <Check className="h-4 w-4" /> : <Swords className="h-4 w-4" />}
        {copied ? "Link kopiert!" : "Freund herausfordern"}
      </button>

      {emailState.status !== "sent" && (
        <button
          onClick={() => setShowEmailForm((v) => !v)}
          className="text-[12px] font-semibold text-muted hover:text-ink"
        >
          oder per E-Mail herausfordern
        </button>
      )}

      {showEmailForm && emailState.status !== "sent" && (
        <form
          action={emailAction}
          className="hairline flex w-full max-w-[220px] flex-col items-center gap-2 rounded-2xl bg-surface/60 p-3"
        >
          <input type="hidden" name="fromName" value={name} />
          <input type="hidden" name="gameTitle" value={shareTitle} />
          <input
            type="hidden"
            name="url"
            value={`${buildUrl(name.trim())}&cid=${encodeURIComponent(challengeId)}`}
          />
          <input type="hidden" name="points" value={points} />
          <input type="hidden" name="seconds" value={seconds} />
          <input type="hidden" name="challengeId" value={challengeId} />
          {nameInput}
          <input
            type="email"
            name="toEmail"
            required
            placeholder="E-Mail deines Freundes"
            className="hairline w-full rounded-full bg-surface px-4 py-2 text-center text-sm text-ink outline-none placeholder:text-muted"
          />
          <TurnstileWidget size="compact" />
          {emailState.status === "error" && (
            <p className="text-center text-[12px] font-semibold text-red-dark">{emailState.message}</p>
          )}
          <button
            type="submit"
            disabled={emailPending}
            className="hairline inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-semibold text-ink transition hover:bg-surface disabled:opacity-60"
          >
            <Mail className="h-4 w-4" />
            {emailPending ? "Sende …" : "Per E-Mail senden"}
          </button>
        </form>
      )}

      {emailState.status === "sent" && (
        <p className="text-center text-[12px] font-semibold text-green-dark">
          📬 Herausforderung an {emailState.message} verschickt!
        </p>
      )}
    </div>
  );
}
