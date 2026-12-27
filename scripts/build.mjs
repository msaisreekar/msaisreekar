// Rebuilds every picture in assets/profile and the tiles in README.md.
//   cd scripts && npm ci && npm run build
import fs from 'node:fs';
import { hero } from './hero.mjs';
import { tile } from './tiles.mjs';
import { coffee, sponsor } from './buttons.mjs';
import { activity } from './activity.mjs';
import { profile, sections } from './projects.mjs';

const ROOT = new URL('../', import.meta.url);
const PER_ROW = Number(process.env.PER_ROW ?? 3); // 2 or 3 tiles in a row
const OUT = new URL('assets/profile/', ROOT);
fs.mkdirSync(OUT, { recursive: true });

function write(name, svg) {
  fs.writeFileSync(new URL(name, OUT), svg.replace(/\n/g, ''));
  console.log(name.padEnd(32), `${Math.round(fs.statSync(new URL(name, OUT)).size / 1024)} KB`);
}
const attr = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

for (const theme of ['dark', 'light'])
  for (const layout of ['wide', 'compact']) write(`hero-${theme}${layout === 'compact' ? '-compact' : ''}.svg`, hero(theme, layout, profile));

for (const theme of ['dark', 'light'])
  for (const layout of ['wide', 'compact']) write(`activity-${theme}${layout === 'compact' ? '-compact' : ''}.svg`, activity(theme, layout));
write('button-coffee.svg', coffee());
write('button-sponsor.svg', sponsor());

const html = [];
for (const { title, tiles } of sections) {
  html.push(`<h3 align="center">${attr(title)}</h3>\n`);
  const cells = [];
  for (const p of tiles) {
    write(`tile-${p.id}.svg`, await tile(p, PER_ROW));
    cells.push(`<a href="${attr(p.link)}"><img src="assets/profile/tile-${p.id}.svg" width="${PER_ROW === 3 ? '33.33%' : '50%'}" alt="${attr(`${p.name}. ${p.line}.`)}"></a>`);
  }
  const rows = [];
  while (cells.length) rows.push(cells.splice(0, PER_ROW).join(''));
  html.push(`<p align="center">\n  ${rows.join('<br>\n  ')}\n</p>\n`);
}
const readme = new URL('README.md', ROOT);
const [START, END] = ['<!-- tiles:start -->', '<!-- tiles:end -->'];
const old = fs.readFileSync(readme, 'utf8');
const [a, b] = [old.indexOf(START), old.indexOf(END)];
if (a < 0 || b < a) throw new Error('README.md has lost its tiles:start and tiles:end markers');
fs.writeFileSync(readme, `${old.slice(0, a)}${START}\n${html.join('\n')}${old.slice(b)}`);
