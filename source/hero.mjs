/** The night world: an island that puts itself together, a lighthouse, clouds, and those who live there. */
import { ACCENT, INK, SOFT, WARM, World, noise, r, svg, text, widthOf, wordmark } from './draw.mjs';

const SIZE = 22, MIDDLE = SIZE / 2 - .5;
function island(world) {
  for (let x = 0; x < SIZE; x++) for (let y = 0; y < SIZE; y++) {
    const away = Math.hypot(x - MIDDLE, y - MIDDLE) + (noise(x >> 1, y >> 1) - .5) * 1.5;
    if (away > 10.4) continue;
    const ruin = noise(x, y, 6) > .955 && away > 5 ? 1 : 0, top = (away < 4.6 ? 4 : away < 7 ? 3 : away < 9 ? 2 : 1) + ruin;
    const bottom = -Math.round(1 + (10.4 - away) * .52 + noise(x, y, 5) * 2);
    world.set(x, y, top, noise(x >> 1, y >> 1, 3) > .86 && noise(x, y, 3) > .25 && top < 4 ? 'grass' : 'stone', bottom);
  }
  for (let i = 0; i < 4; i++) for (const x of [10, 11]) world.set(x, 14 + i, Math.max(1, 4 - i), 'stone', -3); // the steps down to the bridge
  for (let y = 18; y < 27; y++) for (const x of [10, 11]) world.set(x, y, 1, 'stone', world.get(x, y)?.bottom ?? (y % 3 ? 0 : -2));
  for (let x = 8; x < 14; x++) for (let y = 27; y < 33; y++) {
    const away = Math.hypot(x - 10.5, y - 29.5) + noise(x, y, 8) * .7;
    if (away < 3.5) world.set(x, y, away < 2 ? 2 : 1, 'stone', -Math.round(1 + (3.5 - away) * 1.1 + noise(x, y, 4)));
  }
}
/** Walks on level ground with nothing taller in front. */
function walks(world, count) {
  const open = (x, y) => { const own = world.get(x, y); if (!own) return null; for (let i = 1; i < 4; i++) for (const [a, b] of [[x + i, y], [x, y + i], [x + i, y + i]]) if ((world.get(a, b)?.top ?? 0) > own.top) return null; return own.top; };
  const found = [];
  for (const along of ['x', 'y']) for (let line = 0; line < SIZE; line++) {
    let run = [];
    const close = () => { if (run.length > 3) found.push({ cells: run, level: run.level }); run = []; };
    for (let i = 0; i <= SIZE; i++) {
      const cell = along === 'x' ? [i, line] : [line, i], level = i < SIZE && !(cell[0] > 8 && cell[0] < 13 && cell[1] > 8 && cell[1] < 13) ? open(...cell) : null;
      if (level === null || (run.length && run.level !== level)) close();
      if (level !== null) { run.push(cell); run.level = level; }
    }
  }
  const chosen = [];
  for (const walk of found.sort((a, b) => b.cells.length - a.cells.length)) {
    if (chosen.length === count) break;
    if (chosen.every(other => other.cells.every(([x, y]) => walk.cells.every(([u, v]) => Math.abs(x - u) + Math.abs(y - v) > 1)))) chosen.push(walk);
  }
  return chosen;
}

/** Names, callings and words as the inhabitants of kaim.dev have them (being-words.js, chatter.js). */
const SAYS = [
  ['CONTEXTALIS', 'the Mender', ['Welcome. This world grows', 'from Krzysztof’s real work.']],
  ['TENSORIUM', 'the Builder', ['Hello! Hello! Did you', 'see the beacon?']],
  ['KERNELIUS', 'the Keeper', ['I’d rather the work', 'spoke for itself…']]
];
const SECTIONS = ['Intro', 'Recent work', 'About', 'Contact'];

