// The banner: four pixel mascots strolling past the Charminar in Hyderabad.
import { Grid, CELL, mascots, mix } from './sprites.mjs';
import { text, width, DISPLAY, SANS } from './type.mjs';

const PX = 3; // one drawn pixel is 3 x 3 units
const FPS = 10;

const THEMES = {
  dark: {
    sky: ['#120f26', '#1a1534', '#261c45', '#372454', '#50305f', '#73405f'],
    far: '#241a40',
    mid: '#1b1433',
    stone: ['#4d3a5e', '#6b4f6d', '#8c6a78'],
    lit: ['#ffb45e', '#ffd994'],
    ground: ['#3a2a4d', '#33254a', '#46335a'],
    name: '#fff4e8',
    place: '#d9c6d6',
    pin: '#ff8a5c',
    orb: ['#fff1cf', '#ead7b4'],
    shadow: '#1a122c',
    stars: true,
  },
  light: {
    sky: ['#ffe9dc', '#ffe4d4', '#ffddc9', '#ffd4bb', '#ffcaab', '#ffbf9b'],
    far: '#f6bb9b',
    mid: '#eba988',
    stone: ['#b9805f', '#d39c76', '#ebbd95'],
    lit: ['#8a4c42', '#a5614f'],
    ground: ['#e9b793', '#e2ad88', '#f2c5a3'],
    name: '#2c1a2e',
    place: '#6d4a50',
    pin: '#d9481c',
    orb: ['#fff8e6', '#fff0cd'],
    shadow: '#c98f70',
    stars: false,
  },
};

const LAYOUTS = {
  wide: { w: 282, h: 93, horizon: 72, charminar: 218, orb: [262, 15], name: [44, 88, 62], place: [47, 124, 20], range: [19, 262], ticks: 300 },
  compact: { w: 160, h: 126, horizon: 104, charminar: 122, orb: [142, 50], name: [28, 78, 71], place: [31, 122, 27], range: [18, 142], ticks: 210, stops: { gemini: [0.4, 0.74], gpt: [0.3, 0.12], muse: [0.68] } },
};

let seed;
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

function charminar(g, cx, base, t) {
  const [dark, mid, light] = t.stone;
  const [glow, bright] = t.lit;
  const minaret = (x, top, w, tones) => {
    const h = Math.floor(w / 2);
    g.rect(x - h, top, w, base - top, tones[1]);
    g.rect(x - h, top, Math.max(1, h - 1), base - top, tones[2]);
    g.rect(x + h, top, 1, base - top, tones[0]);
    for (const y of [top, top + 11, top + 24]) {
      g.rect(x - h - 2, y, w + 4, 1, tones[2]);
      g.rect(x - h - 1, y + 1, w + 2, 1, tones[0]);
      if (y > top) g.rect(x - (w > 5 ? 1 : 0), y - 5, w > 5 ? 2 : 1, 3, glow);
    }
    // Onion dome and finial
    const dome = w > 5 ? [3, 5, 7, 7, 7, 5] : [1, 3, 5, 5, 3];
    dome.forEach((n, i) => {
      const y = top - dome.length + i;
      g.rect(x - (n >> 1), y, n, 1, tones[1]);
      g.rect(x - (n >> 1), y, Math.max(1, n >> 1), 1, tones[2]);
    });
    g.rect(x, top - dome.length - 4, 1, 4, tones[2]);
  };
  const back = [mix(dark, t.mid, 0.45), mix(dark, t.mid, 0.2), mix(mid, t.mid, 0.35)];
  minaret(cx - 13, base - 49, 5, back);
  minaret(cx + 13, base - 49, 5, back);

  // Main block with its cornice, arcade and parapet
  g.rect(cx - 21, base - 37, 43, 37, mid);
  g.rect(cx - 21, base - 37, 43, 1, light);
  for (let x = cx - 20; x <= cx + 20; x += 2) g.set(x, base - 38, light);
  for (let i = -3; i <= 3; i++) {
    g.rect(cx + i * 5 - 1, base - 34, 3, 4, glow);
    g.set(cx + i * 5, base - 35, glow);
  }
  g.rect(cx - 21, base - 29, 43, 1, light);
  g.rect(cx - 21, base - 28, 43, 1, dark);
  // The great arch, with the clock above it
  g.fill(
    (x, y) => {
      const dx = Math.abs(x - cx - 0.5),
        up = base - y;
      return up > 0 && up < 23 && dx < (up < 12 ? 11 : 11 * Math.sqrt(1 - ((up - 12) / 11.5) ** 1.7));
    },
    dark,
  );
  g.fill(
    (x, y) => {
      const dx = Math.abs(x - cx - 0.5),
        up = base - y;
      return up > 0 && up < 20 && dx < (up < 11 ? 9 : 9 * Math.sqrt(1 - ((up - 11) / 9.5) ** 1.7));
    },
    (x, y) => (base - y < 7 + Math.abs(x - cx - 0.5) * 0.4 ? bright : glow),
  );
  g.rect(cx - 1, base - 27, 3, 3, bright);
  g.set(cx, base - 26, dark);
  minaret(cx - 24, base - 53, 7, t.stone);
  minaret(cx + 24, base - 53, 7, t.stone);
}

