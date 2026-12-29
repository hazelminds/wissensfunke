"use client";

import Script from "next/script";

/**
 * Cloudflare Turnstile -- muss innerhalb eines <form> stehen: das Skript
 * legt dann von selbst ein verstecktes Feld namens "cf-turnstile-response"
 * an und befüllt es, sobald die Prüfung durchläuft (meist unsichtbar, ohne
 * Zutun). sendChallengeEmailAction liest genau dieses Feld aus den
 * übermittelten Formulardaten.
 *
 * Ohne gesetzten Site-Key (z. B. lokale Entwicklung) wird nichts gerendert
 * -- lib/turnstile.ts prüft serverseitig entsprechend nicht (fail-open).
 */
export function TurnstileWidget() {
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  if (!siteKey) return null;

  return (
    <>
      <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" strategy="lazyOnload" async defer />
      {/* "compact" (~130px breit) statt der Standardgröße (~300px breit) --
          passt sonst nicht in den schmalen Herausforderungs-Kasten (220px). */}
      <div className="cf-turnstile" data-sitekey={siteKey} data-theme="dark" data-size="compact" />
    </>
  );
}
