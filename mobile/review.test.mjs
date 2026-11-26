import { deepEqual, equal } from "node:assert/strict";
import { test } from "node:test";
import { setMoment } from "./review.ts";

test("marks can be adjusted but must stay in chronological order", () => {
  equal(setMoment({}, "release", 2, 4), null);
  const horizontal = setMoment({}, "horizontal", 0, 4);
  deepEqual(horizontal, { horizontal: 0 });
  equal(setMoment(horizontal, "release", 0, 4), null);
  const window = setMoment(horizontal, "release", 2, 4);
  deepEqual(window, { horizontal: 0, release: 2 });
  equal(setMoment(window, "horizontal", 2.1, 4), null);
  deepEqual(setMoment(window, "horizontal", 1.5, 4), { horizontal: 1.5, release: 2 });
});

test("invalid or out-of-clip timestamps cannot be marked", () => {
  for (const time of [-1, NaN, 5]) equal(setMoment({}, "horizontal", time, 4), null);
  for (const duration of [0, Infinity, 31]) equal(setMoment({}, "horizontal", 0, duration), null);
});
