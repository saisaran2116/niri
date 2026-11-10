function waitForVideo(video: HTMLVideoElement, event: "loadeddata" | "seeked", signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    const timeout = window.setTimeout(failed, 5000);

    function cleanup() {
      window.clearTimeout(timeout);
      video.removeEventListener(event, done);
      video.removeEventListener("error", failed);
      signal.removeEventListener("abort", failed);
    }

    function done() {
      cleanup();
      resolve();
    }

    function failed() {
      cleanup();
      reject(new Error("Could not capture a video frame."));
    }

    video.addEventListener(event, done);
    video.addEventListener("error", failed);
    signal.addEventListener("abort", failed);
    if (signal.aborted) failed();
  });
}

export async function captureFrames(url: string, times: number[], signal: AbortSignal) {
  const images: Record<number, string> = {};
  if (times.length === 0) return images;

  const video = document.createElement("video");
  video.preload = "auto";
  video.muted = true;
  video.playsInline = true;

  try {
    const loaded = waitForVideo(video, "loadeddata", signal);
    video.src = url;
    await loaded;

    const canvas = document.createElement("canvas");
    const scale = Math.min(1, 640 / Math.max(video.videoWidth, video.videoHeight));
    canvas.width = Math.round(video.videoWidth * scale);
    canvas.height = Math.round(video.videoHeight * scale);
    const context = canvas.getContext("2d");
    if (!context) return images;

    for (const time of times) {
      if (signal.aborted) break;
      const target = Math.max(0, Math.min(time, video.duration - 0.001));
      if (Math.abs(video.currentTime - target) > 0.0005) {
        const frame = waitForVideo(video, "seeked", signal);
        video.currentTime = target;
        await frame;
      }

      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      images[time] = canvas.toDataURL("image/jpeg", 0.86);
    }
  } catch {
    // Timestamps remain useful when a browser cannot capture a still.
  } finally {
    video.removeAttribute("src");
    video.load();
  }

  return images;
}
