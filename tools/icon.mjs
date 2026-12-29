// The tab icon, from the same pen: the straw hat as SVG paths.
import fs from 'fs'; import { ops } from '../src/hats.js'; import HATS from '../src/hats.js'; import { svg } from '../src/pen.js';
const col = { ink: '#141414', paper: '#ffffff', shine: '#ffffff', black: '#141414', gold: '#f6c437', red: '#e0362c', blue: '#2f6fd6', green: '#4fae52', felt: HATS.selling.felt };
fs.writeFileSync(new URL('../src/icon.svg', import.meta.url), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-124 -150 248 248"><rect x="-124" y="-150" width="248" height="248" rx="52" fill="#ffd166"/>${svg(ops('selling'), col)}</svg>`);
