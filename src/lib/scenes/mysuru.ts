import {
  ROWS,
  H,
  hash,
  scene,
  gradient,
  stars,
  clouds,
  birds,
  clump,
  palm,
  outlined,
  pole,
  flag,
  rect,
  inArch,
  dome,
  elephant,
  type Put,
} from "./kit";

const GOLD = [255, 208, 92];

/** Mysuru Palace with a Dasara elephant: lit up at night in the dark theme, morning in the light one. */
export default function draw(night: boolean) {
  const dark = night ? [10, 12, 30] : [62, 44, 40],
    wall = night ? [206, 138, 70] : [232, 214, 184],
    red = night ? [170, 44, 60] : [206, 92, 92],
    leaf = night ? [18, 48, 56] : [76, 136, 62],
    bulb = [255, 226, 130];
  const lamps: number[][] = [];
  const lamp = (x: number, y: number) => lamps.push([x, y]);
  const tower = (p: Put, cx: number, hw: number, top: number, r: number) => {
    rect(p, cx - hw, cx + hw, top, 69, wall, (x, y) => {
      const d = x - cx;
      if ((y - top) % 9 === 0) return 1.12;
      if ((y - top) % 9 === 1) return 0.6;
      const yy = top + Math.floor((y - top) / 9) * 9 + 3;
      return inArch(d, y, hw - 2, yy) && y < yy + 5
        ? night
          ? 1.45
          : 0.26
        : d > hw * 0.4
          ? 0.76
          : 0.96;
    });
    rect(p, cx - hw - 1, cx + hw + 1, top - 1, top - 1, wall, 1.14);
    dome(p, cx, top - 2, r, red, GOLD);
  };
  const palace = (p: Put) => {
    rect(p, -64, 64, 45, 69, wall, (x, y) => {
      const s = x > 20 ? 0.84 : 0.96;
      if (y === 45 || y === 57) return 1.14;
      if (y === 46 || y === 58) return 0.55;
      if (y < 57)
        return inArch(((x + 603) % 6) - 3, y, 2, 49) && y < 55
          ? night
            ? 1.5
            : 0.36
          : s;
      return inArch(((x + 604) % 8) - 4, y, 3, 60) ? (night ? 1.32 : 0.3) : s;
    });
    for (let x = -64; x <= 64; x += 2) p(x, 44, wall, 1.1);
    for (const [x, hw, top, r] of [
      [-64, 5, 40, 5],
      [64, 5, 40, 5],
      [-42, 4, 38, 4],
      [42, 4, 38, 4],
      [-23, 5, 33, 5],
      [23, 5, 33, 5],
    ])
      tower(p, x, hw, top, r);
    rect(p, -16, 16, 39, 69, wall, (x, y) => {
      if (y === 39 || y === 40) return 1.16;
      if (y === 41) return 0.55;
      if (inArch(x, y, 6, 45)) return y > 66 ? 1 : night ? 1.6 : 0.24;
      if (inArch(x, y, 7, 44)) return 1.2;
      const a = Math.abs(x) - 12;
      return inArch(a, y, 2, 46) && y < 56
        ? night
          ? 1.45
          : 0.34
        : inArch(a, y, 2, 59)
          ? night
            ? 1.45
            : 0.34
          : x > 5
            ? 0.86
            : 1;
    });
    rect(p, -9, 9, 24, 38, wall, (x, y) =>
      y === 24 || y === 31
        ? 1.16
        : y === 25 || y === 32
          ? 0.55
          : inArch(((x + 95) % 6) - 2.5, y, 1.6, y < 31 ? 26 : 33)
            ? night
              ? 1.5
              : 0.3
            : x > 4
              ? 0.78
              : 1,
    );
    dome(p, 0, 23, 8, [250, 190, 66], [255, 240, 170]);
  };
  for (let x = -64; x <= 64; x += 2) {
    if (Math.abs(x) > 16) {
      lamp(x, 45);
      lamp(x, 57);
    }
  }
  for (let x = -16; x <= 16; x += 2) lamp(x, 39);
  for (let y = 41; y < 69; y += 2) {
    lamp(-16, y);
    lamp(16, y);
  }
  for (let x = -9; x <= 9; x += 2) {
    lamp(x, 24);
    lamp(x, 31);
  }
  for (let y = 26; y < 38; y += 2) {
    lamp(-9, y);
    lamp(9, y);
  }
  for (let a = 0; a <= Math.PI; a += 0.2)
    lamp(Math.cos(a) * 7, 47 - Math.sin(a) * 4);
  for (const [cx, hw, top, r] of [
    [-64, 5, 40, 5],
    [64, 5, 40, 5],
    [-42, 4, 38, 4],
    [42, 4, 38, 4],
    [-23, 5, 33, 5],
    [23, 5, 33, 5],
    [0, 8, 25, 8],
  ]) {
    if (cx)
      for (let y = top; y < 69; y += 2) {
        lamp(cx - hw, y);
        lamp(cx + hw, y);
      }
    for (let k = 0; k <= 1; k += 0.14) {
      const w = r * Math.sin(Math.PI * (0.32 + 0.68 * k)) ** 0.8;
      lamp(cx - w, top - 2 - k * r * 1.35);
      lamp(cx + w, top - 2 - k * r * 1.35);
    }
  }
  return scene({
    sky: (p) => {
      gradient(
        p,
        night
          ? [
              [3, 6, 26],
              [6, 16, 52],
              [14, 36, 88],
              [34, 62, 118],
            ]
          : [
              [146, 136, 212],
              [200, 184, 234],
              [252, 230, 226],
            ],
        62,
      );
      if (night) {
        stars(p);
        for (let y = -5; y <= 5; y++)
          for (let x = -5; x <= 5; x++)
            if (Math.hypot(x, y) < 5 && Math.hypot(x - 2.4, y + 1.4) > 4.2)
              p(-76 + x, 19 + y, [255, 244, 206]);
      }
    },
    land: (p) => {
      for (let x = -H; x < H; x++)
        for (
          let y = Math.round(
            47 + Math.abs(x + 80) ** 1.2 * 0.09 + Math.sin(x / 8),
          );
          y < 70;
          y++
        )
          p(x, y, night ? [10, 22, 58] : [168, 156, 196]);
      for (let i = 0; i < 40; i++) {
        const s = i % 2 ? 1 : -1;
        clump(
          p,
          leaf,
          s * (72 + hash(i, 21) * 40),
          62 + hash(i, 23) * 6,
          3 + hash(i, 25) * 3.4,
        );
      }
      outlined(p, dark, palace);
      for (let y = 70; y < ROWS; y++)
        for (let x = -H; x < H; x++) {
          const n = hash(x, y),
            path = Math.abs(x) < 9 + (y - 70) * 2.4;
          p(
            x,
            y,
            path ? (night ? [176, 112, 72] : [226, 200, 160]) : leaf,
            path
              ? 0.85 + n * 0.16
              : (night ? 1 : 1.05) + (n - 0.5) * 0.35 + (y === 70 ? 0.2 : 0),
          );
        }
      palm(p, dark, leaf, -88, 72, 32, -4);
      palm(p, dark, leaf, 86, 72, 30, 4);
      palm(p, dark, leaf, 98, 72, 24, 3);
      pole(p, 32, 12, 73, dark);
    },
    back: (p, t) => {
      if (!night) {
        clouds(
          p,
          [
            [-92, 22, 0.9],
            [-40, 14, 0.7],
            [84, 16, 1],
          ],
          [255, 255, 255],
          [212, 198, 230],
          t,
        );
        birds(p, dark, t, 16);
      }
    },
    front: (p, t, b) => {
      if (night)
        lamps.forEach(([x, y], i) => {
          const v = 0.72 + 0.28 * Math.sin(t * 2.6 + hash(i, 9) * 40);
          for (const [dx, dy] of [
            [-1, 0],
            [1, 0],
            [0, -1],
            [0, 1],
          ])
            b(x + dx, y + dy, [255, 180, 80], 0.16 * v);
          p(x, y, bulb, v);
        });
      outlined(p, dark, (q) =>
        elephant(
          q,
          -40 + Math.sin(t * 0.09) * 6,
          79,
          night ? [128, 112, 126] : [142, 136, 138],
          dark,
          Math.cos(t * 0.09) >= 0 ? 1 : -1,
          true,
          t,
        ),
      );
      flag(p, 32, 12, 21, 12, t);
    },
  });
}
