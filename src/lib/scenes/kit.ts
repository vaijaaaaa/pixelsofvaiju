/** Shared drawing tools for the banner scenes. x runs from the centre, y from the top, in cells. */
export type Color = readonly number[];
export type Put = (x: number, y: number, color: Color, light?: number) => void;
export type Blend = (
  x: number,
  y: number,
  color: Color,
  amount: number,
) => void;
export interface Scene {
  /** Fixed parts of the picture; transparent where the sky shows. */
  land: Uint8ClampedArray;
  /** Paints one moment of the scene; `t` is in seconds. */
  paint(out: Uint8ClampedArray, t: number): void;
}
export type MakeScene = (dark: boolean) => Scene;

export const COLS = 222,
  ROWS = 84,
  H = COLS / 2;
/** Repeatable noise, so a scene looks the same on every visit. */
export const hash = (x: number, y: number) => {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
};
export const mix = (a: Color, b: Color, t: number): Color => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];
const at = (x: number, y: number) => {
  const c = Math.round(x) + H,
    r = Math.round(y);
  return c < 0 || c >= COLS || r < 0 || r >= ROWS ? -1 : (r * COLS + c) * 4;
};
const into =
  (b: Uint8ClampedArray): Put =>
  (x, y, c, l = 1) => {
    const i = at(x, y);
    if (i < 0) return;
    b[i] = c[0] * l;
    b[i + 1] = c[1] * l;
    b[i + 2] = c[2] * l;
    b[i + 3] = 255;
  };
const blend =
  (b: Uint8ClampedArray): Blend =>
  (x, y, c, a) => {
    const i = at(x, y);
    if (i < 0) return;
    for (let k = 0; k < 3; k++) b[i + k] += (c[k] - b[i + k]) * a;
  };

