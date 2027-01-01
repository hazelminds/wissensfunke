"use client";

import { useActionState, useEffect, useState } from "react";
import Link from "next/link";
import { X, Check, Sparkles, ArrowLeft, Lock } from "lucide-react";
import { plusFeatures, plusTiers, type PlusTier } from "@/content/plus";
import { formatPrice } from "@/content/quizzes";
import { TurnstileWidget } from "@/components/TurnstileWidget";
import {
  signInWithPassword,
  signUpWithPassword,
  type PasswordFormState,
  type RegisterState,
} from "@/lib/actions/auth";

type Step = "tiers" | "account" | "checkout-stub";

export function PlusModal({
  open,
  onClose,
  isLoggedIn = false,
}: {
  open: boolean;
  onClose: () => void;
  /** Server-ermittelt (app/layout.tsx) -- entscheidet, ob vor dem Kauf noch
   * der Konto-Schritt dazwischengeschaltet wird. */
  isLoggedIn?: boolean;
}) {
  const [step, setStep] = useState<Step>("tiers");
  const [pendingTier, setPendingTier] = useState<PlusTier | null>(null);
  const [accountMode, setAccountMode] = useState<"register" | "login">("register");

  // Zustand zurücksetzen, sobald das Modal zugeht -- sonst sieht man beim
  // nächsten Öffnen noch den Konto-Schritt von vorhin.
  function handleClose() {
    setStep("tiers");
    setPendingTier(null);
    setAccountMode("register");
    onClose();
  }

  // Esc schließt, Scroll dahinter wird während des Modals eingefroren.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && handleClose();
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  if (!open) return null;

  function chooseTier(tier: PlusTier) {
    if (isLoggedIn) {
      setPendingTier(tier);
      setStep("checkout-stub");
      return;
    }
    // Gast: erst Konto, dann (automatisch) weiter zur Zahlung -- kein
    // zweiter Klick, kein Sprung auf eine andere Seite.
    setPendingTier(tier);
    setStep("account");
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={handleClose}
    >
      <div
        className="hairline relative flex w-full max-w-lg flex-col overflow-hidden rounded-3xl bg-surface shadow-2xl"
        style={{ maxHeight: "min(90vh, 44rem)" }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={handleClose}
          aria-label="Schließen"
          className="absolute top-4 right-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/10 text-white transition hover:bg-black/20"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Eigenes Scrollen statt auf den Seiten-Scroll zu setzen -- die Karte
         * ist auf maxHeight begrenzt, damit sie auf niedrigen Viewports (Handy,
         * kleines Browserfenster) nie über den Bildschirmrand hinausragt und
         * das Schließen-Kreuz oben immer erreichbar bleibt. */}
        <div className="overflow-y-auto">
          {step === "tiers" && (
            <TiersStep isLoggedIn={isLoggedIn} onChooseTier={chooseTier} />
          )}
          {step === "account" && pendingTier && (
            <AccountStep
              tier={pendingTier}
              mode={accountMode}
              onModeChange={setAccountMode}
              onBack={() => setStep("tiers")}
              onDone={() => setStep("checkout-stub")}
            />
          )}
          {step === "checkout-stub" && pendingTier && (
            <CheckoutStubStep tier={pendingTier} onBack={() => setStep("tiers")} />
          )}
        </div>
      </div>
    </div>
  );
}

