/* The stage: one person, a pile of hats, and a little gravity.
   Each hat leans on the one below it, so a nudge travels up the pile. */
import HATS, { ops, person } from './hats.js?v=fe7f6b6e';
import { paint, Pen } from './pen.js?v=fe7f6b6e';

export const calm = matchMedia('(prefers-reduced-motion: reduce)');
const LIGHT = { ink: '#141414', paper: '#ffffff', skin: '#ffffff', coat: '#ffffff', shade: '#e9e5dd', gold: '#f6c437', red: '#e0362c', blue: '#2f6fd6', green: '#4fae52', black: '#141414', shine: '#ffffff' };
const DARK_PAPER = { ...LIGHT, paper: '#faf6ee', skin: '#faf6ee', coat: '#f2ede3', shade: '#ddd6c8', shine: '#ffffff' };
export const isDark = () => (document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')) === 'dark';
/** On a coloured band the ink is always black, day and night. On dark paper, warm paper-cut ink keeps shadows true. */
export const palette = (id, onColour) => ({ ...(onColour || !isDark() ? LIGHT : DARK_PAPER), felt: HATS[id]?.felt, deep: HATS[id]?.deep });
const rimOf = onColour => !onColour && isDark() ? '#e8e2d6' : '';

/** How far a hat reaches above the head: some have a sprout or an aerial on top. */
const reach = id => id === 'future' ? 140 : id === 'growth' ? 118 : id === 'marketing' || id === 'security' ? 112 : 28 - HATS[id].top;
const fit = (cv, w, h) => {
  const d = Math.min(2, devicePixelRatio || 1);
  if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
  return d;
};

/** A hat on its own, sized by its box so it reads clearly from 48px to 400px. */
export function hat(cv, live = 0) {
  const id = cv.dataset.hat, w = cv.clientWidth, h = cv.clientHeight; if (!w || !HATS[id]) return;
  const d = fit(cv, w, h), x = cv.getContext('2d'), onCol = cv.dataset.on === 'colour';
  const low = id === 'self' ? 54 : 26;
  const tall = reach(id);
  const spanW = Math.max(220, HATS[id].wide * 2 + 24), spanH = Math.max(132, tall + low + 12);
  const s = Math.min(w / spanW, h / spanH);
  x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cv.width, cv.height);
  x.setTransform(d * s, 0, 0, d * s, d * w / 2, d * (h / 2 + s * (tall - low) / 2));
  paint(x, ops(id), palette(id, onCol), { live, rim: rimOf(onCol) });
}

/** The card that lives under the hat on the Kept page. */
let slip; const note = () => slip ||= (() => { const p = new Pen('kept'); p.shape([[-40, -112], [42, -115], [44, -8], [-41, -5]], 3, 'gold', { curved: false }); [-72, -54, -36].forEach((y, i) => p.line([[-27, y], [i > 1 ? 2 : 29, y - 1]], 3)); return p.ops; })();

