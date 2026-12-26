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
  boulder,
  boulderHills,
  palm,
  outlined,
  pole,
  flag,
  rect,
  type Color,
  type Put,
} from "./kit";

const RIVER = 75;
const GROUND = 66;

const DAY = {
  sky: [
    [248, 188, 98],
    [253, 218, 146],
    [255, 243, 212],
  ],
  sun: null as Color | null,
  cloud: [255, 255, 255],
  cloudShade: [242, 206, 160],
  far: [212, 172, 138],
  rock: [214, 172, 128],
  temple: [244, 222, 176],
  granite: [206, 188, 164],
  leaf: [116, 142, 56],
  grass: [164, 166, 72],
  path: [226, 198, 150],
  water: [120, 170, 172],
  glint: [214, 236, 244],
  dark: [62, 44, 40],
};

const DUSK: Colors = {
  sky: [
    [78, 20, 30],
    [206, 74, 32],
    [255, 190, 74],
  ],
  sun: [255, 242, 176],
  cloud: [255, 194, 112],
  cloudShade: [188, 78, 48],
  far: [132, 48, 42],
  rock: [210, 112, 54],
  temple: [255, 206, 120],
  granite: [208, 156, 110],
  leaf: [88, 94, 38],
  grass: [128, 104, 40],
  path: [222, 152, 84],
  water: [126, 58, 48],
  glint: [255, 214, 112],
  dark: [44, 16, 20],
};

type Colors = typeof DAY;

const CLOUDS = [
  [-96, 22, 1.1],
  [-48, 13, 0.75],
  [24, 15, 0.9],
  [78, 11, 1.15],
];
const POLE = { x: 31, top: 17, base: 70 };

/** Hampi: the Virupaksha tower, boulder hills, stone chariot and a coracle on the Tungabhadra. */
export default function draw(dusk: boolean) {
  const c = dusk ? DUSK : DAY;
  return scene({
    sky: (p) =>
      gradient(
        p,
        c.sky,
        54,
        c.sun ? { x: -33, y: 33, r: 8, c: c.sun } : undefined,
      ),
    land: (p) => {
      drawHills(p, c);
      drawGround(p, c);
      drawTrees(p, c);
      drawColonnade(p, c);
      outlined(p, c.dark, (q) => drawTower(q, c));
      outlined(p, c.dark, (q) => drawChariot(q, c, -39, 72));
      pole(p, POLE.x, POLE.top, POLE.base, c.dark);
      for (let step = 0; step < 3; step++) {
        rect(
          p,
          POLE.x - 2 - step,
          POLE.x + 3 + step,
          POLE.base + step,
          POLE.base + step,
          c.granite,
          step ? 0.85 : 1.1,
        );
      }
    },
    back: (p, t) => {
      clouds(p, CLOUDS, c.cloud, c.cloudShade, t);
      birds(p, c.dark, t);
    },
    front: (p, t) => {
      drawGlints(p, c, t);
      drawCoracle(p, c, t);
      flag(p, POLE.x, POLE.top, 23, 14, t);
    },
  });
}

/** Top of the boulder hills: high at both sides, open behind the temple. */
function ridge(x: number) {
  const left = 27 + Math.pow(Math.abs(x + 88) / 9, 1.75) * 2;
  const right = 21 + Math.pow(Math.abs(x - 90) / 9, 1.7) * 2;
  return Math.min(left, right, 53) + Math.sin(x / 5) * 1.3;
}

function drawHills(put: Put, c: Colors) {
  for (let x = -H; x < H; x++) {
    const far =
      43 + Math.sin(x / 21) * 4 + Math.sin(x / 8 + 1) * 1.6 + hash(x, 1);
    for (let y = Math.round(far); y < GROUND; y++)
      put(x, y, mix(c.far, c.sky[2], (y - far) / 60));
  }
  boulderHills(put, c.rock, c.leaf, ridge, GROUND, 620);
}

function drawGround(put: Put, c: Colors) {
  for (let y = GROUND; y < ROWS; y++) {
    for (let x = -H; x < H; x++) {
      const n = hash(x, y);
      const bank = RIVER + Math.sin(x / 13) * 1.2;
      if (y >= bank) {
        put(x, y, mix(c.water, c.sky[1], n * 0.25), 0.92 + n * 0.1);
        continue;
      }
      const path = 4 + (y - GROUND) * 1.3;
      if (Math.abs(x + n * 2 - 1) < path) put(x, y, c.path, 0.82 + n * 0.22);
      else put(x, y, c.grass, y > bank - 1.5 ? 0.55 : 0.7 + n * 0.45);
    }
  }
}

function drawTrees(put: Put, c: Colors) {
  for (let i = 0; i < 46; i++) {
    const side = i % 2 ? 1 : -1;
    const x = side * (46 + hash(i, 21) * 66);
    clump(put, c.leaf, x, 65 + hash(i, 23) * 5, 2.4 + hash(i, 25) * 3);
  }
  for (const [x, height, lean] of [
    [-66, 27, -3],
    [-60, 20, 3],
    [66, 24, 4],
    [74, 30, -3],
    [101, 22, -4],
  ]) {
    palm(put, c.dark, c.leaf, x, 71, height, lean);
  }
}

/** The pillared bazaar on both sides of the tower. */
function drawColonnade(put: Put, c: Colors) {
  for (let x = -44; x <= 44; x++) {
    put(x, 57, c.granite, 1.08);
    put(x, 58, c.granite, 0.8);
    put(x, 59, c.dark, 1.1);
    for (let y = 60; y < GROUND; y++) {
      const pillar = Math.abs(x) % 4 < 1.5;
      put(x, y, pillar ? c.granite : c.dark, pillar ? 0.86 : 1.3);
    }
    put(x, GROUND, c.granite, 0.95);
  }
}

