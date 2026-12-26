import { DATA } from "@/data/resume";
import { ImageResponse } from "next/og";

export const alt = `${DATA.name}, ${DATA.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
          width: "100%",
          height: "100%",
          padding: 80,
          background: "#0d0d0d",
          color: "#ebebeb",
        }}
      >
        <div style={{ fontSize: 84 }}>{DATA.name}</div>
        <div style={{ fontSize: 40, marginTop: 12, color: "#9c9c9c" }}>
          {`${DATA.role}, ${DATA.location}`}
        </div>
      </div>
    ),
    size,
  );
}
