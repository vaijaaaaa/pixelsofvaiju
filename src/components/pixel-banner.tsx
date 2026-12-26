"use client";

import { noise, starLevel } from "@/lib/pixels";
import { useEffect, useRef } from "react";

const ROWS = 22;
const COLS_WIDE = 88;
const COLS_NARROW = 66;
const INTRO_MS = 900;
const FADE_MS = 800;
const REACH = 3.2;

/**
 * The name drawn in pixel stars. Cells light up around the pointer and fade
 * back. The animation loop only runs while something is still changing.
 */
export function PixelBanner() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const introStart = performance.now();
    let introDone = still;
    let cols = COLS_WIDE;
    let cell = 8;
    let ramp: string[] = [];
    let heat = new Float32Array(cols * ROWS);
    let frame = 0;
    let last = introStart;

    const draw = (now: number) => {
      frame = 0;
      const decay = ((now - last) / FADE_MS) * 4;
      last = now;
      const elapsed = now - introStart;
      if (elapsed > INTRO_MS) introDone = true;

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const gap = Math.max(1, Math.round(cell * 0.2));
      let hot = false;

      for (let y = 0; y < ROWS; y++) {
        for (let x = 0; x < cols; x++) {
          const i = y * cols + x;
          heat[i] = Math.max(0, heat[i] - decay);
          if (heat[i] > 0) hot = true;
          const lit = introDone || elapsed > noise(y, x) * INTRO_MS;
          const base = lit ? starLevel(x, y, cols, ROWS) : 0;
          ctx.fillStyle = ramp[Math.max(base, Math.round(heat[i]))];
          const px = Math.round(x * cell);
          const py = Math.round(y * cell);
          ctx.fillRect(
            px,
            py,
            Math.round((x + 1) * cell) - px - gap,
            Math.round((y + 1) * cell) - py - gap,
          );
        }
      }
      if (hot || !introDone) frame = requestAnimationFrame(draw);
    };

    const start = () => {
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(draw);
    };

    const readRamp = () => {
      const css = getComputedStyle(document.documentElement);
      ramp = [0, 1, 2, 3, 4].map((n) =>
        css.getPropertyValue(`--star-${n}`).trim(),
      );
      start();
    };

    const resize = () => {
      const { width, height } = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      cols = width < 520 ? COLS_NARROW : COLS_WIDE;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      cell = canvas.width / cols;
      heat = new Float32Array(cols * ROWS);
      start();
    };

    const onMove = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      const cx = ((e.clientX - box.left) / box.width) * cols;
      const cy = ((e.clientY - box.top) / box.height) * ROWS;
      for (let y = Math.floor(cy - REACH); y <= cy + REACH; y++) {
        for (let x = Math.floor(cx - REACH); x <= cx + REACH; x++) {
          if (x < 0 || y < 0 || x >= cols || y >= ROWS) continue;
          const dist = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
          const i = y * cols + x;
          heat[i] = Math.max(heat[i], 4 * (1 - dist / REACH));
        }
      }
      start();
    };

    readRamp();
    const sizes = new ResizeObserver(resize);
    sizes.observe(canvas);
    const theme = new MutationObserver(readRamp);
    theme.observe(document.documentElement, { attributeFilter: ["class"] });
    if (!still) canvas.addEventListener("pointermove", onMove);

    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      theme.disconnect();
      canvas.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="block aspect-[3/1] w-full min-[568px]:aspect-[4/1]"
    />
  );
}
