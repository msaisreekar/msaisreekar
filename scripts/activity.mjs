// The activity tracker, just for fun: a full green year that sweeps clear, then the names
// from projects.mjs move through the squares. It doesn't show real contributions.
import { text, DISPLAY, SANS } from './type.mjs';
import { names } from './projects.mjs';

const TITLE = 'My contributions in the last year';
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const THEMES = {
  dark: { bg: '#0d1117', edge: '#3d444d', ink: '#f0f6fc', soft: '#9198a1', levels: ['#151b23', '#033a16', '#196c2e', '#2ea043', '#56d364'] },
  light: { bg: '#ffffff', edge: '#d1d9e0', ink: '#1f2328', soft: '#59636e', levels: ['#eff2f5', '#aceebb', '#4ac26b', '#2da44e', '#116329'] },
};
const LAYOUTS = {
  wide: { w: 846, h: 218, left: 58, right: 24, top: 74, title: [24, 34, 18], label: 12.5, days: true },
  compact: { w: 480, h: 164, left: 20, right: 20, top: 74, title: [20, 33, 20], label: 14.5, days: false },
};

// Letters are seven squares tall, the height of the calendar.
const FONT = {
  C: '.###. #...# #.... #.... #.... #...# .###.',
  D: '####. #...# #...# #...# #...# #...# ####.',
  G: '.###. #...# #.... #.### #...# #...# .###.',
  L: '#... #... #... #... #... #... ####',
  M: '#...# ##.## #.#.# #.#.# #...# #...# #...#',
  P: '####. #...# #...# ####. #.... #.... #....',
  S: '.#### #.... #.... .###. ....# ....# ####.',
  T: '##### ..#.. ..#.. ..#.. ..#.. ..#.. ..#..',
  a: '.... .... .##. ...# .### #..# .###',
  c: '.... .... .### #... #... #... .###',
  d: '...# ...# .### #..# #..# #..# .###',
  e: '.... .... .##. #..# #### #... .###',
  h: '#... #... ###. #..# #..# #..# #..#',
  i: '# . # # # # #',
  k: '#... #... #..# #.#. ##.. #.#. #..#',
  l: '# # # # # # #',
  m: '..... ..... ##.#. #.#.# #.#.# #.#.# #.#.#',
  n: '.... .... ###. #..# #..# #..# #..#',
  o: '.... .... .##. #..# #..# #..# .##.',
  r: '... ... #.# ##. #.. #.. #..',
  s: '.... .... .### #... .##. ...# ###.',
  t: '.#. .#. ### .#. .#. .#. .##',
  u: '.... .... #..# #..# #..# #..# .###',
  x: '..... ..... #...# .#.#. ..#.. .#.#. #...#',
};

// The lit squares of one name.
function letters(name) {
  const cells = [];
  let x = 0;
  for (const ch of name) {
    if (!FONT[ch]) throw new Error(`activity.mjs has no letter "${ch}" yet, needed for "${name}"`);
    const rows = FONT[ch].split(' ');
    rows.forEach((row, y) => [...row].forEach((c, i) => c === '#' && cells.push([x + i, y])));
    x += rows[0].length + 1;
  }
  return { cells, cols: x - 1 };
}

