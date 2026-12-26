/**
 * Hampi, drawn cell by cell: the Virupaksha tower, boulder hills, the stone
 * chariot, the Karnataka flag and a coracle on the Tungabhadra.
 * x runs from the centre of the scene, y from the top, both in cells.
 */
export const COLS = 222;
export const ROWS = 84;

type RGB = readonly [number, number, number];
type Put = (x: number, y: number, color: RGB, light?: number) => void;

const HALF = COLS / 2;
const GROUND = 66;
const RIVER = 75;

const DAY = {
  sky: [[64, 128, 214], [126, 184, 236], [226, 238, 240]] as RGB[],
  sun: null as RGB | null,
  cloud: [255, 255, 255] as RGB,
  cloudShade: [190, 208, 230] as RGB,
  far: [128, 156, 178] as RGB,
  rock: [214, 172, 128] as RGB,
  temple: [244, 222, 176] as RGB,
  granite: [206, 188, 164] as RGB,
  leaf: [86, 142, 62] as RGB,
  grass: [128, 164, 76] as RGB,
  path: [226, 198, 150] as RGB,
  water: [84, 146, 186] as RGB,
  glint: [214, 236, 244] as RGB,
  dark: [62, 44, 40] as RGB,
};

const DUSK: typeof DAY = {
  sky: [[52, 40, 104], [168, 82, 128], [252, 164, 96]],
  sun: [255, 226, 158],
  cloud: [250, 176, 150],
  cloudShade: [148, 84, 134],
  far: [104, 66, 112],
  rock: [198, 116, 78],
  temple: [246, 192, 124],
  granite: [196, 158, 134],
  leaf: [58, 98, 54],
  grass: [92, 104, 52],
  path: [204, 142, 92],
  water: [96, 74, 124],
  glint: [255, 190, 130],
  dark: [34, 20, 34],
};

/** Repeatable noise, so the hills look the same on every visit. */
function hash(x: number, y: number) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

function mix(a: RGB, b: RGB, t: number): RGB {
  return [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
  ];
}

export function createScene(dusk: boolean) {
  const c = dusk ? DUSK : DAY;
  const sky = new Uint8ClampedArray(COLS * ROWS * 4);
  const land = new Uint8ClampedArray(COLS * ROWS * 4);

  const into =
    (buffer: Uint8ClampedArray): Put =>
    (x, y, color, light = 1) => {
      const col = Math.round(x) + HALF;
      const row = Math.round(y);
      if (col < 0 || col >= COLS || row < 0 || row >= ROWS) return;
      const i = (row * COLS + col) * 4;
      buffer[i] = color[0] * light;
      buffer[i + 1] = color[1] * light;
      buffer[i + 2] = color[2] * light;
      buffer[i + 3] = 255;
    };

  drawSky(into(sky), c);
  const put = into(land);
  drawHills(put, c);
  drawGround(put, c);
  drawTrees(put, c);
  drawColonnade(put, c);
  outlined(put, c.dark, (p) => drawTower(p, c));
  outlined(put, c.dark, (p) => drawChariot(p, c, -39, 72));
  drawPole(put, c);

  return {
    land,
    /** Paints one moment of the scene; `t` is in seconds. */
    paint(out: Uint8ClampedArray, t: number) {
      out.set(sky);
      const p = into(out);
      drawClouds(p, c, t);
      drawBirds(p, c, t);
      for (let i = 0; i < land.length; i += 4) {
        if (land[i + 3]) {
          out[i] = land[i];
          out[i + 1] = land[i + 1];
          out[i + 2] = land[i + 2];
        }
      }
      drawGlints(p, c, t);
      drawCoracle(p, c, t);
      drawFlag(p, t);
    },
  };
}

type Colors = typeof DAY;

function drawSky(put: Put, c: Colors) {
  for (let y = 0; y < ROWS; y++) {
    for (let x = -HALF; x < HALF; x++) {
      const t = Math.min(1, y / 54 + (hash(x, y) - 0.5) * 0.05);
      const color =
        t < 0.5
          ? mix(c.sky[0], c.sky[1], t * 2)
          : mix(c.sky[1], c.sky[2], t * 2 - 1);
      put(x, y, color);
      if (c.sun) {
        const d = Math.hypot(x + 33, y - 33);
        if (d < 8) put(x, y, c.sun);
        else if (d < 26) put(x, y, mix(c.sun, color, 0.45 + (d - 8) / 33));
      }
    }
  }
}

