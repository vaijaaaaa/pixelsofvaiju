"use client";

import { COLS, createScene, ROWS } from "@/lib/hampi";
import { useTheme } from "next-themes";
import { useEffect, useRef } from "react";

const CELL = 3;
const WIDTH = COLS * CELL;
const HEIGHT = ROWS * CELL;
const FRAME_MS = 90;

/** Hampi in woven pixels: dusk in the dark theme, daytime in the light one. */
export function HampiBanner() {
  const ref = useRef<HTMLCanvasElement>(null);
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context || !resolvedTheme) return;

    const scale = Math.min(2, Math.ceil(window.devicePixelRatio || 1));
    canvas.width = WIDTH * scale;
    canvas.height = HEIGHT * scale;

    const small = document.createElement("canvas");
    small.width = COLS;
    small.height = ROWS;
    const cells = small.getContext("2d")!;
    const image = cells.createImageData(COLS, ROWS);

    const scene = createScene(resolvedTheme === "dark");
    const threads = weave(scene.land, scale);

    const draw = (seconds: number) => {
      scene.paint(image.data, seconds);
      cells.putImageData(image, 0, 0);
      context.imageSmoothingEnabled = false;
      context.drawImage(small, 0, 0, canvas.width, canvas.height);
      context.drawImage(threads, 0, 0);
    };

    draw(0);
    canvas.style.opacity = "1";
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    let last = 0;
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      if (now - last < FRAME_MS) return;
      last = now;
      draw(now / 1000);
    };
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) frame = requestAnimationFrame(tick);
    });
    observer.observe(canvas);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [resolvedTheme]);

  return (
    <div
      role="img"
      aria-label="Hampi in Karnataka: the Virupaksha temple tower among boulder hills, the stone chariot, and the yellow and red Karnataka flag"
      className="scene relative h-[252px] overflow-hidden"
    >
      <canvas
        ref={ref}
        className="absolute left-1/2 top-0 h-[252px] w-[666px] max-w-none -translate-x-1/2 opacity-0 transition-opacity duration-500"
      />
    </div>
  );
}

/** Dark gaps between the threads. Land is woven tighter than the sky. */
function weave(land: Uint8ClampedArray, scale: number) {
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH * scale;
  canvas.height = HEIGHT * scale;
  const context = canvas.getContext("2d")!;
  const size = CELL * scale;

  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      const i = (y * COLS + x) * 4;
      const solid = land[i + 3] > 0;
      const grass = solid && land[i + 1] > land[i];
      context.fillStyle = `rgb(8 6 12 / ${solid ? 0.42 : 0.1})`;
      if (grass) {
        context.fillRect((x + 1) * size - scale, y * size, scale, size);
      } else {
        context.fillRect(x * size, (y + 1) * size - scale, size, scale);
        if (solid && (x + y * 2) % 4 === 0) {
          context.fillRect((x + 1) * size - scale, y * size, scale, size - scale);
        }
      }
    }
  }
  return canvas;
}
