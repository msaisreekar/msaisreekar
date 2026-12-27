// The four mascots, drawn pixel by pixel. Every pose is a 38 x 36 cell, feet on row 34.
export const CELL = { w: 38, h: 36, foot: 34, cx: 19 };

const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const toHex = (v) => '#' + v.map((n) => Math.round(Math.max(0, Math.min(255, n))).toString(16).padStart(2, '0')).join('');
export const mix = (a, b, t) => {
  const [x, y] = [hex(a), hex(b)];
  return toHex(x.map((n, i) => n + (y[i] - n) * t));
};

export class Grid {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    this.px = new Array(w * h).fill(null);
  }
  get(x, y) {
    return x < 0 || y < 0 || x >= this.w || y >= this.h ? null : this.px[y * this.w + x];
  }
  set(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.px[y * this.w + x] = c;
  }
  rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c);
  }
  // Fill every pixel whose centre passes the test. `paint` gets the same coordinates.
  fill(test, paint) {
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w; x++)
        if (test(x + 0.5, y + 0.5)) this.set(x, y, typeof paint === 'function' ? paint(x + 0.5, y + 0.5) : paint);
  }
  ellipse(cx, cy, rx, ry, paint) {
    this.fill((x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, paint);
  }
  rows(x, y, lines, colors) {
    lines.forEach((line, j) => [...line].forEach((ch, i) => colors[ch] && this.set(x + i, y + j, colors[ch])));
  }
  // One darker pixel around the whole shape keeps the pale mascots readable on pale backgrounds.
  outline(color) {
    const edge = [];
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w; x++)
        if (!this.get(x, y)) {
          const n = this.get(x - 1, y) || this.get(x + 1, y) || this.get(x, y - 1) || this.get(x, y + 1);
          if (n) edge.push([x, y, typeof color === 'function' ? color(n) : color]);
        }
    edge.forEach((e) => this.set(...e));
  }
  // One path per color, made of horizontal runs, offset by (ox, oy) cells. With `seal`, a slightly
  // larger copy lies underneath, so many small colors show no hairlines at odd zoom levels.
  svg(ox = 0, oy = 0) {
    const paths = new Map(),
      under = new Map();
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w; ) {
        const c = this.get(x, y);
        let n = 1;
        while (x + n < this.w && this.get(x + n, y) === c) n++;
        if (c) paths.set(c, (paths.get(c) ?? '') + `M${x + ox} ${y + oy}h${n}v1h-${n}z`);
        if (c && this.seal) {
          const right = this.get(x + n, y) ? 0.5 : 0,
            down = Array.from({ length: n }, (_, i) => this.get(x + i, y + 1)).every(Boolean) ? 1.5 : 1;
          if (right || down > 1) under.set(c, (under.get(c) ?? '') + `M${x + ox} ${y + oy}h${n + right}v${down}h-${n + right}z`);
        }
        x += n;
      }
    return [...under, ...paths].map(([c, d]) => `<path fill="${c}" d="${d}"/>`).join('');
  }
}

const INK = '#1b1820';

// look: -1 left, 0 ahead, 1 right. Eyes are two pixels wide with a glint.
function face(g, x, y, gap, { look = 0, blink = false, happy = false }, cheek) {
  x += look * 2;
  for (const ex of [x - gap, x + gap - 1]) {
    if (blink) g.rect(ex, y + 1, 2, 1, INK);
    else if (happy) {
      g.set(ex - 1, y + 1, INK);
      g.set(ex, y, INK);
      g.set(ex + 1, y, INK);
      g.set(ex + 2, y + 1, INK);
    } else {
      g.rect(ex, y, 2, 3, INK);
      g.set(ex, y, '#ffffff');
    }
  }
  g.rows(x - 2, y + 3, ['m..m', '.mm.'], { m: INK });
  if (cheek) {
    g.rect(x - gap - 2, y + 3, 2, 1, cheek);
    g.rect(x + gap + 1, y + 3, 2, 1, cheek);
  }
}

// Walk frames: 0 left foot up, 1 both down, 2 right foot up, 3 both down.
const lift = (step, side) => (step === (side < 0 ? 0 : 2) ? 2 : 0);
const bob = (step) => (step === 0 || step === 2 ? 1 : 0);

