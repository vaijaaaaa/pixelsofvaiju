"use client";

import { SCENES } from "@/lib/scenes";
import { COLS, ROWS, type Scene } from "@/lib/scenes/kit";
import { useTheme } from "next-themes";
import { useEffect, useRef, useState } from "react";

const CELL = 3;
const WIDTH = COLS * CELL;
const HEIGHT = ROWS * CELL;
const FRAME_MS = 90;
const STORAGE_KEY = "banner-scene";

/** Karnataka in woven pixels, with a tab for each place. Remembers the visitor's pick. */
export function Banner() {
  const ref = useRef<HTMLCanvasElement>(null);
  const { resolvedTheme } = useTheme();
  const [picked, setPicked] = useState<string>();
  const scene = SCENES.find(({ id }) => id === picked) ?? SCENES[0];

  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(STORAGE_KEY);
    } catch {
      // Storage is blocked: start on the first scene.
    }
    setPicked(SCENES.some(({ id }) => id === saved) ? saved! : SCENES[0].id);
  }, []);

  const pick = (id: string) => {
    setPicked(id);
    try {
      localStorage.setItem(STORAGE_KEY, id);
    } catch {
      // Storage is blocked: the pick lasts for this visit.
    }
  };

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || !resolvedTheme || !picked) return;

    let stop: (() => void) | undefined;
    let stale = false;
    // The last scene stays up until the next one is ready to draw.
    scene.load().then(({ default: makeScene }) => {
      if (!stale) stop = play(canvas, makeScene(resolvedTheme === "dark"));
    });
    return () => {
      stale = true;
      stop?.();
    };
  }, [picked, resolvedTheme, scene]);

  return (
    <div>
      <div
        role="img"
        aria-label={`${scene.alt}, under the yellow and red Karnataka flag`}
        className="scene relative h-[252px] overflow-hidden"
      >
        <canvas
          ref={ref}
          className="absolute left-1/2 top-0 h-[252px] w-[666px] max-w-none -translate-x-1/2 opacity-0 transition-opacity duration-500"
        />
      </div>
      <div
        role="group"
        aria-label="Banner scene"
        className="mt-2 flex flex-wrap justify-center gap-1"
      >
        {SCENES.map(({ id, name }) => (
          <button
            key={id}
            type="button"
            aria-pressed={id === picked}
            onClick={() => pick(id)}
            className={`h-8 rounded-md px-2.5 text-sm transition-colors ${
              id === picked
                ? "bg-accent text-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {name}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Draws the scene and keeps it moving while it is on screen. Returns a stop function. */
function play(canvas: HTMLCanvasElement, scene: Scene) {
  const scale = Math.min(2, Math.ceil(window.devicePixelRatio || 1));
  canvas.width = WIDTH * scale;
  canvas.height = HEIGHT * scale;
  const context = canvas.getContext("2d")!;

  const small = document.createElement("canvas");
  small.width = COLS;
  small.height = ROWS;
  const cells = small.getContext("2d")!;
  const image = cells.createImageData(COLS, ROWS);
  const threads = weave(scene.land, scale);

  const draw = (seconds: number) => {
    scene.paint(image.data, seconds);
    cells.putImageData(image, 0, 0);
    context.imageSmoothingEnabled = false;
    context.drawImage(small, 0, 0, canvas.width, canvas.height);
    context.drawImage(threads, 0, 0);
  };

  draw(performance.now() / 1000);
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
}

/** Dark gaps between the threads. Land is woven tighter than the sky. */
function weave(land: Uint8ClampedArray, scale: number) {
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH * scale;
  canvas.height = HEIGHT * scale;
  const context = canvas.getContext("2d")!;
  const image = context.createImageData(canvas.width, canvas.height);
  // Whole pixels at once: thousands of fillRect calls are slow on phones.
  const pixels = new Uint32Array(image.data.buffer);
  const size = CELL * scale;

  for (let y = 0; y < canvas.height; y++) {
    const row = Math.floor(y / size);
    const underRow = y % size >= size - scale;
    for (let x = 0; x < canvas.width; x++) {
      const column = Math.floor(x / size);
      const besideColumn = x % size >= size - scale;
      if (!underRow && !besideColumn) continue;

      const i = (row * COLS + column) * 4;
      const solid = land[i + 3] > 0;
      const grass = solid && land[i + 1] > land[i];
      const gap = grass
        ? besideColumn
        : underRow || (solid && (column + row * 2) % 4 === 0);
      if (gap) pixels[y * canvas.width + x] = solid ? 0x6b0c0608 : 0x1a0c0608;
    }
  }
  context.putImageData(image, 0, 0);
  return canvas;
}
