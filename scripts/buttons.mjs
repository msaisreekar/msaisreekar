// Two small buttons in the pixel style of the banner. `icon` is drawn one square per letter.
import { text, width, SANS } from './type.mjs';

const CUP = ['..k..k....', '...k..k...', '..k..k....', '..........', 'kkkkkkkk..', 'kwwwwwwkkk', 'kwwwwwwk.k', 'kwwwwwwkkk', 'kwwwwwwk..', '.kkkkkk...'];
const HEART = ['.ww...ww.', 'wwww.wwww', 'wwwwwwwww', 'wwwwwwwww', '.wwwwwww.', '..wwwww..', '...www...', '....w....'];

function button(label, icon, bg, ink) {
  const H = 40,
    PX = 2.2,
    colours = { k: ink, w: '#ffffff' };
  const iw = icon[0].length * PX;
  const w = Math.round(16 + iw + 9 + width(SANS, label, 16.5) + 16);
  let art = '';
  icon.forEach((row, y) => [...row].forEach((c, x) => colours[c] && (art += `<path fill="${colours[c]}" d="M${+(16 + x * PX).toFixed(1)} ${+((H - icon.length * PX) / 2 + y * PX).toFixed(1)}h${PX}v${PX}h-${PX}z"/>`)));
  // The clear edge keeps the buttons apart when they stack on a phone.
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w + 8}" height="${H + 8}" viewBox="-4 -4 ${w + 8} ${H + 8}" role="img" aria-labelledby="t"><title id="t">${label}</title><rect width="${w}" height="${H}" rx="10" fill="${bg}"/><g shape-rendering="crispEdges">${art}</g>${text(SANS, label, 16 + iw + 9, 25.8, 16.5, ink)}</svg>`;
}

export const coffee = () => button('Buy me a coffee', CUP, '#ffdd00', '#17171a');
export const sponsor = () => button('Sponsor me', HEART, '#bf3989', '#ffffff');
