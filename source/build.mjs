/** Draws every picture of the profile: node source/build.mjs */
import { writeFileSync } from 'node:fs';
import { CARDS, card } from './cards.mjs';
import { hero } from './hero.mjs';
import { PILLS, pill } from './pills.mjs';

const write = (name, code) => { writeFileSync(new URL(`../assets/${name}.svg`, import.meta.url), code); console.log(name, `${(code.length / 1024).toFixed(0)} KB`); };
write('hero', hero({ width: 1200, height: 620 }));
write('hero-small', hero({ width: 480, height: 620, small: true }));
for (const each of CARDS) write(each.name, card(each));
PILLS.forEach((each, index) => write(`link-${each.name}`, pill(each, index)));
