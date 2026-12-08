import { useEffect, useRef, useState } from "react";
import { ArrowLeft, LogOut, Mail, ShieldCheck, Wallet } from "lucide-react";

import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Notice } from "./ui/notice";
import { useDbSession } from "../lib/useDb";

/**
 * Saved-data sign-in: a 6-digit code sent to an email, or a wallet signature (no fee, no transaction).
 * Both point at the same private store, so people keep their things either way.
 */
export function DbSignIn({ heading = "Sign in to save your rounds", note, onDone }: { heading?: string; note?: string; onDone?: () => void }) {
  const session = useDbSession();
  const [step, setStep] = useState<"choose" | "email">("choose");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const waiting = session.codeSentTo;
  const codeRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (waiting) codeRef.current?.focus();
  }, [waiting]);

  useEffect(() => {
    if (session.signedIn) onDone?.();
  }, [session.signedIn, onDone]);

  if (session.loading) {
    return (
      <div className="rounded-2xl border border-border bg-card p-5 text-sm text-muted-foreground" aria-busy="true">
        Checking your sign-in…
      </div>
    );
  }

  if (session.signedIn) {
    return (
      <div className="rounded-2xl border border-border bg-card p-5">
        <p className="flex items-center gap-2 text-sm font-semibold">
          <ShieldCheck className="size-4 text-success" aria-hidden />
          Signed in
        </p>
        <p className="mt-1 break-words text-sm text-muted-foreground">
          {session.email ?? (session.wallet ? session.wallet.slice(0, 6) + "…" + session.wallet.slice(-4) : "")}
        </p>
        <Button variant="outline" className="mt-4 min-h-11 w-full" onClick={() => void session.signOut()}>
          <LogOut className="size-4" aria-hidden />
          Sign out
        </Button>
      </div>
    );
  }

  return (
    <section className="rounded-2xl border border-border bg-card p-5" aria-label={heading}>
      <h2 className="text-lg font-semibold">{heading}</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        {note ?? "Your best scores stay on this device. Sign in to keep them with you, private to you."}
      </p>

      {session.error && (
        <Notice tone="danger" className="mt-3">
          {session.error}
        </Notice>
      )}

      {step === "choose" && !waiting && (
        <div className="mt-4 space-y-2">
          <Button className="min-h-11 w-full" onClick={() => setStep("email")}>
            <Mail className="size-4" aria-hidden />
            Continue with email
          </Button>
          <Button variant="outline" className="min-h-11 w-full" disabled={session.signingIn} onClick={() => void session.signIn()}>
            <Wallet className="size-4" aria-hidden />
            {session.signingIn ? "Waiting for your wallet…" : "Sign in with a wallet"}
          </Button>
          <p className="pt-1 text-xs text-muted-foreground">
            The wallet asks for one free signature. It is not a transaction and costs no gas.
          </p>
        </div>
      )}

      {step === "email" && !waiting && (
        <form
          className="mt-4 space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            void session.sendCode(email.trim());
          }}
        >
          <label htmlFor="signin-email" className="block text-sm font-medium">
            Your email
          </label>
          <Input
            id="signin-email"
            type="email"
            inputMode="email"
            autoComplete="email"
            required
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="min-h-11"
          />
          <Button type="submit" className="min-h-11 w-full" disabled={session.signingIn || !email.trim()}>
            {session.signingIn ? "Sending…" : "Send me a code"}
          </Button>
          <Button type="button" variant="ghost" className="min-h-11 w-full" onClick={() => setStep("choose")}>
            <ArrowLeft className="size-4" aria-hidden />
            Back
          </Button>
        </form>
      )}

      {waiting && (
        <form
          className="mt-4 space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            void session.confirmCode(code.trim());
          }}
        >
          <p className="text-sm text-muted-foreground">
            Code sent to <span className="font-medium text-foreground">{waiting}</span>.
          </p>
          <label htmlFor="signin-code" className="block text-sm font-medium">
            6-digit code
          </label>
          <Input
            id="signin-code"
            ref={codeRef}
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]{6}"
            maxLength={6}
            required
            placeholder="123456"
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
            className="min-h-11 text-center text-lg tracking-[0.4em]"
          />
          <Button type="submit" className="min-h-11 w-full" disabled={session.signingIn || code.length !== 6}>
            {session.signingIn ? "Checking…" : "Sign in"}
          </Button>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <button
              type="button"
              className="text-muted-foreground underline"
              onClick={() => {
                setEmail(waiting);
                setCode("");
                setStep("email");
              }}
            >
              Use a different email
            </button>
            <button type="button" className="text-muted-foreground underline" disabled={session.signingIn} onClick={() => void session.sendCode(waiting)}>
              Resend code
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