function gpt(pose) {
  const g = new Grid(CELL.w, CELL.h);
  const { step = -1, spin = 0 } = pose;
  const cx = CELL.cx,
    cy = 17 - bob(step);
  const G = ['#0c5a45', '#157a5e', '#1f9674'],
    cream = '#f6ecd9';
  // Five arms: each follows the rim for a while, then curls in towards the face.
  const arms = Array.from({ length: 5 }, (_, i) =>
    Array.from({ length: 40 }, (_, k) => {
      const t = k / 39,
        a = (i / 5 + spin) * 2 * Math.PI - 1.9 + t * 1.85;
      const r = 12.7 - 5.4 * t ** 1.7;
      return [cx + r * Math.cos(a), cy + r * Math.sin(a), 2.2 - 0.7 * t];
    }),
  );
  g.ellipse(cx, cy, 13, 13, cream);
  for (const arm of arms) {
    const near = (x, y, grow) => arm.some(([ax, ay, ar]) => Math.hypot(x - ax, y - ay) <= ar + grow);
    // A cream gap keeps neighbouring arms apart.
    g.fill((x, y) => near(x, y, 1.05) && Math.hypot(x - cx, y - cy) < 12.9, cream);
    g.fill(
      (x, y) => near(x, y, 0),
      (x, y) => (near(x + 1.1, y + 1.1, 0) ? (near(x - 1.4, y - 1.4, 0) ? G[1] : G[2]) : G[0]),
    );
  }
  face(g, cx, cy - 2, 3, { ...pose, look: (pose.look ?? 0) * 0.5 }, '#f3b8a4');
  g.outline('#083f31');
  for (const s of [-1, 1]) {
    const f = new Grid(CELL.w, CELL.h);
    f.ellipse(cx + s * 6, 31 - lift(step, s), 3.6, 3.1, (x, y) => (y > 32 - lift(step, s) ? '#a9bb97' : '#c9d6b6'));
    f.outline('#4c6350');
    f.px.forEach((c, i) => c && (g.px[i] = c));
  }
  return g;
}

function claude(pose) {
  const g = new Grid(CELL.w, CELL.h);
  const { step = -1, look = 0, shades = 0 } = pose;
  const cx = CELL.cx,
    top = 10 - bob(step);
  const O = ['#b9480f', '#e0651f', '#f07c34'];
  for (const [i, x] of [-8, -3, 3, 8].entries()) {
    const up = step >= 0 && (i % 2 === 0 ? step === 0 : step === 2) ? 2 : 0;
    g.rect(cx + x - 2, 26, 3, 8 - up, O[1]);
    g.rect(cx + x + 1, 26, 1, 8 - up, O[0]);
  }
  const swing = step === 0 ? -1 : step === 2 ? 1 : 0;
  g.ellipse(cx - 12.5, top + 10.5 + swing, 3, 2.9, O[1]);
  g.ellipse(cx + 12.5, top + 10.5 - swing, 3, 2.9, O[0]);
  g.fill(
    (x, y) => {
      const dx = Math.abs(x - cx),
        inY = y > top && y < top + 18;
      return inY && dx < 12 && !(dx > 11 && (y < top + 1 || y > top + 17));
    },
    (x, y) => (y < top + 2 ? O[2] : x > cx + 10 || y > top + 17 ? O[0] : O[1]),
  );
  // Eyes only show while the sunglasses are lifted.
  if (shades > 0) {
    for (const ex of [cx - 6, cx + 4]) {
      g.rect(ex + look, top + 6, 2, 3, INK);
      g.set(ex + look, top + 6, '#fff');
    }
  }
  g.outline('#7c2f0b');
  const sy = top + 4 - shades;
  g.rows(
    cx - 13 + look,
    sy,
    [
      'kkkkkkkkkkkkkkkkkkkkkkkkkk',
      'kkkkkkkkkkkkkkkkkkkkkkkkkk',
      '..kwkkkkkkkk..kwkkkkkkkk..',
      '..kkwkkkkkkk..kkwkkkkkkk..',
      '....kkkkkk......kkkkkk....',
    ],
    { k: INK, w: '#6d6a78' },
  );
  const by = top + 11;
  g.rows(cx - 4 + look, by, ['...w...', '.w.w.w.', '..www..', 'wwwwwww', '..www..', '.w.w.w.', '...w...'], { w: '#fff3ea' });
  return g;
}

const RAINBOW = ['#ea4b3c', '#ee6f43', '#f0924a', '#f3b04c', '#f3d052', '#dfd676', '#b9d487', '#94cf9f', '#8ecbc0', '#8fc3e6', '#6aa9f2', '#4f8ff0', '#4a78f0', '#7583f0', '#9a86f0', '#b7aaf5', '#d3d3fb', '#ecebfd', '#ffffff', '#fbf0dc', '#f5dcb0'];

