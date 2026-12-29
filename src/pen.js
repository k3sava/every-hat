/* The pen. Every picture on this site is drawn by this file, line by line, in the reader's browser.
   A stroke is a ribbon that swells and tapers like a dip pen. Nothing is an image. */
const TAU = Math.PI * 2;
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

export function rng(seed) {
  let h = 2166136261;
  for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h |= 0; h = h + 0x6D2B79F5 | 0;
    let t = Math.imul(h ^ h >>> 15, 1 | h);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

/** A smooth line through points (Catmull-Rom), sampled every few units. */
export function smooth(p, closed = false, step = 3) {
  const n = p.length, out = [];
  if (n < 3 && !closed) {
    const [a, b] = [p[0], p[n - 1]], k = Math.max(2, Math.round(dist(a, b) / step));
    for (let i = 0; i <= k; i++) out.push([a[0] + (b[0] - a[0]) * i / k, a[1] + (b[1] - a[1]) * i / k]);
    return out;
  }
  const segs = closed ? n : n - 1;
  for (let i = 0; i < segs; i++) {
    const p0 = closed || i > 0 ? p[(i - 1 + n) % n] : p[0], p1 = p[i], p2 = p[(i + 1) % n];
    const p3 = closed || i + 2 < n ? p[(i + 2) % n] : p[n - 1];
    const k = Math.max(2, Math.round(dist(p1, p2) / step));
    for (let j = 0; j < k; j++) {
      const t = j / k, f = c => .5 * (2 * p1[c] + (p2[c] - p0[c]) * t + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * t * t + (3 * p1[c] - p0[c] - 3 * p2[c] + p3[c]) * t * t * t);
      out.push([f(0), f(1)]);
    }
  }
  out.push(closed ? out[0] : p[n - 1]);
  return out;
}

/** Points of an ellipse or an arc, in degrees. */
export function ell(cx, cy, rx, ry = rx, rot = 0, a0 = 0, a1 = 360) {
  const full = Math.abs(a1 - a0) >= 360, n = Math.max(8, Math.round(Math.abs(a1 - a0) / 28) + 1);
  const c = Math.cos(rot * TAU / 360), s = Math.sin(rot * TAU / 360), out = [];
  for (let i = 0; i < (full ? n : n + 1); i++) {
    const a = (a0 + (a1 - a0) * i / n) * TAU / 360, x = rx * Math.cos(a), y = ry * Math.sin(a);
    out.push([cx + x * c - y * s, cy + x * s + y * c]);
  }
  return out;
}

const inside = (s, x, y) => {
  let hit = false;
  for (let i = 0, j = s.length - 1; i < s.length; j = i++)
    if ((s[i][1] > y) !== (s[j][1] > y) && x < s[i][0] + (y - s[i][1]) * (s[j][0] - s[i][0]) / (s[j][1] - s[i][1])) hit = !hit;
  return hit;
};

export class Pen {
  constructor(seed) { this.r = rng(seed); this.ops = []; }
  _ribbon(s, w, c, t0, t1, wob) {
    if (s.length < 2) return this;
    const L = [0];
    for (let i = 1; i < s.length; i++) L.push(L[i - 1] + dist(s[i - 1], s[i]));
    this.ops.push({ s, L, w, c, t0, t1, wob, a: this.r() * 7, b: this.r() * 7 });
    return this;
  }
  /** One tapered stroke through points. */
  line(pts, w = 3, c = 'ink', { t0 = .42, t1 = .3, wob = .52, curve = true } = {}) {
    const s = curve ? smooth(pts) : pts.slice(1).flatMap((b, i) => smooth([pts[i], b]));
    return this._ribbon(s, w, c, t0, t1, wob);
  }
  /** A straight-sided outline, one stroke to a side. */
  poly(pts, w = 3, c = 'ink', close = true) {
    const q = close ? [...pts, pts[0]] : pts;
    for (let i = 1; i < q.length; i++) this._ribbon(smooth([q[i - 1], q[i]]), w, c, .86, .8, .4);
    return this;
  }
  fill(pts, c = 'paper', curved = true) { this.ops.push({ f: curved ? smooth(pts, true) : pts, c }); return this; }
  /** A closed form: colour first, then a confident inked edge with no pinched seam. */
  shape(pts, w = 3.2, fill = 'paper', { curved = true, c = 'ink', wob = .42 } = {}) {
    if (fill) this.fill(pts, fill, curved);
    if (!curved) return this.poly(pts, w, c);
    const s = smooth(pts, true), ring = s.slice(0, -1), n = ring.length;
    if (n < 3) return this;
    const k = Math.floor(this.r() * n), out = [];
    for (let i = 0; i <= n + 2; i++) out.push(ring[(k + i) % n]);
    return this._ribbon(out, w, c, .88, .82, wob);
  }
  dot(x, y, r, c = 'ink') { return this.fill(ell(x, y, r, r * (.92 + .16 * this.r())), c); }
  /** Parallel strokes that stay inside a form: shade. */
  hatch(pts, angle = 60, gap = 6.5, w = 1.35, c = 'ink', { curved = true, inset = 1.4 } = {}) {
    const s = curved ? smooth(pts, true) : pts, a = angle * TAU / 360, ca = Math.cos(a), sa = Math.sin(a);
    const q = s.map(([x, y]) => [x * ca + y * sa, -x * sa + y * ca]), ys = q.map(p => p[1]);
    const back = (x, y) => [x * ca - y * sa, x * sa + y * ca], hi = Math.max(...ys);
    for (let y = Math.min(...ys) + gap * .6; y < hi; y += gap * (.88 + .24 * this.r())) {
      const xs = [];
      q.forEach((p, i) => { const r = q[(i + 1) % q.length]; if ((p[1] > y) !== (r[1] > y)) xs.push(p[0] + (y - p[1]) * (r[0] - p[0]) / (r[1] - p[1])); });
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const u = xs[i] + inset + this.r() * 1.2, v = xs[i + 1] - inset - this.r() * 2;
        if (v - u > 3.5) this._ribbon(smooth([back(u, y), back((u + v) / 2, y + (this.r() - .5) * 1.2), back(v, y)]), w, c, .35, .2, .18);
      }
    }
    return this;
  }
  stipple(pts, n, r = 1.2, c = 'ink', { curved = true } = {}) {
    const s = curved ? smooth(pts, true) : pts, xs = s.map(p => p[0]), ys = s.map(p => p[1]);
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    for (let got = 0, tries = 0; got < n && tries < n * 30; tries++) {
      const x = x0 + (x1 - x0) * this.r(), y = y0 + (y1 - y0) * this.r();
      if (inside(s, x, y)) { this.dot(x, y, r * (.6 + .7 * this.r()), c); got++; }
    }
    return this;
  }
}

