import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ArrowUpRight, LockKeyhole, Play } from "lucide-react";
import { example } from "../lib/example";

const sections = [
  { title: "Bowling action", detail: "Mark arm horizontal and ball release. If the joints are visible, mark them to estimate how much the elbow appears to straighten." },
  { title: "Player check-in", detail: "Note any pain, how many balls you’ve bowled, your rest days and how tired you feel." },
  { title: "Technique notes", detail: "Save notes at front-foot landing or during the follow-through. Jump back to those frames with your coach." },
];

export default function Home() {
  return (
    <main id="main" className="mx-auto w-full max-w-7xl px-5 pb-16 sm:px-8">
      <section aria-labelledby="hero-title" className="grid items-center gap-8 pb-10 pt-10 sm:gap-10 sm:pb-14 sm:pt-16 lg:grid-cols-[minmax(0,0.91fr)_minmax(0,1.09fr)] lg:pt-20">
        <div>
          <p className="flex items-center gap-3 font-mono text-xs font-semibold uppercase text-primary">
            <span className="h-px w-8 bg-primary" aria-hidden="true" /> Cricket video review
          </p>
          <h1 id="hero-title" className="mt-5 font-display text-6xl leading-[0.88] sm:text-8xl lg:text-[6.5rem]">
            The delivery, <span className="block italic text-primary">frame by frame.</span>
          </h1>
          <p className="mt-6 max-w-sm text-pretty text-base leading-relaxed text-base-content/80 sm:text-lg">Find the moment your bowling arm reaches horizontal and the moment the ball leaves your hand. Review both with your coach.</p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link className="btn btn-primary min-h-12 px-5" href="/analyze">Start a review <ArrowRight size={18} /></Link>
            <Link className="btn btn-ghost min-h-12 px-3" href="/analyze?example=1">Try an example <ArrowUpRight size={16} /></Link>
          </div>
          <p className="mt-5 flex items-center gap-2 text-sm text-base-content/70"><LockKeyhole size={15} /> Your video stays in this tab.</p>
        </div>

        <figure className="min-w-0 overflow-hidden rounded-box bg-neutral text-neutral-content">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/20 px-4 py-3.5 font-mono text-xs sm:px-5">
            <span className="flex items-center gap-2"><span className="size-2 rounded-full bg-accent" aria-hidden="true" /> Practice film</span>
            <span className="text-neutral-content/75">LEFT ARM / 05.24 SEC</span>
          </div>
          <div className="relative aspect-[5/4] overflow-hidden sm:aspect-[7/5]">
            <Image src={example.poster} alt="A left-arm bowler in the nets just before release" fill priority
              sizes="(min-width: 1024px) 620px, 100vw" className="object-cover object-[50%_57%]" />
            <div className="absolute left-3 top-3 bg-neutral px-2.5 py-1.5 font-mono text-xs text-neutral-content sm:left-4 sm:top-4">00:03.54</div>
            <Link href="/analyze?example=1" aria-label="Open the practice delivery example"
              className="btn absolute bottom-3 right-3 min-h-11 border-0 bg-base-200 px-4 text-base-content sm:bottom-4 sm:right-4">
              <Play size={16} /> Open clip
            </Link>
          </div>
          <figcaption className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-xs sm:px-5">
            <span>PCAPH vs CERN CC · Practice nets</span>
            <a href={example.source} className="link link-hover inline-flex items-center gap-1 text-neutral-content/80">Footage credit <ArrowUpRight size={13} /></a>
          </figcaption>
        </figure>
      </section>

      <section aria-labelledby="review-title" className="grid gap-6 border-t border-base-300 pt-7 lg:grid-cols-[minmax(0,0.65fr)_minmax(0,1.35fr)] lg:pt-10">
        <div>
          <p className="font-mono text-xs font-semibold uppercase text-primary">In the studio</p>
          <h2 id="review-title" className="mt-2 font-display text-5xl leading-none">What you can review</h2>
          <Link href="/guide" className="link link-hover mt-4 inline-flex items-center gap-1 text-sm font-semibold">How to film your clip <ArrowUpRight size={15} /></Link>
        </div>
        <ol className="divide-y divide-base-300 border-y border-base-300">
          {sections.map(({ title, detail }, i) => (
            <li key={title} className="grid grid-cols-[2rem_minmax(0,1fr)] gap-x-3 gap-y-1 py-4 sm:grid-cols-[2rem_10rem_minmax(0,1fr)] sm:items-baseline">
              <span className="font-mono text-xs tabular-nums text-primary">0{i + 1}</span>
              <h3 className="text-base font-extrabold">{title}</h3>
              <p className="col-start-2 text-pretty text-sm leading-relaxed text-base-content/80 sm:col-start-3">{detail}</p>
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}
