/** The project cards: the glass cards of kaim.dev, each with a small working model of what it is about. */
import { ACCENT, INK, SOFT, WARM, World, noise, r, svg, text, widthOf } from './draw.mjs';

const WIDTH = 480, HEIGHT = 236, SPOT = [372, 112];
const ground = (world, from, to, round = 9) => { const middle = (from + to - 1) / 2; for (let x = from; x < to; x++) for (let y = from; y < to; y++) if (Math.hypot(x - middle, y - middle) < (to - from) / 2 + noise(x, y, round) * .9) world.set(x, y, noise(x, y, round + 1) > .93 ? 2 : 1, noise(x, y, round + 2) > .88 ? 'grass' : 'stone', -Math.round(1 + noise(x, y, 5) * 2 + ((to - from) / 2 - Math.hypot(x - middle, y - middle)) * .45)); };
const place = ([x, y]) => `translate(${r(x)} ${r(y)})`;
const pane = (world, points) => `<path class="pane" d="${world.face(points)}"/>`;

/** A hall with a saw-tooth roof, two chimneys at work and a belt that carries its orders out. */
function manufaktura(world) {
  ground(world, 0, 11);
  let body = world.rows();
  body += world.box(1, 1, 6, 3, 1, 4, 'dark', 1);
  let smoke = '';
  for (const [x, i] of [[1.6, 0], [4, 1]]) {
    body += world.box(x, 1.4, x + 1, 2.4, 4, 6.6 + i, 'white', i) + world.box(x, 1.4, x + 1, 2.4, 6.6 + i, 7.3 + i, 'red');
    for (let puff = 0; puff < 3; puff++) smoke += `<g transform="${place(world.at(x + .5, 1.9, 7.9 + i))}"><circle class="smoke" r="7" fill="url(#puff)" style="animation-delay:${-puff * 1.6 - i * .8}s"/></g>`;
  }
  for (let i = 0; i < 3; i++) {
    const y = 3 + i * 1.9;
    body += world.box(1, y, 7, y + 1.9, 1, 3.4, 'white', i);
    body += `<path class="${world.shade('red', 'left', i)}" d="${world.face([[1, y + 1.9, 3.4], [7, y + 1.9, 3.4], [7, y, 4.9], [1, y, 4.9]])}"/><path class="${world.shade('white', 'right', i)}" d="${world.face([[7, y + 1.9, 3.4], [7, y, 4.9], [7, y, 3.4]])}"/>` + pane(world, [[7, y + .5, 1.7], [7, y + 1.4, 1.7], [7, y + 1.4, 2.7], [7, y + .5, 2.7]]);
  }
  body += world.box(8, .6, 9.4, 10.4, 1, 1.6, 'dark');
  const from = world.at(8.7, 1.4, 1.6), to = world.at(8.7, 9.9, 1.6), box = new World({ x: 0, y: 0, a: world.a, b: world.b, h: world.h });
  const crate = box.box(-.45, -.45, .45, .45, 0, .9, 'red'); box.used.forEach(name => world.used.add(name));
  for (let i = 0; i < 4; i++) smoke += `<g transform="${place(from)}"><g class="belt" style="animation-delay:${-i * 1.5}s">${crate}</g></g>`;
  return { body: body + smoke, style: `.smoke{animation:smoke 4.8s linear infinite}.belt{animation:belt 6s linear infinite}@keyframes smoke{0%{opacity:0;transform:scale(.5)}20%{opacity:.9}to{opacity:0;transform:translate(14px,-26px) scale(1.8)}}@keyframes belt{0%{opacity:0}8%,92%{opacity:1}to{opacity:0;transform:translate(${r(to[0] - from[0])}px,${r(to[1] - from[1])}px)}}` };
}
/** The practice: a dome over a white house, and a calendar where slots are taken and given back. */
function respiro(world) {
  ground(world, 0, 10, 20);
  let body = world.rows() + world.box(1, 1, 5, 5, 1, 5, 'white') + pane(world, [[2, 5, 1], [3, 5, 1], [3, 5, 3], [2, 5, 3]]) + pane(world, [[5, 2.3, 2.4], [5, 3.6, 2.4], [5, 3.6, 3.6], [5, 2.3, 3.6]]);
  const [x, y] = world.at(3, 3, 5), wide = 2 * world.a * 1.18, deep = wide * world.b / world.a;
  body += `<g transform="${place([x, y])}"><g class="breath"><path d="M${r(-wide)} 0a${r(wide)} ${r(wide)} 0 0 1 ${r(wide * 2)} 0a${r(wide)} ${r(deep)} 0 0 1 ${r(-wide * 2)} 0z" fill="url(#dome)"/></g></g>`;
  for (let u = 0; u < 3; u++) for (let v = 0; v < 3; v++) {
    const a = 5.9 + u * 1.15, b = 3.4 + v * 1.5, busy = noise(u, v, 31) > .42;
    body += `<path d="${world.face([[a, b, 1.15], [a + .95, b, 1.15], [a + .95, b + 1.25, 1.15], [a, b + 1.25, 1.15]])}" fill="#1a1d26"/>${busy ? `<path class="slot" style="animation-delay:${-r(noise(u, v, 32) * 9)}s" d="${world.face([[a, b, 1.15], [a + .95, b, 1.15], [a + .95, b + 1.25, 1.15], [a, b + 1.25, 1.15]])}" fill="${ACCENT}"/>` : ''}`;
  }
  return { body, style: '.breath{animation:breath 6s ease-in-out infinite}.slot{animation:slot 9s steps(1) infinite}@keyframes breath{50%{transform:scale(1.07)}}@keyframes slot{0%{opacity:1}55%{opacity:.0}70%{opacity:1}}' };
}
/** The watch-tower: it listens around the clock; an offer comes by, and the right one is claimed. */
function plikobot(world) {
  ground(world, 0, 10, 40);
  let body = world.rows() + world.box(2, 2, 7, 7, 1, 2, 'dark') + world.box(3, 3, 6, 6, 2, 6, 'white') + world.box(2.7, 2.7, 6.3, 6.3, 6, 6.6, 'red') + world.box(3.6, 3.6, 5.4, 5.4, 6.6, 8.4, 'dark');
  for (const [a, b] of [[3.5, 4.1], [4.9, 5.5]]) body += `<path class="eye" d="${world.face([[a, 6, 4.1], [b, 6, 4.1], [b, 6, 5], [a, 6, 5]])}"/>`;
  body += pane(world, [[6, 4, 3], [6, 5, 3], [6, 5, 4.4], [6, 4, 4.4]]);
  const tip = world.at(4.5, 4.5, 11.6), root = world.at(4.5, 4.5, 8.4);
  body += `<path d="M${root.map(r).join(' ')}L${tip.map(r).join(' ')}" stroke="#d9cdb6" stroke-width="1.6"/><g transform="${place(tip)}">${[0, 1, 2].map(i => `<ellipse class="wave" rx="46" ry="26" fill="none" stroke="${ACCENT}" style="animation-delay:${-i * 1.2}s"/>`).join('')}<circle r="11" fill="url(#ember)"/><circle r="2.8" fill="#ff8a72"/></g>`;
  for (let i = 0; i < 3; i++) body += `<g class="offer" style="animation-delay:${-i * 3}s"><rect x="${SPOT[0] - 96}" y="${SPOT[1] - 66}" width="26" height="15" rx="3" fill="#14171f" stroke="${i === 1 ? ACCENT : '#8a90a0'}"/><path d="M${SPOT[0] - 91} ${SPOT[1] - 61}h15m-15 5h9" stroke="${i === 1 ? ACCENT : '#8a90a0'}"/></g>`;
  return { body, style: `.wave{animation:wave 3.6s linear infinite}.eye{fill:#ff8a72;animation:eye 5s infinite}.offer{animation:offer 9s linear infinite}@keyframes wave{from{opacity:.9;transform:scale(.05)}to{opacity:0;transform:scale(1)}}@keyframes eye{0%,92%,to{opacity:1}95%{opacity:.1}}@keyframes offer{0%{opacity:0;transform:translate(-8px,18px)}12%{opacity:.9}40%{opacity:.9}52%,to{opacity:0;transform:translate(84px,0)}}` };
}
/** A world of its own: a block planet with a lighthouse, and what goes around it. */
function site(world) {
  ground(world, 0, 10, 60);
  const ring = front => `<path d="M${SPOT[0] - 92} ${SPOT[1] + 6}a92 34 0 0 ${front ? 0 : 1} 184 0" fill="none" stroke="${ACCENT}" stroke-opacity="${front ? .7 : .25}" stroke-dasharray="2 5"/>`;
  let body = ring(false) + world.rows() + world.box(3.4, 3.4, 6.6, 6.6, 1, 1.7, 'white') + world.box(4, 4, 6, 6, 1.7, 5, 'white') + world.box(4, 4, 6, 6, 5, 5.8, 'red') + world.box(4, 4, 6, 6, 5.8, 8, 'white', 1) + world.box(3.7, 3.7, 6.3, 6.3, 8, 8.4, 'red');
  body += world.box(4.4, 4.4, 5.6, 5.6, 8.4, 9.6, 'white').replace(/class="[^"]+"/g, 'fill="#ffe2a8"') + `<path class="${world.shade('red', 'left', 1)}" d="${world.face([[3.8, 6.2, 9.6], [6.2, 6.2, 9.6], [5, 5, 11.8]])}"/><path class="${world.shade('red', 'right', 0)}" d="${world.face([[6.2, 3.8, 9.6], [6.2, 6.2, 9.6], [5, 5, 11.8]])}"/>` + pane(world, [[4.8, 6, 3], [5.3, 6, 3], [5.3, 6, 4], [4.8, 6, 4]]);
  const lamp = world.at(5, 5, 9);
  body += `<g transform="${place(lamp)}"><circle class="lamp" r="30" fill="url(#glow)"/></g>${ring(true)}<g class="orbit"><circle cx="${SPOT[0]}" cy="${SPOT[1] + 6}" r="10" fill="url(#ember)"/><circle cx="${SPOT[0]}" cy="${SPOT[1] + 6}" r="3.6" fill="#ff8a72"/></g>`;
  const steps = []; for (let i = 0; i <= 24; i++) { const turn = Math.PI * (1 - i / 12); steps.push(`${r(i / 24 * 100)}%{transform:translate(${r(Math.cos(turn) * 92)}px,${r(Math.sin(turn) * 34)}px);opacity:${Math.sin(turn) < -.2 ? .35 : 1}}`); }
  return { body, style: `.lamp{animation:lamp 4s ease-in-out infinite alternate}.orbit{animation:orbit 14s linear infinite}@keyframes lamp{from{opacity:.45;transform:scale(.8)}}@keyframes orbit{${steps.join('')}}` };
}
/** The cube pile kaim.dev shows while it loads: here it builds itself, lets go and starts again. */
function codeRed(world) {
  const cubes = [[0, 2], [1, 1], [2, 0], [0, 1], [1, 0], [0, 0]], size = 25;
  const at = [[-2, 2], [0, 2], [2, 2], [-1, .5], [1, .5], [0, -1]];
  const body = cubes.map((_, i) => `<g transform="translate(${SPOT[0] + at[i][0] * size} ${SPOT[1] + 2 + at[i][1] * size * .96})"><g class="cube" style="animation-delay:${r(i * .16 - 7)}s"><path d="M0${-size * 1.15} ${size} ${r(-size * .575)} 0 0-${size} ${r(-size * .575)}z" fill="#ff7a66"/><path d="M-${size} ${r(-size * .575)} 0 0v${r(size * 1.15)}l-${size} ${r(-size * .575)}z" fill="#b93525"/><path d="M${size} ${r(-size * .575)} 0 0v${r(size * 1.15)}l${size} ${r(-size * .575)}z" fill="#6d1b12"/></g></g>`).join('');
  return { body, style: '.cube{animation:cube 7s infinite both}@keyframes cube{0%{opacity:0;transform:translateY(-34px);animation-timing-function:cubic-bezier(.16,1,.3,1)}14%,82%{opacity:1;transform:none}92%,to{opacity:0;transform:translateY(12px)}}' };
}
/** A shader on a bench: lines of code that close up, with nothing lost. */
function wgslim() {
  const lines = [[0, 64, 30], [12, 96, 52], [12, 70, 34], [24, 88, 46], [24, 58, 28], [12, 80, 40], [0, 14, 14]], left = SPOT[0] - 66, top = SPOT[1] - 58;
  let body = `<rect x="${left - 18}" y="${top - 26}" width="168" height="158" rx="12" fill="#0b0d12" stroke="#fff" stroke-opacity=".14"/><circle cx="${left - 4}" cy="${top - 12}" r="2.6" fill="${ACCENT}"/><circle cx="${left + 5}" cy="${top - 12}" r="2.6" fill="#4b505d"/><circle cx="${left + 14}" cy="${top - 12}" r="2.6" fill="#4b505d"/>`, style = '';
  let packed = 0;
  lines.forEach(([indent, wide, slim], i) => {
    const color = ['#ff8a72', '#d9cba8', '#9aa0ad', WARM][i % 4], row = Math.floor(packed / 120), x = packed % 120; packed += slim + 5; if (packed % 120 < slim) packed = (row + 1) * 120;
    style += `@keyframes l${i}{0%,18%{transform:translate(${indent}px,${i * 16}px) scaleX(1)}38%,82%{transform:translate(${x}px,${40 + row * 11}px) scaleX(${r(slim / wide * 10) / 10})}to{transform:translate(${indent}px,${i * 16}px) scaleX(1)}}`;
    body += `<g transform="translate(${left} ${top + 4})"><rect width="${wide}" height="6" rx="3" fill="${color}" style="transform:translate(${indent}px,${i * 16}px);animation:l${i} 8s cubic-bezier(.7,0,.2,1) infinite"/></g>`;
  });
  return { body, style };
}