function TiersStep({
  isLoggedIn,
  onChooseTier,
}: {
  isLoggedIn: boolean;
  onChooseTier: (tier: PlusTier) => void;
}) {
  return (
    <>
      <div className="relative overflow-hidden rounded-t-3xl bg-gradient-to-br from-primary to-coral px-6 pt-8 pb-7 text-center text-white">
        <div className="pointer-events-none absolute -top-10 -left-10 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute -right-8 -bottom-14 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
        <div className="relative mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15">
          <Sparkles className="h-7 w-7" />
        </div>
        <h2 className="relative font-display text-[26px] font-extrabold tracking-tight">
          Plus entdecken
        </h2>
        <p className="relative mx-auto mt-1.5 max-w-sm text-[13.5px] text-white/85">
          Alles frei — mehr Runden, mehr Tiefe, mehr Vergleich.
        </p>
      </div>

      {!isLoggedIn && (
        <p className="px-6 pt-5 text-center text-[12.5px] text-muted">
          Schon ein Konto?{" "}
          <Link href="/login" className="font-semibold text-primary-dark underline">
            Einloggen
          </Link>
        </p>
      )}

      <div className={`px-6 ${isLoggedIn ? "pt-6" : "pt-4"}`}>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {plusFeatures.map((f) => (
            <div key={f.title} className="hairline flex items-start gap-2.5 rounded-2xl bg-bg p-3.5">
              <span className="text-xl leading-none">{f.emoji}</span>
              <div>
                <p className="text-[13px] font-bold text-ink">{f.title}</p>
                <p className="mt-0.5 text-[11.5px] leading-snug text-muted">{f.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-3 px-6 pt-6 pb-6 sm:flex-row">
        {plusTiers.map((tier) => (
          <div
            key={tier.id}
            className={`relative flex flex-1 flex-col gap-3 rounded-2xl border-2 p-4 ${
              tier.highlight ? "border-primary bg-primary-soft" : "border-line bg-bg"
            }`}
          >
            {tier.highlight && (
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-primary px-3 py-1 text-[10.5px] font-bold whitespace-nowrap text-white">
                Bester Preis pro Runde
              </span>
            )}
            <div className="flex items-center gap-2">
              <span className="text-lg leading-none">{tier.emoji}</span>
              <p className="font-display text-[15px] font-bold text-ink">{tier.title}</p>
            </div>
            <div>
              <span className="font-display text-2xl font-extrabold text-ink">
                {formatPrice(tier.priceCents)}
              </span>
              <span className="ml-1 text-[12px] font-semibold text-muted">{tier.priceSuffix}</span>
            </div>
            <p className="text-[12px] leading-relaxed text-ink-soft">{tier.description}</p>
            <button
              type="button"
              onClick={() => onChooseTier(tier)}
              className={`mt-1 flex items-center justify-center gap-1.5 rounded-full py-2.5 text-[13.5px] font-bold transition ${
                tier.highlight
                  ? "glow-primary bg-primary text-white hover:opacity-90"
                  : "hairline text-ink hover:bg-surface"
              }`}
            >
              <Check className="h-4 w-4" /> Auswählen
            </button>
          </div>
        ))}
      </div>

      <p className="px-6 pb-6 text-center text-[11px] text-muted">
        Jederzeit kündbar. Kein Abo-Zwang beim Tages-Ticket.
        {!isLoggedIn && " Für den Kauf brauchst du ein kostenloses Konto -- dauert nur einen Moment."}
      </p>
    </>
  );
}

function AccountStep({
  tier,
  mode,
  onModeChange,
  onBack,
  onDone,
}: {
  tier: PlusTier;
  mode: "register" | "login";
  onModeChange: (mode: "register" | "login") => void;
  onBack: () => void;
  onDone: () => void;
}) {
  return (
    <div className="px-6 pt-6 pb-6">
      <button
        onClick={onBack}
        className="mb-4 flex items-center gap-1.5 text-[12.5px] font-semibold text-muted hover:text-ink"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Zurück
      </button>

      <div className="hairline mb-5 flex items-center gap-3 rounded-2xl bg-bg p-3.5">
        <span className="text-xl leading-none">{tier.emoji}</span>
        <div>
          <p className="text-[13px] font-bold text-ink">{tier.title}</p>
          <p className="text-[11.5px] text-muted">
            {formatPrice(tier.priceCents)} · {tier.priceSuffix}
          </p>
        </div>
      </div>

      <h3 className="font-display text-[19px] font-bold text-ink">Fast geschafft</h3>
      <p className="mt-1 mb-4 text-[13px] text-ink-soft">
        Für den Kauf brauchst du ein Konto -- damit du ihn verwalten/kündigen kannst und wir
        deine Zahlung zuordnen können.
      </p>

      <div className="hairline mb-4 flex rounded-full bg-bg p-1">
        <button
          onClick={() => onModeChange("register")}
          className={`flex-1 rounded-full py-2 text-[13px] font-bold transition ${
            mode === "register" ? "bg-primary text-white" : "text-ink-soft"
          }`}
        >
          Neu hier
        </button>
        <button
          onClick={() => onModeChange("login")}
          className={`flex-1 rounded-full py-2 text-[13px] font-bold transition ${
            mode === "login" ? "bg-primary text-white" : "text-ink-soft"
          }`}
        >
          Ich hab schon ein Konto
        </button>
      </div>

      {mode === "register" ? <InlineRegisterForm onDone={onDone} /> : <InlineLoginForm onDone={onDone} />}
    </div>
  );
}

const initialPasswordState: PasswordFormState = { status: "idle" };

/** Login innerhalb des Popups -- kein Mail-Roundtrip, deshalb nach Erfolg
 * sofort weiter zur Zahlung. `redirectTo=""` hält signInWithPassword davon
 * ab, stattdessen zur Startseite umzuleiten (siehe lib/actions/auth.ts). */
function InlineLoginForm({ onDone }: { onDone: () => void }) {
  const [state, formAction, pending] = useActionState(signInWithPassword, initialPasswordState);

  useEffect(() => {
    if (state.status === "success") onDone();
  }, [state.status, onDone]);

  return (
    <form action={formAction} className="flex flex-col gap-3">
      <input type="hidden" name="redirectTo" value="" />
      <label className="flex flex-col gap-1.5">
        <span className="text-[13px] font-bold text-ink">E-Mail-Adresse</span>
        <input
          type="email"
          name="email"
          required
          placeholder="du@example.com"
          className="rounded-xl border-2 border-line bg-surface px-4 py-3 text-[15px] text-ink outline-none focus:border-primary"
        />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className="text-[13px] font-bold text-ink">Passwort</span>
        <input
          type="password"
          name="password"
          required
          placeholder="••••••••"
          className="rounded-xl border-2 border-line bg-surface px-4 py-3 text-[15px] text-ink outline-none focus:border-primary"
        />
      </label>
      {state.status === "error" && (
        <p className="text-[13px] font-semibold text-red-dark">{state.message}</p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="glow-primary mt-1 flex items-center justify-center gap-1.5 rounded-full bg-primary py-3 text-[14px] font-bold text-white transition hover:opacity-90 disabled:opacity-60"
      >
        <Lock className="h-4 w-4" />
        {pending ? "Meldet an …" : "Einloggen & weiter zur Zahlung"}
      </button>
    </form>
  );
}

const initialRegisterState: RegisterState = { status: "idle" };

/** Registrierung innerhalb des Popups. Ist bei euch eine Mail-Bestätigung
 * Pflicht (Standard), gibt's nach dem Absenden keine sofortige Session --
 * dann zeigen wir "Bestätige deine E-Mail" statt direkt weiterzuspringen;
 * erst danach (erneuter Kauf-Klick) geht's zur Zahlung weiter. */
function InlineRegisterForm({ onDone }: { onDone: () => void }) {
  const [state, formAction, pending] = useActionState(signUpWithPassword, initialRegisterState);

  useEffect(() => {
    if (state.status === "registered") onDone();
  }, [state.status, onDone]);

  if (state.status === "sent") {
    return (
      <div className="flex flex-col gap-2 rounded-2xl border-2 border-green bg-green-soft p-5 text-center">
        <span className="text-2xl">📬</span>
        <p className="font-display text-[15px] font-bold text-green-dark">Fast geschafft!</p>
        <p className="text-sm text-ink-soft">
          Check dein Postfach ({state.message}) und bestätige dein Konto über den Link -- danach
          kannst du den Kauf hier abschließen.
        </p>
      </div>
    );
  }

  return (
    <form action={formAction} className="flex flex-col gap-3">
      <input type="hidden" name="redirectTo" value="" />
      <label className="flex flex-col gap-1.5">
        <span className="text-[13px] font-bold text-ink">E-Mail-Adresse</span>
        <input
          type="email"
          name="email"
          required
          placeholder="du@example.com"
          className="rounded-xl border-2 border-line bg-surface px-4 py-3 text-[15px] text-ink outline-none focus:border-primary"
        />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className="text-[13px] font-bold text-ink">Passwort</span>
        <input
          type="password"
          name="password"
          required
          minLength={8}
          placeholder="Mind. 8 Zeichen"
          className="rounded-xl border-2 border-line bg-surface px-4 py-3 text-[15px] text-ink outline-none focus:border-primary"
        />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className="text-[13px] font-bold text-ink">Passwort bestätigen</span>
        <input
          type="password"
          name="passwordConfirm"
          required
          minLength={8}
          placeholder="••••••••"
          className="rounded-xl border-2 border-line bg-surface px-4 py-3 text-[15px] text-ink outline-none focus:border-primary"
        />
      </label>

      <TurnstileWidget size="compact" />

      {state.status === "error" && (
        <p className="text-[13px] font-semibold text-red-dark">{state.message}</p>
      )}

      <p className="text-center text-[11.5px] text-muted">
        Mit dem Anlegen eines Kontos akzeptierst du unsere{" "}
        <Link href="/rechtliches/agb" className="underline">
          AGB
        </Link>{" "}
        und unsere{" "}
        <Link href="/rechtliches/datenschutz" className="underline">
          Datenschutzerklärung
        </Link>
        .
      </p>

      <button
        type="submit"
        disabled={pending}
        className="glow-primary mt-1 flex items-center justify-center gap-1.5 rounded-full bg-primary py-3 text-[14px] font-bold text-white transition hover:opacity-90 disabled:opacity-60"
      >
        <Lock className="h-4 w-4" />
        {pending ? "Legt Konto an …" : "Konto anlegen & weiter zur Zahlung"}
      </button>
    </form>
  );
}

function CheckoutStubStep({ tier, onBack }: { tier: PlusTier; onBack: () => void }) {
  return (
    <div className="px-6 pt-6 pb-8 text-center">
      <button
        onClick={onBack}
        className="mb-4 flex items-center gap-1.5 text-[12.5px] font-semibold text-muted hover:text-ink"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Zurück
      </button>
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/15">
        <Sparkles className="h-7 w-7 text-primary" />
      </div>
      <h3 className="font-display text-[19px] font-bold text-ink">Weiter zu micropayment.ch</h3>
      <p className="mt-2 text-[13px] text-ink-soft">
        {tier.title} · {formatPrice(tier.priceCents)} {tier.priceSuffix}
        <br />
        Die Zahlungsanbindung kommt als Nächstes -- hier würde es gleich zur Zahlungsseite gehen.
      </p>
    </div>
  );
}