export class Stage {
  constructor(cv, { ids, onColour = false, label, onPick, room = 1, flip = false, card = false, look = 0 }) {
    Object.assign(this, { cv, ids, onColour, label, onPick, room, flip, card });
    this.x = cv.getContext('2d');
    this.h = ids.map((id, i) => ({ id, a: 0, v: 0, gap: card ? 74 : 0, gv: 0, y: calm.matches ? 0 : -(140 + i * 22), on: calm.matches, tip: 0, tv: 0 }));
    this.look = [look, 0]; this.eye = [look, 0]; this.mouse = null; this.hot = -1; this.auto = -1; this.t0 = performance.now(); this.blink = 2.4;
    this.resize = this.resize.bind(this); this.frame = this.frame.bind(this);
    this.ro = new ResizeObserver(this.resize); this.ro.observe(cv);
    this.io = new IntersectionObserver(([e]) => { this.seen = e.isIntersecting; if (this.seen) this.wake(); }); this.io.observe(cv);
    cv.addEventListener('pointermove', e => this.move(e)); cv.addEventListener('pointerleave', () => { this.mouse = null; this.set(-1); });
    cv.addEventListener('pointerdown', e => { this.down = [e.clientX, e.clientY]; this.move(e); });
    cv.addEventListener('click', e => { this.move(e); if (this.hot >= 0) this.pick(this.hot, e); });
    this.far = e => { if (!this.base) return; const r = cv.getBoundingClientRect(); this.look = [Math.max(-1, Math.min(1, (e.clientX - r.left - r.width * .5) / 420)), Math.max(-1, Math.min(1, (e.clientY - r.top - this.base[1]) / 420))]; this.wake(); };
    addEventListener('pointermove', this.far, { passive: true });
    this.onCalm = () => {
      if (calm.matches) {
        this.run = false;
        this.h.forEach(o => { o.y = 0; o.on = true; o.a = 0; o.v = 0; o.gap = this.card ? 74 : 0; o.gv = 0; o.tip = 0; o.tv = 0; });
        this.draw(0);
      } else this.wake();
    };
    calm.addEventListener?.('change', this.onCalm);
  }
  stop() { this.dead = true; this.ro.disconnect(); this.io.disconnect(); removeEventListener('pointermove', this.far); calm.removeEventListener?.('change', this.onCalm); }
  resize() {
    const w = this.cv.clientWidth, h = this.cv.clientHeight; if (!w || !h) return;
    this.w = w; this.H = h; this.d = fit(this.cv, w, h);
    let tall = 0; this.ids.forEach((id, i) => tall += i === this.ids.length - 1 ? Math.max(reach(id) - 16, -HATS[id].top - 8) : -HATS[id].top - 8); if (this.card) tall += 78;
    this.s = Math.min((h - 12) / (tall + 56 + 176 * this.room), w / (this.ids.length > 1 ? 280 : 272), this.ids.length > 1 ? 1.28 : 2.35);
    this.base = [w / 2, h - 174 * this.room * this.s];
    this.sprites(); this.wake(); if (calm.matches) this.draw(0);
  }
  /** Each hat is inked three times, a hair differently. Turning between them slowly is what keeps the drawing alive. */
  sprites() {
    const k = this.s * this.d, W = 280, T = 166, B = 64, rim = rimOf(this.onColour);
    this.box = [W, T, B];
    const make = (list, col, live, w, t, b) => { const c = document.createElement('canvas'); c.width = Math.ceil(w * k); c.height = Math.ceil((t + b) * k); const x = c.getContext('2d'); x.setTransform(k, 0, 0, k, w * k / 2, t * k); paint(x, list, col, { live, rim }); return c; };
    this.sp = this.ids.map(id => [0, .55, 1.1].map(l => make(ops(id), palette(id, this.onColour), l, W, T, B)));
    this.me = [0, .5, 1].map(l => make(person(), palette(this.ids[0], this.onColour), l, 336, 40, 266));
  }
  repaint() { if (this.s) { this.sprites(); this.wake(); if (calm.matches) this.draw(0); } }
  wake() { if (!this.run && !this.dead && this.seen !== false && !calm.matches) { this.run = true; this.last = performance.now(); requestAnimationFrame(this.frame); } }
  at(e) { const r = this.cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  move(e) {
    const p = this.at(e); if (this.mouse) this.push = (this.push || 0) + (p[0] - this.mouse[0]) * .00042;
    this.mouse = p; let hit = -1;
    for (let i = this.ids.length - 1; i >= 0 && hit < 0; i--) {
      const q = this.pos?.[i]; if (!q) continue;
      const dx = (p[0] - q[0] + q[3]) / this.s, dy = (p[1] - q[1] + q[4]) / this.s, c = Math.cos(-q[2]), s = Math.sin(-q[2]), x = dx * c - dy * s, y = dx * s + dy * c, H = HATS[this.ids[i]];
      if (y < 16 && y > H.top - 14 && Math.abs(x) < (y > -14 ? H.wide : Math.min(H.wide, 64))) hit = i;
    }
    this.set(hit); if (calm.matches) this.draw(0); else this.wake();
  }
  set(i) { if (this.hot === i) return; this.hot = i; this.cv.style.cursor = i >= 0 ? 'pointer' : ''; this.quiet = performance.now(); this.auto = -1; if (i >= 0) this.h[i].v += (Math.random() - .5) * .5; }
  pick(i, e) { const o = this.h[i]; o.tv -= 9; o.gv += 340; this.wake(); this.onPick?.(this.ids[i], e); }
  frame(now) {
    if (this.dead) return; const dt = Math.min(.032, (now - this.last) / 1000); this.last = now;
    if (!document.hidden && this.seen !== false) { this.step(dt, now); this.draw(now); requestAnimationFrame(this.frame); } else this.run = false;
  }
  step(dt, now) {
    const t = (now - this.t0) / 1000, many = this.ids.length > 1, push = this.push || 0; this.push = 0;
    // when nobody is touching the pile, it introduces its hats one at a time
    if (many && this.label && this.hot < 0 && t > 2.4 && now - (this.quiet || 0) > 2400) { const n = this.ids.length, i = Math.floor((t - 2.4) / 2.3) % n; if (i !== this.auto) { this.auto = i; this.h[i].v += (i % 2 ? .22 : -.22); } }
    const show = this.hot >= 0 ? this.hot : this.auto; let lean = Math.sin(t * .7) * .012;
    this.h.forEach((o, i) => {
      if (!o.on) {
        const f = t - i * .018;
        if (f > 0) {
          o.y = -(140 + i * 22) + 6000 * f * f;
          if (o.y >= 0) { o.y = 0; o.on = true; o.v += (i % 2 ? 1 : -1) * (.42 + i * .024); for (let k = 0; k < i; k++) this.h[k].v += (k % 2 ? -.08 : .08); }
        }
      }
      const want = lean * .82 + Math.sin(t * .9 + i * .8) * .012 + (many ? Math.sin(i * 1.9) * .035 : .0);
      o.v += ((want - o.a) * 70 - o.v * 6.5) * dt + push * (.4 + i * .11); o.a += o.v * dt; lean = o.a;
      const g = this.card ? 74 + Math.sin(t * 1.3) * 8 : i === show && many ? 22 : 0; o.gv += ((g - o.gap) * 220 - o.gv * 20) * dt; o.gap += o.gv * dt;
      o.tv += (-o.tip * 120 - o.tv * 9) * dt; o.tip += o.tv * dt;
    });
    this.eye[0] += (this.look[0] - this.eye[0]) * Math.min(1, dt * 9);
    const up = many && show >= 0 && !this.mouse ? -1 : this.look[1]; this.eye[1] += (up - this.eye[1]) * Math.min(1, dt * 9);
    this.blink -= dt; if (this.blink < -.12) this.blink = 2.2 + Math.random() * 3.4;
  }
  draw(now) {
    const { x, s, d } = this; if (!this.sp) return; const beat = calm.matches ? 0 : Math.floor(now / 340);
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, this.cv.width, this.cv.height);
    const [bx, by] = this.base, k = d * s;
    const put = (im, px, py, a, w, t) => { x.setTransform(Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a), px * d, py * d); x.drawImage(im, -w * k / 2, -t * k); };
    if (this.flip) { x.setTransform(-1, 0, 0, 1, bx * d, by * d); x.drawImage(this.me[beat % 3], -168 * k, -40 * k); } else put(this.me[beat % 3], bx, by, 0, 336, 40);
    // Expressive eyes (with upper-left specular catchlight) and eyebrows
    const col = palette(this.ids[0], this.onColour), ex = this.eye[0] * 4.8, ey = this.eye[1] * 3.8;
    const show = this.hot >= 0 ? this.hot : this.auto, lift = (this.ids.length > 1 && show >= 0) || this.eye[1] < -.25 ? 2.1 : 0;
    x.setTransform(k, 0, 0, k, bx * d, by * d);
    const qs = this.flip ? [-17, 19] : [-19, 17];
    qs.forEach((q, idx) => {
      // Eyebrow — subtle curiosity lift
      const by0 = 8.5 + ey * .45 - lift - (idx === 1 ? .9 : 0);
      x.strokeStyle = col.ink; x.lineWidth = 3; x.lineCap = 'round';
      x.beginPath(); x.moveTo(q - 7.5, by0 + .8); x.quadraticCurveTo(q, by0 - 3, q + 7.5, by0 + .4); x.stroke();
      // Eye or happy closed-lid blink
      if (this.blink < 0) {
        x.lineWidth = 2.6;
        x.beginPath(); x.moveTo(q - 5.5, 20.5); x.quadraticCurveTo(q, 23.5, q + 5.5, 20.5); x.stroke();
      } else {
        x.fillStyle = col.ink;
        x.beginPath(); x.ellipse(q + ex, 20 + ey, 4.5, 5.4, 0, 0, Math.PI * 2); x.fill();
        x.fillStyle = col.shine;
        x.beginPath(); x.arc(q + ex - 1.5, 18.2 + ey, 1.45, 0, Math.PI * 2); x.fill();
      }
    });
    let px = bx, py = by - 13 * s; this.pos = []; let gx = 0, gy = 0;
    if (this.card) { x.setTransform(k, 0, 0, k, bx * d, by * d); x.rotate(-.09 + this.h[0].a * .5); paint(x, note(), col, { live: beat % 3 * .5 }); }
    this.h.forEach((o, i) => {
      const a = o.a, g = o.gap * s, ox = Math.sin(a) * g, oy = -Math.cos(a) * g; px += ox; py += oy; if (!this.card) { gx += ox; gy += oy; }
      const y = py + o.y * s; this.pos[i] = [px, y, a, gx, gy];
      if (o.on || o.y > -this.H / s - 200) put(this.sp[i][(beat + i) % 3], px, y, a + o.tip * .12, this.box[0], this.box[1]);
      const up = (-HATS[o.id].top - (this.ids.length > 1 ? 8 : 0)) * s; px += Math.sin(a) * up; py -= Math.cos(a) * up;
    });
    this.label?.(show < 0 || !this.h[show].on ? null : { id: this.ids[show], x: this.pos[show][0], y: this.pos[show][1] + (HATS[this.ids[show]].top * .4) * s, half: 124 * s });
  }
}