export function activity(theme, layout) {
  const t = THEMES[theme];
  const { w, h, left, right, top, title, label, days: named } = LAYOUTS[layout];
  const cols = 53;
  const pitch = +((w - left - right) / cols).toFixed(3);
  const size = pitch * 0.78;
  // A small square with a round outline of the same colour gives rounded corners in few bytes.
  const r = +(size * 0.22).toFixed(1);
  const s = +(size - 2 * r).toFixed(1);
  const square = (x, y) => `M${+(x * pitch + r).toFixed(1)} ${+(y * pitch + r).toFixed(1)}h${s}v${s}h-${s}z`;
  const layer = (cells, fill) => (cells.length ? `<path fill="${fill}" stroke="${fill}" stroke-width="${2 * r}" stroke-linejoin="round" d="${cells.map(([x, y]) => square(x, y)).join('')}"/>` : '');

  const year = Array.from({ length: cols * 7 }, (_, i) => [Math.floor(i / 7), i % 7]);
  const empty = layer(year, t.levels[0]);
  // A mix of greens, so the full calendar looks like a very busy year.
  const shade = ([x, y]) => [4, 3, 4, 2, 4, 3, 4, 3, 2, 4][(x * 37 + y * 61 + x * y * 7 + ((x * x) % 11)) % 10];
  const green = [2, 3, 4].map((n) => layer(year.filter((c) => shade(c) === n), t.levels[n])).join('');
  const soft = ([x, y]) => (x * 7 + y * 13 + x * y) % 5 === 0; // a few squares a shade apart, as in a real calendar

  // The full calendar first, which clears from left to right. Then each name spells itself out
  // at the left edge, first letter first, and travels right. The next one starts once there is
  // room behind it, and the green fills in again behind the last one.
  const FULL = 1.8, // seconds
    SWEEP = 40, // squares a second
    SPELL = 24,
    HOLD = 0.5,
    TRAVEL = 13;
  const px = (n) => `translateX(${+(n * pitch).toFixed(2)}px)`;
  const lit = names.map(letters);
  let at = FULL + 0.5;
  for (const n of lit) {
    n.start = at;
    n.go = at + n.cols / SPELL + HOLD;
    n.end = n.go + cols / TRAVEL;
    const next = lit[lit.indexOf(n) + 1];
    if (next) at = n.go + (next.cols + 4) / TRAVEL;
  }
  const all = Math.ceil(lit.at(-1).end * 10) / 10;
  const pc = (sec) => `${+Math.min(100, (100 * sec) / all).toFixed(3)}%`;
  const move = (name, from, to, a, b, steps) =>
    `@keyframes ${name}{0%{transform:${px(from)}}${pc(a)}{transform:${px(from)};animation-timing-function:steps(${steps})}${pc(b)},100%{transform:${px(to)}}}.${name}{transform:${px(from)};animation:${name} ${all}s linear infinite}`;
  // `way` is 1 for the window over the green and -1 for the green inside it, which so stays put.
  const sweep = (name, way) =>
    `@keyframes ${name}{0%{transform:none}${pc(FULL)}{transform:none;animation-timing-function:steps(${cols})}${pc(FULL + cols / SWEEP)}{transform:${px(way * cols)};animation-timing-function:step-start}${pc(FULL + cols / SWEEP + 0.02)}{transform:${px(-way * cols)}}${pc(all - cols / SWEEP)}{transform:${px(-way * cols)};animation-timing-function:steps(${cols})}100%{transform:none}}.${name}{animation:${name} ${all}s linear infinite}`;
  let css = sweep('gw', 1) + sweep('gk', -1);
  let moving = '',
    windows = '';
  lit.forEach((n, i) => {
    // A window slides in from the left while the name inside it stays put, so it appears column by column.
    const spelt = n.start + n.cols / SPELL;
    css += move(`w${i}`, -n.cols, 0, n.start, spelt, n.cols) + move(`k${i}`, n.cols, 0, n.start, spelt, n.cols) + move(`go${i}`, 0, cols, n.go, n.end, cols);
    windows += `<clipPath id="n${i}"><rect width="${+(n.cols * pitch - pitch * 0.1).toFixed(2)}" height="${+(7 * pitch).toFixed(2)}"/></clipPath>`;
    moving += `<g class="go${i}"><g class="w${i}" clip-path="url(#n${i})"><g class="k${i}">${layer(n.cells.filter((c) => !soft(c)), t.levels[4])}${layer(n.cells.filter(soft), t.levels[3])}</g></g></g>`;
  });

  let words = text(DISPLAY, TITLE, ...title, t.ink, { track: -0.2 });
  MONTHS.forEach((m, i) => (words += text(SANS, m, left + Math.round((i * cols) / 12) * pitch, top - 9, label, t.soft)));
  if (named) for (const [n, y] of [['Mon', 1], ['Wed', 3], ['Fri', 5]]) words += text(SANS, n, 24, top + y * pitch + size * 0.86, label, t.soft);
  const base = h - 17;
  const keys = w - right - 5 * pitch - 37;
  words += text(SANS, 'Less', keys - 7, base, label, t.soft, { anchor: 'end' }) + text(SANS, 'More', w - right, base, label, t.soft, { anchor: 'end' });
  const legend = t.levels.map((fill, i) => layer([[i, 0]], fill)).join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-labelledby="t"><title id="t">${TITLE}. The names ${names.join(', ')} move through the squares.</title><defs><clipPath id="c"><rect width="${+(cols * pitch - pitch * 0.1).toFixed(2)}" height="${+(7 * pitch).toFixed(2)}"/></clipPath>${windows}</defs><style>${css}@media(prefers-reduced-motion:reduce){*{animation:none!important}}</style><rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="14" fill="${t.bg}" stroke="${t.edge}"/>${words}<g transform="translate(${keys} ${+(base - size * 0.88).toFixed(2)})">${legend}</g><g transform="translate(${left} ${top})" clip-path="url(#c)">${empty}<g class="gw" clip-path="url(#c)"><g class="gk">${green}</g></g>${moving}</g></svg>`;
}
