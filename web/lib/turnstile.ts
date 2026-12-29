import "server-only";

/**
 * Zusätzliche Bot-Hürde fürs Herausforderungs-Mail-Formular (Cloudflare
 * Turnstile) -- NEBEN, nicht ANSTELLE von Login-Pflicht und Tageslimit
 * (siehe sendChallengeEmailAction). Fail-open, wenn kein Secret gesetzt
 * ist (z. B. lokale Entwicklung ohne eigenen Cloudflare-Key): die anderen
 * beiden Schutzschichten greifen weiterhin.
 */
export async function verifyTurnstileToken(token: string, remoteIp?: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    console.warn("TURNSTILE_SECRET_KEY nicht gesetzt -- Captcha-Prüfung übersprungen.");
    return true;
  }
  if (!token) return false;

  try {
    const body = new URLSearchParams({ secret, response: token });
    if (remoteIp) body.set("remoteip", remoteIp);

    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
    });
    if (!res.ok) return false;
    const data = (await res.json()) as { success?: boolean };
    return data.success === true;
  } catch {
    // Cloudflare nicht erreichbar -- lieber kurzzeitig offen als die
    // Funktion für alle echten Nutzer:innen zu blockieren.
    return true;
  }
}
