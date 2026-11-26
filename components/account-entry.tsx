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
        <section aria-labelledby="auth-title" className="grid overflow-hidden rounded-box border border-base-300 bg-base-200">
          <div className="px-6 pt-7 sm:px-9 sm:pt-9">
            <h1 id="auth-title" className="font-display text-5xl">{title}</h1>
          </div>
          <div className="px-6 pb-8 pt-5 sm:px-9 sm:pb-9">
            {auth ? <AuthForm mode={mode} /> : <p role="status" className="text-sm">Accounts are unavailable right now. You can still open the review studio as a guest.</p>}
          {auth && <div className="mt-6 border-t border-base-300 pt-5 text-sm">
            {signup ? "Already have an account?" : "New to Niri?"}{" "}
            <Link className="link link-hover inline-flex min-h-9 items-center font-bold text-primary" href={signup ? "/login" : "/sign-up"}>
              {signup ? "Sign in" : "Create an account"}
            </Link>
          </div>}
          </div>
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