/** Every episode as one stroke of the pen: across is the time of year, tall is how much it taught. */
export function strip(cv, eps, year, hot, jobs) {
  const w = cv.clientWidth, h = cv.clientHeight; if (!w) return []; const d = fit(cv, w, h), x = cv.getContext('2d');
  x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cv.width, cv.height); x.setTransform(d, 0, 0, d, 0, 0);
  const p = new Pen('strip' + year), ink = isDark() ? '#f4f0e6' : '#141414', out = [];
  const list = eps.map((e, i) => ({ e, i })).filter(o => o.e.d.startsWith(year)).reverse(), lead = Math.max(2.2, Math.min(7, w / 150));
  const xs = list.map(({ e }) => { const a = new Date(e.d + 'T00:00:00Z'), b = Date.UTC(+year, 0, 1); return 4 + (a - b) / 864e5 / 366 * (w - 8); });
  for (let k = 1; k < xs.length; k++) if (xs[k] - xs[k - 1] < lead * 1.15) xs[k] = xs[k - 1] + lead * 1.15;
  const over = xs[xs.length - 1] - (w - 4); if (over > 0) xs.forEach((v, k) => xs[k] = v - over * k / (xs.length - 1));
  list.forEach(({ e, i }, k) => { const t = (.12 + .88 * Math.min(1, Math.max(0, e.n - 5) / 13)) * (h - 8), on = i === hot; p.line([[xs[k], h - 2], [xs[k] + (p.r() - .5) * 1.6, h - 2 - t / 2], [xs[k], h - 2 - t]], on ? lead * 1.7 : lead, on ? ink : HATS[e.j[0]].felt, { t0: .9, t1: .3, wob: .4 }); out.push([xs[k], i]); });
  p.line([[0, h - 1], [w / 2, h - 1.6], [w, h - 1]], 1.6, ink, { wob: .3 });
  paint(x, p.ops, {}); return out;
}