function drawTower(put: Put, c: Colors) {
  const row = (y: number, half: number, paint: (x: number) => number) => {
    for (let x = -Math.round(half); x <= Math.round(half); x++) {
      const side = x > half * 0.5 ? 0.74 : x < -half * 0.55 ? 1.08 : 0.98;
      put(x, y, c.temple, paint(x) * side);
    }
  };

  // Stone base, two storeys, with the gateway through the middle.
  for (let y = 51; y <= GROUND; y++) {
    const cornice = y === 51 || y === 58;
    row(y, cornice ? 18 : 16.5, (x) => {
      if (Math.abs(x) <= 3 && y > 58) return 0.16;
      if (Math.abs(x) === 4 && y > 57) return 1.05;
      if (cornice) return 1.06;
      if (y === 52 || y === 59) return 0.5;
      return Math.abs(x) % 4 === 0 ? 0.92 : 0.7;
    });
  }

  // Seven brick storeys, each a little narrower than the one below.
  for (let tier = 0; tier < 7; tier++) {
    const bottom = 50 - tier * 5;
    const half = 14.6 - tier * 1.45;
    for (let k = 0; k < 5; k++) {
      row(bottom - k, k === 4 ? half + 0.6 : half, (x) => {
        if (k === 4) return 1.08;
        if (k === 3) return 0.56;
        if (Math.abs(x) <= 1) return 0.22;
        if (Math.abs(x) === 2) return 1.06;
        return (Math.abs(x) + tier) % 3 === 0 ? 0.66 : 0.95;
      });
    }
  }

  // Barrel roof with its two horns, and the gold finials.
  for (let y = 11; y <= 15; y++) {
    row(y, y === 11 ? 4 : 5.4, (x) =>
      Math.abs(x) <= 1 && y > 12 ? 0.4 : 0.98,
    );
  }
  for (const side of [-1, 1]) {
    put(side * 6, 11, c.temple);
    put(side * 6, 10, c.temple);
    put(side * 7, 9, c.temple);
  }
  for (const x of [-3, 0, 3]) {
    put(x, 10, [255, 206, 92]);
    put(x, 9, [255, 226, 140]);
    if (x === 0) put(x, 8, [255, 226, 140]);
  }
}

function drawChariot(put: Put, c: Colors, cx: number, base: number) {
  const slab = (y: number, half: number, light: number) => {
    for (let x = -half; x <= half; x++) {
      put(cx + x, base - y, c.granite, light * (x > half * 0.55 ? 0.78 : 1));
    }
  };

  slab(0, 14, 0.8);
  slab(1, 13, 1.05);
  for (let y = 2; y <= 8; y++) slab(y, 9, y === 8 ? 0.6 : 0.5);
  slab(9, 12, 1.1);
  slab(10, 11, 0.7);
  // Pillared shrine with a dark doorway.
  for (let y = 11; y <= 18; y++) {
    for (let x = -8; x <= 8; x++) {
      const pillar = Math.abs(x) >= 7 || Math.abs(x) === 4 || Math.abs(x) === 3;
      put(cx + x, base - y, pillar ? c.granite : c.dark, pillar ? 0.98 : 1.2);
    }
  }
  // Curved eave, then the stepped roof.
  slab(19, 12, 0.72);
  slab(20, 11, 1.12);
  slab(21, 8, 0.7);
  slab(22, 7, 1.06);
  slab(23, 5, 0.75);
  slab(24, 3, 1.06);
  slab(25, 1, 1.1);

  // Stone wheels: a pale rim and four spokes over a dark hollow.
  for (const wx of [-7, 7]) {
    for (let y = -6; y <= 6; y++) {
      for (let x = -6; x <= 6; x++) {
        const d = Math.hypot(x, y);
        if (d > 6.2) continue;
        const rim = d > 3.7 && d <= 5.2;
        const spoke = d <= 3.7 && (x === 0 || y === 0);
        if (rim || spoke) put(cx + wx + x, base - 5 + y, c.granite, 1.22);
        else put(cx + wx + x, base - 5 + y, c.dark, d > 5.2 ? 1 : 1.25);
      }
    }
  }
}

function drawGlints(put: Put, c: Colors, t: number) {
  for (let y = RIVER + 2; y < ROWS; y++) {
    for (let x = -H; x < H; x++) {
      const wave =
        Math.sin(x * 0.22 + y * 2.1 + t * 0.9) +
        Math.sin(x * 0.09 - y * 1.3 - t * 0.6);
      if (wave > 1.45) put(x, y, c.glint);
    }
  }
}

/** The round basket boat, with one person poling it. */
function drawCoracle(put: Put, c: Colors, t: number) {
  const x = 58 + Math.sin(t * 0.12) * 14;
  const y = 79 + Math.sin(t * 0.9) * 0.4;
  for (let dx = -6; dx <= 6; dx++) {
    put(x + dx, y - 1, c.path, 0.95);
    if (Math.abs(dx) < 6) put(x + dx, y, c.dark, 1.5);
    if (Math.abs(dx) < 5) put(x + dx, y + 1, c.dark);
  }
  for (let k = 0; k < 4; k++) put(x - 1, y - 2 - k, [240, 236, 226]);
  put(x, y - 3, [240, 236, 226]);
  put(x - 1, y - 6, c.dark, 1.8);
  for (let k = 0; k < 9; k++) put(x + 3 - k * 0.25, y - k, c.dark, 2);
}
