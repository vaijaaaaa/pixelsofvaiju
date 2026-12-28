"use client";

import { useEffect, useRef } from "react";

/** Plays the scene over the still picture, which stays for visitors who prefer less motion. */
export function BannerMotion() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = ref.current;
    if (
      !box ||
      !("OffscreenCanvas" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;

    const canvas = document.createElement("canvas");
    canvas.className = "h-full w-full";
    box.append(canvas);
    const worker = new Worker(
      new URL("../lib/black-hole.worker.ts", import.meta.url),
    );
    const observer = new IntersectionObserver(([entry]) =>
      worker.postMessage(entry.isIntersecting),
    );
    // True once the scene is ready, false if the graphics chip drops it.
    worker.onmessage = ({ data: playing }: MessageEvent<boolean>) => {
      box.style.opacity = playing ? "1" : "0";
      if (playing) observer.observe(box);
      else observer.disconnect();
    };
    const offscreen = canvas.transferControlToOffscreen();
    worker.postMessage(offscreen, [offscreen]);

    return () => {
      observer.disconnect();
      worker.terminate();
      canvas.remove();
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="absolute inset-0 opacity-0 transition-opacity duration-500"
    />
  );
}
