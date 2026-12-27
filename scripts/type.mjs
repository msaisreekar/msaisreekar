// GitHub shows these pictures without web fonts, so all text is turned into outlines.
import fs from 'node:fs';
import opentype from 'opentype.js';
import wawoff2 from 'wawoff2';

async function font(pkg, weight) {
  const file = new URL(`./node_modules/@fontsource/${pkg}/files/${pkg}-latin-${weight}-normal.woff2`, import.meta.url);
  return opentype.parse(Uint8Array.from(await wawoff2.decompress(fs.readFileSync(file))).buffer);
}
export const DISPLAY = await font('funnel-display', 700);
export const SANS = await font('funnel-sans', 500);

export const width = (f, s, size, track = 0) => f.getAdvanceWidth(s, size) + track * (s.length - 1);

export function text(f, s, x, y, size, fill, { track = 0, anchor = 'start', cls } = {}) {
  const w = width(f, s, size, track);
  const x0 = anchor === 'end' ? x - w : anchor === 'middle' ? x - w / 2 : x;
  const d = f.getPath(s, x0, y, size, { letterSpacing: track / size }).toPathData(1);
  return `<path${cls ? ` class="${cls}"` : ''} fill="${fill}" d="${d}"/>`;
}
