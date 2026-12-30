/* Turns addresses into pages, and puts life into them. */
import { JOBS, JOB } from './topics.js?v=bccccb89';
import { ORDER } from './hats.js?v=bccccb89';
import { Stage, hat, calm } from './stage.js?v=bccccb89';
import { V, cfg, citing, lesson, any, eplist, menu, month, qlist, icon, day, clock } from './views.js?v=bccccb89';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const page = $('#page'), root = document.documentElement, base = root.dataset.base; // set in the finished site, absent in the preview
if (base) cfg.to = n => base + (n ? n.replace(/^([elq])-/, '$1/') + '/' : '');
const here = () => base ? location.pathname.slice(base.length).replace(/\/$/, '').replace(/^([elq])\//, '$1-') : location.hash.slice(1);

/* ---- what the pages are made of, fetched once ---- */
const shelf = {};
const get = f => shelf[f] ||= fetch((base || '') + 'data/' + f + '.json' + (root.dataset.v ? '?v=' + root.dataset.v : '')).then(r => { if (!r.ok) throw Error(f); return r.json(); }).catch(e => { delete shelf[f]; throw e; });
const lessons = j => get('lessons-' + j);
const ask = () => get('questions').catch(() => []);
async function build(name) {
  if (name === '' || name === 'hats') { const [meta, start, picks, E] = await Promise.all([get('meta'), get('text-start'), get('picks'), get('episodes')]); return V.home({ meta, start, E, Q: await ask(), pick: today(picks) }); }
  if (JOB[name]) { const [text, meta] = await Promise.all([get('text-' + name), get('meta')]); return V.job({ id: name, text, meta, Q: await ask() }); }
  if (name === 'episodes') { const [E, meta] = await Promise.all([get('episodes'), get('meta')]); return V.episodes({ E, meta }); }
  if (name.startsWith('e-')) { const E = await get('episodes'), e = E.find(x => x.s === name.slice(2)); if (!e) return V.lost(); const i = E.indexOf(e); const L = (await Promise.all(e.j.map(lessons))).flat().filter(c => c.e === i).sort((a, b) => a.a - b.a); return V.episode({ e, E, L, Q: citing(await ask(), L.map(c => c.id)) }); }
  if (/^l-c\d+$/.test(name)) { const [E, I] = await Promise.all([get('episodes'), get('index')]), r = I.find(x => x[0] === name.slice(2)); if (!r) return V.lost(); const L = await lessons(JOBS[r[1]].id), c = L.find(x => x.id === r[0]); const near = (await Promise.all(E[c.e].j.map(lessons))).flat().filter(x => x.e === c.e && x.id !== c.id).sort((a, b) => b.s - a.s).slice(0, 4), k = L.indexOf(c); return V.one({ c, E, near, Q: citing(await ask(), [c.id]), like: [1, 2, 3].map(n => L[(k + n * 7) % L.length]).filter(x => x.e !== c.e) }); }
  if (name === 'questions') return V.questions({ Q: await ask() });
  if (name.startsWith('q-')) { const a = (await get('answers')).find(x => x.id === name.slice(2)); if (!a) return V.lost(); const Q = await ask(), ids = Q.find(q => q.id === a.id).l; return V.q({ a, Q, E: await get('episodes'), by: Object.fromEntries((await find([...(a.more || []), ...ids])).map(c => [c.id, c])), date: new Date().toISOString().slice(0, 10) }); }
  if (name === 'search') return V.search({ meta: await get('meta') });
  if (name === 'arguments') return V.arguments({ args: await get('arguments') });
  if (name === 'start') return V.start({ text: await get('text-fourteen') });
  if (name === 'about') return V.about({ meta: await get('meta'), Q: await ask() });
  if (name === 'kept') return V.kept();
  return V.lost();
}
const today = p => { const d = new Date(); return p[(d.getFullYear() * 372 + d.getMonth() * 31 + d.getDate()) * 7 % p.length]; };

/* ---- moving between pages ---- */
let stages = [], turn = 0, spots = {};
const flood = $('#flood');
async function show(name, { keep = false } = {}) {
  const me = ++turn; let v;
  try { v = await build(name); } catch { v = { title: 'Lost the line', on: '', html: `<section class="top"><h1>That didn’t load</h1><p class="lede">The connection dropped. Try again.</p><p class="acts"><button class="btn" data-again>Try again</button></p></section>` }; }
  if (me !== turn) return;
  stages.forEach(s => s.stop()); stages = [];
  page.innerHTML = v.html; document.title = v.title + ' · wear any hat'; dress(v, name);
  scrollTo(0, keep ? spots[name] || 0 : 0);
  if (name === 'hats') $('#hats')?.scrollIntoView();
  if (flood.classList.contains('on')) { flood.classList.add('gone'); setTimeout(() => flood.className = '', 260); }
}
function dress(v, name) {
  $$('[data-nav]').forEach(a => a.dataset.nav === v.on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  root.style.setProperty('--now', v.ground || 'transparent'); wake(name);
}
/** The colour of the hat you pressed fills the screen, and becomes the next page. */
function go(name, e, ground) {
  spots[here()] = scrollY;
  if (ground && !calm.matches) {
    flood.style.setProperty('--x', (e?.clientX || innerWidth / 2) + 'px'); flood.style.setProperty('--y', (e?.clientY || innerHeight / 2) + 'px'); flood.style.background = ground; flood.className = 'on';
    if (!base) build(name).catch(() => {}); setTimeout(() => move(name), 300);
  } else move(name);
}
const move = name => { if (base) location.href = cfg.to(name); else if (here() === name) show(name); else location.hash = name; };
if (!base) addEventListener('hashchange', e => { show(here(), { keep: back }); back = false; });
let back = false; addEventListener('popstate', () => { back = true; });

/* ---- hats, drawn when they come into view ---- */
const drawn = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { drawn.unobserve(e.target); hat(e.target); } }), { rootMargin: '300px' });
const sized = new ResizeObserver(es => es.forEach(e => e.target.width > 1 && e.target.dataset.w !== String(e.target.clientWidth) && (e.target.dataset.w = e.target.clientWidth, hat(e.target))));
let boil; addEventListener('pointerover', e => { const cv = e.target.closest?.('a')?.querySelector('canvas.hat'); clearInterval(boil); if (cv && !calm.matches) { let n = 0; boil = setInterval(() => hat(cv, [0, .6, 1.2][++n % 3]), 170); } });

