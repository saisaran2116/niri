import { ClipboardPlus } from "lucide-react";
import type { CheckIn, reviewDelivery } from "../lib/review";

type Report = ReturnType<typeof reviewDelivery>;
const binary = [["yes", "Yes"], ["no", "No"]] as const;

export function PlayerCheckIn({ player, technique, update }: {
  player: Report["player"]; technique: Report["technique"]; update: (value: CheckIn) => void;
}) {
  const select = (name: "pain" | "painOutsideBowling" | "injury" | "fatigue", title: string, options: ReadonlyArray<readonly [string, string]>) => (
    <label className="grid gap-1 text-sm font-medium">{title}
      <select className="select w-full" value={player[name] ?? ""} onChange={(e) => update({ [name]: e.target.value || undefined })}>
        <option value="">Unknown / not answered</option>
        {options.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </select>
    </label>
  );
  const count = (name: "recent" | "prior" | "days" | "rest", title: string) => (
    <label className="grid gap-1 text-sm font-medium">{title}
      <input className="input w-full tabular-nums" type="number" min="0" step="1" placeholder="Unknown" value={player[name] ?? ""}
        onChange={(e) => {
          const value = e.target.valueAsNumber;
          if (e.target.value === "" || (Number.isSafeInteger(value) && value >= 0)) {
            update({ [name]: e.target.value === "" ? undefined : value });
          }
        }} />
    </label>
  );

  return (
    <section id="check-in" className="scroll-mt-4 border-t border-base-300 pt-5" aria-labelledby="check-in-title">
      <div className="space-y-4">
        <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase text-primary"><ClipboardPlus size={16} /> Injury-related review</div>
        <div>
          <h2 id="check-in-title" className="font-display text-5xl leading-none">Player check-in</h2>
          <p className="mt-1 text-pretty text-base-content/75">Record any pain and how much you’ve bowled recently. Leave anything you don’t know blank.</p>
        </div>
        <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
          <div className="space-y-4 rounded-box border border-base-300 bg-base-200 p-4 sm:p-6">
            <fieldset className="space-y-3">
              <legend className="mb-3 font-display text-3xl">What the player reports</legend>
              <div className="grid gap-3 sm:grid-cols-2">
                {select("pain", "Current pain during bowling?", binary)}
                {select("painOutsideBowling", "Current pain at other times?", binary)}
                <label className="grid gap-1 text-sm font-medium">Pain location
                  <input className="input w-full" placeholder="e.g. lower back" maxLength={120} value={player.location ?? ""} onChange={(e) => update({ location: e.target.value })} />
                </label>
                {select("injury", "Previous bowling-related injury?", binary)}
                {select("fatigue", "How fatigued do you feel?", [["fresh", "Fresh"], ["some", "Some fatigue"], ["very", "Very fatigued"]])}
                {count("recent", "Deliveries · last 7 days")}
                {count("prior", "Deliveries · previous 7 days")}
                {count("days", "Consecutive bowling days")}
                {count("rest", "Rest days · last 7 days")}
              </div>
            </fieldset>
            {player.painReported && <div role="status" className="alert alert-warning">
              <div><strong>Reported pain</strong><p>Seek review from a qualified sports clinician. Practice recommendations are withheld for this report.</p></div>
            </div>}
            {!player.painReported && player.painOutsideBowling === "yes" && <div role="status" className="alert alert-warning">
              <div><strong>Reported pain</strong><p>The player reports pain outside bowling{player.location?.trim() ? ` at ${player.location.trim()}` : ""}.</p></div>
            </div>}
            <div className="border-t border-base-300 pt-4">
              <span className="badge badge-outline">{player.recent === undefined && player.prior === undefined && player.days === undefined && player.rest === undefined ? "Insufficient information" : "Workload context"}</span>
              <p className="mt-2 text-sm tabular-nums">
                Last 7 days: {player.recent ?? "unknown"} · Previous 7 days: {player.prior ?? "unknown"}
                {player.trend !== null && ` · ${player.trend === 0 ? "unchanged" : `${Math.abs(player.trend)} ${player.trend > 0 ? "more" : "fewer"} deliveries`}`}
              </p>
              <p className="mt-1 text-sm text-base-content/75">Review the change alongside rest, fatigue and recent bowling history.</p>
            </div>
          </div>
          <div className="rounded-box border border-base-300 bg-base-200 p-4 sm:p-6">
            <h3 className="font-display text-3xl">What the video shows</h3>
            <ul className="mt-2 divide-y divide-base-300">
              {technique.filter(({ id }) => id !== "rhythm").map(({ id, title, observation }) => (
                <li key={id} className="py-3 text-sm">
                  <div className="font-semibold">{title}</div>
                  <div className="mt-1 text-base-content/75">{observation ? <><span className="font-mono tabular-nums">{observation.time.toFixed(3)}s</span> · {observation.note}</> : "Insufficient information"}</div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