const CLOUDS = [
  { x: -96, y: 22, s: 1.1 },
  { x: -48, y: 13, s: 0.75 },
  { x: 24, y: 15, s: 0.9 },
  { x: 78, y: 11, s: 1.15 },
];
const PUFFS = [
  [-11, 0, 4], [-5, -3, 6], [2, -5, 7.5], [9, -2, 5.5], [15, 0, 3.5],
];

function drawClouds(put: Put, c: Colors, t: number) {
  const span = COLS + 60;
  for (const cloud of CLOUDS) {
    const drift = cloud.x + t * 0.9 * cloud.s + span / 2;
    const cx = (((drift % span) + span) % span) - span / 2;
    for (let y = -14 * cloud.s; y <= 1; y++) {
      for (let x = -17 * cloud.s; x <= 20 * cloud.s; x++) {
        let lit = -1;
        for (const [px, py, r] of PUFFS) {
          const dx = x / cloud.s - px;
          const dy = y / cloud.s - py;
          if (dx * dx + dy * dy < r * r) {
            lit = Math.max(lit, 0.55 - dy / r / 2 - dx / r / 5);
          }
        }
        if (lit >= 0) {
          const step = Math.round(Math.min(1, lit) * 4) / 4;
          put(cx + x, cloud.y + y, mix(c.cloudShade, c.cloud, step));
        }
      }
    }
  }
}

function drawBirds(put: Put, c: Colors, t: number) {
  for (let i = 0; i < 5; i++) {
    const x = ((i * 7 + t * 2.4 + 60) % (COLS + 40)) - HALF - 20;
    const y = 20 + Math.abs(i - 2) * 2 + Math.sin(t + i) * 0.8;
    const wing = Math.sin(t * 5 + i * 1.7) > 0 ? -1 : 0;
    put(x, y, c.dark);
    put(x - 1, y + wing, c.dark);
    put(x + 1, y + wing, c.dark);
  }
}

/** Top of the boulder hills: high at both sides, open behind the temple. */
function ridge(x: number) {
  const left = 27 + Math.pow(Math.abs(x + 88) / 9, 1.75) * 2;
  const right = 21 + Math.pow(Math.abs(x - 90) / 9, 1.7) * 2;
  return Math.min(left, right, 53) + Math.sin(x / 5) * 1.3;
}

function drawHills(put: Put, c: Colors) {
  for (let x = -HALF; x < HALF; x++) {
    const far =
      43 + Math.sin(x / 21) * 4 + Math.sin(x / 8 + 1) * 1.6 + hash(x, 1);
    for (let y = Math.round(far); y < GROUND; y++) {
      put(x, y, mix(c.far, c.sky[2], (y - far) / 60));
    }
    for (let y = Math.round(ridge(x)) + 2; y < GROUND + 2; y++) {
      put(x, y, c.rock, 0.36);
    }
  }

  const boulders = Array.from({ length: 620 }, (_, i) => {
    const x = (hash(i, 3) - 0.5) * (COLS + 10);
    const top = ridge(x);
    const y = top + 2 + hash(i, 5) * (GROUND + 1 - top);
    return { x, y, r: 1.7 + hash(i, 7) ** 2 * 4.6, tone: hash(i, 11) };
  }).sort((a, b) => a.y - b.y);

  for (const { x, y, r, tone } of boulders) {
    if (tone > 0.86) {
      clump(put, c.leaf, x, y, r * 0.8);
      continue;
    }
    const w = r * 1.3;
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -w; dx <= w; dx++) {
        const d = (dx / w) ** 2 + (dy / r) ** 2;
        if (d > 1) continue;
        const lit = 0.66 - (dx / w) * 0.24 - (dy / r) * 0.42;
        const step = Math.round((lit - (d > 0.72 && dy > 0 ? 0.25 : 0)) * 6) / 6;
        put(x + dx, y + dy, c.rock, 0.34 + step * (0.7 + tone * 0.2));
      }
    }
  }
}

