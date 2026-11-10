import { Activity, ArrowUpRight, CircleHelp, ScanLine } from "lucide-react";
import type { Action } from "../lib/review";
import { references } from "../lib/references";

export const outcomes = {
  clear: "No clear concern observed in this clip",
  review: "Action needs coach review",
  inconclusive: "Inconclusive — re-record or review the key frames",
};

export function AngleChart({ estimate }: { estimate: NonNullable<Action["estimate"]> }) {
  const trace = estimate.trace;
  const first = trace[0];
  const last = trace.at(-1);
  const low = Math.max(0, Math.floor(Math.min(...trace.map((f) => f.angle)) / 10) * 10 - 10);
  const x = (time: number) => first && last ? 44 + (time - first.time) / (last.time - first.time) * 418 : 44;
  const y = (angle: number) => 124 - (angle - low) / (180 - low) * 98;

  if (!first || !last) return null;
  return (
    <svg className="mt-2 w-full" viewBox="0 0 480 155" role="img" aria-label="Projected elbow angle at the marked frames">
      {[180, (180 + low) / 2, low].map((angle) => <g key={angle}>
        <line x1="44" x2="462" y1={y(angle)} y2={y(angle)} stroke="var(--color-base-300)" />
        <text x="5" y={y(angle) + 4} fill="currentColor" fontSize="11">{Math.round(angle)}°</text>
      </g>)}
      <polyline points={estimate.trace.map((f) => `${x(f.time)},${y(f.angle)}`).join(" ")} fill="none" stroke="var(--color-primary)" strokeWidth="2" />
      {estimate.trace.map((f) => <circle key={f.time} cx={x(f.time)} cy={y(f.angle)} r="3" fill="var(--color-primary)" />)}
      <text x="44" y="145" fill="currentColor" fontSize="11">{first.time.toFixed(3)}s</text>
      <text x="462" y="145" textAnchor="end" fill="currentColor" fontSize="11">{last.time.toFixed(3)}s</text>
    </svg>
  );
}

export function ActionReport({ action, seek }: { action: Action; seek: (time: number) => void }) {
  const { estimate } = action;
  return (
    <section className="overflow-hidden rounded-box border border-base-300 bg-base-200" aria-labelledby="action-title">
      <div className="bg-neutral p-5 text-neutral-content sm:p-6" aria-live="polite">
        <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase text-accent"><Activity size={16} /> Action result</div>
        <h2 id="action-title" className="mt-2 text-balance font-display text-4xl leading-none">{outcomes[action.outcome]}</h2>
        <p className="mt-3 text-pretty text-sm leading-relaxed text-neutral-content/85">{action.reason}</p>
      </div>
      <div className="space-y-4 p-5 sm:p-6">
        {estimate ? (
          <div className="space-y-3">
            <div className="rounded-box border border-base-300 bg-base-100 p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="text-sm font-semibold">Projected elbow angle</span>
                <span className="font-mono text-sm tabular-nums text-primary">+{estimate.change.toFixed(1)}° observed</span>
              </div>
              <AngleChart estimate={estimate} />
              <details className="text-sm text-base-content/75">
                <summary className="cursor-pointer">View marked angles</summary>
                <ul className="mt-2 flex flex-wrap gap-3 font-mono tabular-nums">
                  {estimate.trace.map((f) => <li key={f.time}>{f.time.toFixed(3)}s: {f.angle.toFixed(1)}°</li>)}
                </ul>
              </details>
            </div>
            {estimate.change > 0 && <div className="grid gap-2 sm:grid-cols-2">
              {estimate.evidence.map((f, i) => <button key={f.time} className="btn btn-sm min-h-11 justify-start" onClick={() => seek(f.time)}>
                <ScanLine size={15} /> {i === 0 ? "Bent" : "Straighter"} · {f.time.toFixed(3)}s
              </button>)}
            </div>}
          </div>
        ) : <div className="flex items-start gap-2 rounded-box border border-base-300 p-3 text-sm text-base-content/75"><CircleHelp className="mt-0.5 shrink-0" size={16} /> A projected estimate appears here when the marked frames provide enough visible evidence.</div>}
        <p className="text-sm text-base-content/75">The ICC rule concerns extension exceeding 15° from arm horizontal to ball release. This single-camera 2D estimate cannot reliably identify hyperextension, which official assessment excludes.</p>
        <div className="flex flex-wrap items-center gap-3">
          <a href={references[1].href} className="link link-hover inline-flex w-fit items-center gap-1 text-sm font-semibold">ICC assessment process <ArrowUpRight size={14} /></a>
          {action.outcome === "clear" && <a href="#check-in" className="btn btn-primary w-fit">Continue to check-in</a>}
        </div>
      </div>
    </section>
  );
}
