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
  boulderHills,
  palm,
  outlined,
  pole,
  flag,
  rect,
  inArch,
  elephant,
  type Put,
} from "./kit";

/** The Vittala temple's stone chariot: moonlit in the dark theme, midday in the light one. */
export default function draw(dusk: boolean) {
  const dark = dusk ? [12, 14, 34] : [62, 44, 40],
    rock = dusk ? [88, 106, 156] : [214, 172, 128],
    leaf = dusk ? [34, 78, 84] : [86, 142, 62];
  const stone = dusk ? [182, 196, 224] : [226, 206, 176],
    grass = dusk ? [40, 72, 84] : [132, 166, 78],
    sand = dusk ? [104, 122, 166] : [228, 202, 156];
  const ridge = (x: number) =>
    Math.min(
      30 + Math.abs(x + 92) ** 1.35 * 0.17,
      24 + Math.abs(x - 96) ** 1.3 * 0.19,
      54,
    ) +
    Math.sin(x / 5) * 1.3;
  const body = (p: Put) => {
    const slab = (y: number, h: number, l: number) => {
      for (let x = -h; x <= h; x++)
        p(x, y, stone, l * (x > h * 0.5 ? 0.76 : x < -h * 0.6 ? 1.08 : 1));
    };
    slab(73, 38, 0.8);
    slab(72, 37, 1.08);
    slab(71, 35, 0.72);
    for (let y = 58; y <= 70; y++) slab(y, 29, 0.55 + (y % 4 === 0 ? 0.2 : 0));
    slab(57, 33, 1.1);
    slab(56, 34, 0.95);
    slab(55, 32, 0.62);
    rect(
      p,
      -30,
      30,
      51,
      54,
      stone,
      (x, y) =>
        (Math.abs(x) % 5 === 0 ? 0.6 : y === 51 ? 1.1 : 0.88) *
        (x > 14 ? 0.8 : 1),
    );
    slab(50, 32, 1.12);
    for (let y = 31; y <= 49; y++)
      for (let x = -24; x <= 24; x++) {
        const a = Math.abs(x),
          pil = a >= 21 || (a >= 13 && a <= 16) || (a >= 6 && a <= 8),
          cap = y <= 33 || y >= 47;
        const door = a <= 5;
        if (door)
          p(
            x,
            y,
            a === 5 || y === 31 ? stone : dark,
            a === 5 || y === 31 ? 1.05 : 1.15,
          );
        else if (pil || cap)
          p(
            x,
            y,
            stone,
            (cap ? 0.84 : a % 2 ? 1.06 : 0.86) *
              (x > 12 ? 0.78 : 1) *
              (y % 5 === 1 ? 0.86 : 1),
          );
        else p(x, y, dark, 1.5 + hash(x, y) * 0.4);
      }
    slab(30, 28, 0.55);
    slab(29, 33, 0.82);
    slab(28, 32, 1.08);
    slab(27, 30, 1.14);
    slab(26, 27, 1.02);
    slab(25, 24, 0.6);
    for (let y = 21; y <= 24; y++)
      for (let x = -23; x <= 23; x++)
        p(
          x,
          y,
          stone,
          (inArch(((x + 230) % 8) - 4, y, 2, 21) ? 0.5 : 1) *
            (x > 11 ? 0.78 : 1),
        );
    slab(20, 24, 1.12);
    slab(19, 17, 0.62);
    slab(18, 17, 1.02);
    slab(17, 16, 1.1);
    slab(16, 10, 0.66);
    slab(15, 9, 1.08);
    slab(14, 6, 1.12);
    slab(13, 2, 1.1);
    p(0, 12, stone, 1.2);
    for (const wx of [-19, 19])
      for (let y = -11; y <= 11; y++)
        for (let x = -11; x <= 11; x++) {
          const d = Math.hypot(x, y);
          if (d > 11) continue;
          const a = (Math.atan2(y, x) / Math.PI) * 4,
            near = Math.abs(a - Math.round(a)) * d * 0.785;
          const l =
            d > 10
              ? 0
              : d > 8
                ? 1.22
                : d > 7.2
                  ? 0.5
                  : d < 2.6
                    ? d < 1.2
                      ? 0.7
                      : 1.24
                    : near < 0.62
                      ? 1.12
                      : 0;
          p(
            wx + x,
            62 + y,
            l ? stone : dark,
            l ? l * (x + y > 6 ? 0.82 : 1) : 1.1,
          );
        }
  };
  return scene({
    sky: (p) => {
      gradient(
        p,
        dusk
          ? [
              [6, 10, 34],
              [20, 38, 92],
              [66, 104, 164],
            ]
          : [
              [74, 138, 216],
              [140, 192, 236],
              [250, 232, 200],
            ],
        58,
        {
          x: -50,
          y: 34,
          r: dusk ? 10 : 8,
          c: dusk ? [236, 242, 255] : [255, 250, 226],
        },
      );
      if (dusk) stars(p, 110);
    },
    land: (p) => {
      for (let x = -H; x < H; x++)
        for (
          let y = Math.round(44 + Math.sin(x / 19) * 3 + Math.sin(x / 7) * 1.4);
          y < 66;
          y++
        )
          p(x, y, dusk ? [32, 50, 104] : [138, 160, 178]);
      boulderHills(p, rock, leaf, ridge, 66);
      for (let y = 66; y < ROWS; y++)
        for (let x = -H; x < H; x++) {
          const n = hash(x, y),
            court = Math.abs(x) < 52 + (y - 66) * 1.6 + n * 3;
          p(
            x,
            y,
            court ? sand : grass,
            court
              ? y % 5 === 0 || (x + ((y / 5) | 0) * 6) % 13 === 0
                ? 0.74
                : 0.9 + n * 0.12
              : 0.7 + n * 0.45,
          );
        }
      for (let i = 0; i < 26; i++) {
        const s = i % 2 ? 1 : -1;
        clump(
          p,
          leaf,
          s * (62 + hash(i, 21) * 48),
          66 + hash(i, 23) * 4,
          2.4 + hash(i, 25) * 3,
        );
      }
      palm(p, dark, leaf, -72, 72, 30, -4);
      palm(p, dark, leaf, 82, 71, 26, 4);
      palm(p, dark, leaf, 92, 72, 32, -3);
      outlined(p, dark, body);
      pole(p, 36, 10, 71, dark);
      for (const s of [-1, 1])
        outlined(p, dark, (q) => elephant(q, s * 47, 76, stone, dark, s));
    },
    back: (p, t) => {
      clouds(
        p,
        [
          [-96, 20, 0.8],
          [-14, 12, 0.7],
          [76, 15, 1],
        ],
        dusk ? [126, 148, 198] : [255, 255, 255],
        dusk ? [56, 74, 128] : [196, 212, 232],
        t,
      );
      birds(p, dark, t, 22);
    },
    front: (p, t) => flag(p, 36, 10, 21, 13, t, dusk ? 0.86 : 1),
  });
}
