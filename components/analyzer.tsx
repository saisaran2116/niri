"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { ArrowDown, ArrowUpRight, Clapperboard, Crosshair, FileText, Focus, LockKeyhole, Pause, Play, Upload } from "lucide-react";
import { ActionReport } from "./action-report";
import { PlayerCheckIn } from "./check-in";
import { CoachReport } from "./coach-report";
import { cn } from "../lib/classes";
import { example } from "../lib/example";
import { reviewDelivery, type Arm, type CheckIn, type Joint, type Observations, type Point, type Sample } from "../lib/review";

type Clip = { url: string; title: string; isExample: boolean };
const demo: Clip = { ...example, isExample: true };
const joints: Joint[] = ["shoulder", "elbow", "wrist"];
const quality = ["Stationary side view with minimal foreshortening", "Bowling shoulder, elbow and wrist visible throughout", "Arm horizontal and ball release both identifiable"];
const clock = (time: number) => `${time.toFixed(3)}s`;
const clipLimit = 30;
const fileLimit = 100 * 1024 * 1024;
const seekStep = 0.02;

export function Analyzer({ openExample }: { openExample: boolean }) {
  const [clip, setClip] = useState<Clip | null>(openExample ? demo : null);
  const [error, setError] = useState("");
  const [mediaError, setMediaError] = useState("");
  const [arm, setArm] = useState<Arm>(openExample ? example.arm : "right");
  const [time, setTime] = useState(0);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0, duration: 0 });
  const [playing, setPlaying] = useState(false);
  const [rate, setRate] = useState(1);
  const [seeking, setSeeking] = useState(false);
  const [hasFrame, setHasFrame] = useState(false);
  const [horizontal, setHorizontal] = useState<number | null>(openExample ? example.horizontal : null);
  const [release, setRelease] = useState<number | null>(openExample ? example.release : null);
  const [confirmed, setConfirmed] = useState<boolean[]>([]);
  const [samples, setSamples] = useState<Sample[]>([]);
  const [draft, setDraft] = useState<{ time: number; points: Point[] } | null>(null);
  const [cursor, setCursor] = useState({ x: 0, y: 0 });
  const [checkIn, setCheckIn] = useState<CheckIn>({});
  const [observations, setObservations] = useState<Observations>(openExample ? example.observations : {});
  const [coachPreview, setCoachPreview] = useState<ReturnType<typeof reviewDelivery> | null>(null);
  const video = useRef<HTMLVideoElement>(null);
  const overlay = useRef<SVGSVGElement>(null);
  const editor = useRef<HTMLElement>(null);
  const upload = useRef<HTMLInputElement>(null);
  const reportButton = useRef<HTMLButtonElement>(null);
  const ready = hasFrame && dimensions.duration > 0 && !mediaError;
  const canMark = ready && !playing && !seeking;
  const report = reviewDelivery({ arm, horizontal, release, viewConfirmed: quality.every((_, i) => confirmed[i]), samples, checkIn, observations });
  const shownSample = samples.find((sample) => sample.time === time && sample.arm === arm);
  const points = draft?.points ?? (shownSample ? joints.map((joint) => shownSample[joint]) : []);
  const currentJoint = draft ? joints[draft.points.length] : null;
  const isMarking = draft !== null;

  useEffect(() => {
    const url = clip?.url;
    return () => { if (url?.startsWith("blob:")) URL.revokeObjectURL(url); };
  }, [clip?.url]);

  useEffect(() => {
    if (isMarking) {
      overlay.current?.scrollIntoView({ block: "nearest" });
      overlay.current?.focus({ preventScroll: true });
    }
  }, [isMarking]);

  function openClip(next: Clip) {
    video.current?.pause();
    setClip(next);
    setError("");
    setMediaError("");
    setDimensions({ width: 0, height: 0, duration: 0 });
    setTime(0);
    setPlaying(false);
    setRate(1);
    setSeeking(false);
    setHasFrame(false);
    setHorizontal(next.isExample ? example.horizontal : null);
    setRelease(next.isExample ? example.release : null);
    setArm(next.isExample ? example.arm : "right");
    setConfirmed([]);
    setSamples([]);
    setDraft(null);
    setCheckIn({});
    setObservations(next.isExample ? example.observations : {});
  }

  function selectFile(file: File | undefined) {
    if (!file) return;
    if (!/\.(mp4|webm|mov)$/i.test(file.name)) {
      setError("Choose an MP4, WebM or MOV video.");
      return;
    }
    if (file.size === 0 || file.size > fileLimit) {
      setError("Choose a non-empty clip up to 100 MB.");
      return;
    }
    openClip({ url: URL.createObjectURL(file), title: file.name, isExample: false });
  }

  function syncTime(media: HTMLVideoElement) {
    setTime(Math.round(media.currentTime * 1000) / 1000);
  }

  function seek(next: number, showEditor = false) {
    const media = video.current;
    if (!media || !ready) return;
    media.pause();
    setDraft(null);
    const target = Math.max(0, Math.min(dimensions.duration, next));
    if (Math.abs(media.currentTime - target) > 0.0005) {
      setSeeking(true);
      media.currentTime = target;
    } else {
      syncTime(media);
    }
    if (showEditor) editor.current?.scrollIntoView({ block: "start" });
  }

  async function togglePlayback() {
    const media = video.current;
    if (!media || mediaError) return;
    setDraft(null);
    if (!media.paused) media.pause();
    else {
      try { await media.play(); }
      catch { setMediaError("This browser couldn’t play the clip. Try exporting it as H.264 MP4 or WebM."); }
    }
  }

  function onPlayerKey(event: KeyboardEvent<HTMLDivElement>) {
    const media = video.current;
    if (!ready || !media || event.target !== event.currentTarget || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === " ") {
      event.preventDefault();
      if (!event.repeat) void togglePlayback();
    } else if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      seek(media.currentTime + (event.key === "ArrowLeft" ? -seekStep : seekStep));
    }
  }

  function startPoints() {
    setCursor({ x: dimensions.width / 2, y: dimensions.height / 2 });
    setDraft({ time, points: [] });
  }

  function addPoint(point: Point) {
    if (!draft || !canMark || draft.time !== time) return;
    const next = [...draft.points, point];
    if (next.length < 3) {
      setDraft({ ...draft, points: next });
      setCursor(point);
      return;
    }
    const sample = { time, arm, shoulder: next[0], elbow: next[1], wrist: next[2] };
    setSamples((prior) => [...prior.filter((s) => s.time !== time || s.arm !== arm), sample]);
    setDraft(null);
  }

  function onOverlayPointer(event: PointerEvent<SVGSVGElement>) {
    if (!draft) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    addPoint({
      x: (event.clientX - bounds.left) * dimensions.width / bounds.width,
      y: (event.clientY - bounds.top) * dimensions.height / bounds.height,
    });
  }

  function onOverlayKey(event: KeyboardEvent<SVGSVGElement>) {
    if (!draft) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      addPoint(cursor);
    } else if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) {
      event.preventDefault();
      const step = event.shiftKey ? 1 : Math.max(2, dimensions.width / 160);
      const dx = event.key === "ArrowLeft" ? -step : event.key === "ArrowRight" ? step : 0;
      const dy = event.key === "ArrowUp" ? -step : event.key === "ArrowDown" ? step : 0;
      setCursor((p) => ({ x: Math.max(0, Math.min(dimensions.width, p.x + dx)), y: Math.max(0, Math.min(dimensions.height, p.y + dy)) }));
    }
  }

  return (
    <main id="main" className="mx-auto w-full max-w-7xl px-5 pb-16 pt-8 sm:px-8 sm:pt-12 print:max-w-none print:p-0">
      {coachPreview && clip && <CoachReport clip={clip} arm={arm} horizontal={horizontal} release={release} report={coachPreview} onBack={() => {
        setCoachPreview(null);
        requestAnimationFrame(() => reportButton.current?.focus());
      }} />}
      <div hidden={coachPreview !== null}>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4 border-b border-base-300 pb-5">
        <div>
          <p className="font-mono text-xs font-semibold uppercase text-primary">Single delivery</p>
          <h1 className="mt-2 font-display text-6xl leading-none sm:text-7xl">Review studio</h1>
          <p className="mt-2 text-pretty text-base-content/75">Step through the clip, then record what you see.</p>
        </div>
        <span className="flex items-center gap-2 text-sm text-base-content/75"><LockKeyhole size={15} /> Stays on this device</span>
      </div>
      <nav aria-label="Review sections" className="mb-5 flex flex-wrap gap-x-4 gap-y-2 text-sm sm:gap-x-6">
        {[["01", "Clip", "clip-editor"], ["02", "Action result", "action-result"], ["03", "Check-in", "check-in"], ["04", "Technique", "technique"]].map(([number, name, id]) => (
          <a key={id} href={`#${id}`} className="inline-flex min-h-9 items-center gap-1.5 font-semibold hover:underline">
            <span className="font-mono text-xs text-primary">{number}</span>{name}
          </a>
        ))}
      </nav>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <section ref={editor} id="clip-editor" className="card card-border scroll-mt-4 bg-base-200" aria-labelledby="clip-title">
          <div className="card-body gap-4 p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 id="clip-title" className="font-display text-4xl leading-none">Delivery clip</h2>
              <Link href="/guide#film" className="link link-hover inline-flex items-center gap-1 text-sm font-semibold">Camera setup <ArrowUpRight size={14} /></Link>
            </div>
            <input type="file" className="sr-only" tabIndex={-1} ref={upload} accept=".mp4,.webm,.mov,video/mp4,video/webm,video/quicktime" aria-label="Delivery clip file"
              onChange={(e) => { selectFile(e.target.files?.[0]); e.target.value = ""; }} />
            {error && <p role="alert" className="alert alert-error text-sm">{error}</p>}
            {clip ? <>
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-y border-base-300 py-2">
                <div className="flex min-w-0 flex-wrap items-center gap-2">
                  {clip.isExample && <span className="badge badge-outline text-primary">Practice example</span>}
                  <span className="min-w-0 break-all text-sm font-semibold">{clip.title}</span>
                </div>
                <button className="btn btn-sm min-h-10" onClick={() => upload.current?.click()}><Upload size={15} /> Choose another clip</button>
              </div>
              <div className="rounded-box bg-neutral p-1" role="group" tabIndex={ready ? 0 : undefined}
                aria-label="Clip keyboard controls" aria-describedby={ready ? "clip-shortcuts" : undefined}
                aria-keyshortcuts={ready ? "Space ArrowLeft ArrowRight" : undefined} onKeyDown={onPlayerKey}>
                <div className="relative mx-auto"
                  style={dimensions.width > 0 ? { width: `min(100%, ${Math.round(470 * dimensions.width / dimensions.height)}px)` } : undefined}>
                  <video key={clip.url} ref={video} src={clip.url} preload="auto" playsInline
                    aria-label={clip.title} className="block max-h-[470px] w-full rounded-field"
                    onLoadedMetadata={(e) => {
                      const { videoWidth: width, videoHeight: height, duration } = e.currentTarget;
                      if (!width || !height || !Number.isFinite(duration) || duration <= 0 || duration > clipLimit) {
                        setMediaError("Choose a readable video with one delivery, 30 seconds or shorter.");
                      } else {
                        setDimensions({ width, height, duration });
                      }
                    }}
                    onLoadedData={() => setHasFrame(true)}
                    onError={() => setMediaError("This clip is unsupported or unreadable in this browser. Try exporting it as H.264 MP4 or WebM.")}
                    onTimeUpdate={(e) => syncTime(e.currentTarget)}
                    onSeeking={() => setSeeking(true)}
                    onSeeked={(e) => { syncTime(e.currentTarget); setSeeking(false); }}
                    onPlay={() => setPlaying(true)}
                    onPause={() => setPlaying(false)}
                    onEnded={() => setPlaying(false)} />
                  {(draft || points.length > 0) && <svg ref={overlay} className={cn("absolute inset-0 size-full", draft ? "cursor-crosshair" : "pointer-events-none")}
                    viewBox={`0 0 ${dimensions.width} ${dimensions.height}`}
                    role={draft ? "button" : undefined} aria-hidden={!draft} tabIndex={draft ? 0 : undefined}
                    aria-label={draft ? `Place ${currentJoint}. Arrow keys move the crosshair. Enter places the point.` : undefined}
                    onPointerDown={onOverlayPointer} onKeyDown={onOverlayKey}>
                    <polyline points={points.map((p) => `${p.x},${p.y}`).join(" ")} fill="none" stroke="#d5ff68" strokeWidth="3" vectorEffect="non-scaling-stroke" />
                    {points.map((p, i) => <circle key={joints[i]} cx={p.x} cy={p.y} r={dimensions.width / 135} fill="#d5ff68" stroke="#121b13" strokeWidth="2" vectorEffect="non-scaling-stroke" />)}
                    {draft && <circle cx={cursor.x} cy={cursor.y} r={dimensions.width / 80} fill="none" stroke="#d5ff68" strokeWidth="2" vectorEffect="non-scaling-stroke" />}
                  </svg>}
                </div>
              </div>
              {mediaError && <p role="alert" className="alert alert-error text-sm">{mediaError}</p>}
              {!ready && !mediaError && <button className="btn w-fit" aria-label="Load and play clip" onClick={togglePlayback}><Play size={17} /> Load clip</button>}
              {ready && <>
                <div className="flex flex-wrap items-center gap-2">
                  <button className="btn btn-square" aria-label={playing ? "Pause clip" : "Play clip"} onClick={togglePlayback}>{playing ? <Pause size={17} /> : <Play size={17} />}</button>
                  <button className="btn btn-sm min-h-11 font-mono" aria-label="Back 0.02 seconds" onClick={() => seek(time - seekStep)}>−0.02s</button>
                  <button className="btn btn-sm min-h-11 font-mono" aria-label="Forward 0.02 seconds" onClick={() => seek(time + seekStep)}>+0.02s</button>
                  <select className="select select-sm min-h-11 w-auto" aria-label="Playback speed" value={rate} onChange={(e) => {
                    const speed = Number(e.target.value);
                    setRate(speed);
                    if (video.current) video.current.playbackRate = speed;
                  }}>
                    <option value={1}>1×</option>
                    <option value={0.5}>0.5×</option>
                    <option value={0.25}>0.25×</option>
                  </select>
                  <span className="ml-auto font-mono text-sm tabular-nums">{clock(time)} / {clock(dimensions.duration)}</span>
                  <input className="range range-xs w-full" type="range" min="0" max={dimensions.duration} step="0.001" value={time} aria-label="Clip timeline"
                    onChange={(e) => seek(e.target.valueAsNumber)} />
                </div>
                <p id="clip-shortcuts" className="hidden text-xs text-base-content/75 sm:block">
                  Focus the video, then press <kbd className="font-mono font-bold">Space</kbd> to play or pause, or <kbd className="font-mono font-bold">←</kbd> <kbd className="font-mono font-bold">→</kbd> to step 0.02 seconds.
                </p>
                <div className="border-t border-base-300 pt-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-lg font-extrabold">Mark the two frames</h3>
                    <label className="flex items-center gap-2 text-sm">Bowling arm
                      <select className="select select-sm w-auto" value={arm} onChange={(e) => {
                        setArm(e.target.value as Arm);
                        setDraft(null);
                        setConfirmed([]);
                      }}><option value="right">Right</option><option value="left">Left</option></select>
                    </label>
                  </div>
                  <p className="mt-2 text-sm text-base-content/75">{clip.isExample ? example.note : "Pause when the bowling arm reaches horizontal. Mark that frame, then find the first frame where the ball leaves the hand."}</p>
                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    {([{ label: "Arm horizontal", value: horizontal, set: setHorizontal }, { label: "Ball release", value: release, set: setRelease }]).map((event) => (
                      <div key={event.label} className="rounded-box border border-base-300 bg-base-100 p-3">
                        <div className="text-sm font-semibold">{event.label}</div>
                        <div className="mt-2 flex flex-wrap gap-2">
                          <button className="btn btn-sm" aria-label={`${event.value === null ? "Mark" : "Replace"} ${event.label.toLowerCase()} here`} disabled={!canMark} onClick={() => {
                            event.set(time);
                            setConfirmed((previous) => previous.map((value, index) => index === 2 ? false : value));
                          }}>{event.value === null ? "Mark here" : "Replace"}</button>
                          {event.value !== null && <button className="btn btn-sm btn-ghost font-mono" aria-label={`Go to ${event.label.toLowerCase()} at ${clock(event.value)}`} onClick={() => seek(event.value!)}>{clock(event.value)}</button>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <fieldset className="space-y-2 border-t border-base-300 pt-3">
                  <legend className="mb-2 text-sm font-semibold">Confirm what this clip shows</legend>
                  {quality.map((label, index) => (
                    <label key={label} className="flex items-center gap-2 text-sm">
                      <input type="checkbox" className="checkbox checkbox-sm" checked={confirmed[index] ?? false}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          setConfirmed((prev) => quality.map((_, i) => i === index ? checked : prev[i] ?? false));
                        }} />{label}
                    </label>
                  ))}
                </fieldset>
                <div className="rounded-box border border-base-300 bg-base-100 p-4">
                  <h3 className="flex items-center gap-2 text-sm font-bold"><Crosshair size={16} /> Optional manual joint marks</h3>
                  <p className="mt-1 text-sm text-base-content/75">Pause at each event and at one or more frames between them. Mark the bowling-side shoulder, elbow and wrist in order. Keep marks at most 0.12s apart.</p>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    {draft ? <button className="btn btn-sm" onClick={() => setDraft(null)}>Cancel marking</button>
                      : <button className="btn btn-sm" disabled={!canMark} onClick={startPoints}>{shownSample ? "Replace points here" : "Mark joints here"}</button>}
                    {shownSample && !draft && <button className="btn btn-sm btn-ghost" onClick={() => setSamples((prior) => prior.filter((s) => s !== shownSample))}>Remove points here</button>}
                    <span className="text-sm tabular-nums text-base-content/75">{samples.filter((sample) => sample.arm === arm).length} marked frames</span>
                  </div>
                  {draft && <p role="status" className="mt-2 text-sm font-semibold text-primary">Select the {currentJoint} on the video. For keyboard marking, focus the video overlay and use arrows, then Enter.</p>}
                  {samples.some((sample) => sample.arm === arm) && <div className="mt-2 flex flex-wrap gap-1">
                    {samples.filter((sample) => sample.arm === arm).sort((a, b) => a.time - b.time).map((sample) => <button key={sample.time} className="btn btn-xs font-mono" onClick={() => seek(sample.time)}>{clock(sample.time)}</button>)}
                  </div>}
                </div>
              </>}
              {clip.isExample ? <p className="text-xs text-base-content/75"><a className="link" href={example.source}>{example.credit}</a> · <a className="link" href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a> · cropped and muted</p>
                : <button className="btn btn-ghost btn-sm w-fit" onClick={() => openClip(demo)}><Clapperboard size={15} /> Open practice example</button>}
            </> : <div className="rounded-box border border-dashed border-base-300 bg-base-100 p-5 sm:p-8">
              <p className="font-display text-4xl leading-none">Choose a clip to start</p>
              <p className="mt-2 text-pretty text-sm text-base-content/80">Use a side-on clip of one delivery. MP4, WebM or MOV, up to 30 seconds and 100 MB.</p>
              <div className="mt-5 flex flex-wrap gap-2">
                <button className="btn btn-primary" onClick={() => upload.current?.click()}><Upload size={17} /> Choose a video</button>
                <button className="btn" onClick={() => openClip(demo)}><Clapperboard size={17} /> Open practice example</button>
              </div>
            </div>}
          </div>
        </section>

        <div id="action-result" className="scroll-mt-4 space-y-3 lg:sticky lg:top-5">
          {clip ? <ActionReport action={report.action} seek={(t) => seek(t, true)} /> : (
            <section className="rounded-box bg-neutral p-5 text-neutral-content sm:p-6">
              <p className="font-mono text-xs uppercase text-accent">Action result</p>
              <h2 className="mt-2 font-display text-4xl leading-none">Waiting for a clip</h2>
              <p className="mt-3 text-pretty text-sm text-neutral-content/85">Choose a video to mark arm horizontal and ball release. The check-in is available now.</p>
            </section>
          )}
          {report.action.outcome !== "clear" && <a href="#check-in" className="btn w-full">Go to player check-in <ArrowDown size={16} /></a>}
          {ready && <button type="button" ref={reportButton} className="btn w-full" onClick={() => {
            video.current?.pause();
            setDraft(null);
            setCoachPreview(report);
          }}><FileText size={16} /> Preview coach report</button>}
        </div>
      </div>

      <div className="mt-7 space-y-7">
        <PlayerCheckIn player={report.player} technique={report.technique} update={(change) => setCheckIn((prev) => ({ ...prev, ...change }))} />
        <section id="technique" className="scroll-mt-4 border-t border-base-300 pt-5" aria-labelledby="technique-title">
          <div className="space-y-4">
            <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase text-primary"><Focus size={16} /> Technique</div>
            <div><h2 id="technique-title" className="font-display text-5xl leading-none">Notes on the delivery</h2>
              <p className="mt-1 text-pretty text-base-content/75">Pause at front-foot contact or during the follow-through. Write what you see and save the note at that time.</p></div>
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {report.technique.map(({ id, title, hint, observation, recommendation }) => (
                <article key={id} className="card card-border bg-base-100">
                  <div className="card-body gap-3">
                    <span className="badge badge-outline">{observation ? "Technique observation" : "Insufficient information"}</span>
                    <h3 className="card-title">{title}</h3>
                    <p className="text-sm text-base-content/75">{hint}</p>
                    {observation && <div>
                      <button className="btn btn-xs font-mono" onClick={() => seek(observation.time, true)}>At {clock(observation.time)} <ArrowUpRight size={13} /></button>
                      <p className="mt-2 text-sm">{observation.note}</p>
                      {recommendation && <p className="mt-2 text-sm"><strong>Coach cue:</strong> {recommendation}</p>}
                    </div>}
                    <form className="flex flex-col items-start gap-2" key={clip?.url} onSubmit={(e) => {
                      e.preventDefault();
                      if (!canMark) return;
                      const note = String(new FormData(e.currentTarget).get("note") ?? "").trim();
                      if (note) setObservations((prev) => ({ ...prev, [id]: { time, note } }));
                    }}>
                      <input name="note" aria-label={`${title} observation`} className="input w-full" placeholder="What do you see?" maxLength={200} required disabled={!ready} defaultValue={observation?.note ?? ""} />
                      <button type="submit" className="btn btn-sm" disabled={!canMark}>Save at {clock(time)}</button>
                    </form>
                  </div>
                </article>
              ))}
              <article className="card card-border bg-base-100"><div className="card-body gap-3">
                <span className="badge badge-outline">Unavailable in a single clip</span>
                <h3 className="card-title">Release consistency</h3>
                <p className="text-sm text-base-content/75">Compare release timing and position across multiple deliveries filmed from the same angle.</p>
              </div></article>
            </div>
          </div>
        </section>
        <p className="flex items-start gap-2 text-sm text-base-content/75"><LockKeyhole size={16} className="mt-0.5 shrink-0" /> Video and review answers stay in this tab. Choosing a different clip or closing the tab clears this review.</p>
      </div>
      </div>
    </main>
  );
}