function backdrop(t, l) {
  const g = new Grid(l.w, l.h);
  seed = 77;
  // Sky in bands, with a checkerboard row where two bands meet
  for (let y = 0; y < l.horizon; y++) {
    const p = (y / l.horizon) * t.sky.length;
    const i = Math.min(t.sky.length - 1, Math.floor(p));
    for (let x = 0; x < l.w; x++) {
      const near = p - i > 1 - 2.2 * (t.sky.length / l.horizon) && i < t.sky.length - 1;
      g.set(x, y, t.sky[near && (x + y) % 2 ? i + 1 : i]);
    }
  }
  // Moon or morning sun
  const [ox, oy] = l.orb;
  g.fill(
    (x, y) => Math.hypot(x - ox, y - oy) < 6 && !(t.stars && Math.hypot(x - ox - 3, y - oy + 2) < 5),
    (x) => (x > ox + 2 ? t.orb[1] : t.orb[0]),
  );

  // Far skyline: old city domes on the left, HITEC City towers in between
  for (let x = 0; x < l.w; ) {
    const w = 5 + Math.floor(random() * 9),
      h = 4 + Math.floor(random() * 11);
    g.rect(x, l.horizon - h, w, h, t.far);
    const kind = random();
    if (kind < 0.35) g.ellipse(x + w / 2, l.horizon - h, w / 2, w / 2, t.far);
    else if (kind < 0.5) g.rect(x + (w >> 1), l.horizon - h - 5, 1, 5, t.far);
    if (kind > 0.45) for (let k = 0; k < 3; k++) if (random() < 0.6) g.set(x + 1 + Math.floor(random() * (w - 2)), l.horizon - h + 2 + k * 2, mix(t.far, t.lit[0], 0.55));
    x += w - 1;
  }
  for (let x = 0; x < l.w; x++) g.rect(x, l.horizon - 3 - Math.round(1.5 * Math.sin(x / 9) + 1.5 * Math.sin(x / 23)), 1, 8, t.mid);

  // Palms beside the monument
  for (const [px, ph] of [[l.charminar - 41, 21], [l.charminar + 39, 25], [l.charminar - 49, 14]]) {
    for (let k = 0; k < ph; k++) g.set(px + Math.round(Math.sin(k / 8) * 1.5), l.horizon - k, t.mid);
    const tip = px + Math.round(Math.sin(ph / 8) * 1.5);
    g.rows(tip - 5, l.horizon - ph - 3, ['..mm...mm..', '.mmmm.mmmm.', 'mm..mmm..mm', 'm..mmmmm..m', '..mm.m.mm..', '..m..m..m..'], { m: t.mid });
  }
  charminar(g, l.charminar, l.horizon + 1, t);

  // Plaza paving
  g.rect(0, l.horizon + 1, l.w, l.h, t.ground[0]);
  g.rect(0, l.horizon + 1, l.w, 1, t.ground[2]);
  for (let y = l.horizon + 5, gap = 5; y < l.h; y += gap, gap++) {
    g.rect(0, y, l.w, 1, t.ground[1]);
    for (let x = (y * 7) % 19; x < l.w; x += 19 + gap) g.rect(x, y + 1, 1, gap - 1, t.ground[1]);
  }
  // Light spilling out of the arch
  if (t.stars) for (let k = 0; k < 7; k++) for (let x = -9 - k; x <= 10 + k; x++) if ((x + k) % 2 === 0) g.set(l.charminar + x, l.horizon + 2 + k, mix(t.ground[0], t.lit[0], 0.5 - k * 0.06));
  return g;
}