function wake(name) {
  $$('canvas.hat').forEach(c => { drawn.observe(c); sized.observe(c); });
  marks();
  const pile = $('#pile'), tag = $('#tag');
  if (pile) stages.push(new Stage(pile, { ids: ORDER, onPick: (id, e) => go(id, e, JOB[id].ground), label: p => {
    if (!p) { tag.hidden = true; return; }
    const w = pile.clientWidth, j = JOB[p.id]; if (tag.dataset.id !== p.id) { tag.dataset.id = p.id; tag.textContent = w < 560 ? j.short : j.name; tag.href = cfg.to(p.id); tag.dataset.job = p.id; tag.style.setProperty('--g', j.ground); }
    tag.hidden = false; const tw = tag.offsetWidth, x = Math.min(w - tw - 6, p.x + p.half + 8); tag.style.transform = `translate(${Math.max(4, x)}px,${p.y - tag.offsetHeight / 2}px)`;
  } }));
  $$('[data-face]').forEach(f => stages.push(new Stage(f, { ids: f.dataset.face.split(','), onColour: !('ink' in f.dataset), room: +f.dataset.room || 1, flip: 'flip' in f.dataset, card: 'card' in f.dataset, look: +f.dataset.look || 0 })));
  const at = location.hash.slice(1); if (base && /^c\d+$/.test(at) && $('#' + at + '.part')) $('#' + at).open = true;
  if ($('[data-list]')) list(); if ($('#q')) seek(); if ($('#findep')) findep(); if ($('#keptlist')) keptlist(); if ($("[data-short]")) shorten(brief()); spy();
}

