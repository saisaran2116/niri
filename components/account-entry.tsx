import Image from "next/image";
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
    <main id="main" className="account-scene relative isolate flex flex-1 items-center overflow-hidden bg-[#260a0e] text-[#fff7ec]">
      <Image src="/media/account-cricket-ball.webp" alt="" fill priority sizes="100vw"
        className="-z-20 object-cover object-[68%_center] md:object-contain md:object-right" />
      <div aria-hidden="true" className="account-shade absolute inset-0 -z-10" />
      <div className="mx-auto w-full max-w-7xl px-5 py-6 sm:px-8">
      <section aria-labelledby="auth-title" className="w-full max-w-md md:min-h-[33rem]">
        <h1 id="auth-title" className="font-display text-balance text-[clamp(2.5rem,4vw,3.5rem)] leading-none">{title}</h1>
        {auth && <p className="mt-2 mb-5 text-sm text-white/80">
          {signup ? "Already have an account?" : "New to Niri?"}{" "}
          <Link className="font-bold text-white underline underline-offset-4" href={signup ? "/login" : "/sign-up"}>
            {signup ? "Sign in" : "Create an account"}
          </Link>
        </p>}
        {auth ? <AuthForm mode={mode} /> : <p role="status" className="mt-6">Accounts are unavailable right now. You can still open the review studio as a guest.</p>}
        <div className="mt-4 border-t border-white/25 pt-2">
          <Link href="/analyze" className="inline-flex min-h-11 items-center gap-2 text-sm font-bold">
            Continue as a guest <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
          <p className="mt-1 flex items-start gap-2 text-xs leading-relaxed text-white/75">
            <LockKeyhole size={14} className="mt-0.5 shrink-0" aria-hidden="true" /> Your video and review notes stay in this tab.
          </p>
        </div>
      </section>
      </div>
    </main>
  );
}
