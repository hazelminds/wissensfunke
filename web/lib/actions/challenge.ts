"use server";

import { getCurrentUser } from "@/lib/auth";
import { sendTransactionalEmail, EmailNotConfiguredError } from "@/lib/email";
import { countTodaysChallengeEmails, recordChallengeEmail, MAX_CHALLENGE_EMAILS_PER_DAY } from "@/lib/challengeEmails";

export interface ChallengeEmailState {
  status: "idle" | "sent" | "error";
  message?: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function fmtTime(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = Math.round(totalSeconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function buildChallengeEmailHtml(opts: {
  fromName: string;
  gameTitle: string;
  points: number;
  seconds: number;
  url: string;
}): string {
  const who = opts.fromName.trim();
  return `
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f6f5f3;padding:32px 16px;font-family:'Segoe UI',Arial,sans-serif;">
<tr><td align="center">
<table role="presentation" width="480" cellpadding="0" cellspacing="0" style="max-width:480px;background:#ffffff;border-radius:20px;border:1px solid #ececec;">
<tr><td style="padding:28px 32px;">
  <table role="presentation" cellpadding="0" cellspacing="0"><tr>
    <td bgcolor="#F5623D" style="width:36px;height:36px;border-radius:10px;background:#F5623D;text-align:center;vertical-align:middle;">
      <span style="color:#ffffff;font-weight:800;font-size:18px;">N</span>
    </td>
    <td style="padding-left:10px;">
      <span style="font-size:19px;font-weight:800;color:#1a1a1a;letter-spacing:-0.02em;">Noggl</span>
    </td>
  </tr></table>
</td></tr>
<tr><td style="padding:0 32px 32px;">
  <h1 style="margin:8px 0 16px;font-size:20px;color:#1a1a1a;">${escapeHtml(who)} fordert dich heraus!</h1>
  <p style="margin:0 0 20px;font-size:15px;line-height:1.6;color:#444444;">
    ${escapeHtml(who)} hat <strong>${escapeHtml(opts.gameTitle)}</strong> mit
    <strong>${opts.points} Punkten</strong> in ${fmtTime(opts.seconds)} gelöst — schlägst du das?
  </p>
  <table role="presentation" cellpadding="0" cellspacing="0"><tr>
    <td bgcolor="#F5623D" style="border-radius:999px;background:#F5623D;">
      <a href="${opts.url}" style="display:inline-block;padding:14px 32px;font-size:15px;font-weight:700;color:#ffffff;text-decoration:none;">
        Jetzt herausfordern
      </a>
    </td>
  </tr></table>
  <p style="margin:24px 0 0;font-size:13px;line-height:1.5;color:#888888;">
    Noggl ist kostenlos spielbar, kein Download nötig. Leg dir gleich ein Konto an, um deine
    eigenen Highscores zu speichern und selbst Freunde herauszufordern.
  </p>
</td></tr>
<tr><td style="padding:16px 32px;border-top:1px solid #ececec;">
  <p style="margin:0 0 4px;font-size:12px;color:#aaaaaa;">
    Hazelminds Communications Pte. Ltd. · 1 North Bridge Road, #B1-35, High Street Centre, Singapore 179094
  </p>
  <p style="margin:0;font-size:12px;">
    <a href="https://noggl.games/rechtliches/impressum" style="color:#aaaaaa;">Impressum</a>
    &nbsp;·&nbsp;
    <a href="https://noggl.games/rechtliches/datenschutz" style="color:#aaaaaa;">Datenschutz</a>
  </p>
</td></tr>
</table>
</td></tr>
</table>`;
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

export async function sendChallengeEmailAction(
  _prevState: ChallengeEmailState,
  formData: FormData,
): Promise<ChallengeEmailState> {
  const user = await getCurrentUser();
  if (!user) {
    return { status: "error", message: "Bitte melde dich an, um per E-Mail herauszufordern." };
  }

  const toEmail = String(formData.get("toEmail") ?? "").trim().toLowerCase();
  const fromName = String(formData.get("fromName") ?? "").trim().slice(0, 24);
  const gameTitle = String(formData.get("gameTitle") ?? "").trim();
  const url = String(formData.get("url") ?? "").trim();
  const points = Number(formData.get("points"));
  const seconds = Number(formData.get("seconds"));

  if (!fromName) {
    return {
      status: "error",
      message: "Bitte oben deinen Namen eintragen, damit dein Freund weiß, wer ihn/sie herausfordert.",
    };
  }
  if (!toEmail || !EMAIL_RE.test(toEmail)) {
    return { status: "error", message: "Bitte eine gültige E-Mail-Adresse eingeben." };
  }
  if (!gameTitle || !url || !Number.isFinite(points) || !Number.isFinite(seconds)) {
    return { status: "error", message: "Da ist etwas schiefgelaufen. Bitte nochmal versuchen." };
  }

  const sentToday = await countTodaysChallengeEmails(user.id);
  if (sentToday >= MAX_CHALLENGE_EMAILS_PER_DAY) {
    return {
      status: "error",
      message: `Du hast heute schon ${MAX_CHALLENGE_EMAILS_PER_DAY} Herausforderungen per E-Mail verschickt. Morgen geht's weiter.`,
    };
  }

  try {
    await sendTransactionalEmail({
      to: toEmail,
      subject: `${fromName} fordert dich bei "${gameTitle}" heraus!`,
      html: buildChallengeEmailHtml({ fromName, gameTitle, points, seconds, url }),
    });
  } catch (err) {
    if (err instanceof EmailNotConfiguredError) {
      return { status: "error", message: "E-Mail-Versand ist gerade nicht verfügbar." };
    }
    return { status: "error", message: "Versand fehlgeschlagen. Bitte später nochmal versuchen." };
  }

  await recordChallengeEmail(user.id, toEmail);
  return { status: "sent", message: toEmail };
}
