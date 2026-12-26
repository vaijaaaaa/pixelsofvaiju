import {
  ROWS,
  H,
  hash,
  scene,
  gradient,
  clouds,
  birds,
  clump,
  outlined,
  pole,
  flag,
  rect,
  inArch,
  dome,
  type Put,
} from "./kit";

const GOLD = [255, 208, 92];

/** Bengaluru's Vidhana Soudha with an auto driving by: pink evening in the dark theme, blush sky in the light one. */
export default function draw(dusk: boolean) {
  const dark = dusk ? [58, 22, 52] : [78, 56, 64],
    g = dusk ? [250, 200, 200] : [226, 212, 194],
    leaf = dusk ? [58, 98, 84] : [80, 144, 64],
    pink = dusk ? [240, 92, 150] : [244, 146, 184],
    win = dusk ? [255, 206, 112] : [96, 96, 112];
  const glass = (p: Put, x: number, y: number) =>
    p(x, y, win, dusk ? 0.8 + hash(x >> 2, y >> 3) * 0.35 : 1);
  const building = (p: Put) => {
    rect(p, -72, 72, 44, 68, g, (x) => (x > 20 ? 0.86 : 0.98));
    for (const s of [-1, 1]) {
      rect(
        p,
        s > 0 ? 58 : -73,
        s > 0 ? 73 : -58,
        40,
        68,
        g,
        s > 0 ? 0.92 : 1.06,
      );
      rect(p, s > 0 ? 57 : -74, s > 0 ? 74 : -57, 39, 39, g, 1.16);
      rect(p, s > 0 ? 57 : -74, s > 0 ? 74 : -57, 41, 41, g, 0.6);
      rect(p, s * 65 - 4, s * 65 + 4, 33, 38, g, (x, y) =>
        y === 33 ? 1.14 : (x + 100) % 3 === 0 ? 0.5 : 0.96,
      );
      dome(p, s * 65, 32, 4, g, GOLD, false);
      rect(p, s * 36 - 3, s * 36 + 3, 37, 43, g, (x, y) =>
        y === 37 ? 1.14 : (x + 101) % 3 === 0 ? 0.5 : 0.96,
      );
      dome(p, s * 36, 36, 3, g, GOLD, false);
    }
    rect(p, -57, 57, 43, 43, g, 1.16);
    rect(p, -57, 57, 45, 45, g, 0.6);
    for (const y of [52, 60]) {
      rect(p, -72, 72, y, y, g, 1.1);
      rect(p, -72, 72, y + 1, y + 1, g, 0.66);
    }
    for (const top of [47, 55, 63])
      for (let x = -70; x <= 70; x++)
        if (Math.abs(x) > 27)
          for (let y = top; y < top + 4; y++)
            if (inArch(((x + 700) % 5) - 2, y, 1, top)) glass(p, x, y);
    rect(p, -27, 27, 35, 40, g, (x, y) =>
      y === 35 ? 1.18 : y === 37 ? 0.68 : y === 40 ? 0.56 : 1.02,
    );
    rect(p, -26, 26, 41, 60, g, 0.5);
    for (let y = 43; y < 60; y++)
      for (let x = -25; x <= 25; x++) {
        const k = (x + 225) % 5;
        if (k === 0 || k === 1) p(x, y, g, k ? 0.92 : 1.18);
        else if (dusk && y > 45) p(x, y, win, 0.72);
        else p(x, y, dark, 1.35);
      }
    for (let i = 0; i < 9; i++)
      rect(p, -27 - i, 27 + i, 60 + i, 60 + i, g, i % 2 ? 0.8 : 1.12);
    rect(p, -17, 17, 30, 34, g, (x, y) =>
      y === 30 ? 1.16 : (x + 170) % 4 === 0 ? 0.6 : 0.98,
    );
    rect(p, -10, 10, 25, 29, g, (x, y) =>
      y === 25 ? 1.16 : (x + 100) % 3 === 0 ? 0.48 : 1,
    );
    dome(p, 0, 24, 9, g, g, false);
    rect(p, -1, 1, 11, 14, GOLD, 1);
    p(-2, 12, GOLD);
    p(2, 12, GOLD);
    p(0, 10, GOLD, 1.1);
  };
  const auto = (p: Put, x: number, y: number) => {
    const q: Put = (dx, dy, c, l) => p(x + dx, y + dy, c, l),
      yel = [250, 204, 40],
      grn = [40, 132, 74];
    for (let dx = -5; dx <= 4; dx++) {
      q(dx, -8, yel);
      q(dx, -7, yel, 0.94);
    }
    for (let dy = -6; dy <= -4; dy++) {
      q(-5, dy, yel, 0.9);
      q(-4, dy, yel, 0.9);
      q(0, dy, dark);
      q(4, dy, dark);
      q(5, dy + 1, dark);
      q(-2, dy, [120, 80, 70]);
      q(2, dy, [150, 110, 80]);
    }
    for (let dx = -6; dx <= 6; dx++) {
      q(dx, -3, grn, 1.1);
      q(dx, -2, grn, 0.9);
      q(dx, -1, grn, 0.7);
    }
    q(7, -2, dusk ? [255, 244, 190] : [240, 240, 230]);
    for (const w of [-4, 5]) {
      q(w, 0, [26, 24, 28]);
      q(w - 1, 0, [26, 24, 28]);
      q(w, 1, [26, 24, 28]);
      q(w - 1, 1, [26, 24, 28]);
    }
  };
  return scene({
    sky: (p) =>
      gradient(
        p,
        dusk
          ? [
              [96, 34, 96],
              [216, 82, 136],
              [255, 172, 176],
              [255, 218, 196],
            ]
          : [
              [244, 158, 184],
              [250, 200, 208],
              [255, 240, 230],
            ],
        60,
        dusk ? { x: -52, y: 27, r: 8, c: [255, 244, 220] } : undefined,
      ),
    land: (p) => {
      for (let x = -H; x < H; x++)
        for (let y = 58 + Math.round(Math.sin(x / 7) * 2); y < 70; y++)
          p(x, y, leaf, 0.6);
      outlined(p, dark, building);
      for (let y = 69; y < ROWS; y++)
        for (let x = -H; x < H; x++) {
          const n = hash(x, y);
          if (y >= 76)
            p(
              x,
              y,
              dusk ? [104, 60, 98] : [128, 126, 132],
              (y === 76 ? 1.45 : y === 81 && (x + 200) % 12 < 6 ? 2 : 0.94) +
                n * 0.08,
            );
          else {
            const path = Math.abs(x) < 20;
            p(
              x,
              y,
              path ? g : leaf,
              path ? (y % 2 ? 0.86 : 0.98) : 0.82 + n * 0.45,
            );
          }
        }
      for (let i = 0; i < 40; i++) {
        const x = (i - 20) * 5.4;
        if (Math.abs(x) > 24) clump(p, i % 3 === 1 ? pink : leaf, x, 73, 1.6);
      }
      for (const { x, y, r, c } of [
        { x: -94, y: 50, r: 11, c: leaf },
        { x: -84, y: 58, r: 8, c: pink },
        { x: -104, y: 60, r: 9, c: pink },
        { x: 92, y: 52, r: 11, c: pink },
        { x: 104, y: 58, r: 9, c: leaf },
        { x: 82, y: 61, r: 6, c: leaf },
      ]) {
        for (let k = 0; k < 74 - y; k++)
          for (let w = -1; w <= 0; w++) p(x + w, y + k, dark, 1.6);
        for (let i = 0; i < 9; i++)
          clump(
            p,
            c,
            x + (hash(i, x) - 0.5) * r * 1.7,
            y + (hash(i, x + 1) - 0.5) * r * 1.2,
            r * 0.5,
          );
      }
      pole(p, 32, 12, 73, dark);
    },
    back: (p, t) => {
      clouds(
        p,
        [
          [-90, 20, 0.9],
          [-34, 14, 0.75],
          [30, 12, 0.7],
          [88, 18, 1],
        ],
        dusk ? [255, 216, 222] : [255, 255, 255],
        dusk ? [206, 100, 150] : [242, 198, 212],
        t,
      );
      birds(p, dark, t, 18);
    },
    front: (p, t) => {
      auto(p, ((t * 9 + 100) % 260) - 130, 80);
      flag(p, 32, 12, 21, 12, t);
    },
  });
}