function stars(l, scene, sky) {
  seed = 4021;
  let still = '',
    out = '';
  for (let i = 0; i < l.w / 4; i++) {
    const x = Math.floor(random() * l.w),
      y = Math.floor(random() * l.horizon * 0.6);
    if (!sky.has(scene.get(x, y))) continue; // never in front of the monument or the moon
    const [nx, ny, ns] = l.name.map((n) => n / PX);
    if (x > nx - 3 && x < nx + ns * 5.7 && y > ny - ns && y < l.place[1] / PX + 4) continue; // or behind the text
    const c = random() < 0.25 ? '#ffd994' : '#cfc4ea';
    const dot = `<rect x="${x}" y="${y}" width="1" height="1" fill="${c}"`;
    if (i % 3) still += `${dot} opacity="${(0.25 + random() * 0.45).toFixed(2)}"/>`;
    else out += `${dot} class="tw" style="animation-delay:-${(random() * 5).toFixed(1)}s"/>`;
  }
  return still + out;
}

// Each mascot follows a little script. Positions run from 0 (left) to 1 (right).
const HOP = [2, 4, 6, 7, 7, 6, 4, 2, 0];
const SCRIPTS = {
  gemini: { at: 0.62, lane: 0, pace: 1, acts: [['wait', 14], ['go', 0.3], ['hop'], ['hop'], ['wait', 8], ['go', 0.79], ['hop'], ['wait', 6], ['go', 0.62], ['wait', 99]] },
  gpt: { at: 0.05, lane: 4, pace: 1, acts: [['wait', 6], ['go', 0.44], ['spin'], ['wait', 10], ['go', 0.22], ['wait', 8], ['spin'], ['go', 0.05], ['wait', 99]] },
  muse: { at: 0.94, lane: 7, pace: 0.9, acts: [['wave'], ['wait', 6], ['go', 0.52], ['wait', 6], ['wave'], ['wait', 5], ['go', 0.94], ['wait', 99]] },
  claude: { at: 0.33, lane: 10, pace: 1.7, acts: [['wait', 20], ['go', 0.86], ['shades'], ['wait', 10], ['go', 0.02], ['wait', 8], ['go', 0.33], ['wait', 99]] },
};

function timeline({ at, pace, acts }, { range: [lo, hi], ticks: TICKS }, stops = []) {
  // A layout can move the stops in between, so nobody parks in front of a friend on a narrow banner.
  stops = [...stops];
  const place = (f) => lo + (hi - lo) * f;
  let x = place(at);
  const home = Math.round(x);
  const ticks = [];
  const push = (pose, hop = 0) => ticks.push({ x: Math.round(x), hop, pose });
  for (const [act, arg] of acts) {
    if (act === 'wait') for (let i = 0; i < arg && ticks.length < TICKS; i++) push(ticks.length % 34 < 2 ? { blink: true } : {});
    else if (act === 'go') {
      const to = place(stops.shift() ?? arg),
        look = Math.sign(to - x);
      for (let i = 0; x !== to; i++) {
        x = Math.abs(to - x) <= pace ? to : x + look * pace;
        push({ step: (i >> 1) % 4, look });
      }
    } else if (act === 'hop') HOP.forEach((h) => push({ happy: true, arms: 1 }, h));
    // A fifth of a turn looks the same as the start, so the spin ends cleanly.
    else if (act === 'spin') for (let i = 0; i < 20; i++) push({ happy: true, spin: ((i % 5) + 1) / 25 });
    else if (act === 'wave') for (let i = 0; i < 18; i++) push({ happy: true, wave: 1 + ((i >> 1) % 2) });
    else if (act === 'shades') [1, 3, 5, ...Array(12).fill(6), 4, 1, 0].forEach((s) => push({ shades: s }));
  }
  while (ticks.length < TICKS) push(ticks.length % 34 < 2 ? { blink: true } : {});
  if (ticks.length > TICKS || Math.round(x) !== home) throw new Error(`Script runs ${ticks.length} ticks and ends at ${x}, not ${home}`);
  return ticks;
}

