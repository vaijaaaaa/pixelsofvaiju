"use client";

import { type PointerEvent, type ReactNode, useState } from "react";

interface Props {
  start: number;
  offset: number;
  counts: number[];
  cell: number;
  top: number;
  children: ReactNode;
}

/** Works out the hovered day from the pointer, so the squares need no handlers. */
export function HeatmapTooltip(props: Props) {
  const { start, offset, counts, cell, top, children } = props;
  const [tip, setTip] = useState<{ x: number; y: number; text: string }>();

  const show = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const svg = event.currentTarget.querySelector("svg")!;
    const chart = svg.getBoundingClientRect();
    const week = Math.floor((event.clientX - chart.left) / cell);
    const day = Math.floor((event.clientY - chart.top - top) / cell);
    const index = week * 7 + day - offset;
    if (day < 0 || day > 6 || counts[index] === undefined) {
      setTip(undefined);
      return;
    }

    const count = counts[index];
    const date = new Date(start + index * 86_400_000).toLocaleDateString(
      "en-US",
      { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" },
    );
    const x = chart.left - box.left + week * cell + 5;
    setTip({
      x: Math.min(Math.max(x, 90), box.width - 90),
      y: chart.top - box.top + top + day * cell - 6,
      text: `${count} ${count === 1 ? "contribution" : "contributions"} on ${date}`,
    });
  };

  return (
    <div
      className="relative"
      onPointerMove={show}
      onPointerDown={show}
      onPointerLeave={() => setTip(undefined)}
    >
      {/* Reversed row, so narrow screens start at the latest weeks. */}
      <div className="flex flex-row-reverse overflow-x-auto overflow-y-hidden pt-0.5">
        {children}
      </div>
      {tip && (
        <div
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-md bg-foreground px-2 py-1 text-background"
          style={{ left: tip.x, top: tip.y }}
        >
          {tip.text}
        </div>
      )}
    </div>
  );
}
