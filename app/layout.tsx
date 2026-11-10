import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, UserRound } from "lucide-react";
import "@fontsource/instrument-serif/latin-400.css";
import "@fontsource/instrument-serif/latin-400-italic.css";
import "@fontsource-variable/manrope";
import mark from "./icon.svg";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Niri | Cricket delivery review", template: "%s | Niri" },
  description: "Review a cricket delivery frame by frame. Mark ball release, check elbow movement and note what you see for your coach.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-theme="niri">
      <body className="flex min-h-dvh flex-col antialiased">
        <a href="#main" className="btn btn-primary sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-30">Skip to content</a>
        <header className="border-b border-base-300 bg-base-200">
          <div className="navbar mx-auto min-h-18 max-w-7xl flex-wrap justify-between gap-2 px-4 sm:px-8">
            <Link href="/" className="inline-flex shrink-0 items-center gap-2.5" aria-label="Niri home">
              <Image src={mark} width={38} height={38} alt="" priority />
              <span className="font-display text-4xl leading-none">Niri</span>
            </Link>
            <nav aria-label="Main navigation" className="flex flex-wrap items-center gap-1 sm:gap-4">
              <Link href="/guide" className="btn btn-ghost btn-sm min-h-11 px-2 sm:px-3">Filming guide</Link>
              <Link href="/analyze" className="btn btn-sm min-h-11 border-base-300 bg-base-100 px-2 sm:px-3">Review studio <ArrowUpRight className="hidden sm:block" size={15} /></Link>
              <Link href="/account" className="btn btn-ghost btn-sm min-h-11 px-2 sm:px-3"><UserRound size={16} aria-hidden="true" /> Account</Link>
            </nav>
          </div>
        </header>
        {children}
        <footer className="mt-auto border-t border-base-300">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-6 text-sm text-base-content/75 sm:px-8">
            <Link href="/" className="font-display text-3xl leading-none text-base-content">Niri</Link>
            <span>Cricket delivery review</span>
            <Link href="/guide#references" className="link link-hover">Sources and method</Link>
          </div>
        </footer>
      </body>
    </html>
  );
}