export function hero({ width, height, small = false }) {
  const scale = small ? .74 : 1, cx = small ? 250 : 628, cy = small ? 276 : 196;
  const world = new World({ x: 0, y: 0 });
  island(world);
  let keyframes = '';
  const rows = world.rows((row, body) => `<g class="row" style="animation-delay:${r(.15 + row * .045)}s">${body}</g>`);

  // ——— the lighthouse
  const T = [9, 9, 12, 12], box = (...args) => world.box(...args);
  let tower = box(8, 8, 13, 13, 4, 5, 'white', 2) + box(...T, 5, 10, 'white') + box(...T, 10, 11, 'red') + box(...T, 11, 15, 'white', 1) + box(8.6, 8.6, 12.4, 12.4, 15, 15.5, 'red');
  for (const [z, side] of [[7, 0], [12.6, 0], [8.6, 1], [13.4, 1]]) tower += `<path class="pane" d="${world.face(side ? [[12, 10.2, z], [12, 10.8, z], [12, 10.8, z + 1.1], [12, 10.2, z + 1.1]] : [[10.2, 12, z], [10.8, 12, z], [10.8, 12, z + 1.1], [10.2, 12, z + 1.1]])}"/>`;
  tower += box(9.5, 9.5, 11.5, 11.5, 15.5, 17.5, 'white', 2).replace(/class="[^"]+"/g, 'fill="#ffe2a8" stroke="#ffe2a8"');
  const roof = box(8.4, 8.4, 12.6, 12.6, 17.5, 18, 'red') + `<path class="${world.shade('red', 'left', 1)}" d="${world.face([[8.4, 12.6, 18], [12.6, 12.6, 18], [10.5, 10.5, 21.5]])}"/><path class="${world.shade('red', 'right', 0)}" d="${world.face([[12.6, 8.4, 18], [12.6, 12.6, 18], [10.5, 10.5, 21.5]])}"/>`;
  const [lx, ly] = world.at(10.5, 10.5, 16.5).map(r);

  // ——— the shrine at the end of the bridge
  const [sx, sy] = world.at(10.5, 29.5, 4).map(r);
  const shrine = box(9, 28, 12, 31, 2, 4, 'white') + `<path d="M${sx - 17} ${sy}a17 17 0 0 1 34 0a17 9.6 0 0 1-34 0z" fill="url(#dome)"/><path class="pane" d="${world.face([[10.2, 31, 2], [10.9, 31, 2], [10.9, 31, 3.3], [10.2, 31, 3.3]])}"/>`;

  // ——— lamps and inhabitants
  let lamps = '';
  for (const [x, y] of [[5, 12], [12, 5], [16, 12], [13, 17], [6, 16], [17, 8], [9, 21], [12, 24]]) {
    const ground = world.get(x, y); if (!ground) continue;
    const [px, py] = world.at(x + .5, y + .5, ground.top).map(r);
    lamps += `<g transform="translate(${px} ${py})"><circle r="20" fill="url(#glow)" class="lamp" style="animation-delay:${-r(noise(x, y) * 5)}s"/><path d="M0 0v-8" stroke="#2b2824" stroke-width="1.6"/><circle cy="-9" r="2.2" fill="#ffe2a8"/></g>`;
  }
  const people = walks(world, 7).map(({ cells, level }, index) => {
    const [from, to] = [cells[0], cells.at(-1)].map(([x, y]) => world.at(x + .5, y + .5, level)), dx = r(to[0] - from[0]), dy = r(to[1] - from[1]), busy = [1, .55, .8, .4, 1, .65, .5][index];
    keyframes += `@keyframes walk${index}{0%,8%{transform:translate(0,0)}46%,58%{transform:translate(${dx}px,${dy}px)}96%,to{transform:translate(0,0)}}`;
    return `<g transform="translate(${from.map(r)})"><g style="animation:walk${index} ${r(cells.length * 2.1)}s ${-index * 3}s linear infinite"><circle cy="-5" r="${r(9 + busy * 9)}" fill="url(#glow)" opacity="${busy}"/><g class="step" style="animation-delay:${-index * .13}s"><path d="M-2.6 0v-6.4a2.6 2.6 0 0 1 5.2 0V0z" fill="#fff3dc"/><path d="M0 0v-9a2.6 2.6 0 0 1 2.6 2.6V0z" fill="#d9b98a"/><circle cy="-11" r="2.5" fill="#fff8ea"/></g></g></g>`;
  }).join('');

  // ——— weather
  const puffs = [1, 2, 3].map(kind => { let circles = ''; for (let i = 0; i < 9; i++) circles += `<circle cx="${r((i - 4) * 23 + noise(i, kind) * 18)}" cy="${r(noise(i, kind, 1) * 30 - 15 - 14 * Math.cos((i - 4) / 3))}" r="${r(22 + noise(i, kind, 2) * 24 - Math.abs(i - 4) * 2.6)}"/>`; return `<g id="cloud${kind}" fill="url(#puff)">${circles}</g>`; }).join('');
  const cloud = (kind, x, y, size, opacity, time) => `<g transform="translate(${r(x)} ${r(y)}) scale(${size})" opacity="${opacity}"><g class="drift" style="animation-duration:${time}s;animation-delay:${-r(noise(x, y) * time)}s"><use href="#cloud${kind}" xlink:href="#cloud${kind}"/></g></g>`;
  let behind = '', before = '';
  for (let i = 0; i < (small ? 7 : 13); i++) behind += cloud(1 + i % 3, width * noise(i, 1) * 1.1, height * (.34 + noise(i, 2) * .5), .9 + noise(i, 3) * .9, r(.3 + noise(i, 4) * .35), 34 + i * 3);
  const front = small ? [[60, 400, 1.1], [420, 380, 1.2], [250, 486, 1.5], [400, 500, 1.2], [90, 500, 1.3]] : [[300, 330, 1.1], [930, 350, 1.3], [1040, 440, 1.5], [760, 500, 1.6], [560, 540, 1.5], [180, 470, 1.4], [900, 560, 1.6], [330, 560, 1.4]];
  front.forEach(([x, y, size], i) => { before += cloud(1 + i % 3, x, y, size, .72, 28 + i * 4); });
  let stars = '', embers = '';
  for (let i = 0; i < (small ? 26 : 60); i++) stars += `<circle cx="${r(noise(i, 11) * width)}" cy="${r(noise(i, 12) ** 1.5 * height * .62)}" r="${r(.5 + noise(i, 13) * .8)}" fill="#dfe6ff" opacity="${r(.2 + noise(i, 14) * .5)}"${i % 3 ? '' : ` class="star" style="animation-delay:${-r(noise(i, 15) * 4)}s"`}/>`;
  for (let i = 0; i < (small ? 10 : 22); i++) embers += `<circle class="ember" cx="${r(noise(i, 21) * width)}" cy="${r(height * (.5 + noise(i, 22) * .5))}" r="${r(1 + noise(i, 23) * 1.5)}" fill="${i % 4 ? ACCENT : WARM}" style="animation-duration:${r(7 + noise(i, 24) * 8)}s;animation-delay:${-r(noise(i, 25) * 15)}s"/>`;

  // ——— the interface laid over it
  const pad = small ? 22 : 44, kicker = small ? 11 : 12.5, words = small ? 13 : 15;
  const pill = small ? { h: 40, mark: 100, w: 268, s: .68 } : { h: 50, mark: 128, w: 322, s: .86 }, top = small ? 22 : 36;
  const labels = SECTIONS.map((name, i) => `<g class="turn" style="animation-delay:${i * 4 - 16}s"${i ? ' opacity="0"' : ''}>${text(`0${i + 1}`, { font: 'mono', size: kicker, x: pad + pill.mark + 60, y: top + pill.h / 2 + 4.5, spacing: 1, fill: ACCENT })}${text(name, { size: words, x: pad + pill.mark + 86, y: top + pill.h / 2 + 5, fill: INK })}</g>`).join('');
  const dots = SECTIONS.map((_, i) => `<circle cx="${pad + pill.mark + 16 + i * 10}" cy="${top + pill.h / 2}" r="2" fill="#6d7280"/><circle class="turn" style="animation-delay:${i * 4 - 16}s"${i ? ' opacity="0"' : ''} cx="${pad + pill.mark + 16 + i * 10}" cy="${top + pill.h / 2}" r="3.2" fill="${ACCENT}"/>`).join('');
  const bar = `<rect x="${pad}" y="${top}" width="${pill.w}" height="${pill.h}" rx="${pill.h / 2}" fill="#14171f" fill-opacity=".72" stroke="#fff" stroke-opacity=".1"/><rect x="${pad}" y="${top}" width="${pill.mark}" height="${pill.h}" rx="${pill.h / 2}" fill="#060709" stroke="#fff" stroke-opacity=".08"/>${wordmark(pad + (pill.mark - 84 * pill.s) / 2, top + pill.h / 2 - 10 * pill.s, pill.s)}${dots}${labels}`;

  const bw = small ? 252 : 268, bx = small ? 206 : 770, by = small ? 76 : 148, bs = small ? 12 : 13;
  const bubbles = SAYS.map(([name, role, lines], i) => `<g class="say" style="animation-delay:${i * 6 - 18}s"${i ? ' opacity="0"' : ''}><rect x="${bx}" y="${by}" width="${bw}" height="96" rx="10" fill="#0b0d12" fill-opacity=".9" stroke="#fff" stroke-opacity=".12"/>${text(name, { font: 'mono', size: bs - 1, x: bx + 14, y: by + 22, spacing: 1.6, fill: INK })}${text(role, { font: 'mono', size: bs - 1.5, x: bx + 14, y: by + 39, fill: ACCENT })}<path d="M${bx + 14.5} ${by + 52}v32" stroke="${ACCENT}"/>${text(`“${lines[0]}`, { font: 'mono', size: bs, x: bx + 25, y: by + 64, fill: '#d9dce3' })}${text(`${lines[1]}”`, { font: 'mono', size: bs, x: bx + 25, y: by + 81, fill: '#d9dce3' })}</g>`).join('');

  const foot = height - (small ? 92 : 100), role = 'SOFTWARE ENGINEER';
  const caption = `<path d="M${pad + .5} ${foot}v${small ? 64 : 66}" stroke="${ACCENT}" stroke-opacity=".6"/>${text('01', { font: 'mono', size: kicker, x: pad + 14, y: foot + 11, spacing: 2, fill: ACCENT })}${text(role, { font: 'mono', size: kicker, x: pad + 14 + widthOf('01 ', 'mono', kicker, 2), y: foot + 11, spacing: 2.8, fill: '#f6cfc8' })}${text('Krzysztof Kaim, Kraków', { font: 'bold', size: small ? 19 : 22, x: pad + 14, y: foot + 37, fill: INK })}${text('This world grows from my work.', { font: 'mono', size: words - 1.5, x: pad + 14, y: foot + 60, fill: '#b7bcc8' })}`;
  const rx = width - pad, site = 'kaim.dev', sw = widthOf(site, 'mono', words, 0) + 44;
  const open = `<rect x="${r(rx - sw)}" y="${height - 74 + (small ? 10 : 0)}" width="${r(sw)}" height="34" rx="17" fill="#0b0c10" fill-opacity=".8" stroke="#fff" stroke-opacity=".16"/>${text(site, { font: 'mono', size: words, x: rx - sw + 15, y: height - 52 + (small ? 10 : 0), fill: INK })}<path d="M${r(rx - 22)} ${height - 52 + (small ? 10 : 0)}l8 -8m-6 0h6v6" fill="none" stroke="${ACCENT}" stroke-width="1.4"/>`;
  const railTop = 150, railStep = 72, rail = small ? '' : `<path d="M${rx - 8} ${railTop}v${railStep * 3}" stroke="#fff" stroke-opacity=".2"/>${SECTIONS.map((_, i) => `<path d="M${rx - 8} ${railTop + i * railStep - 4}l4 4-4 4-4-4z" fill="#0b0d12" stroke="#8a90a0"/>`).join('')}<g transform="translate(${rx - 8} ${railTop})"><g class="rail"><circle r="18" fill="url(#ember)"/><path d="M0-9 7.8-4.5 0 0-7.8-4.5z" fill="#ff8a72"/><path d="M-7.8-4.5 0 0v9l-7.8-4.5z" fill="${ACCENT}"/><path d="M7.8-4.5 0 0v9l7.8-4.5z" fill="#a82c1d"/></g></g>`;

  const name = small ? text('KAIM', { font: 'bold', size: 210, x: 14, y: 330, spacing: -10, fill: 'url(#name)' }) : text('KAIM', { font: 'bold', size: 420, x: 92, y: 420, spacing: -18, fill: 'url(#name)' });
  const radius = small ? 22 : 28;
  return svg({
    width, height, title: 'Krzysztof Kaim, software engineer in Kraków. A small night world of cubes with a lighthouse, clouds and walking inhabitants.',
    style: `${world.css()}.pane{fill:#ffcf7d;animation:pane 7s ease-in-out infinite}.row{animation:land 1s cubic-bezier(.16,1,.3,1) both}.rise{animation:land 1.1s 1.7s cubic-bezier(.16,1,.3,1) both}.live{animation:show 1.2s 2.5s both}.ui{animation:show 1s .5s both}.float{animation:float 9s ease-in-out infinite alternate}.sweep{animation:sweep 11s linear infinite}.flare{animation:flare 5.5s linear infinite}.lamp,.star{animation:lamp 4s ease-in-out infinite alternate}.step{animation:step .42s ease-in-out infinite alternate}.drift{animation:drift 40s ease-in-out infinite alternate}.ember{animation:ember 10s linear infinite}.turn{animation:turn 16s infinite}.say{animation:say 18s infinite}.rail{animation:rail 16s cubic-bezier(.7,0,.2,1) infinite}`
      + `@keyframes land{from{opacity:0;transform:translateY(-54px)}}@keyframes show{from{opacity:0}}@keyframes float{from{transform:translateY(-3px)}to{transform:translateY(5px)}}@keyframes sweep{0%{transform:scaleX(1)}12.5%{transform:scaleX(.92)}25%{transform:scaleX(.38)}37.5%{transform:scaleX(-.38)}50%{transform:scaleX(-1)}62.5%{transform:scaleX(-.92)}75%{transform:scaleX(-.38)}87.5%{transform:scaleX(.38)}to{transform:scaleX(1)}}@keyframes flare{0%,to{opacity:.6;transform:scale(.9)}58%{opacity:1;transform:scale(1.5)}}@keyframes lamp{from{opacity:.55}}@keyframes pane{50%{fill:#ffb45e}}@keyframes step{to{transform:translateY(-1.3px)}}@keyframes drift{from{transform:translateX(-34px)}to{transform:translateX(34px)}}@keyframes ember{0%{opacity:0;transform:translate(0,0)}15%{opacity:.9}70%{opacity:.6}to{opacity:0;transform:translate(26px,-190px)}}@keyframes turn{0%{opacity:0}2%,24%{opacity:1}26%,to{opacity:0}}@keyframes say{0%{opacity:0;transform:translateY(6px)}3%,31%{opacity:1;transform:translateY(0)}34%,to{opacity:0;transform:translateY(-4px)}}@keyframes rail{0%,23%{transform:translateY(0)}27%,48%{transform:translateY(${railStep}px)}52%,73%{transform:translateY(${railStep * 2}px)}77%,96%{transform:translateY(${railStep * 3}px)}to{transform:translateY(0)}}${keyframes}`,
    body: `<defs><clipPath id="frame"><rect width="${width}" height="${height}" rx="${radius}"/></clipPath><linearGradient id="sky" x1="0" y1="0" x2=".25" y2="1"><stop stop-color="#0b1020"/><stop offset=".5" stop-color="#0c0e16"/><stop offset="1" stop-color="#050406"/></linearGradient><radialGradient id="haze" cx=".74" cy=".02" r=".75"><stop stop-color="#2c3f5c" stop-opacity=".85"/><stop offset=".6" stop-color="#1a2336" stop-opacity=".35"/><stop offset="1" stop-color="#0b1020" stop-opacity="0"/></radialGradient><radialGradient id="warm" cx=".2" cy="1.05" r=".6"><stop stop-color="#8c2a1c" stop-opacity=".42"/><stop offset="1" stop-color="#8c2a1c" stop-opacity="0"/></radialGradient><radialGradient id="puff"><stop stop-color="#6b6a84" stop-opacity=".62"/><stop offset=".55" stop-color="#4b4c63" stop-opacity=".4"/><stop offset="1" stop-color="#34364a" stop-opacity="0"/></radialGradient><radialGradient id="glow"><stop stop-color="#ffd08a" stop-opacity=".75"/><stop offset=".4" stop-color="#ffb35c" stop-opacity=".25"/><stop offset="1" stop-color="#ff9a3c" stop-opacity="0"/></radialGradient><radialGradient id="ember"><stop stop-color="${ACCENT}" stop-opacity=".5"/><stop offset="1" stop-color="${ACCENT}" stop-opacity="0"/></radialGradient><linearGradient id="beam"><stop stop-color="#ffe7b8" stop-opacity=".62"/><stop offset=".35" stop-color="#ffd08a" stop-opacity=".2"/><stop offset="1" stop-color="#ffb35c" stop-opacity="0"/></linearGradient><linearGradient id="dome" x1=".1" y1="0" x2=".9" y2="1"><stop stop-color="#ff7a60"/><stop offset=".5" stop-color="#d93a27"/><stop offset="1" stop-color="#6e170f"/></linearGradient><linearGradient id="name" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ff8b78" stop-opacity=".1"/><stop offset=".9" stop-color="#ff5a45" stop-opacity="0"/></linearGradient><linearGradient id="foot" x1="0" y1="0" x2="0" y2="1"><stop offset=".62" stop-color="#030305" stop-opacity="0"/><stop offset="1" stop-color="#030305" stop-opacity=".88"/></linearGradient>${puffs}</defs>`
      + `<g clip-path="url(#frame)"><rect width="${width}" height="${height}" fill="url(#sky)"/><rect width="${width}" height="${height}" fill="url(#haze)"/><rect width="${width}" height="${height}" fill="url(#warm)"/>${stars}${name}${behind}`
      + `<g transform="translate(${cx} ${cy}) scale(${scale})"><g class="float"><g class="live"><g transform="translate(${lx} ${ly})"><g class="sweep"><path d="M0-5 560-74V92L0 6z" fill="url(#beam)"/></g></g></g>${rows}${lamps}<g class="rise">${shrine}${tower}${roof}</g><g class="live"><g transform="translate(${lx} ${ly})"><circle class="flare" r="46" fill="url(#glow)"/></g>${people}</g></g></g>`
      + `${before}${embers}<rect width="${width}" height="${height}" fill="url(#foot)"/><g class="ui">${bar}${bubbles}${rail}${caption}${open}</g></g><rect x=".5" y=".5" width="${width - 1}" height="${height - 1}" rx="${radius - .5}" fill="none" stroke="#fff" stroke-opacity=".1"/>`
  });
}
