export type Moment = "horizontal" | "release";
export type Marks = Partial<Record<Moment, number>>;

export const MAX_SECONDS = 30;
export const MAX_BYTES = 100 * 1024 * 1024;

export function setMoment(marks: Marks, moment: Moment, time: number, duration: number): Marks | null {
  if (!Number.isFinite(duration) || duration <= 0 || duration > MAX_SECONDS ||
      !Number.isFinite(time) || time < 0 || time > duration) return null;
  if (moment === "release" && (marks.horizontal === undefined || time <= marks.horizontal)) return null;
  if (moment === "horizontal" && marks.release !== undefined && time >= marks.release) return null;
  return { ...marks, [moment]: time };
}

export function formatTime(seconds: number) {
  return `${seconds.toFixed(2)} s`;
}