export const CARDS = [
  { name: 'manufaktura', number: '01', kind: 'MES / APS · UNDER NDA', title: 'Manufaktura', lines: ['The planning and execution', 'system a multi-hall textile', 'plant runs on every day.'], open: 'Open case', model: manufaktura },
  { name: 'respiro', number: '02', kind: 'CLINIC PLATFORM', title: 'Respiro', lines: ['Booking, a visual CMS and', 'encrypted patient data on', 'one Cloudflare Worker.'], open: 'Open case', model: respiro },
  { name: 'plikobot', number: '03', kind: 'AUTOMATION AGENT', title: 'Plikobot', lines: ['An agent that claims work', 'offers by its owner’s rules,', 'around the clock.'], open: 'Open case', model: plikobot },
  { name: 'this-site', number: '04', kind: 'FRAMEWORK · WEBGPU', title: 'kaim.dev', lines: ['A WebGPU world grown', 'from my real commits,', 'at native resolution.'], open: 'Open case', model: site },
  { name: 'code-red', number: '05', kind: 'OPEN SOURCE · COMPILER', title: 'code.red', lines: ['A static-first web compiler.', 'The first paint fits in', 'one round trip.'], open: 'Read the source', model: codeRed },
  { name: 'wgslim', number: '06', kind: 'OPEN SOURCE · NPM', title: 'wgslim', lines: ['A WGSL minifier that', 'does not change', 'your shader.'], open: 'Read the source', model: wgslim }
];

