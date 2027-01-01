"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/auth";
import { isEmailBanned } from "@/lib/userStatus";
import { verifyTurnstileFromFormData } from "@/lib/turnstile";

const CAPTCHA_FAILED_MESSAGE = "Sicherheitsprüfung fehlgeschlagen. Bitte nochmal versuchen.";

const BANNED_MESSAGE = "Dieses Konto wurde gesperrt. Bei Fragen wende dich an den Support.";

function siteUrl(): string {
  return process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
}

export interface MagicLinkState {
  status: "idle" | "sent" | "error";
  message?: string;
}

export async function signInWithMagicLink(
  _prevState: MagicLinkState,
  formData: FormData,
): Promise<MagicLinkState> {
  if (!isSupabaseConfigured()) {
    return { status: "error", message: "Anmeldung ist noch nicht eingerichtet." };
  }

  const email = String(formData.get("email") ?? "").trim();
  if (!email || !email.includes("@")) {
    return { status: "error", message: "Bitte eine gültige E-Mail-Adresse eingeben." };
  }
  // Bot-Hürde: dieser Flow verschickt eine Mail an eine beliebige Adresse
  // (und legt dabei sogar automatisch ein Konto an) -- ohne das wäre das
  // ein offenes Einfallstor, fremde Adressen mit Mails zuzuspammen.
  if (!(await verifyTurnstileFromFormData(formData))) {
    return { status: "error", message: CAPTCHA_FAILED_MESSAGE };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: `${siteUrl()}/auth/callback` },
  });

  if (error) {
    if (await isEmailBanned(email)) {
      return { status: "error", message: BANNED_MESSAGE };
    }
    return { status: "error", message: error.message };
  }
  return { status: "sent", message: email };
}

export interface PasswordFormState {
  status: "idle" | "error" | "success";
  message?: string;
}

/** Passwort-Login -- Fallback für den Fall, dass Magic-Link-Mails gerade
 * nicht ankommen (kein E-Mail-Roundtrip beim Anmelden nötig).
 *
 * Normalerweise wird nach Erfolg zur Startseite weitergeleitet -- außer ein
 * verstecktes `redirectTo=""`-Feld sagt "bitte nicht", z. B. wenn das
 * Formular innerhalb eines Popups (Plus-Kauf-Flow) läuft und selbst
 * entscheiden will, wie es nach dem Login weitergeht. */
export async function signInWithPassword(
  _prevState: PasswordFormState,
  formData: FormData,
): Promise<PasswordFormState> {
  if (!isSupabaseConfigured()) {
    return { status: "error", message: "Anmeldung ist noch nicht eingerichtet." };
  }

  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) {
    return { status: "error", message: "Bitte E-Mail und Passwort eingeben." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    if (await isEmailBanned(email)) {
      return { status: "error", message: BANNED_MESSAGE };
    }
    return { status: "error", message: "E-Mail oder Passwort ist falsch." };
  }
  if (formData.get("redirectTo") === "") {
    return { status: "success" };
  }
  redirect("/");
}

export interface RegisterState {
  status: "idle" | "sent" | "error" | "registered";
  message?: string;
}

/** Konto mit Passwort anlegen. Falls "Confirm email" in Supabase aktiv ist,
 * kommt trotzdem eine Bestätigungsmail -- der Passwort-Login als solcher
 * braucht danach aber keine Mail mehr.
 *
 * Normalerweise wird bei sofortiger Session (kein Mail-Bestätigungszwang)
 * zur Startseite weitergeleitet -- außer ein verstecktes `redirectTo=""`-
 * Feld sagt "bitte nicht" (siehe signInWithPassword). Dann gibt's
 * stattdessen den Status "registered" zurück, den der Aufrufer selbst
 * behandelt. */
export async function signUpWithPassword(
  _prevState: RegisterState,
  formData: FormData,
): Promise<RegisterState> {
  if (!isSupabaseConfigured()) {
    return { status: "error", message: "Anmeldung ist noch nicht eingerichtet." };
  }

  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const passwordConfirm = String(formData.get("passwordConfirm") ?? "");

  if (!email || !email.includes("@")) {
    return { status: "error", message: "Bitte eine gültige E-Mail-Adresse eingeben." };
  }
  if (password.length < 8) {
    return { status: "error", message: "Das Passwort muss mindestens 8 Zeichen haben." };
  }
  if (password !== passwordConfirm) {
    return { status: "error", message: "Die Passwörter stimmen nicht überein." };
  }
  // Bot-Hürde: verschickt eine Bestätigungsmail an eine beliebige Adresse
  // und legt ein neues Konto an.
  if (!(await verifyTurnstileFromFormData(formData))) {
    return { status: "error", message: CAPTCHA_FAILED_MESSAGE };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: `${siteUrl()}/auth/callback` },
  });

  if (error) {
    return { status: "error", message: error.message };
  }
  // Kein `identities`-Eintrag = die E-Mail existiert schon (Supabase gibt
  // aus Datenschutzgründen keinen expliziten Fehler dafür zurück).
  if (data.user && data.user.identities?.length === 0) {
    return { status: "error", message: "Für diese E-Mail existiert schon ein Konto." };
  }
  if (data.session) {
    if (formData.get("redirectTo") === "") {
      return { status: "registered", message: email };
    }
    redirect("/");
  }
  return { status: "sent", message: email };
}

export interface ForgotPasswordState {
  status: "idle" | "sent" | "error";
  message?: string;
}

export async function requestPasswordReset(
  _prevState: ForgotPasswordState,
  formData: FormData,
): Promise<ForgotPasswordState> {
  if (!isSupabaseConfigured()) {
    return { status: "error", message: "Anmeldung ist noch nicht eingerichtet." };
  }

  const email = String(formData.get("email") ?? "").trim();
  if (!email || !email.includes("@")) {
    return { status: "error", message: "Bitte eine gültige E-Mail-Adresse eingeben." };
  }
  // Bot-Hürde: ließe sich sonst nutzen, um beliebigen (auch fremden,
  // bereits registrierten) Adressen wiederholt Reset-Mails zu schicken.
  if (!(await verifyTurnstileFromFormData(formData))) {
    return { status: "error", message: CAPTCHA_FAILED_MESSAGE };
  }

  const supabase = await createClient();
  await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${siteUrl()}/auth/callback?next=/passwort-zuruecksetzen`,
  });
  // Immer "sent" zurückgeben, unabhängig davon ob die E-Mail existiert --
  // sonst ließe sich über diese Route abfragen, welche Adressen registriert sind.
  return { status: "sent", message: email };
}

export interface UpdatePasswordState {
  status: "idle" | "done" | "error";
  message?: string;
}

export async function updatePassword(
  _prevState: UpdatePasswordState,
  formData: FormData,
): Promise<UpdatePasswordState> {
  if (!isSupabaseConfigured()) {
    return { status: "error", message: "Anmeldung ist noch nicht eingerichtet." };
  }

  const password = String(formData.get("password") ?? "");
  const passwordConfirm = String(formData.get("passwordConfirm") ?? "");
  if (password.length < 8) {
    return { status: "error", message: "Das Passwort muss mindestens 8 Zeichen haben." };
  }
  if (password !== passwordConfirm) {
    return { status: "error", message: "Die Passwörter stimmen nicht überein." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    return { status: "error", message: error.message };
  }
  return { status: "done" };
}

export async function signOut() {
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  redirect("/");
}