/* ---- a long list, a page at a time ---- */
function rows(box, all, E, opt, say) {
  let n = 0; box.innerHTML = '';
  const more = document.createElement('button'); more.className = 'btn quiet more';
  const add = () => { box.insertAdjacentHTML('beforeend', all.slice(n, n + 20).map(c => lesson(c, E, opt)).join('')); n += 20; more.remove(); if (n < all.length) { more.textContent = `Show ${Math.min(20, all.length - n)} more of ${(all.length - n).toLocaleString('en-US')}`; box.append(more); } marks(); };
  more.onclick = () => { const k = box.querySelectorAll('.lesson').length; add(); box.querySelectorAll('.lesson')[k]?.querySelector('a').focus({ preventScroll: true }); };
  add(); if (!all.length && say) box.innerHTML = `<p class="none">${say}</p>`;
}
const words = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/[^a-z0-9$%]+/).filter(Boolean);
const STOP = new Set('someone somebody nobody anyone anybody too going want need really just much a an and are as at be but by can could do does for from get how i if im in is it its me my of on or our should so that the their them they this to up us was we what when where which who why will with would you your'.split(' '));
/** The words that matter in what was typed, cut back so that price also finds pricing. */
const stems = s => { const w = words(s), k = w.filter(x => !STOP.has(x)); return (k.length ? k : w).map(x => x.length > 4 ? x.replace(/(ing|ers?|ed|es|s|e)$/, '') : x); };
/** Everything that has all the words, or, when nothing does, what has most of them. */
const best = (a, w, t) => { a.forEach(c => { c._n = w.filter(x => t(c).includes(' ' + x)).length; }); const all = a.filter(c => c._n === w.length); if (all.length > 5 || w.length < 2) return all; const top = Math.max(0, ...a.map(c => c._n)); return a.filter(c => c._n && c._n >= (w.length > 2 && top > 2 ? top - 1 : top)).sort((x, y) => y._n - x._n); };
const text = (c, E) => c._ ||= ' ' + words([c.t, c.i, c.d, c.l, c.q, E[c.e].g, E[c.e].w, JOB[c.j].name].join(' ')).join(' ');
const rank = (c, w) => { const t = ' ' + words(c.t).join(' '); return c._n * 6 + c.s + w.filter(x => t.includes(' ' + x)).length * 3; };

async function list() {
  const box = $('[data-list]'), id = box.dataset.list, bar = $('[data-filter]'); if (base) await near(bar); const [L, E] = await Promise.all([lessons(id), get('episodes')]); let w = '', q = '';
  const draw = () => { const k = stems(q); let a = best(L.filter(c => !w || c.w === w), k, c => text(c, E)); if (k.length) a = [...a].sort((m, n) => rank(n, k) - rank(m, k)); rows(box, a, E, { job: false }, 'Nothing under this hat matches. Try one shorter word.'); };
  bar.onclick = e => { const b = e.target.closest('[data-w]'); if (!b) return; w = b.dataset.w; $$('[data-w]', bar).forEach(x => x.setAttribute('aria-pressed', x === b)); draw(); };
  $('input', bar).oninput = e => { q = e.target.value; draw(); }; draw();
}

