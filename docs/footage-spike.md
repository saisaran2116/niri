# Real footage spike

The bundled example is a single left-arm delivery from [PCAPH vs CERN CC, Bowling training 3](https://commons.wikimedia.org/wiki/File:PCAPH_vs_CERN_CC_-_20140911_-_Bowling_training_3.webm) by Clément Bucco-Lechat, licensed [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). `public/media/example.mp4` crops the original to the delivery area, removes the audio, and re-encodes to H.264. `public/media/example.jpg` is an extracted frame from that crop. The clip and still retain the original media license.

| Time in example | What is visible |
| --- | --- |
| 3.47 s | Approximate arm-horizontal transition. The bowling elbow and wrist are obscured against the torso. |
| 3.50 s | The front shoe appears planted near the crease as the trunk begins to lean. |
| 3.54 s | Poster frame. The left arm is raised just before release. |
| 3.60 s | First frame showing clear separation of the ball from the hand. The exact release falls between adjacent frames. |
| 3.70 s | The trunk moves forward while the trailing leg swings up behind the planted leg. |

The footage supports an **Inconclusive** action example and timestamped qualitative observations. It does not support a numeric extension estimate. A closer side-on camera view and more frames through the release would help.

## Browser pose check

I ran MediaPipe Tasks Vision 1.2.2 Pose Landmarker Lite with the CPU delegate in headless Chrome. For a reproducible window, decode original video frame indices 100 through 112, inclusive, with FFmpeg `select='between(n,100,112)'` and feed them as image elements into `detectForVideo` in timestamp order. Use `numPoses: 2`. Repeat with those frames drawn to a 360 × 400 canvas cropped from source x=785, y=350. The uncropped model chose a nearby player instead of the bowler in all 13 frames. The tight crop found the target, but near 3.47 s the left elbow and wrist had model visibility of 0.45 and 0.42, which agrees with the visible occlusion. The model also cannot confirm when the ball leaves the hand. These internal values are diagnostic outputs, not a confidence score for the bowler.

The spike did not produce usable joints throughout the marked window, so the MVP uses adjustable manual markers and optional reviewer-placed joint points. The bundled example includes no precomputed angles.
