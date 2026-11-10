"use client";

import { useState } from "react";
import { LogOut } from "lucide-react";
import { authClient } from "../lib/auth-client";

export function SignOut() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(false);

  async function signOut() {
    setPending(true);
    setError(false);
    try {
      const { error } = await authClient.signOut();
      if (!error) {
        window.location.replace("/login");
        return;
      }
      setError(true);
    } catch {
      setError(true);
    } finally {
      setPending(false);
    }
  }

  return (
    <div>
      <button type="button" className="btn min-h-11" disabled={pending} onClick={signOut}>
        <LogOut size={16} aria-hidden="true" /> {pending ? "Signing out…" : "Sign out"}
      </button>
      {error && <p role="alert" className="mt-2 text-sm text-primary">Couldn’t sign out. Try again.</p>}
    </div>
  );
}
