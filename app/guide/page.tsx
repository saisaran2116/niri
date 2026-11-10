import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { FieldDiagram } from "../../components/field-diagram";
import { references } from "../../lib/references";

export const metadata: Metadata = { title: "Filming guide" };

const filming = [
  { title: "Keep the camera still", text: "Use a tripod or a stable support. Film landscape, side-on from the bowling-arm side. Avoid panning or zooming through release." },
  { title: "Keep the bowling arm visible", text: "Frame the shoulder, elbow, wrist and ball as well as the front foot and follow-through. Use good light and a higher frame rate if your camera supports it." },
  { title: "Capture one delivery", text: "Include the final approach, landing, release and a few follow-through steps. Trim to a single delivery of 30 seconds or less." },
];

export default function GuidePage() {
  return (
    <main id="main" className="mx-auto w-full max-w-7xl px-5 pb-16 pt-9 sm:px-8 sm:pt-12">
      <section className="grid items-center gap-4 rounded-box bg-neutral px-6 py-8 text-neutral-content sm:px-10 sm:py-10 lg:grid-cols-[1fr_0.9fr]" aria-labelledby="filming-title">
        <div>
          <p className="font-mono text-xs font-semibold uppercase text-accent">Filming guide</p>
          <h1 id="filming-title" className="mt-3 font-display text-6xl leading-[0.9] sm:text-7xl">How to film<br />a delivery</h1>
          <p className="mt-4 max-w-md text-pretty leading-relaxed text-neutral-content/85">Film from the side so you can see the bowling arm, the ball at release and the front foot at landing.</p>
        </div>
        <div className="mx-auto w-full max-w-md"><FieldDiagram /></div>
      </section>

      <div className="mt-8 grid gap-8 lg:grid-cols-[13rem_minmax(0,1fr)]">
        <nav aria-label="On this page" className="flex flex-wrap gap-x-4 gap-y-2 self-start border-y border-base-300 py-3 text-sm lg:sticky lg:top-5 lg:flex-col lg:gap-3">
          <span className="w-full font-mono text-xs font-semibold uppercase text-base-content/65">On this page</span>
          <a className="link link-hover" href="#film">Camera setup</a>
          <a className="link link-hover" href="#icc-title">ICC assessment</a>
          <a className="link link-hover" href="#interpret-title">Read the report</a>
          <a className="link link-hover" href="#references">Sources</a>
        </nav>
        <div className="min-w-0 space-y-9">
          <section id="film" className="scroll-mt-5" aria-labelledby="setup-title">
            <h2 id="setup-title" className="mb-4 font-display text-4xl">Camera setup</h2>
            <ol className="divide-y divide-base-300 border-y border-base-300">
              {filming.map(({ title, text }, i) => <li key={title} className="grid grid-cols-[2rem_minmax(0,1fr)] items-baseline gap-2 py-4 sm:grid-cols-[2rem_13rem_minmax(0,1fr)]">
                <span className="font-mono text-sm text-primary">0{i + 1}</span>
                <h3 className="font-extrabold">{title}</h3>
                <p className="col-start-2 text-pretty leading-relaxed text-base-content/80 sm:col-start-3">{text}</p>
              </li>)}
            </ol>
          </section>

          <div className="space-y-8">
            <section className="border-l-4 border-primary bg-base-200 px-5 py-5 sm:px-6" aria-labelledby="icc-title">
              <div className="space-y-3">
                <p className="font-mono text-xs font-semibold uppercase text-primary">Official rule</p>
                <h2 id="icc-title" className="scroll-mt-5 text-balance font-display text-4xl">How the ICC measures elbow extension</h2>
                <p>The ICC rule concerns elbow extension exceeding 15° from the moment the bowling arm reaches horizontal until the ball is released. The official measurement excludes hyperextension. The elbow angle at release alone does not tell you how much it extended.</p>
                <p className="text-base-content/75">Official testing follows the ICC’s Standard Analysis Protocols at an accredited testing centre. A single camera can distort the projected joint angle and cannot reliably identify hyperextension.</p>
                <a href={references[1].href} className="link link-hover inline-flex w-fit items-center gap-2 text-sm font-semibold">Read the ICC assessment regulations <ArrowUpRight size={15} /></a>
              </div>
            </section>

            <section className="border-t border-base-300 pt-6" aria-labelledby="interpret-title">
              <div className="space-y-3">
                <p className="font-mono text-xs font-semibold uppercase text-primary">Reading the report</p>
                <h2 id="interpret-title" className="scroll-mt-5 text-balance font-display text-4xl">How to read your review</h2>
                <dl className="space-y-4">
                  <div><dt className="font-bold">01 · Action screen</dt><dd className="mt-1 text-pretty text-base-content/75">Niri uses your shoulder, elbow and wrist marks to calculate the elbow angle in each marked frame. It reports the largest increase from an earlier frame to a later one between arm horizontal and release. The chart joins those marks. Movement between them remains unknown. Niri treats estimates from 12° to 18° as inconclusive. If the view or event timing is uncertain, leave that box unchecked.</dd></div>
                  <div><dt className="font-bold">02 · Injury-related review</dt><dd className="mt-1 text-pretty text-base-content/75">Compare your weekly delivery counts with your rest days and fatigue. Video notes describe what you can see in the clip. If you feel pain during bowling, seek review from a qualified sports clinician.</dd></div>
                  <div><dt className="font-bold">03 · Technique improvement</dt><dd className="mt-1 text-pretty text-base-content/75">Use timestamps to discuss what you see with a coach. Landing and balance are useful starting points. Release consistency needs several clips recorded from comparable views.</dd></div>
                </dl>
              </div>
            </section>
          </div>

          <section id="references" className="mt-8 scroll-mt-4 border-t border-base-300 pt-6" aria-labelledby="sources-title">
            <h2 id="sources-title" className="font-display text-4xl">Sources &amp; further reading</h2>
            <ul className="mt-4 divide-y divide-base-300 rounded-box border border-base-300">
              {references.map(({ title, href, source }) => <li key={href}>
                <a href={href} className="flex items-center justify-between gap-4 px-4 py-3 hover:bg-base-200 sm:px-5">
                  <span><span className="block font-semibold">{title}</span><span className="text-sm text-base-content/75">{source}</span></span>
                  <ArrowUpRight size={17} className="shrink-0 text-primary" />
                </a>
              </li>)}
            </ul>
            <Link className="btn btn-primary mt-5" href="/analyze">Open the review studio <ArrowRight size={17} /></Link>
          </section>
        </div>
      </div>
    </main>
  );
}
