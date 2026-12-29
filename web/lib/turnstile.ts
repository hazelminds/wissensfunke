import "server-only";
import { headers } from "next/headers";

/**
 * Zusätzliche Bot-Hürde (Cloudflare Turnstile) für Formulare, die eine Mail
 * an eine beliebige Adresse auslösen können -- Herausforderungs-Mail,
 * Registrierung, Magic-Link-Login, Passwort-Reset. NEBEN, nicht ANSTELLE von
 * Login-Pflicht/Tageslimit (Herausforderungs-Mail) bzw. der ohnehin nötigen
 * E-Mail-Bestätigung. Fail-open, wenn kein Secret gesetzt ist (z. B. lokale
 * Entwicklung ohne eigenen Cloudflare-Key): die anderen Schutzschichten
 * greifen weiterhin.
 */
export async function verifyTurnstileFromFormData(formData: FormData): Promise<boolean> {
  const token = String(formData.get("cf-turnstile-response") ?? "");
  const h = await headers();
  const forwardedFor = h.get("x-forwarded-for");
  const remoteIp = forwardedFor ? forwardedFor.split(",")[0].trim() : (h.get("x-real-ip") ?? undefined);
  return verifyTurnstileToken(token, remoteIp ?? undefined);
}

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