export function card({ number, kind, title, lines, open, model }) {
  const world = new World({ x: SPOT[0], y: SPOT[1] - 34, a: 8.6, b: 4.95, h: 8.6 }), { body, style } = model(world), wide = r(widthOf(open, 'mono', 13) + 46), accent = '#f0a79b';
  return svg({
    width: WIDTH, height: HEIGHT, title: `${title}: ${lines.join(' ')}`,
    style: `${world.css()}.pane{fill:#ffcf7d;animation:pane 7s ease-in-out infinite}.float{animation:float 7s ease-in-out infinite alternate}@keyframes pane{50%{fill:#ffb45e}}@keyframes float{from{transform:translateY(-2px)}to{transform:translateY(4px)}}${style}`,
    body: `<defs><linearGradient id="glass" x1="0" y1="0" x2=".6" y2="1"><stop stop-color="#171b25"/><stop offset="1" stop-color="#0a0c11"/></linearGradient><radialGradient id="light" cx=".78" cy=".45" r=".5"><stop stop-color="#8c2a1c" stop-opacity=".34"/><stop offset="1" stop-color="#8c2a1c" stop-opacity="0"/></radialGradient><radialGradient id="puff"><stop stop-color="#a5a4b8" stop-opacity=".7"/><stop offset="1" stop-color="#6b6a84" stop-opacity="0"/></radialGradient><radialGradient id="glow"><stop stop-color="#ffd08a" stop-opacity=".75"/><stop offset="1" stop-color="#ff9a3c" stop-opacity="0"/></radialGradient><radialGradient id="ember"><stop stop-color="${ACCENT}" stop-opacity=".6"/><stop offset="1" stop-color="${ACCENT}" stop-opacity="0"/></radialGradient><linearGradient id="dome" x1=".1" y1="0" x2=".9" y2="1"><stop stop-color="#ff7a60"/><stop offset=".5" stop-color="#d93a27"/><stop offset="1" stop-color="#6e170f"/></linearGradient></defs>`
      + `<rect width="${WIDTH}" height="${HEIGHT}" rx="18" fill="url(#glass)"/><rect width="${WIDTH}" height="${HEIGHT}" rx="18" fill="url(#light)"/><g class="float">${body}</g>`
      + text(number, { font: 'mono', size: 12, x: 24, y: 38, spacing: 1.4, fill: ACCENT }) + text(kind, { font: 'mono', size: 12, x: 52, y: 38, spacing: 1.4, fill: accent }) + text(title, { font: 'bold', size: 28, x: 24, y: 74, fill: INK })
      + lines.map((line, i) => text(line, { size: 16, x: 24, y: 104 + i * 22, fill: '#c3c8d2' })).join('')
      + `<rect x="24" y="${HEIGHT - 58}" width="${wide}" height="32" rx="16" fill="#0b0c10" stroke="#fff" stroke-opacity=".18"/>${text(open, { font: 'mono', size: 13, x: 38, y: HEIGHT - 37.5, fill: '#e6e8ee' })}<path d="M${24 + wide - 23} ${HEIGHT - 37}l8 -8m-6 0h6v6" fill="none" stroke="${ACCENT}" stroke-width="1.4"/><rect x=".5" y=".5" width="${WIDTH - 1}" height="${HEIGHT - 1}" rx="17.5" fill="none" stroke="#fff" stroke-opacity=".12"/>`
  });
}
