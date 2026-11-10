import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Printer } from "lucide-react";
import { captureFrames } from "../lib/capture-frames";
import { example } from "../lib/example";
import { references } from "../lib/references";
import type { Arm, reviewDelivery } from "../lib/review";
import { AngleChart, outcomes } from "./action-report";

type Report = ReturnType<typeof reviewDelivery>;
type Props = {
  clip: { url: string; title: string; isExample: boolean };
  arm: Arm;
  horizontal: number | null;
  release: number | null;
  report: Report;
  onBack: () => void;
};

export function CoachReport({ clip, arm, horizontal, release, report, onBack }: Props) {
  const [includeCheckIn, setIncludeCheckIn] = useState(false);
  const [images, setImages] = useState<Record<number, string> | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const { action, player, technique } = report;
  const evidence = action.estimate && action.estimate.change > 0 ? action.estimate.evidence : undefined;
  const frames = useMemo(() => {
    const marked = new Map<number, string[]>();
    const marks: [number | null, string][] = [
      [horizontal, "Arm horizontal"], [release, "Ball release"],
      [evidence?.[0].time ?? null, "Bent arm"], [evidence?.[1].time ?? null, "Straighter arm"],
    ];
    for (const [time, label] of marks) {
      if (time !== null) marked.set(time, [...(marked.get(time) ?? []), label]);
    }
    return [...marked].sort(([a], [b]) => a - b);
  }, [horizontal, release, evidence]);
  const observations = technique.filter((card) => card.observation);

  useEffect(() => {
    heading.current?.focus();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void captureFrames(clip.url, frames.map(([time]) => time), controller.signal).then((result) => {
      if (!controller.signal.aborted) setImages(result);
    });
    return () => controller.abort();
  }, [clip.url, frames]);

  const yesNo = (answer?: string) => answer === "yes" ? "Yes" : answer === "no" ? "No" : "Unknown";
  const fatigue = player.fatigue === "very" ? "Very fatigued" : player.fatigue === "some" ? "Some fatigue" : player.fatigue === "fresh" ? "Fresh" : "Unknown";

  return (
    <>
      <div className="mx-auto mb-5 flex max-w-4xl flex-wrap items-center justify-between gap-3 print:hidden">
        <button type="button" className="btn" onClick={onBack}><ArrowLeft size={16} /> Back to review</button>
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex min-h-11 items-center gap-2 text-sm">
            <input type="checkbox" className="checkbox checkbox-sm" checked={includeCheckIn} onChange={(event) => setIncludeCheckIn(event.target.checked)} />
            Include player check-in
          </label>
          <button type="button" className="btn btn-primary" disabled={images === null} onClick={() => window.print()}><Printer size={16} /> Print or save PDF</button>
        </div>
        <p className="w-full text-sm text-base-content/75">Choose Save as PDF in your browser’s print dialog to share a file. Review the preview before sharing.</p>
        {images === null && <p role="status" className="w-full text-sm text-base-content/75">Capturing marked frames…</p>}
      </div>

      <article className="coach-sheet mx-auto max-w-4xl space-y-5 rounded-box border border-base-300 bg-base-200 p-5 sm:p-8 print:max-w-none print:space-y-3 print:border-0 print:p-0">
        <header className="border-b border-base-300 pb-3">
          <p className="font-mono text-xs font-semibold uppercase text-primary">Niri · Delivery review</p>
          <h1 ref={heading} tabIndex={-1} className="mt-1 font-display text-5xl leading-none focus:outline-none print:text-4xl">Coach report</h1>
          <p className="mt-2 break-words text-sm">{clip.title} · {arm === "left" ? "Left" : "Right"} arm{clip.isExample ? " · Practice example" : ""}</p>
        </header>

        <section className="break-inside-avoid">
          <h2 className="text-base font-extrabold">{outcomes[action.outcome]}</h2>
          <p className="mt-1 text-sm">{action.reason}</p>
          {clip.isExample && <p className="mt-1 text-sm">{example.note}</p>}
          <p className="mt-1 text-xs">Single-camera 2D screening from manual marks. See the <a className="link" href={references[1].href}>ICC assessment process</a> for the official measurement.</p>
        </section>

        <div className="grid items-start gap-5 sm:grid-cols-2 print:grid-cols-2 print:gap-4">
          <section>
            <h2 className="mb-2 text-base font-extrabold">Marked frames</h2>
            {frames.length === 0 && <p className="text-sm">No key frames marked.</p>}
            <div className="grid grid-cols-2 gap-2">
              {frames.map(([time, labels]) => (
                <figure key={time} className="min-w-0 break-inside-avoid">
                  {images?.[time] ? (
                    // The browser creates these JPEGs from the selected local clip.
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={images[time]} alt={`Video still at ${time.toFixed(3)} seconds`} className="aspect-[4/3] w-full rounded-field bg-neutral object-contain print:max-h-26" />
                  ) : (
                    <div className="grid aspect-[4/3] place-items-center rounded-field border border-base-300 p-2 text-center text-xs print:max-h-26">{images ? "Still unavailable" : "Capturing still"}</div>
                  )}
                  <figcaption className="mt-1 text-xs"><strong>{labels.join(" / ")}</strong><br /><span className="font-mono">{time.toFixed(3)}s</span></figcaption>
                </figure>
              ))}
            </div>
          </section>
          <div className="space-y-4 print:space-y-3">
            {action.estimate && <section className="break-inside-avoid">
              <h2 className="text-base font-extrabold">Projected elbow angle</h2>
              <p className="mt-1 text-sm tabular-nums">+{action.estimate.change.toFixed(1)}° observed straightening</p>
              <AngleChart estimate={action.estimate} />
            </section>}
            <section className="break-inside-avoid">
              <h2 className="text-base font-extrabold">Technique notes</h2>
              {observations.length === 0 && <p className="mt-1 text-sm">No technique notes saved.</p>}
              <dl className="mt-1 space-y-2">
                {observations.map(({ id, title, observation }) => observation && (
                  <div key={id}>
                    <dt className="text-sm font-bold">{title} · {observation.time.toFixed(3)}s</dt>
                    <dd className="break-words text-sm">{observation.note}</dd>
                  </div>
                ))}
              </dl>
            </section>
          </div>
        </div>

        {includeCheckIn && <section aria-label="Player check-in in report" className="break-inside-avoid border-t border-base-300 pt-3">
          <h2 className="text-base font-extrabold">Player check-in</h2>
          <dl className="mt-1 grid gap-x-4 gap-y-1 text-sm sm:grid-cols-2 print:grid-cols-2">
            <div><dt className="inline font-bold">Pain during bowling </dt><dd className="inline">{yesNo(player.pain)}</dd></div>
            <div><dt className="inline font-bold">Pain at other times </dt><dd className="inline">{yesNo(player.painOutsideBowling)}</dd></div>
            <div><dt className="inline font-bold">Pain location </dt><dd className="inline break-words">{player.location?.trim() || "Unknown"}</dd></div>
            <div><dt className="inline font-bold">Previous injury </dt><dd className="inline">{yesNo(player.injury)}</dd></div>
            <div><dt className="inline font-bold">Deliveries, last 7 days </dt><dd className="inline">{player.recent ?? "Unknown"}</dd></div>
            <div><dt className="inline font-bold">Deliveries, previous 7 days </dt><dd className="inline">{player.prior ?? "Unknown"}</dd></div>
            <div><dt className="inline font-bold">Consecutive bowling days </dt><dd className="inline">{player.days ?? "Unknown"}</dd></div>
            <div><dt className="inline font-bold">Rest days, last 7 days </dt><dd className="inline">{player.rest ?? "Unknown"}</dd></div>
            <div><dt className="inline font-bold">Fatigue </dt><dd className="inline">{fatigue}</dd></div>
          </dl>
          {player.painReported && <p className="mt-2 text-sm font-semibold">Seek review from a qualified sports clinician for pain during bowling.</p>}
        </section>}

        {clip.isExample && <p className="text-xs"><a className="link" href={example.source}>{example.credit}</a> · <a className="link" href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a> · Cropped footage</p>}
      </article>
    </>
  );
}
