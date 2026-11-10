import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { ArrowUpRight, LockKeyhole } from "lucide-react";
import { getAuth } from "../lib/auth";
import { AuthForm } from "./auth-form";

export async function AccountEntry({ mode }: { mode: "login" | "signup" }) {
  const requestHeaders = await headers();
  const auth = await getAuth();
  if (auth && await auth.api.getSession({ headers: requestHeaders })) redirect("/account");

  const signup = mode === "signup";
  const title = signup ? "Create your account" : "Sign in to Niri";
  return (
    <main id="main" className="grid flex-1 place-items-center px-4 py-8 sm:px-6 sm:py-12">
      <div className="w-full max-w-md">
        <section aria-labelledby="auth-title" className="overflow-hidden rounded-box border border-base-300 bg-base-200 shadow-sm">
          <div className="relative overflow-hidden bg-neutral px-6 py-6 text-neutral-content sm:px-8 sm:py-7">
            <svg aria-hidden="true" viewBox="0 0 130 100" className="pointer-events-none absolute -right-4 -top-5 w-34 text-accent/45">
              <circle cx="76" cy="24" r="60" fill="none" stroke="currentColor" />
              <path d="M15 19 78 88M24 11l63 69" fill="none" stroke="currentColor" strokeDasharray="3 5" />
            </svg>
            <div className="relative">
              <p className="font-mono text-xs uppercase text-accent">Niri account</p>
              <h1 id="auth-title" className="mt-2 text-balance font-display text-4xl leading-none sm:text-5xl">{title}</h1>
            </div>
          </div>
          <div className="px-6 py-6 sm:px-8">
            {auth ? <AuthForm mode={mode} /> : <p role="status" className="text-sm">Accounts are unavailable right now. You can still open the review studio as a guest.</p>}
          </div>
          {auth && <div className="border-t border-base-300 bg-base-100 px-6 py-3 text-center text-sm sm:px-8">
            {signup ? "Already have an account?" : "New to Niri?"}{" "}
            <Link className="link link-hover inline-flex min-h-9 items-center font-bold text-primary" href={signup ? "/login" : "/sign-up"}>
              {signup ? "Sign in" : "Create an account"}
            </Link>
          </div>}
        </section>
        <div className="mt-4 text-center">
          <Link href="/analyze" className="btn btn-ghost min-h-11 gap-2 text-sm">Continue as a guest <ArrowUpRight size={16} aria-hidden="true" /></Link>
          <p className="mt-1 flex items-center justify-center gap-2 text-xs text-base-content/75">
            <LockKeyhole size={14} className="shrink-0" aria-hidden="true" /> Your video and review notes stay in this tab.
          </p>
        </div>
      </div>
    </main>
  );
}