/** `sky` and `land` are drawn once; `back` and `front` on every frame. */
export function scene({
  sky,
  land,
  back,
  front,
}: {
  sky: (put: Put) => void;
  land: (put: Put) => void;
  back?: (put: Put, t: number) => void;
  front?: (put: Put, t: number, blend: Blend) => void;
}): Scene {
  const s = new Uint8ClampedArray(COLS * ROWS * 4),
    l = new Uint8ClampedArray(COLS * ROWS * 4);
  sky(into(s));
  land(into(l));
  return {
    land: l,
    paint(out, t) {
      out.set(s);
      const p = into(out);
      back?.(p, t);
      for (let i = 0; i < l.length; i += 4)
        if (l[i + 3]) {
          out[i] = l[i];
          out[i + 1] = l[i + 1];
          out[i + 2] = l[i + 2];
        }
      front?.(p, t, blend(out));
    },
  };
}
export function gradient(
  put: Put,
  stops: Color[],
  bottom = 60,
  sun?: { x: number; y: number; r: number; c: Color },
) {
  for (let y = 0; y < ROWS; y++)
    for (let x = -H; x < H; x++) {
      const t =
        Math.min(0.999, Math.max(0, y / bottom + (hash(x, y) - 0.5) * 0.05)) *
        (stops.length - 1);
      let c = mix(stops[t | 0], stops[(t | 0) + 1], t % 1);
      if (sun) {
        const d = Math.hypot(x - sun.x, y - sun.y);
        if (d < sun.r) c = sun.c;
        else if (d < sun.r * 3.4)
          c = mix(sun.c, c, 0.45 + (0.55 * (d - sun.r)) / (sun.r * 2.4));
      }
      put(x, y, c);
    }
}
export function stars(put: Put, n = 90) {
  for (let i = 0; i < n; i++)
    put(
      (hash(i, 1) - 0.5) * COLS,
      hash(i, 2) * 46,
      [255, 244, 214],
      0.55 + hash(i, 3) * 0.45,
    );
}
const PUFFS = [
  [-11, 0, 4],
  [-5, -3, 6],
  [2, -5, 7.5],
  [9, -2, 5.5],
  [15, 0, 3.5],
];
export function clouds(
  put: Put,
  list: number[][],
  hi: Color,
  lo: Color,
  t: number,
) {
  const span = COLS + 60;
  for (const [ox, oy, s] of list) {
    const cx =
      ((((ox + t * 0.9 * s + span / 2) % span) + span) % span) - span / 2;
    for (let y = -14 * s; y <= 1; y++)
      for (let x = -17 * s; x <= 20 * s; x++) {
        let lit = -1;
        for (const [px, py, r] of PUFFS) {
          const dx = x / s - px,
            dy = y / s - py;
          if (dx * dx + dy * dy < r * r)
            lit = Math.max(lit, 0.55 - dy / r / 2 - dx / r / 5);
        }
        if (lit >= 0)
          put(
            cx + x,
            oy + y,
            mix(lo, hi, Math.round(Math.min(1, lit) * 4) / 4),
          );
      }
  }
}
export function birds(put: Put, c: Color, t: number, y0 = 20) {
  for (let i = 0; i < 5; i++) {
    const x = ((i * 7 + t * 2.4 + 60) % (COLS + 40)) - H - 20,
      y = y0 + Math.abs(i - 2) * 2 + Math.sin(t + i) * 0.8,
      w = Math.sin(t * 5 + i * 1.7) > 0 ? -1 : 0;
    put(x, y, c);
    put(x - 1, y + w, c);
    put(x + 1, y + w, c);
  }
}
export function clump(put: Put, color: Color, x: number, y: number, r: number) {
  for (let dy = -r; dy <= r; dy++)
    for (let dx = -r * 1.3; dx <= r * 1.3; dx++) {
      if ((dx / 1.3) ** 2 + dy * dy > r * r) continue;
      put(
        x + dx,
        y + dy,
        color,
        0.8 -
          (dy / r) * 0.35 -
          (dx / r) * 0.15 +
          (hash(x + dx, y + dy) - 0.5) * 0.45,
      );
    }
}
export function boulder(
  put: Put,
  rock: Color,
  x: number,
  y: number,
  r: number,
  tone = 0.5,
) {
  const w = r * 1.3;
  for (let dy = -r; dy <= r; dy++)
    for (let dx = -w; dx <= w; dx++) {
      const d = (dx / w) ** 2 + (dy / r) ** 2;
      if (d > 1) continue;
      const lit =
        0.66 -
        (dx / w) * 0.24 -
        (dy / r) * 0.42 -
        (d > 0.72 && dy > 0 ? 0.25 : 0);
      put(
        x + dx,
        y + dy,
        rock,
        0.34 + (Math.round(lit * 6) / 6) * (0.7 + tone * 0.2),
      );
    }
}
export function boulderHills(
  put: Put,
  rock: Color,
  leaf: Color,
  ridge: (x: number) => number,
  ground: number,
  n = 560,
) {
  for (let x = -H; x < H; x++)
    for (let y = Math.round(ridge(x)) + 2; y < ground + 2; y++)
      put(x, y, rock, 0.36);
  Array.from({ length: n }, (_, i) => {
    const x = (hash(i, 3) - 0.5) * (COLS + 10),
      top = ridge(x);
    return {
      x,
      y: top + 2 + hash(i, 5) * (ground + 1 - top),
      r: 1.7 + hash(i, 7) ** 2 * 4.6,
      tone: hash(i, 11),
    };
  })
    .sort((a, b) => a.y - b.y)
    .forEach(({ x, y, r, tone }) =>
      tone > 0.86
        ? clump(put, leaf, x, y, r * 0.8)
        : boulder(put, rock, x, y, r, tone),
    );
}
export function palm(
  put: Put,
  trunk: Color,
  leaf: Color,
  x: number,
  base: number,
  height: number,
  lean: number,
) {
  for (let i = 0; i <= height; i++)
    put(x + lean * (i / height) ** 2, base - i, trunk, 1.7 + (i % 3 ? 0.5 : 0));
  for (let f = 0; f < 9; f++) {
    const a = Math.PI + (f / 8) * Math.PI,
      reach = 8 + hash(f, x) * 2;
    for (let s = 0; s <= reach; s += 0.5) {
      const fx = x + lean + Math.cos(a) * s,
        fy = base - height + Math.sin(a) * s * 0.55 + (s * s) / 16;
      put(fx, fy, leaf, 1.25 - s / 22);
      if (s > 2) put(fx, fy + 1, leaf, 0.7);
    }
  }
}
/** Runs `draw`, then puts a dark edge behind whatever it drew. */
export function outlined(put: Put, edge: Color, draw: (put: Put) => void) {
  const cells: Parameters<Put>[] = [];
  draw((...c) => cells.push(c));
  for (const [x, y] of cells) {
    put(x - 1, y, edge);
    put(x + 1, y, edge);
    put(x, y - 1, edge);
  }
  for (const c of cells) put(...c);
}
export function pole(
  put: Put,
  x: number,
  top: number,
  base: number,
  dark: Color,
) {
  for (let y = top; y <= base; y++) {
    put(x, y, [236, 232, 222]);
    put(x + 1, y, dark, 1.6);
  }
  put(x, top - 1, [255, 214, 100]);
}
/** Karnataka's flag: yellow above red. */
export function flag(
  put: Put,
  x0: number,
  top: number,
  len: number,
  h: number,
  t: number,
  dim = 1,
) {
  for (let x = 0; x < len; x++) {
    const ph = x * 0.36 - t * 3.2,
      lift = Math.sin(ph) * Math.min(1, x / 9) * h * 0.12,
      l = (0.94 + Math.cos(ph) * 0.14 * Math.min(1, x / 5)) * dim;
    for (let y = 0; y < h; y++)
      put(
        x0 + 1 + x,
        top + 1 + y + lift,
        y < h / 2 ? [255, 204, 0] : [218, 32, 38],
        l,
      );
  }
}
export function rect(
  put: Put,
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  c: Color,
  l: number | ((x: number, y: number) => number) = 1,
) {
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++)
      put(x, y, c, typeof l === "function" ? l(x, y) : l);
}
export const inArch = (dx: number, y: number, w: number, top: number) =>
  Math.abs(dx) <= w &&
  y >=
    top +
      w -
      Math.sqrt(Math.max(0, w * w - dx * dx)) * (w > 1 ? 1 : 0) -
      (w > 1 ? 0 : w);