// Red on top, yellow left, blue right, violet low right, fading to white at the chin.
function rainbow(u, v) {
  const stops = [
    [0, -1, '#ea4b3c'],
    [-0.42, -0.42, '#f6a13a'],
    [-0.95, 0, '#f5d64b'],
    [-0.3, 0.05, '#8fd29a'],
    [0.3, -0.35, '#4e9bf5'],
    [0.75, 0.05, '#4a78f0'],
    [0.5, 0.42, '#9a86f0'],
    [0, 0.75, '#ffffff'],
    [-0.45, 0.45, '#fdf3dc'],
    [0, 0.3, '#dfe6ff'],
  ];
  let sum = 0,
    out = [0, 0, 0];
  for (const [x, y, c] of stops) {
    const w = 1 / ((u - x) ** 2 + (v - y) ** 2 + 0.015) ** 1.7;
    sum += w;
    hex(c).forEach((n, i) => (out[i] += n * w));
  }
  // Snap to a small palette so it reads as pixel art, not as a blurred photo.
  const far = (c) => hex(c).reduce((d, n, i) => d + (n - out[i] / sum) ** 2, 0);
  return RAINBOW.reduce((a, b) => (far(b) < far(a) ? b : a));
}

function gemini(pose) {
  const g = new Grid(CELL.w, CELL.h);
  g.seal = true;
  const { step = -1, arms = 0 } = pose;
  const cx = CELL.cx,
    b = bob(step);
  const W = ['#c3c0dc', '#e9e7f6', '#ffffff'];
  for (const s of [-1, 1]) g.ellipse(cx + s * 4.2, 31.4 - lift(step, s), 3.3, 2.7, s < 0 ? W[1] : W[0]);
  const swing = step === 0 ? 1 : step === 2 ? -1 : 0;
  for (const s of [-1, 1]) g.ellipse(cx + s * (arms ? 10.5 : 9), 24 - b + s * swing - arms * 5, 2.7, 2.9, s < 0 ? W[1] : W[0]);
  g.ellipse(cx, 25 - b, 8.4, 6.6, (x, y) => (x > cx + 5 || y > 30 - b ? W[1] : W[2]));
  const hy = 13.5 - b;
  g.fill(
    (x, y) => (Math.abs(x - cx) / 16) ** 1.02 + (Math.abs(y - hy) / 13.6) ** 1.02 <= 1 && Math.abs(x - cx) < 14.5 && y > hy - 12.5,
    (x, y) => rainbow((x - cx) / 14.5, (y - hy) / 12.5),
  );
  face(g, cx, 12 - b, 4, pose);
  g.rows(cx - 3, 22 - b, ['..r..', '.yrb.', 'yygbb', '.gbv.', '..v..'].map((r) => ' ' + r), {
    r: '#ea4b3c',
    y: '#f5b83d',
    g: '#58b98a',
    b: '#4a86f0',
    v: '#8b6fe8',
  });
  g.outline((n) => mix(n, '#2c2358', 0.62));
  return g;
}

function muse(pose) {
  const g = new Grid(CELL.w, CELL.h);
  const { step = -1, wave = 0 } = pose;
  const cx = CELL.cx,
    b = bob(step);
  const C = ['#c4b394', '#ddd0b6', '#efe5d0'];
  const swing = step === 0 ? 1 : step === 2 ? -1 : 0;
  g.ellipse(cx - 11, 23.5 - b - swing, 2.8, 5, C[1]);
  if (wave) g.ellipse(cx + 12.5, 13 - b + (wave > 1 ? 1 : 0), 2.8, 4.8, C[1]);
  else g.ellipse(cx + 11, 23.5 - b + swing, 2.8, 5, C[0]);
  // Hood on top, wider body below.
  g.fill(
    (x, y) => {
      const yy = y + b,
        dx = Math.abs(x - cx);
      if (yy < 3 || yy > 32) return false;
      const w = yy < 13 ? 10.2 * Math.sqrt(1 - ((13 - yy) / 10.4) ** 2) : 10.2 + 1.7 * Math.min(1, (yy - 13) / 9);
      return dx <= (yy > 29 ? w - (yy - 29) * 0.9 : w);
    },
    (x, y) => (x > cx + 8 || y > 30 - b ? C[1] : x < cx - 6 && y < 16 ? '#f8f1e2' : C[2]),
  );
  g.ellipse(cx, 11.5 - b, 8, 5.7, C[0]);
  g.ellipse(cx, 11.8 - b, 7.3, 5, '#fdeeda');
  face(g, cx, 9 - b, 4, { ...pose, look: (pose.look ?? 0) * 0.5 }, '#f6b7a3');
  g.rows(cx - 6, 20 - b, ['...bb..bb...', '..bbb.bbb..b', '.bb.bbb.bbbb', 'bb..bb..bbb.', '....bb..bb..'], { b: '#1d5fe0' });
  g.outline('#6f5f45');
  for (const s of [-1, 1]) {
    const f = new Grid(CELL.w, CELL.h);
    f.ellipse(cx + s * 5.5, 31.2 - lift(step, s), 3.6, 2.9, (x, y) => (y > 32 - lift(step, s) ? C[0] : C[2]));
    f.outline('#6f5f45');
    f.px.forEach((c, i) => c && (g.px[i] = c));
  }
  return g;
}

export const mascots = { gpt, claude, gemini, muse };
