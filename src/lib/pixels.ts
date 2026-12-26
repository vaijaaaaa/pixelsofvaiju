/** "VAIJU" as a 27x7 bitmap, shared by the banner and the social share image. */
export const NAME_BITMAP = [
  "100010011100111000001010001",
  "100010100010010000001010001",
  "100010100010010000001010001",
  "100010111110010000001010001",
  "100010100010010010001010001",
  "010100100010010010001010001",
  "001000100010111001110001110",
];

/** Repeatable 0..1 noise per cell, so the starfield is the same on every visit. */
export function noise(x: number, y: number) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

/** Brightness (0-4) of one cell when the name is drawn at `scale` in a cols x rows field. */
export function starLevel(
  x: number,
  y: number,
  cols: number,
  rows: number,
  scale = 2,
) {
  const left = Math.floor((cols - NAME_BITMAP[0].length * scale) / 2);
  const top = Math.floor((rows - NAME_BITMAP.length * scale) / 2);
  const bit =
    NAME_BITMAP[Math.floor((y - top) / scale)]?.[
      Math.floor((x - left) / scale)
    ];
  const n = noise(x, y);
  if (bit === "1") return n > 0.15 ? 4 : 3;
  if (n > 0.985) return 3;
  if (n > 0.96) return 2;
  if (n > 0.88) return 1;
  return 0;
}
