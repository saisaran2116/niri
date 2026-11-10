export type Arm = "left" | "right";
export type Point = { x: number; y: number };
export type Joint = "shoulder" | "elbow" | "wrist";
export type Sample = Record<Joint, Point> & { time: number; arm: Arm };
export type CheckIn = {
  pain?: string; painOutsideBowling?: string; location?: string; injury?: string; recent?: number; prior?: number;
  days?: number; rest?: number; fatigue?: string;
};
export type Technique = "rhythm" | "landing" | "knee" | "trunk" | "balance";
export type Observation = { time: number; note: string };
export type Observations = Partial<Record<Technique, Observation>>;
export type ReviewInput = {
  arm: Arm; horizontal: number | null; release: number | null;
  viewConfirmed: boolean; samples: Sample[]; checkIn: CheckIn; observations: Observations;
};
type AngleFrame = { time: number; angle: number };
type Estimate = { change: number; trace: AngleFrame[]; evidence: [AngleFrame, AngleFrame] };
export type Action = {
  outcome: "clear" | "review" | "inconclusive";
  reason: string;
  estimate?: Estimate;
};

function projectedAngle({ shoulder, elbow, wrist }: Sample) {
  const a = { x: shoulder.x - elbow.x, y: shoulder.y - elbow.y };
  const b = { x: wrist.x - elbow.x, y: wrist.y - elbow.y };
  if (!Number.isFinite(a.x + a.y + b.x + b.y) || !Math.hypot(a.x, a.y) || !Math.hypot(b.x, b.y)) return null;
  return Math.atan2(Math.abs(a.x * b.y - a.y * b.x), a.x * b.x + a.y * b.y) * 180 / Math.PI;
}

function screen({ arm, horizontal, release, viewConfirmed, samples }: ReviewInput): Action {
  const inconclusive = (reason: string): Action => ({ outcome: "inconclusive", reason });
  if (horizontal === null || release === null) return inconclusive("Mark arm horizontal and ball release to define the action window.");
  if (!Number.isFinite(horizontal) || !Number.isFinite(release) || horizontal < 0 || release <= horizontal) {
    return inconclusive("Ball release must come after arm horizontal. Adjust the key frames.");
  }
  if (!viewConfirmed) return inconclusive("Confirm the side view, visibility of all three joints, and timing of both events before estimating.");
  const trace: AngleFrame[] = [];
  const selected = samples.filter((s) => s.arm === arm && s.time >= horizontal && s.time <= release).sort((a, b) => a.time - b.time);
  for (const sample of selected) {
    const angle = projectedAngle(sample);
    if (angle === null) return inconclusive("One or more joint markings overlap or are unreadable. Replace those points.");
    if (trace.at(-1)?.time !== sample.time) trace.push({ time: sample.time, angle });
  }
  if (trace.length < 3 || trace[0].time !== horizontal || trace.at(-1)?.time !== release ||
    trace.some((frame, i) => i > 0 && frame.time - trace[i - 1].time > 0.120001)) {
    return inconclusive("Mark both event frames and at least one frame between them. Keep gaps at 120 ms or less.");
  }

  let lowest = trace[0];
  let evidence: Estimate["evidence"] = [trace[0], trace[1]];
  let largestGain = 0;
  for (const frame of trace.slice(1)) {
    const gain = frame.angle - lowest.angle;
    if (gain > largestGain) {
      largestGain = gain;
      evidence = [lowest, frame];
    }
    if (frame.angle < lowest.angle) lowest = frame;
  }

  const estimate = { change: Math.round(largestGain * 10) / 10, trace, evidence };
  // The ±3° review band is a conservative product rule, with no claim of measurement accuracy.
  if (estimate.change >= 12 && estimate.change <= 18) {
    return { outcome: "inconclusive", reason: "The observed change sits within 3° of 15°. Review another view or re-record.", estimate };
  }
  return estimate.change > 18
    ? { outcome: "review", reason: "The marked frames show substantial projected straightening. Review these frames with a coach.", estimate }
    : { outcome: "clear", reason: "The marked frames show little projected straightening. This screen applies only to this clip.", estimate };
}

export const techniqueCards = [
  { id: "landing", title: "Front-foot placement", hint: "Pause at first front-foot contact. Describe where the foot lands relative to the direction of delivery.", cue: "Compare the landing with a coach using a ground line as a visual reference." },
  { id: "balance", title: "Follow-through balance", hint: "Pause after release. Describe how the bowler carries momentum into the next steps.", cue: "Review whether the bowler can finish a repeat delivery in balance." },
  { id: "rhythm", title: "Run-up rhythm", hint: "Review the final approach and describe any visible change in rhythm.", cue: "Use run-up markers with a coach to compare the approach across deliveries." },
  { id: "knee", title: "Front-knee position", hint: "Use the landing frame to describe the knee position you can see.", cue: "Compare how the knee moves from landing to release with a coach." },
  { id: "trunk", title: "Head and trunk control", hint: "Describe a visible movement of the head or trunk near release.", cue: "Review the head and trunk path with a coach from a second camera view." },
] as const satisfies ReadonlyArray<{ id: Technique; title: string; hint: string; cue: string }>;

export function reviewDelivery(input: ReviewInput) {
  const { checkIn, observations } = input;
  const trend = checkIn.recent === undefined || checkIn.prior === undefined
    ? null : checkIn.recent - checkIn.prior;
  const painReported = checkIn.pain === "yes";
  return {
    action: screen(input),
    player: { ...checkIn, trend, painReported },
    technique: techniqueCards.map((card) => ({
      ...card,
      observation: observations[card.id],
      recommendation: !painReported && observations[card.id] ? card.cue : null,
    })),
  };
}