let last = { q: '', j: '' };
async function seek() {
  const q = $('#q'), say = $('#nq'), box = $('#found'), tries = $('#tries'), qs = $('#foundq'), Q = await ask(), all = []; let id, E, started;
  const T = Q.map(x => ' ' + words([x.q, x.short, x.k, JOB[x.j].name].join(' ')).join(' ')), asked = new URLSearchParams(location.search).get('q'); q.value = asked ?? last.q; if (matchMedia('(hover:hover)').matches) q.focus();
  const TRY = ['pricing', 'cold email', 'naming', 'first customers', 'burnout', 'AI agents', 'saying no', 'interview', 'churn', 'landing page'];
  tries.innerHTML = '<p>People get stuck on</p>' + TRY.map(t => `<button>${t}</button>`).join('');
  tries.onclick = e => { if (e.target.tagName === 'BUTTON') { q.value = e.target.textContent; draw(); scrollTo(0, 0); } };
  const asks = w => { const a = Q.map((x, i) => [x, w.filter(y => T[i].includes(' ' + y)).length + w.filter(y => (' ' + words(x.q).join(' ')).includes(' ' + y)).length / 9]).filter(x => !last.j || x[0].j === last.j), top = Math.max(0, ...a.map(x => x[1] | 0)); return !w.length ? a.map(x => x[0]) : top < w.length / 2 ? [] : a.filter(x => (x[1] | 0) === top && top).sort((m, n) => n[1] - m[1]).map(x => x[0]); };
  const draw = () => {
    last.q = q.value; const w = stems(q.value), idle = !w.length && !last.j; tries.hidden = !idle;
    $$('#jobs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.j === last.j));
    const k = idle ? [] : asks(w).slice(0, 6); qs.hidden = !k.length; $('div', qs).innerHTML = qlist(k, { short: true });
    if (idle) { box.innerHTML = ''; say.textContent = '4,173 lessons to look through'; return; }
    if (!E) { say.textContent = 'Looking'; load(); return; }
    const a = best(all.filter(c => !last.j || c.j === last.j), w, c => text(c, E)).sort((m, n) => rank(n, w) - rank(m, w));
    say.textContent = `${a.length.toLocaleString('en-US')} ${a.length === 1 ? 'lesson' : 'lessons'}${all.done ? '' : ' so far'}`; rows(box, a, E, {}, all.done ? 'Nothing matches. Try one shorter word.' : '');
  };
  q.oninput = () => { clearTimeout(id); id = setTimeout(draw, 90); };
  $('#jobs').onclick = e => { const b = e.target.closest('button'); if (!b) return; last.j = last.j === b.dataset.j ? '' : b.dataset.j; draw(); };
  async function load() { if (started) return; started = true; E = await get('episodes'); await Promise.all(JOBS.map(j => lessons(j.id).then(L => { all.push(...L); if (q.isConnected && (q.value || last.j)) { clearTimeout(id); id = setTimeout(draw, 60); } }))); all.done = true; if (q.isConnected) draw(); }
  draw();
}
/** The episodes: words, a hat and a month, in any mix. The map is both the picture and the switch. */
async function findep() {
  const E = await get('episodes'), q = $('#findep'), box = $('#eplist'), say = $('#nep'), map = $('[data-map]'), pills = $('#ephats'), T = E.map(e => ' ' + words([e.g, e.w, e.b, e.t].join(' ')).join(' ')), ask = new URLSearchParams(location.search);
  let j = JOB[ask.get('hat')] ? ask.get('hat') : '', m = /^\d{4}-\d\d$/.test(ask.get('m')) ? ask.get('m') : '', id, touched = false; q.value = ask.get('q') || '';
  const under = (e, h) => e.k[e.j.indexOf(h)] || 0;
  const draw = () => {
    const w = stems(q.value), fits = E.map((e, i) => (!j || under(e, j) > 1) && w.every(x => T[i].includes(' ' + x))), a = E.filter((e, i) => fits[i] && (!m || e.d.startsWith(m)));
    if (j) a.sort((x, y) => under(y, j) - under(x, j) || (x.d < y.d ? 1 : -1));
    $$('i[data-e]', map).forEach(b => { const i = +b.dataset.e; b.classList.toggle('off', !fits[i]); b.style.setProperty('--g', JOB[j || E[i].j[0]].ground); });
    $$('a[data-m]', map).forEach(c => c.dataset.m === m ? c.setAttribute('aria-current', 'true') : c.removeAttribute('aria-current'));
    $$('button', pills).forEach(b => b.setAttribute('aria-pressed', b.dataset.j === j));
    const some = w.length || j || m; if (!some && !touched) return; touched = true;
    box.innerHTML = a.length ? eplist(a, j) : `<li class="none">${m ? 'Nothing that month. Press another, or clear.' : 'No guest or subject matches. Try a last name.'}</li>`;
    say.innerHTML = '<b></b><span></span>'; $('b', say).textContent = some ? `${a.length} ${a.length === 1 ? 'episode' : 'episodes'}` : `All ${E.length}`; $('span', say).textContent = `${j ? ` on ${JOB[j].short.toLowerCase()}` : ''}${m ? ` in ${month(m)}` : ''}${j && a.length > 1 ? ', most first' : some ? '' : ', newest first'}`;
    if (some) { const b = document.createElement('button'); b.textContent = 'Clear'; b.onclick = () => { j = m = q.value = ''; draw(); }; say.append(b); }
    const p = new URLSearchParams(); if (q.value.trim()) p.set('q', q.value.trim()); if (j) p.set('hat', j); if (m) p.set('m', m); if (base) history.replaceState(null, '', location.pathname + (p.size ? '?' + p : ''));
  };
  /** Bring the answer into view when the press was above it. */
  const seen = () => { const r = say.getBoundingClientRect(), top = $('#bar').offsetHeight; if (r.top > innerHeight * .6 || r.top < top) scrollTo({ top: scrollY + r.top - top - 14, behavior: calm.matches ? 'auto' : 'smooth' }); };
  q.oninput = () => { clearTimeout(id); id = setTimeout(draw, 90); }; q.onkeydown = e => { if (e.key === 'Enter') { q.blur(); draw(); seen(); } };
  pills.onclick = e => { const b = e.target.closest('button'); if (!b) return; j = j === b.dataset.j ? '' : b.dataset.j; draw(); };
  map.addEventListener('click', e => { const a = e.target.closest('a[data-m]'); if (!a) return; e.preventDefault(); e.stopPropagation(); m = m === a.dataset.m ? '' : a.dataset.m; draw(); if (m) seen(); });
  draw(); if (m) seen(); if (j) $(`[data-j="${j}"]`, pills).scrollIntoView({ block: 'nearest', inline: 'center' });
}

const near = el => new Promise(ok => { const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); ok(); } }, { rootMargin: '600px' }); io.observe(el); });
/* ---- keeping, copying, one at random ---- */
/** Hide the proof and leave what to do, on each job page, until asked back. */
const shorten = on => { root.toggleAttribute('data-brief', on); $$('[data-short]').forEach(b => b.setAttribute('aria-pressed', !!b.dataset.short === on)); };
const brief = () => { try { return !!localStorage.getItem("everyhat-short"); } catch { return false; } };
let kept = []; try { kept = JSON.parse(localStorage.getItem('everyhat-kept') || '[]'); } catch {}
const save = () => { try { localStorage.setItem('everyhat-kept', JSON.stringify(kept)); } catch {} };
function marks() { $$('[data-keep]').forEach(b => { const on = kept.includes(b.dataset.keep); b.setAttribute('aria-pressed', on); $('span', b).textContent = on ? 'Kept' : 'Keep'; }); const n = $$('[data-count]'); n.forEach(x => { x.textContent = kept.length || ''; x.hidden = !kept.length; }); }
const find = async ids => { const I = await get('index'), at = Object.fromEntries(I.map(r => [r[0], JOBS[r[1]].id])), js = [...new Set(ids.map(i => at[i]).filter(Boolean))], L = (await Promise.all(js.map(lessons))).flat(); return ids.map(i => L.find(c => c.id === i)).filter(Boolean); };
async function keptlist() {
  const E = await get('episodes'), L = await find([...kept].reverse()), box = $('#keptlist'), b = $('#copyall');
  if (!L.length) { box.innerHTML = `<p class="none">Nothing here yet. Press Keep on any lesson and it waits here for you.</p>`; return; }
  rows(box, L, E); b.hidden = false; b.onclick = () => copy(L.map(c => `${c.t}\n${c.i}\nDo this: ${c.d}\n${E[c.e].g}, ${day(E[c.e].d)}, at ${clock(c.a)}`).join('\n\n'), b, 'Copied');
}
async function copy(t, b, done) { const s = $('span', b) || b, was = s.textContent; try { await navigator.clipboard.writeText(t); s.textContent = done; } catch { s.textContent = 'Couldn’t copy'; } setTimeout(() => s.isConnected && (s.textContent = was), 1500); }
const address = id => base ? new URL(cfg.to('l-' + id), location.origin).href : (root.dataset.share || location.href.split('#')[0]) + '#l-' + id;
async function another(scroll) {
  const [P, E] = await Promise.all([get('picks'), get('episodes')]), box = $('#any'); if (!box) { go('l-' + P[Math.random() * P.length | 0].id); return; }
  const was = $('h2 a', box)?.textContent; let c; do c = P[Math.random() * P.length | 0]; while (c.t === was);
  box.innerHTML = any(c, E); $$('canvas.hat', box).forEach(x => { drawn.observe(x); sized.observe(x); }); if (scroll) box.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth', block: 'center' }); else $('[data-any]', box).focus({ preventScroll: true });
}

