/** The links at the foot: pills like those on the cards. One small cube visits them in turn, as it does the sections of kaim.dev. */
import { ACCENT, r, svg, text, widthOf } from './draw.mjs';

export const PILLS = [
  { name: 'email', label: 'krzysztof@kaim.dev' },
  { name: 'linkedin', label: 'LinkedIn' },
  { name: 'cv', label: 'CV' },
  { name: 'polski', label: 'Po polsku' },
  { name: 'source', label: 'How it is drawn' }
];
const HEIGHT = 44, TURN = 3;

export function pill({ label }, index) {
  const width = Math.ceil(widthOf(label, 'mono', 14) + 74), time = PILLS.length * TURN, part = 100 / PILLS.length, delay = (index - PILLS.length) * TURN;
  return svg({
    width, height: HEIGHT, title: label,
    style: `.on{animation:on ${time}s ${delay}s infinite}.cube{animation:cube ${time}s ${delay}s infinite}`
      + `@keyframes on{0%{opacity:0}${r(part * .18)}%,${r(part * .86)}%{opacity:1}${r(part)}%,to{opacity:0}}`
      + `@keyframes cube{0%{opacity:0;transform:translateY(-12px);animation-timing-function:cubic-bezier(.16,1,.3,1)}${r(part * .22)}%,${r(part * .84)}%{opacity:1;transform:none}${r(part)}%,to{opacity:0;transform:translateY(9px)}}`,
    body: `<defs><linearGradient id="glass" x1="0" y1="0" x2=".6" y2="1"><stop stop-color="#171b25"/><stop offset="1" stop-color="#0a0c11"/></linearGradient><radialGradient id="ember"><stop stop-color="${ACCENT}" stop-opacity=".5"/><stop offset="1" stop-color="${ACCENT}" stop-opacity="0"/></radialGradient><clipPath id="edge"><rect width="${width}" height="${HEIGHT}" rx="${HEIGHT / 2}"/></clipPath></defs>`
      + `<rect x=".5" y=".5" width="${width - 1}" height="${HEIGHT - 1}" rx="${HEIGHT / 2 - .5}" fill="url(#glass)" stroke="#fff" stroke-opacity=".16"/><g class="on" opacity="0"><g clip-path="url(#edge)"><circle cx="24" cy="22" r="44" fill="url(#ember)"/></g><rect x=".5" y=".5" width="${width - 1}" height="${HEIGHT - 1}" rx="${HEIGHT / 2 - .5}" fill="none" stroke="${ACCENT}" stroke-opacity=".7"/></g>`
      + `<path d="M24 18l4 4-4 4-4-4z" fill="#0b0d12" stroke="#8a90a0"/><g class="cube" opacity="0"><g transform="translate(24 22)"><path d="M0-8 7-4 0 0-7-4z" fill="#ff8a72"/><path d="M-7-4 0 0v8l-7-4z" fill="${ACCENT}"/><path d="M7-4 0 0v8l7-4z" fill="#a82c1d"/></g></g>`
      + `${text(label, { font: 'mono', size: 14, x: 40, y: 26.8, fill: '#e6e8ee' })}<path d="M${width - 26} 26l8 -8m-6 0h6v6" fill="none" stroke="${ACCENT}" stroke-width="1.4"/>`
  });
}
