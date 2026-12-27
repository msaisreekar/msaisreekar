// Project tiles: moving stills on top, a name and a subtitle below.
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { text, width, DISPLAY, SANS } from './type.mjs';

const BG = '#17171a',
  INK = '#fff6ec',
  SOFT = '#b0ada5';
const HOLD = 2.6, // seconds each still is shown
  FADE = 0.45;
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

// Sizes by the number of tiles in a row. GAP is transparent space on each side.
const GAP = 5;
const SIZE = {
  2: { w: 413, img: 206, bar: 72, name: 24, line: 16, x: 20 },
  3: { w: 272, img: 140, bar: 62, name: 19.5, line: 13.5, x: 15 },
};

async function still(id, file, w, h, position = 'centre') {
  const path = fileURLToPath(new URL(`../assets/source/${id}/${file}`, import.meta.url));
  const out = await sharp(path).resize(Math.round(w * 2.2), Math.round(h * 2.2), { fit: 'cover', position }).webp({ quality: 78 }).toBuffer();
  return `data:image/webp;base64,${out.toString('base64')}`;
}

function fitted(f, s, size, room, opts, x, y, fill) {
  const w = width(f, s, size, opts?.track);
  if (w > room) throw new Error(`Too long for the tile: "${s}" (${Math.round(w)} of ${room})`);
  return text(f, s, x, y, size, fill, opts);
}

export async function tile(p, cols) {
  const { w, img, bar, name, line, x } = SIZE[cols];
  const h = img + bar;
  const total = p.slides.length * HOLD;
  const pc = (s) => `${+((100 * s) / total).toFixed(2)}%`;
  let css = '',
    pics = '';
  for (const [i, file] of p.slides.entries()) {
    const [a, b] = [i * HOLD, (i + 1) * HOLD];
    const last = i === p.slides.length - 1;
    // Each still fades in over the one before and pushes in slowly. The first one lies
    // underneath, so the last one fading out leads back to the start.
    if (i) {
      css += `@keyframes f${i}{0%,${pc(a - FADE)}{opacity:0}${pc(a)},${pc(last ? total - FADE : b)}{opacity:1}${last ? '100%' : `${pc(b + 0.01)},100%`}{opacity:0}}.f${i}{opacity:0;animation:f${i} ${total}s linear infinite}`;
      css += `@keyframes z${i}{0%,${pc(a - FADE)}{transform:scale(1)}${pc(last ? total : b)},100%{transform:scale(1.07)}}`;
    } else css += `@keyframes z0{0%{transform:scale(${(1 + (0.07 * FADE) / (HOLD + FADE)).toFixed(4)})}${pc(HOLD)}{transform:scale(1.07)}${pc(HOLD + 0.01)},${pc(total - FADE)}{transform:scale(1)}100%{transform:scale(${(1 + (0.07 * FADE) / (HOLD + FADE)).toFixed(4)})}}`;
    css += `.z${i}{transform-origin:${w / 2}px ${img / 2}px;animation:z${i} ${total}s linear infinite}`;
    pics += `<g${i ? ` class="f${i}"` : ''}><image class="z${i}" href="${await still(p.id, file, w, img, p.from)}" width="${w}" height="${img}"/></g>`;
  }
  const full =
    fitted(DISPLAY, p.name, name, w - 2 * x, { track: -0.4 }, x, img + bar * 0.45, INK) + fitted(SANS, p.line, line, w - 2 * x, {}, x, img + bar * 0.8, SOFT);
  // On phones a tile is about 115px wide, so the words are drawn much larger.
  const k = w / 272;
  const small =
    `<rect y="${h - 88 * k}" width="${w}" height="${88 * k}" fill="${BG}"/>` +
    fitted(DISPLAY, p.name, Math.min(36 * k, (36 * k * (w - 24 * k)) / width(DISPLAY, p.name, 36 * k, -0.8)), w - 23 * k, { track: -0.8 }, 12 * k, h - 50 * k, INK) +
    fitted(SANS, p.short, Math.min(27 * k, (27 * k * (w - 24 * k)) / width(SANS, p.short, 27 * k)), w - 23 * k, {}, 12 * k, h - 17 * k, SOFT);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w + 2 * GAP}" height="${h + 2 * GAP}" viewBox="${-GAP} ${-GAP} ${w + 2 * GAP} ${h + 2 * GAP}" role="img" aria-labelledby="t"><title id="t">${esc(`${p.name}. ${p.line}.`)}</title>
<defs><clipPath id="c"><rect width="${w}" height="${h}" rx="14"/></clipPath><clipPath id="i"><rect width="${w}" height="${img}"/></clipPath></defs>
<style>${css}.small{display:none}@media(max-width:${Math.round(200 * k)}px){.small{display:inline}.full{display:none}}@media(prefers-reduced-motion:reduce){*{animation:none!important}}</style>
<g clip-path="url(#c)"><rect width="${w}" height="${h}" fill="${BG}"/><g clip-path="url(#i)">${pics}</g><g class="full">${full}</g><g class="small">${small}</g></g></svg>`;
}