/* ---- presses ---- */
const dlg = $('#menu');
document.addEventListener('click', e => {
  const t = e.target.closest('a,button'); if (!t) return; const d = t.dataset;
  if (d.keep) { const i = kept.indexOf(d.keep); i < 0 ? kept.push(d.keep) : kept.splice(i, 1); save(); marks(); return; }
  if (d.copy) return copy(address(d.copy), t, 'Copied');
  if ('any' in d) return another(!t.closest('#any'));
  if ('again' in d) return show(here());
  if ('open' in d) { $('#menuwall').innerHTML ||= menu(); dlg.showModal(); $$('canvas.hat', dlg).forEach(c => { drawn.observe(c); sized.observe(c); }); return; }
  if ('close' in d) return dlg.close();
  if ('all' in d) { const on = t.getAttribute('aria-pressed') !== 'true'; $$('.part').forEach(x => { x.open = on; }); t.setAttribute('aria-pressed', on); t.textContent = on ? 'Close all' : 'Open all'; return; }
  if ('short' in d) { shorten(!!d.short); try { localStorage.setItem('everyhat-short', d.short); } catch {} return; }
  if ('theme' in d) { const n = theme() === 'dark' ? 'light' : 'dark'; root.dataset.theme = n; try { localStorage.setItem('everyhat-theme', n); } catch {} return; }
  if (d.go) { e.preventDefault(); $('#' + d.go)?.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' }); return; }
  if (t.tagName !== 'A' || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
  const h = t.getAttribute('href') || ''; if (base && h.startsWith(base) && h.includes('?')) return; const name = base ? (h.startsWith(base) && t.origin === location.origin ? h.slice(base.length).replace(/\/$/, '').replace(/^([elq])\//, '$1-') : null) : h.startsWith('#') ? h.slice(1) : null;
  if (name === null) { if (/^https/.test(h)) { t.target = '_blank'; t.rel = 'noopener'; } return; }
  e.preventDefault(); if (dlg.open) dlg.close(); go(name, e, d.job && JOB[d.job].ground);
});
dlg.addEventListener('click', e => e.target === dlg && dlg.close());
const theme = () => root.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
const redraw = () => { $$('canvas.hat').forEach(c => c.width > 1 && hat(c)); stages.forEach(s => s.repaint()); };
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', redraw); new MutationObserver(redraw).observe(root, { attributeFilter: ['data-theme'] });
addEventListener('keydown', e => {
  if (e.target.matches?.('input,textarea') || e.metaKey || e.ctrlKey || e.altKey) { if ((e.metaKey || e.ctrlKey) && e.key === 'k') { e.preventDefault(); go('search'); } return; }
  if (e.key === '/') { e.preventDefault(); go('search'); } else if (e.key === 'h') $('[data-open]').click(); else if (e.key === 'r') another(true);
});

/* ---- a cited lesson, shown where you are ---- */
const peek = $('#peek'); let pk;
if (matchMedia('(hover:hover)').matches) {
  page.addEventListener('pointerover', async e => { const a = e.target.closest('.cite'); clearTimeout(pk); if (!a) { peek.hidden = true; return; }
    pk = setTimeout(async () => { const I = await get('index'), E = await get('episodes'), r = I.find(x => x[0] === a.dataset.l); if (!r || !a.isConnected) return; $('b', peek).textContent = r[6]; $('span', peek).textContent = `${E[r[2]].g}, ${E[r[2]].w}`; peek.hidden = false; const q = a.getBoundingClientRect(), w = peek.offsetWidth; peek.style.left = Math.max(12, Math.min(innerWidth - w - 12, q.left)) + 'px'; peek.style.top = (q.bottom + peek.offsetHeight + 12 > innerHeight ? q.top - peek.offsetHeight - 8 : q.bottom + 8) + 'px'; }, 160); });
  addEventListener('scroll', () => { peek.hidden = true; }, { passive: true });
}
/* ---- which part of a long page you are in ---- */
function spy() { const links = $$('.in a'); if (!links.length) return; const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) links.forEach(a => a.classList.toggle('at', a.dataset.go === x.target.id)); }), { rootMargin: '-20% 0px -70%' }); links.forEach(a => { const s = $('#' + a.dataset.go); if (s) io.observe(s); }); }

try { const t = localStorage.getItem('everyhat-theme'); if (t && !root.dataset.theme) root.dataset.theme = t; } catch {}
if (base) { const n = here(); dress({ on: page.dataset.on, ground: page.dataset.ground }, n); if ($('#any')) near($('#any')).then(() => get('picks')).then(async p => { $('#any').innerHTML = any(today(p), await get('episodes')); $$('#any canvas.hat').forEach(c => { drawn.observe(c); sized.observe(c); }); }); } else show(here());
