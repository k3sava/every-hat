/* What a page can say beyond its own lesson, worked out from the lessons when the site is built.
   Nothing here is written by AI: it is counting and matching. */
const slug = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** The people in an episode's guest line. Two names joined share the episode. */
export function names(g) {
  if (/compilation/i.test(g)) return [];
  const two = g.replace(/ \([^)]*\)$/, '').split(/ and | & /);
  if (two.length === 1) return two;
  const last = two[1].split(' ').pop();
  return two.map(n => n.includes(' ') ? n : `${n} ${last}`);
}

export function people(E, by) {
  const P = new Map();
  E.forEach((e, i) => names(e.g).forEach(n => {
    const k = slug(n); if (!P.has(k)) P.set(k, { k, n, eps: [] });
    P.get(k).eps.push(i);
  }));
  const all = [...P.values()];
  for (const p of all) {
    p.eps.sort((a, b) => E[a].d < E[b].d ? 1 : -1);
    p.w = E[p.eps[0]].w;
    p.L = p.eps.flatMap(i => by[i] || []);
    p.with = [...new Set(p.eps.flatMap(i => names(E[i].g)).filter(n => n !== p.n))];
  }
  return all.sort((a, b) => a.n.localeCompare(b.n));
}

const STOP = new Set('a about after all also an and any are as ask at be because been before being both but by can cannot could did do does doing done each even every few first for from get give go good had has have he her his how i if in into is it its just keep know last least less like list long make many may more most much must near need never new next no not now of off on once one only or other our out over own people put same say see she should so some such take than that the their them then there these they thing things this those three through time to too two up us use very want was way we week well were what when where which while who whom why will with without work would write you your month today day says said write'.split(' '));
const tokens = s => s.toLowerCase().replace(/[’']/g, '').split(/[^a-z0-9]+/).filter(w => w.length > 2 && !STOP.has(w)).map(w => w.length > 4 ? w.replace(/(ings|ing|ers|er|ed|es|s)$/, '') : w);

/** For every lesson, the closest ones said by somebody else: shared rare words count most. */
export function alike(all, E, n = 4) {
  const bags = all.map(c => { const m = new Map(); for (const w of tokens(`${c.t} ${c.t} ${c.i} ${c.d}`)) m.set(w, (m.get(w) || 0) + 1); return m; });
  const df = new Map(); bags.forEach(b => b.forEach((_, w) => df.set(w, (df.get(w) || 0) + 1)));
  const index = new Map();
  bags.forEach((b, i) => {
    let len = 0; b.forEach((f, w) => { const x = (1 + Math.log(f)) * Math.log(all.length / df.get(w)); b.set(w, x); len += x * x; });
    len = Math.sqrt(len) || 1; b.forEach((x, w) => { b.set(w, x / len); if (!index.has(w)) index.set(w, []); index.get(w).push(i); });
  });
  const out = {};
  all.forEach((c, i) => {
    const score = new Map(), shared = new Map();
    bags[i].forEach((x, w) => { if (df.get(w) < 250) for (const k of index.get(w)) if (all[k].e !== c.e) { score.set(k, (score.get(k) || 0) + x * bags[k].get(w)); shared.set(k, (shared.get(k) || 0) + 1); } });
    /* Three rare words in common, and mostly under the same hat: better to show none than a stretch. */
    const mine = new Set(names(E[c.e].g)), seen = new Set();
    out[c.id] = [...score].filter(([k]) => shared.get(k) >= 3).map(([k, v]) => [k, all[k].j === c.j ? v * 1.3 : v]).filter(x => x[1] > .2).sort((a, b) => b[1] - a[1]).map(x => all[x[0]])
      .filter(d => { const g = E[d.e].g; if (seen.has(g) || names(g).some(p => mine.has(p))) return false; seen.add(g); return true; }).slice(0, n);
  });
  return out;
}

/** Which of the site's bigger points and arguments rest on each lesson. */
export function claims(texts, args) {
  const held = {}, fought = {};
  const ids = r => [...new Set([...`${r.b || ''} ${r.t || ''} ${r.d || ''}`.matchAll(/data-l="(c\d+)"/g)].map(m => m[1]))];
  for (const [j, text] of Object.entries(texts)) {
    for (const r of text.parts[0].groups[0].items) for (const id of ids(r)) (held[id] ||= []).push({ j, r });
    for (const r of text.parts[1].groups[0].items) for (const id of ids(r)) (fought[id] ||= []).push({ j, r });
  }
  for (const a of args) for (const r of a.items) for (const id of ids(r)) if (!(fought[id] ||= []).some(x => x.r.b === r.b)) fought[id].push({ j: a.j, r });
  return { held, fought };
}
