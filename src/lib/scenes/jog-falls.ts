import {
  ROWS,
  H,
  hash,
  mix,
  scene,
  gradient,
  clouds,
  clump,
  boulder,
  palm,
  pole,
  flag,
} from "./kit";

/** Jog Falls: a monsoon downpour in the dark theme, clearing to a rainbow in the light one. */
export default function draw(dusk: boolean) {
  const dark = dusk ? [16, 22, 30] : [44, 44, 40],
    rock = dusk ? [92, 94, 104] : [142, 116, 96],
    leaf = dusk ? [32, 98, 60] : [66, 134, 58],
    water = dusk ? [54, 90, 112] : [92, 154, 178],
    foam = dusk ? [226, 240, 248] : [255, 255, 255];
  const rim = (x: number) =>
      24 + Math.sin(x / 15) * 1.6 + Math.sin(x / 6 + 2) * 0.8,
    pool = 71;
  const falls = [
    [-34, 5, 0],
    [-13, 4, 1],
    [6, 2.2, 2],
    [27, 7, 3],
  ];
  return scene({
    sky: (p) =>
      gradient(
        p,
        dusk
          ? [
              [22, 28, 40],
              [52, 66, 84],
              [116, 136, 150],
            ]
          : [
              [146, 164, 180],
              [194, 208, 216],
              [238, 242, 240],
            ],
        30,
      ),
    land: (p) => {
      for (let x = -H; x < H; x++) {
        for (
          let y = Math.round(
            16 + Math.sin(x / 24 + 1) * 4 + Math.sin(x / 9) * 1.2,
          );
          y < 30;
          y++
        )
          p(x, y, dusk ? [56, 80, 94] : [118, 156, 150]);
        for (let y = Math.round(rim(x)); y < pool + 2; y++) {
          const d = y - rim(x),
            col = hash((x + Math.sin(y / 9) * 2) >> 1, 7),
            ledge = (y + Math.round(hash(x >> 3, 5) * 6)) % 9 === 0;
          p(
            x,
            y,
            d > 3 && hash(x >> 2, y >> 2) > 0.87 ? leaf : rock,
            (0.5 + col * 0.42 + Math.min(0.24, (x / 90) ** 2 * 0.4)) *
              (ledge ? 1.3 : 1) *
              (d > 34 ? 0.82 : 1),
          );
        }
      }
      for (let i = 0; i < 90; i++) {
        const x = (hash(i, 51) - 0.5) * 222;
        clump(
          p,
          leaf,
          x,
          rim(x) - 1 - hash(i, 52) * 2.4,
          1.8 + hash(i, 53) * 2,
        );
      }
      for (let y = pool; y < ROWS; y++)
        for (let x = -H; x < H; x++) p(x, y, water, 0.85 + hash(x, y) * 0.2);
      for (let i = 0; i < 34; i++)
        boulder(
          p,
          rock,
          (hash(i, 61) - 0.5) * 150,
          70 + hash(i, 62) * 3,
          1.3 + hash(i, 63) * 2,
          0.8,
        );
      for (const s of [-1, 1])
        for (let i = 0; i < 46; i++) {
          const k = hash(i, 70 + s),
            x = s * (70 + k * 46),
            y = 80 - hash(i, 80 + s) * (12 + k * 42);
          clump(p, leaf, x, y, 3 + hash(i, 90) * 3.6);
        }
      palm(p, dark, leaf, -76, 78, 34, 7);
      palm(p, dark, leaf, 82, 78, 30, -5);
      for (const [x, y, r] of [
        [38, 80, 6],
        [46, 82, 5],
        [30, 82, 4],
      ])
        boulder(p, rock, x, y, r, 1);
      pole(p, 38, 36, 78, dark);
    },
    back: (p, t) =>
      clouds(
        p,
        [
          [-100, 14, 1],
          [-58, 11, 0.9],
          [-12, 13, 1],
          [34, 11, 0.9],
          [82, 14, 1.1],
        ],
        dusk ? [126, 138, 154] : [255, 255, 255],
        dusk ? [52, 62, 78] : [172, 186, 198],
        t,
      ),
    front: (p, t, b) => {
      for (const [fx, w, kind] of falls) {
        const top = Math.round(rim(fx)) - 1;
        for (let y = top; y <= pool + 1; y++) {
          const k = (y - top) / (pool - top);
          let cx = fx,
            hw = w * (0.5 + k * 0.55);
          if (kind === 3) {
            cx += Math.sin(y / 5) * 3;
            hw = w * (0.45 + 0.55 * Math.abs(Math.sin(y / 7.5)) + k * 0.4);
          }
          if (kind === 1 && k > 0.45) {
            cx += (k - 0.45) * -9;
            hw *= 1.5;
          }
          if (kind === 2) cx += k * k * 7;
          for (let d = -hw; d <= hw; d++) {
            const n = hash(
                Math.round(cx + d),
                Math.floor((y - t * 26 - Math.abs(d)) / 3),
              ),
              e = Math.abs(d) / hw;
            if (n < e * 0.55) continue;
            b(cx + d, y, n > 0.55 ? foam : mix(foam, water, 0.42), 0.94);
          }
        }
      }
      for (let y = pool + 1; y < ROWS; y++)
        for (let x = -66; x < 66; x++) {
          const v =
            Math.sin(x * 0.24 + y * 2.1 + t * 1.6) +
            Math.sin(x * 0.1 - y * 1.3 - t);
          if (v > 1.35) p(x, y, foam, 0.95);
        }
      for (let x = -60; x < 52; x++) {
        const m =
          0.62 +
          0.3 * Math.sin((x + t * 3) / 9) +
          0.2 * Math.sin((x - t * 4) / 5);
        for (let y = 58; y < 77; y++) {
          const v = 1 - Math.abs(y - 69) / 11;
          if (v > 0)
            b(x, y, foam, v * m * 0.62 * Math.min(1, (60 - Math.abs(x)) / 18));
        }
      }
      if (!dusk)
        for (let a = Math.PI * 1.08; a < Math.PI * 1.62; a += 0.008)
          [
            [232, 72, 72],
            [246, 150, 60],
            [250, 220, 80],
            [90, 190, 110],
            [80, 140, 230],
            [150, 100, 210],
          ].forEach((c, i) =>
            b(
              16 + Math.cos(a) * (52 - i),
              80 + Math.sin(a) * (40 - i),
              c,
              0.34,
            ),
          );
      flag(p, 38, 36, 18, 11, t);
      if (dusk)
        for (let i = 0; i < 150; i++) {
          const sp = 46 + hash(i, 5) * 26,
            y = ((hash(i, 6) * 110 + t * sp) % 110) - 14,
            x = (hash(i, 7) - 0.5) * 240 - y * 0.22;
          for (let k = 0; k < 4; k++)
            b(x - k * 0.22, y + k, [204, 224, 240], 0.34);
        }
    },
  });
}
