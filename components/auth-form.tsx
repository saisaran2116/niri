"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { authClient } from "../lib/auth-client";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const signup = mode === "signup";
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const fields = new FormData(event.currentTarget);
    const name = String(fields.get("name") ?? "").trim();
    const email = String(fields.get("email") ?? "").trim();
    const password = String(fields.get("password") ?? "");
    if (signup && !name) {
      setError("Enter your name.");
      return;
    }

    setError("");
    setPending(true);
    setShowPassword(false);
    try {
      const result = signup
        ? await authClient.signUp.email({ name, email, password })
        : await authClient.signIn.email({ email, password });
      if (result.error) {
        if (result.error.status === 429) {
          setError("Too many attempts. Wait a minute and try again.");
        } else if (!signup && result.error.status === 401) {
          setError("The email or password is incorrect.");
        } else {
          setError(signup ? "We couldn’t create the account. Check your details or sign in if you already have one." : "We couldn’t sign you in. Try again.");
        }
        return;
      }
      window.location.assign("/account");
    } catch {
      setError("We couldn’t reach the account service. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form method="post" className="space-y-4" onSubmit={submit} aria-busy={pending}>
      {signup && <label className="grid gap-1.5 text-sm font-bold">
        Name
        <input name="name" className="input min-h-12 w-full bg-base-200" autoComplete="name" maxLength={80} required />
      </label>}
      <label className="grid gap-1.5 text-sm font-bold">
        Email
        <input name="email" type="email" className="input min-h-12 w-full bg-base-200" autoComplete="email" autoCapitalize="none" maxLength={254} required />
      </label>
      <div className="grid gap-1.5">
        <label htmlFor="auth-password" className="text-sm font-bold">Password</label>
        <div className="relative">
          <input id="auth-password" name="password" type={showPassword ? "text" : "password"}
            className="input min-h-12 w-full bg-base-200 pr-14" autoComplete={signup ? "new-password" : "current-password"}
            autoCapitalize="none" spellCheck={false} minLength={signup ? 12 : undefined} maxLength={128}
            aria-describedby={signup ? "password-hint" : undefined} required />
          <button type="button" className="btn btn-ghost absolute top-0.5 right-0.5 size-11 p-0 text-base-content/75"
            aria-label={showPassword ? "Hide password" : "Show password"} aria-controls="auth-password"
            onClick={() => setShowPassword((visible) => !visible)}>
            {showPassword ? <EyeOff size={19} aria-hidden="true" /> : <Eye size={19} aria-hidden="true" />}
          </button>
        </div>
        {signup && <p id="password-hint" className="text-xs text-base-content/75">Use at least 12 characters.</p>}
      </div>
      {error && <p role="alert" className="alert alert-error text-sm">{error}</p>}
      <button type="submit" className="btn btn-primary mt-1 min-h-12 w-full" disabled={pending}>
        {pending ? (signup ? "Creating account…" : "Signing in…") : (signup ? "Create account" : "Sign in")}
        <ArrowRight size={17} aria-hidden="true" />
      </button>
    </form>
  );
}