function clump(put: Put, color: RGB, x: number, y: number, r: number) {
  for (let dy = -r; dy <= r; dy++) {
    for (let dx = -r * 1.3; dx <= r * 1.3; dx++) {
      if ((dx / 1.3) ** 2 + dy * dy > r * r) continue;
      const lit = 0.8 - (dy / r) * 0.35 - (dx / r) * 0.15;
      put(x + dx, y + dy, color, lit + (hash(x + dx, y + dy) - 0.5) * 0.45);
    }
  }
}

function drawGround(put: Put, c: Colors) {
  for (let y = GROUND; y < ROWS; y++) {
    for (let x = -HALF; x < HALF; x++) {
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
    [-66, 27, -3], [-60, 20, 3], [66, 24, 4], [74, 30, -3], [101, 22, -4],
  ]) {
    palm(put, c, x, 71, height, lean);
  }
}

function palm(
  put: Put, c: Colors, x: number, base: number, height: number, lean: number,
) {
  for (let i = 0; i <= height; i++) {
    const k = i / height;
    put(x + lean * k * k, base - i, c.dark, 1.7 + (i % 3 ? 0.5 : 0));
  }
  const topX = x + lean;
  const topY = base - height;
  for (let f = 0; f < 9; f++) {
    const angle = Math.PI + (f / 8) * Math.PI;
    const reach = 8 + hash(f, x) * 2;
    for (let s = 0; s <= reach; s += 0.5) {
      const fx = topX + Math.cos(angle) * s;
      const fy = topY + Math.sin(angle) * s * 0.55 + (s * s) / 16;
      put(fx, fy, c.leaf, 1.25 - s / 22);
      if (s > 2) put(fx, fy + 1, c.leaf, 0.7);
    }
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

/** Runs `draw`, then puts a dark edge behind whatever it drew. */
function outlined(put: Put, edge: RGB, draw: (put: Put) => void) {
  const cells: Parameters<Put>[] = [];
  draw((...cell) => cells.push(cell));
  for (const [x, y] of cells) {
    put(x - 1, y, edge);
    put(x + 1, y, edge);
    put(x, y - 1, edge);
  }
  for (const cell of cells) put(...cell);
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
    row(y, y === 11 ? 4 : 5.4, (x) => (Math.abs(x) <= 1 && y > 12 ? 0.4 : 0.98));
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

const POLE = { x: 31, top: 17, base: 70 };

function drawPole(put: Put, c: Colors) {
  for (let y = POLE.top; y <= POLE.base; y++) {
    put(POLE.x, y, [236, 232, 222]);
    put(POLE.x + 1, y, c.dark, 1.6);
  }
  put(POLE.x, POLE.top - 1, [255, 214, 100]);
  for (let step = 0; step < 3; step++) {
    for (let x = -2 - step; x <= 3 + step; x++) {
      put(POLE.x + x, POLE.base + step, c.granite, step === 0 ? 1.1 : 0.85);
    }
  }
}

/** Karnataka's flag: yellow above red. */
function drawFlag(put: Put, t: number) {
  const length = 23;
  const height = 14;
  for (let x = 0; x < length; x++) {
    const phase = x * 0.36 - t * 3.2;
    const lift = Math.sin(phase) * Math.min(1, x / 9) * 1.7;
    const light = 0.94 + Math.cos(phase) * 0.14 * Math.min(1, x / 5);
    for (let y = 0; y < height; y++) {
      const color: RGB = y < height / 2 ? [255, 204, 0] : [218, 32, 38];
      put(POLE.x + 1 + x, POLE.top + 1 + y + lift, color, light);
    }
  }
}

function drawGlints(put: Put, c: Colors, t: number) {
  for (let y = RIVER + 2; y < ROWS; y++) {
    for (let x = -HALF; x < HALF; x++) {
      const wave = Math.sin(x * 0.22 + y * 2.1 + t * 0.9) +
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
