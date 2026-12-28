import { createBlackHole } from "./black-hole";

const FRAME_MS = 30;

/** Runs the scene off the main thread, so setting it up never holds up the page. */
onmessage = ({ data }: MessageEvent<OffscreenCanvas>) => {
  const draw = createBlackHole(data);
  if (!draw) return close();

  // Time only runs while the banner is on screen; zero matches the still picture.
  let frame = 0;
  let seconds = 0;
  let last = 0;
  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    const passed = now - last;
    if (passed < FRAME_MS) return;
    last = now;
    seconds += Math.min(passed, 100) / 1000;
    draw(seconds);
  };
  data.addEventListener("webglcontextlost", () => {
    postMessage(false);
    close();
  });
  onmessage = ({ data: visible }: MessageEvent<boolean>) => {
    cancelAnimationFrame(frame);
    if (visible) frame = requestAnimationFrame(tick);
  };
  postMessage(true);
};