/** Onion or round dome standing on `base`. */
export function dome(
  put: Put,
  cx: number,
  base: number,
  r: number,
  c: Color,
  gold: Color,
  onion = true,
) {
  const tall = onion ? r * 1.35 : r;
  for (let y = 0; y <= tall; y++) {
    const k = y / tall,
      w = onion
        ? r *
          Math.sin(Math.PI * (0.32 + 0.68 * k)) ** 0.8 *
          (k > 0.8 ? 0.85 : 1)
        : r * Math.sqrt(1 - k * k);
    for (let x = -Math.round(w); x <= Math.round(w); x++)
      put(
        cx + x,
        base - y,
        c,
        1.02 -
          (x / (r || 1)) * 0.3 +
          (k > 0.55 && x < 0 ? 0.12 : 0) -
          (Math.abs(x) % 3 === 2 ? 0.1 : 0),
      );
  }
  const f = Math.max(1, Math.round(r / 2.5));
  for (let i = 1; i <= f + 1; i++) put(cx, base - Math.round(tall) - i, gold);
}
/** Elephant facing right (dir 1) or left (-1), feet at `base`. */
export function elephant(
  put: Put,
  x0: number,
  base: number,
  hide: Color,
  dark: Color,
  dir = 1,
  dressed = false,
  t = 0,
) {
  const p: Put = (x, y, c, l) => put(x0 + x * dir, base + y, c, l);
  const oval = (
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    c: Color,
    l0: number,
  ) => {
    for (let y = -ry; y <= ry; y++)
      for (let x = -rx; x <= rx; x++)
        if ((x / rx) ** 2 + (y / ry) ** 2 <= 1)
          p(cx + x, cy + y, c, l0 - (y / ry) * 0.2);
  };
  [-7, -3, 3, 6].forEach((lx, i) => {
    const s = t ? Math.round(Math.sin(t * 3 + i * 1.6) * 0.8) : 0;
    for (let y = -5; y <= 0; y++)
      for (let w = 0; w < 3; w++)
        p(lx + w + (y > -2 ? s : 0), y, hide, i % 2 ? 0.95 : 0.7);
  });
  oval(0, -9, 9, 5, hide, 1);
  for (let y = -8; y < -3; y++) p(-10, y, dark, 1.4);
  oval(10, -12, 4, 4, hide, 1.1);
  oval(7, -11, 2, 4, hide, 0.72);
  for (let y = -11; y <= -2; y++) {
    const c = 13 + Math.sin((y + 11) / 4) * 1.4;
    p(c, y, hide, 1.02);
    p(c + 1, y, hide, 0.8);
  }
  p(12, -8, [255, 250, 236]);
  p(13, -7, [255, 250, 236]);
  p(11, -13, dark);
  if (dressed) {
    for (let y = -14; y <= -6; y++)
      for (let x = -5; x <= 3; x++)
        p(
          x,
          y,
          y === -6 || x === -5 || x === 3 ? [255, 206, 80] : [190, 28, 52],
          1,
        );
    for (let y = -14; y <= -11; y++) p(10, y, [255, 206, 80]);
    p(9, -15, [255, 206, 80]);
    p(11, -15, [190, 28, 52]);
    for (let x = -5; x <= 3; x++) {
      p(x, -15, [255, 206, 80]);
      p(x, -20, [255, 214, 100]);
    }
    for (const x of [-4, 2])
      for (let y = -19; y <= -16; y++) p(x, y, [240, 180, 60]);
    for (let y = 0; y < 3; y++)
      for (let x = -3 + y; x <= 1 - y; x++) p(x, -21 - y, [255, 222, 120]);
    p(-1, -24, [255, 240, 180]);
  }
}
