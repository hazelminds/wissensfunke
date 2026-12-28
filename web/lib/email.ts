import "server-only";

/**
 * Eigener Transaktions-E-Mail-Versand über Brevos REST-API (nicht über
 * Supabases SMTP-Einstellungen -- die sind fest mit Supabase Auth verdrahtet
 * und nur für Anmelde-/Reset-/Bestätigungs-Mails nutzbar, nicht für
 * beliebige eigene E-Mails wie Herausforderungen). Nutzt denselben
 * Brevo-Account/dieselbe verifizierte Absenderadresse, nur über die API
 * statt SMTP -- braucht dafür einen separaten API-Key (Brevo → SMTP & API →
 * API Keys), nicht den SMTP-Schlüssel von vorhin.
 */

const SENDER = { email: "info@noggl.games", name: "Noggl" };

export class EmailNotConfiguredError extends Error {
  constructor() {
    super("E-Mail-Versand ist nicht eingerichtet (BREVO_API_KEY fehlt).");
    this.name = "EmailNotConfiguredError";
  }
}

export async function sendTransactionalEmail(params: {
  to: string;
  subject: string;
  html: string;
}): Promise<void> {
  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey) throw new EmailNotConfiguredError();

  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "api-key": apiKey,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      sender: SENDER,
      to: [{ email: params.to }],
      subject: params.subject,
      htmlContent: params.html,
    }),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Brevo-Versand fehlgeschlagen (${res.status}): ${body.slice(0, 300)}`);
  }
}
