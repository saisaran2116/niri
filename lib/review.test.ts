import { test } from "node:test";
import assert from "node:assert/strict";
import { reviewDelivery, type ReviewInput } from "./review.ts";

const point = (degrees: number) => ({
  shoulder: { x: 100, y: 0 }, elbow: { x: 0, y: 0 },
  wrist: { x: Math.cos(degrees * Math.PI / 180) * 100, y: Math.sin(degrees * Math.PI / 180) * 100 },
});

const input: ReviewInput = {
  arm: "right", horizontal: 1, release: 1.2, viewConfirmed: true,
  samples: [90, 100, 135].map((degrees, index) => ({ time: 1 + index / 10, arm: "right", ...point(degrees) })),
  checkIn: {}, observations: {},
};

test("projected geometry reports the earlier bent and later straighter frame", () => {
  const result = reviewDelivery(input).action;
  assert.equal(result.outcome, "review");
  assert.equal(result.estimate?.change, 45);
  assert.deepEqual(result.estimate?.evidence.map(({ time, angle }) => [time, angle]), [[1, 90], [1.2, 135]]);
});

function withAngles(angles: number[], arm: "left" | "right" = "right"): ReviewInput {
  return { ...input, arm, samples: angles.map((degrees, index) => ({
    time: [1, 1.1, 1.2][index], arm, ...point(degrees),
  })) };
}

test("clean left and right views below the guard band give the same screen", () => {
  for (const arm of ["left", "right"] as const) {
    const result = reviewDelivery(withAngles([170, 175, 180], arm)).action;
    assert.equal(result.outcome, "clear");
    assert.equal(result.estimate?.change, 10);
  }
});

test("near-threshold change is inconclusive, including band edges", () => {
  for (const change of [12, 15, 18]) {
    const result = reviewDelivery(withAngles([150, 154, 150 + change])).action;
    assert.equal(result.outcome, "inconclusive");
    assert.equal(result.estimate?.change, change);
  }
});

test("earlier straightness cannot be evidence of later straightening", () => {
  const result = reviewDelivery(withAngles([175, 155, 160])).action;
  assert.equal(result.estimate?.change, 5);
  assert.deepEqual(result.estimate?.evidence.map((frame) => frame.time), [1.1, 1.2]);
});

test("obscured joints, reversed windows, wrong arm and sparse evidence hide the estimate", () => {
  for (const changes of [
    { viewConfirmed: false }, { release: 0.9 }, { arm: "left" as const }, { samples: input.samples.slice(0, 2) },
    { samples: [{ ...input.samples[0], shoulder: input.samples[0].elbow }, ...input.samples.slice(1)] },
    { horizontal: 0.9 },
  ]) {
    const action = reviewDelivery({ ...input, ...changes }).action;
    assert.equal(action.outcome, "inconclusive");
    assert.equal(action.estimate, undefined);
  }
});

test("empty check-ins remain unknown and reported pain suppresses all technique cues", () => {
  const observations = { landing: { time: 0.8, note: "Foot visible at first contact." } };
  const result = reviewDelivery({ ...input, observations });
  assert.equal(result.player.pain, undefined);
  assert.equal(result.player.trend, null);
  assert.ok(result.technique[0].recommendation);
  const painful = reviewDelivery({ ...input, observations, checkIn: { pain: "yes", recent: 0, prior: 20 } });
  assert.equal(painful.player.painReported, true);
  assert.equal(painful.player.trend, -20);
  assert.equal(painful.technique[0].observation?.time, 0.8);
  assert.ok(painful.technique.every((card) => card.recommendation === null));
});
