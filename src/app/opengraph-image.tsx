import { DATA } from "@/data/resume";
import { starLevel } from "@/lib/pixels";
import { ImageResponse } from "next/og";

export const alt = `${DATA.name}, ${DATA.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const COLS = 75;
const ROWS = 26;
const CELL = 16;
// Same as the dark --star-* ramp in globals.css.
const RAMP = ["#0f151e", "#183463", "#2a62bd", "#6ba3f5", "#e4efff"];

export default function OpengraphImage() {
  const cells = Array.from({ length: COLS * ROWS }, (_, i) => {
    const x = i % COLS;
    const y = Math.floor(i / COLS);
    const fill = RAMP[starLevel(x, y, COLS, ROWS)];
    return `<rect x="${x * CELL}" y="${y * CELL}" width="13" height="13" fill="${fill}"/>`;
  }).join("");
  const width = COLS * CELL;
  const height = ROWS * CELL;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">${cells}</svg>`;

  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          width: "100%",
          height: "100%",
          background: "#000",
          color: "#fff",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          alt=""
          width={width}
          height={height}
          src={`data:image/svg+xml;base64,${btoa(svg)}`}
        />
        <div style={{ fontSize: 60, padding: "44px 56px 0" }}>{DATA.name}</div>
        <div style={{ fontSize: 34, padding: "8px 56px 0", color: "#929eae" }}>
          {DATA.role}
        </div>
      </div>
    ),
    size,
  );
}