/** The outline of one stroke. `live` nudges the wobble, which is what makes a drawing breathe. `t` draws only its first part. */
function ribbon(o, live = 0, t = 1) {
  const { s, L, w, wob, t0, t1 } = o, T = L[L.length - 1] || 1, left = [], right = [];
  for (let i = 0; i < s.length; i++) {
    if (L[i] > T * t) break;
    const a = s[Math.max(0, i - 1)], b = s[Math.min(s.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
    const nx = -dy / d, ny = dx / d, u = L[i];
    const end = Math.min(1, t0 + (1 - t0) * Math.min(1, u / (T * .2 + 1e-6)), t1 + (1 - t1) * Math.min(1, (T - u) / (T * .26 + 1e-6)));
    const h = w / 2 * end * (1 + .14 * Math.sin(u / 25 + o.a + live)), j = wob * (1 + (live ? .45 : 0)) * Math.sin(u / 33 + o.b + live * 1.7) * Math.sin(Math.PI * u / T);
    left.push([s[i][0] + nx * (h + j), s[i][1] + ny * (h + j)]);
    right.push([s[i][0] - nx * (h - j), s[i][1] - ny * (h - j)]);
  }
  return left.concat(right.reverse());
}

const colOf = (col, c) => col[c] || (c === 'shade' ? '#e9e5dd' : c);

/** Paint a drawing on a canvas. `rim` draws a crisp paper-cut outer edge behind dark-mode drawings. */
export function paint(ctx, ops, col, { live = 0, t = 1, rim = '', rimW = 5.5 } = {}) {
  if (rim && t >= 1) {
    ctx.save();
    ctx.strokeStyle = rim; ctx.fillStyle = rim;
    ctx.lineWidth = rimW; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    for (let i = 0; i < ops.length; i++) {
      const o = ops[i];
      if (o.f && o.f.length >= 3) {
        ctx.beginPath(); ctx.moveTo(o.f[0][0], o.f[0][1]);
        for (let k = 1; k < o.f.length; k++) ctx.lineTo(o.f[k][0], o.f[k][1]);
        ctx.closePath(); ctx.stroke(); ctx.fill();
      } else if (o.s && o.s.length >= 2 && o.w >= 2.4 && (o.c === 'ink' || o.c === 'black')) {
        ctx.lineWidth = o.w + rimW - 1;
        ctx.beginPath(); ctx.moveTo(o.s[0][0], o.s[0][1]);
        for (let k = 1; k < o.s.length; k++) ctx.lineTo(o.s[k][0], o.s[k][1]);
        ctx.stroke();
        ctx.lineWidth = rimW;
      }
    }
    ctx.restore();
  }
  const upto = ops.length * t;
  for (let i = 0; i < ops.length && i < upto; i++) {
    const o = ops[i], part = t >= 1 ? 1 : Math.min(1, upto - i);
    const p = o.f || ribbon(o, live, part);
    if (p.length < 3) continue;
    ctx.fillStyle = colOf(col, o.c);
    if (o.f && part < 1) ctx.globalAlpha = part;
    ctx.beginPath(); ctx.moveTo(p[0][0], p[0][1]);
    for (let k = 1; k < p.length; k++) ctx.lineTo(p[k][0], p[k][1]);
    ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
  }
}

/** The same drawing as SVG paths, for pages that are read without scripts and for share pictures. */
export function svg(ops, col = {}) {
  return ops.map(o => {
    const p = o.f || ribbon(o);
    return `<path fill="${colOf(col, o.c)}" d="M${p.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('L')}Z"/>`;
  }).join('');
}
