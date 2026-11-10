import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { getAuth } from "../../lib/auth";
import { SignOut } from "../../components/sign-out";

export const metadata: Metadata = { title: "Your account", robots: { index: false } };

export default async function AccountPage() {
  const requestHeaders = await headers();
  const auth = await getAuth();
  const session = await auth?.api.getSession({ headers: requestHeaders });
  if (!session) redirect("/login");

  return (
    <main id="main" className="mx-auto w-full max-w-3xl px-5 py-10 sm:px-8 sm:py-16">
      <section className="space-y-6 rounded-box border border-base-300 bg-base-200 p-6 sm:p-10">
        <div>
          <p className="font-mono text-xs uppercase text-primary">Niri account</p>
          <h1 className="mt-2 font-display text-5xl leading-none">Your account</h1>
        </div>
        <dl className="space-y-3 border-y border-base-300 py-4">
          <div><dt className="text-xs font-bold uppercase">Name</dt><dd className="break-words">{session.user.name}</dd></div>
          <div><dt className="text-xs font-bold uppercase">Email</dt><dd className="break-all">{session.user.email}</dd></div>
        </dl>
        <div className="flex flex-wrap items-start gap-3">
          <Link href="/analyze" className="btn btn-primary min-h-11">Open review studio <ArrowRight size={16} /></Link>
          <SignOut />
        </div>
      </section>
    </main>
  );
}
