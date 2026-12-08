import { useEffect, useState } from "react";
import { ArrowLeft, LogOut, Mail, ShieldCheck, Wallet } from "lucide-react";

import { Button } from "./ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "./ui/dialog";
import { Input } from "./ui/input";
import { Notice } from "./ui/notice";
import { useDbSession } from "../lib/useDb";

/** The small chip in the game header: says who is signed in and opens the dialog. */
export function SignInButton({ onClick }: { onClick: () => void }) {
  const session = useDbSession();
  const who = session.email ?? session.wallet;
  return (
    <button type="button" aria-label={session.signedIn ? "You are signed in, open sign-in" : "Sign in to save your scores"} onClick={onClick}>
      {session.signedIn ? <ShieldCheck size={20} aria-hidden /> : <Mail size={20} aria-hidden />}
      <span className="sr-only">{who ? who.slice(0, 24) : ""}</span>
    </button>
  );
}

/**
 * Saved-data sign-in as a dialog: a 6-digit code sent to an email, or one wallet signature.
 * Both reach the same private store, so a player's rounds follow them either way.
 */
export function SignInDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const session = useDbSession();
  const [step, setStep] = useState<"choose" | "email">("choose");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const waiting = session.codeSentTo;

  useEffect(() => {
    if (open) {
      setStep("choose");
      setCode("");
    }
  }, [open]);

  useEffect(() => {
    if (waiting) document.getElementById("signin-code")?.focus();
  }, [waiting]);

  useEffect(() => {
    if (session.signedIn && open) onClose();
  }, [session.signedIn, open, onClose]);

  return (
    <Dialog open={open} onOpenChange={(next) => { if (!next) onClose(); }}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{session.signedIn ? "Your saved rounds" : "Save your rounds"}</DialogTitle>
          <DialogDescription>
            {session.signedIn
              ? "Your rounds are private to you. Sign out on this device when you are done."
              : "Sign in with your email or a wallet. Your rounds stay private to you, and your score on the leaderboard still goes on the chain."}
          </DialogDescription>
        </DialogHeader>

        {session.loading && <p className="text-sm text-muted-foreground" aria-busy="true">Checking your sign-in…</p>}

        {session.error && <Notice tone="danger">{session.error}</Notice>}

        {!session.loading && session.signedIn && (
          <div className="space-y-3">
            <p className="flex items-center gap-2 break-words text-sm font-medium">
              <ShieldCheck className="size-4 shrink-0 text-success" aria-hidden />
              {session.email ?? (session.wallet ? session.wallet.slice(0, 6) + "…" + session.wallet.slice(-4) : "")}
            </p>
            <Button variant="outline" className="min-h-11 w-full" onClick={() => void session.signOut().then(onClose)}>
              <LogOut className="size-4" aria-hidden />
              Sign out
            </Button>
          </div>
        )}

        {!session.loading && !session.signedIn && step === "choose" && !waiting && (
          <div className="space-y-2">
            <Button className="min-h-11 w-full" onClick={() => setStep("email")}>
              <Mail className="size-4" aria-hidden />
              Continue with email
            </Button>
            <Button variant="outline" className="min-h-11 w-full" disabled={session.signingIn} onClick={() => void session.signIn()}>
              <Wallet className="size-4" aria-hidden />
              {session.signingIn ? "Waiting for your wallet…" : "Sign in with a wallet"}
            </Button>
            <p className="pt-1 text-xs text-muted-foreground">The wallet asks for one free signature. It is not a transaction and costs no gas.</p>
          </div>
        )}

        {!session.signedIn && step === "email" && !waiting && (
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              void session.sendCode(email.trim());
            }}
          >
            <label htmlFor="signin-email" className="block text-sm font-medium">Your email</label>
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

        {!session.signedIn && waiting && (
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              void session.confirmCode(code.trim());
            }}
          >
            <p className="text-sm text-muted-foreground">
              Code sent to <span className="font-medium text-foreground">{waiting}</span>.
            </p>
            <label htmlFor="signin-code" className="block text-sm font-medium">6-digit code</label>
            <Input
              id="signin-code"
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
              <button type="button" className="text-muted-foreground underline" onClick={() => { setEmail(waiting); setCode(""); setStep("email"); }}>
                Use a different email
              </button>
              <button type="button" className="text-muted-foreground underline" disabled={session.signingIn} onClick={() => void session.sendCode(waiting)}>
                Resend code
              </button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
