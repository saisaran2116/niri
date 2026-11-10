import type { Arm, Observations } from "./review";

export const example = {
  url: "/media/example.mp4",
  poster: "/media/example.jpg",
  title: "Practice-net delivery",
  source: "https://commons.wikimedia.org/wiki/File:PCAPH_vs_CERN_CC_-_20140911_-_Bowling_training_3.webm",
  credit: "Footage by Clément Bucco-Lechat",
  arm: "left" as Arm,
  horizontal: 3.47,
  release: 3.6,
  note: "The event marks are approximate. The bowling elbow is obscured near arm horizontal and the camera view is oblique, so this example has no elbow estimate.",
  observations: {
    landing: { time: 3.5, note: "The front shoe appears planted on the mat near the crease as the trunk starts to lean." },
    balance: { time: 3.7, note: "The trunk moves forward while the trailing leg swings up behind the planted leg." },
  } satisfies Observations,
};
