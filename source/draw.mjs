/** The drawing kit: letters as outlines (an image loads no fonts) and cubes seen from one corner, as on kaim.dev. */
import { readFileSync } from 'node:fs';

const glyphs = JSON.parse(readFileSync(new URL('glyphs.json', import.meta.url), 'utf8'));
export const r = value => Math.round(value * 10) / 10;
/** A repeatable random number in 0…1 for a place. */
export const noise = (x, y = 0, z = 0) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };

export function widthOf(text, font, size, spacing = 0) {
  return [...text].reduce((sum, char) => sum + glyphs[font][char][0] * size / 1000 + spacing, -spacing);
}
/** A line of text as one path. `end` sets it from its right edge. */
export function text(value, { font = 'sans', size, x, y, spacing = 0, fill, end = false, attrs = '' }) {
  let at = end ? x - widthOf(value, font, size, spacing) : x, path = '';
  for (const char of value) {
    const glyph = glyphs[font][char];
    if (!glyph) throw Error(`No glyph for ${char} in ${font}`);
    let vertical = false;
    path += glyph[1].replace(/([A-Z])([^A-Z]*)/g, (_, command, numbers) => {
      vertical = false;
      const values = numbers.match(/-?[\d.]+/g) ?? [];
      return command + values.map((n, i) => {
        const isY = command === 'V' || (command !== 'H' && i % 2 === 1);
        return r(n * size / 1000 + (isY ? y : at));
      }).join(' ');
    });
    at += glyph[0] * size / 1000 + spacing;
  }
  return `<path d="${path}" fill="${fill}"${attrs && ` ${attrs}`}/>`;
}
/** The arrow of "Open case ↗", which the typeface does not have. */
export const arrow = (x, y, size, color) => `<path d="M${r(x)} ${r(y)}l${size} ${-size}m${r(-size * .75)} 0h${r(size * .75)}v${r(size * .75)}" fill="none" stroke="${color}" stroke-width="1.3"/>`;

export const COLORS = {
  stone: { top: ['#d9cba8', '#cfc09c', '#c4b691'], left: ['#97896c', '#8c7f64', '#82765d'], right: ['#5a5143', '#51493d', '#494237'] },
  rock: { top: ['#8d8168', '#84785f', '#7a6f58'], left: ['#574f42', '#4e473c', '#454036'], right: ['#37332c', '#312d28', '#2b2824'] },
  deep: { top: ['#33302c', '#2d2a27', '#282523'], left: ['#2a2826', '#242322', '#1f1e1e'], right: ['#1b1a1b', '#171718', '#131315'] },
  grass: { top: ['#7d8a52', '#73804b', '#8a945c'], left: ['#4e5636', '#484f32', '#42492e'], right: ['#33382a', '#2f3427', '#2b2f24'] },
  white: { top: ['#f7f0e1', '#f1e9d8', '#ebe2cf'], left: ['#e9dfca', '#e1d6c0', '#d9cdb6'], right: ['#8f8674', '#867d6c', '#7d7564'] },
  red: { top: ['#ff6a52', '#fa5f47', '#f4553d'], left: ['#d93a27', '#cf3522', '#c5301e'], right: ['#8c2016', '#841d14', '#7c1a12'] },
  dark: { top: ['#2b2f3a', '#262a34', '#22252e'], left: ['#1c1f28', '#191c24', '#161920'], right: ['#111319', '#0f1116', '#0d0f13'] }
};

/** A block world: columns of cubes drawn from the back row to the front one. */
export class World {
  constructor({ x, y, a = 12, b = 6.9, h = 12 }) { Object.assign(this, { x, y, a, b, h, columns: new Map(), used: new Set() }); }
  at(x, y, z = 0) { return [this.x + (x - y) * this.a, this.y + (x + y) * this.b - z * this.h]; }
  set(x, y, top, material = 'stone', bottom = 0) { this.columns.set(`${x},${y}`, { x, y, top, bottom, material }); }
  get(x, y) { return this.columns.get(`${x},${y}`); }
  face(points) { return `M${points.map(point => this.at(...point).map(r).join(' ')).join('L')}z`; }
  shade(material, side, index) { const name = `${material}-${side}${index}`; this.used.add(name); return name; }
  css() { return [...this.used].map(name => { const [material, side, index] = /^(\w+)-(\w+?)(\d)$/.exec(name).slice(1), color = COLORS[material][side][index]; return `.${name}{fill:${color};stroke:${color};stroke-width:.5}`; }).join(''); }
  /** One cuboid, its faces as paths. */
  box(x0, y0, x1, y1, z0, z1, material, shade = 0) {
    const face = (side, points) => `<path class="${this.shade(material, side, shade)}" d="${this.face(points)}"/>`;
    return face('left', [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]]) + face('right', [[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]]) + face('top', [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]]);
  }
  /** The rows, back to front: only faces that can be seen, gathered by colour. `wrap(row, svg)` places each one. */
  rows(wrap = (row, svg) => `<g>${svg}</g>`) {
    const rows = new Map();
    for (const column of this.columns.values()) { const row = column.x + column.y; if (!rows.has(row)) rows.set(row, []); rows.get(row).push(column); }
    return [...rows].sort(([a], [b]) => a - b).map(([row, columns]) => {
      const paths = new Map(), add = (name, path) => paths.set(name, (paths.get(name) ?? '') + path);
      for (const { x, y, top, bottom, material } of columns) {
        const tint = z => Math.floor(noise(x, y, z) * 3), kind = z => z > 0 ? material : z > -2 ? 'rock' : 'deep';
        for (const [side, neighbour] of [['left', this.get(x, y + 1)], ['right', this.get(x + 1, y)]]) {
          for (let z = bottom; z < top; z++) {
            if (neighbour && z >= neighbour.bottom && z + 1 <= neighbour.top) continue;
            const corners = side === 'left' ? [[x, y + 1, z], [x + 1, y + 1, z], [x + 1, y + 1, z + 1], [x, y + 1, z + 1]] : [[x + 1, y, z], [x + 1, y + 1, z], [x + 1, y + 1, z + 1], [x + 1, y, z + 1]];
            add(this.shade(kind(z + 1), side, tint(z)), this.face(corners));
          }
        }
        add(this.shade(material, 'top', tint(99)), this.face([[x, y, top], [x + 1, y, top], [x + 1, y + 1, top], [x, y + 1, top]]));
      }
      return wrap(row, [...paths].map(([name, path]) => `<path class="${name}" d="${path}"/>`).join(''));
    }).join('');
  }
}

export const ACCENT = '#ff5a45', INK = '#f3f4f6', SOFT = '#9aa0ad', WARM = '#ffd08a';
/** The wordmark of kaim.dev. */
export const wordmark = (x, y, scale) => `<g transform="translate(${x} ${y}) scale(${scale})" fill="none" stroke="${INK}" stroke-width="2.2"><path d="M1 0v20M13 0 3.4 11.2M6.6 7.6 13.4 20"/><path stroke="${ACCENT}" d="M26 20 33 0l7 20M28.7 13.4h8.6M54 0v20"/><path d="M68 20V0l8 12.5L84 0v20"/></g>`;
/** Every picture stands still for those who ask for less motion. */
export const STILL = '@media(prefers-reduced-motion:reduce){*{animation:none!important}}';
export const svg = ({ width, height, title, style, body }) => `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img"><title>${title}</title><style>${style}${STILL}</style>${body}</svg>\n`;
