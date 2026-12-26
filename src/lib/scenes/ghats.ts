import {
  ROWS,
  H,
  hash,
  mix,
  scene,
  gradient,
  clouds,
  birds,
  clump,
  pole,
  flag,
  type Color,
  type Put,
} from "./kit";

/** A trek up a Western Ghats peak: teal dawn in the dark theme, minty morning in the light one. */
export default function draw(dusk: boolean) {
  const dark = dusk ? [8, 28, 34] : [50, 54, 46],
    near = dusk ? [20, 74, 62] : [62, 124, 58],
    peakC = dusk ? [70, 142, 84] : [122, 172, 74],
    leaf = dusk ? [22, 88, 66] : [58, 118, 52];
  const range = (x: number, s: number, base: number, amp: number) =>
    base -
    amp *
      (0.5 * Math.sin(x / 27 + s) +
        0.32 * Math.sin(x / 11 + s * 2.3) +
        0.16 * Math.sin(x / 5 + s * 3.1)) +
    hash(x, s) * 0.6;
  const layers = [
    [1.2, 34, 9],
    [3.4, 40, 9],
    [5.1, 47, 8],
  ];
  const peak = (x: number) =>
    27 +
    Math.abs(x - 26) ** 0.93 * (x < 26 ? 0.62 : 0.74) +
    Math.sin(x / 6) * 1.1 +
    Math.sin(x / 2.6) * 0.5;
  const slope = (
    p: Put,
    f: (x: number) => number,
    c: Color,
    fold: number,
    warm?: Color,
  ) => {
    for (let x = -H; x < H; x++) {
      const top = f(x),
        dir = f(x + 2) - f(x - 2);
      for (let y = Math.round(top); y < ROWS; y++) {
        const d = y - top,
          spur = Math.sin(x / fold + Math.sin(d / 7) * 1.2 + d / 9);
        const l =
          0.9 -
          Math.max(-1, Math.min(1, dir / 3)) * -0.12 +
          (spur > 0.25 ? 0.14 : spur < -0.45 ? -0.2 : 0) +
          (hash(x, y) - 0.5) * 0.12 +
          (d < 1.5 ? 0.16 : 0);
        p(x, y, warm && d < 9 ? mix(warm, c, d / 9) : c, l);
      }
    }
  };
  return scene({
    sky: (p) =>
      gradient(
        p,
        dusk
          ? [
              [6, 34, 54],
              [22, 98, 110],
              [128, 200, 162],
              [246, 238, 168],
            ]
          : [
              [112, 198, 190],
              [178, 226, 206],
              [246, 248, 220],
            ],
        52,
        {
          x: -46,
          y: 26,
          r: dusk ? 9 : 6,
          c: dusk ? [255, 252, 206] : [255, 252, 232],
        },
      ),
    land: (p) => {
      layers.forEach(([s, b, a], i) =>
        slope(
          p,
          (x) => range(x, s, b, a),
          mix(dusk ? [64, 142, 142] : [146, 186, 190], near, 0.08 + i * 0.27),
          7 - i,
        ),
      );
      slope(p, peak, peakC, 5.2, dusk ? [222, 226, 120] : [178, 206, 106]);
      for (let k = 0; k < 1; k += 0.006) {
        const y = 28 + k * 42,
          x = 26 - k * 22 + Math.sin(k * 17) * (3 + k * 9);
        p(x, y, dusk ? [226, 226, 176] : [236, 218, 172], 1);
        if (k > 0.45)
          p(x + 1, y, dusk ? [226, 226, 176] : [236, 218, 172], 0.9);
      }
      for (let i = 0; i < 60; i++) {
        const x = (hash(i, 41) - 0.5) * 210,
          y = 50 + hash(i, 43) * 16;
        if (y > peak(x) + 10) clump(p, leaf, x, y, 1.3 + hash(i, 45) * 2);
      }
      for (let x = -H; x < H; x++) {
        const top = 67 + Math.sin(x / 17) * 2.4;
        for (let y = Math.round(top); y < ROWS; y++) {
          const row = (y - top + Math.sin(x / 9) * 1.2) % 4;
          p(
            x,
            y,
            leaf,
            row < 1.1
              ? 0.42
              : (0.95 + (hash(x >> 1, y >> 1) - 0.5) * 0.4) *
                  (dusk ? 1.15 : 1.1),
          );
        }
      }
      for (const [x, hgt] of [
        [-88, 44],
        [-79, 34],
        [-70, 39],
        [-96, 31],
        [86, 36],
        [95, 45],
        [102, 32],
      ]) {
        for (let i = 0; i < hgt; i++) p(x, 73 - i, dark, 1.9);
        for (let i = 0; i < hgt * 0.72; i++) {
          const w = 0.6 + (i / hgt) * 5 * (0.6 + hash(i, x) * 0.7);
          for (let d = -w; d <= w; d++)
            p(
              x + d,
              73 - hgt + i,
              leaf,
              0.75 + hash(x + d, i) * 0.55 - (d > 0 ? 0.18 : 0),
            );
        }
      }
      pole(p, 26, 10, 28, dark);
      for (const { x, c } of [
        { x: 21, c: [220, 70, 60] },
        { x: 18, c: [70, 130, 210] },
      ]) {
        p(x, 27, c);
        p(x, 28, c);
        p(x, 26, [236, 190, 150]);
        p(x, 29, dark);
      }
    },
    back: (p, t) => {
      clouds(
        p,
        [
          [-90, 16, 0.8],
          [-10, 11, 0.65],
          [84, 15, 0.95],
        ],
        dusk ? [198, 234, 208] : [255, 255, 255],
        dusk ? [70, 146, 146] : [186, 220, 212],
        t,
      );
    },
    front: (p, t, b) => {
      for (const [y0, sp, a] of [
        [46, 1.6, 0.55],
        [59, -2.2, 0.62],
      ])
        for (let x = -H; x < H; x++) {
          const m =
            Math.sin((x + t * sp) / 19 + y0) +
            0.6 * Math.sin((x - t * sp * 0.7) / 8 + y0 * 2);
          if (m <= 0) continue;
          const tall = 1 + m * 3.4;
          for (let d = -tall; d <= tall * 0.7; d++)
            b(
              x,
              y0 + Math.sin(x / 23) * 2 + d,
              dusk ? [206, 240, 222] : [250, 252, 252],
              a * Math.min(1, m) * (1 - Math.abs(d) / (tall + 1)),
            );
        }
      birds(p, dark, t, 20);
      flag(p, 26, 10, 19, 11, t);
    },
  });
}