// Stepped keyframes, written only where the value changes.
function keyframes(name, values) {
  let css = '',
    last;
  values.forEach((v, i) => {
    if (v !== last) css += `${+((100 * i) / values.length).toFixed(3)}%{transform:translate(${v})}`;
    last = v;
  });
  return `@keyframes ${name}{${css}100%{transform:translate(${last})}}`;
}

function walker(name, l, t) {
  const script = SCRIPTS[name];
  const ticks = timeline(script, l, l.stops?.[name]);
  const poses = new Map([['{}', 0]]);
  ticks.forEach(({ pose }) => {
    const key = JSON.stringify(pose);
    if (!poses.has(key)) poses.set(key, poses.size);
  });
  const strip = [...poses].map(([key, i]) => mascots[name](JSON.parse(key)).svg(i * CELL.w, 0)).join('');
  const y = l.horizon + 8 + script.lane - CELL.foot;
  const home = `${ticks[0].x - CELL.cx}px,${y}px`;
  const css =
    keyframes(`${name}-x`, ticks.map((k) => `${k.x - CELL.cx}px,${y}px`)) +
    keyframes(`${name}-p`, ticks.map((k) => `${-poses.get(JSON.stringify(k.pose)) * CELL.w}px,${-k.hop}px`)) +
    `.${name}{transform:translate(${home})}` +
    `@media(prefers-reduced-motion:no-preference){.${name}{animation:${name}-x ${l.ticks / FPS}s step-end infinite}.${name} .p{animation:${name}-p ${l.ticks / FPS}s step-end infinite}}`;
  const shadow = `<path fill="${t.shadow}" opacity=".55" d="M8 33h22v1h3v2h-3v1h-22v-1h-3v-2h3z"/>`;
  return { css, svg: `<g class="${name}">${shadow}<g clip-path="url(#cell)"><g class="p">${strip}</g></g></g>` };
}

export function hero(theme, layout, { name, place, label }) {
  const t = THEMES[theme],
    l = LAYOUTS[layout];
  const W = l.w * PX,
    H = l.h * PX;
  const scene = backdrop(t, l);
  const walkers = Object.keys(SCRIPTS).map((n) => walker(n, l, t));
  const [nx, ny, ns] = l.name,
    [px, py, ps] = l.place;
  if (nx + width(DISPLAY, name, ns, -0.02 * ns) > W - nx) throw new Error('The name does not fit the banner');
  const pin = ['.ppp.', 'ppppp', 'pp.pp', 'ppppp', '.ppp.', '.ppp.', '..p..'];
  const u = ps / 9;
  const pinPath = pin.flatMap((r, j) => [...r].map((c, i) => (c === 'p' ? `M${i} ${j}h1v1h-1z` : ''))).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="t"><title id="t">${label}</title>
<defs><clipPath id="frame"><rect width="${W}" height="${H}" rx="18"/></clipPath><clipPath id="cell"><rect y="-20" width="${CELL.w}" height="${CELL.h + 20}"/></clipPath></defs>
<style>${walkers.map((w) => w.css).join('')}@keyframes tw{0%,100%{opacity:.9}50%{opacity:.15}}.tw{opacity:.7}@media(prefers-reduced-motion:no-preference){.tw{animation:tw 5s steps(4) infinite}}</style>
<g clip-path="url(#frame)"><g transform="scale(${PX})" shape-rendering="crispEdges">${scene.svg()}${t.stars ? stars(l, scene, new Set(t.sky)) : ''}</g>
${text(DISPLAY, name, nx, ny, ns, t.name, { track: -0.02 * ns })}
<path transform="translate(${px} ${py - 7 * u}) scale(${u.toFixed(2)})" shape-rendering="crispEdges" fill="${t.pin}" d="${pinPath}"/>
${text(SANS, place, px + 7.2 * u, py, ps, t.place)}
<g transform="scale(${PX})" shape-rendering="crispEdges">${walkers.map((w) => w.svg).join('')}</g></g></svg>`;
}
