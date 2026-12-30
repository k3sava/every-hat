/* Turns addresses into pages, and puts life into them. */
import { JOBS, JOB } from './topics.js';
import { ORDER } from './hats.js';
import { Stage, hat, calm } from './stage.js';
import { V, cfg, citing, lesson, any, eplist, menu, month, qlist, icon, day, clock, recurringItems } from './views.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const page = $('#page'), root = document.documentElement, base = root.dataset.base; // set in the finished site, absent in the preview
if (base) cfg.to = n => base + (n ? n.replace(/^([elqg])-/, '$1/') + '/' : '');
const here = () => base ? location.pathname.slice(base.length).replace(/\/$/, '').replace(/^([elqg])\//, '$1-') : location.hash.slice(1);

/* ---- what the pages are made of, fetched once ---- */
const shelf = {};
const get = f => shelf[f] ||= fetch((base || '') + 'data/' + f + '.json' + (root.dataset.v ? '?v=' + root.dataset.v : '')).then(r => { if (!r.ok) throw Error(f); return r.json(); }).catch(e => { delete shelf[f]; throw e; });
const lessons = j => get('lessons-' + j);
const ask = () => get('questions').catch(() => []);
async function build(name) {
  if (name === '' || name === 'hats') { const [meta, start, picks, E, recurring] = await Promise.all([get('meta'), get('text-start'), get('picks'), get('episodes'), get('recurring').catch(() => [])]); return V.home({ meta, start, E, Q: await ask(), pick: today(picks), recurring }); }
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

/* ---- read aloud using built-in speechSynthesis ---- */
const synth = typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined' ? window.speechSynthesis : null;
let rate = 1;
try { const r = parseFloat(localStorage.getItem('everyhat-rate')); if (r >= 0.5 && r <= 2.5) rate = r; } catch {}
const reader = { state: 'idle', queue: [], idx: 0, token: 0, activeEl: null };
const SKIP_SEL = '.listen, .crumbs, .in, .acts, .pills, .find, .pair, .next, .actions, .tries, .map, .map-years, .side, .key, .stage, .rec-themes, #tag, nav, form, button, select, canvas, svg, [hidden], [aria-hidden="true"]';
const BLOCK_SEL = 'h1, h2, h3, h4, p, blockquote, figcaption, li';

function isVisible(el) {
  if (!el || el.hidden) return false;
  if (el.closest('[hidden], [aria-hidden="true"]')) return false;
  const closed = el.closest('details:not([open])');
  if (closed && !el.closest('summary')) return false;
  const cs = getComputedStyle(el);
  return cs.display !== 'none' && cs.visibility !== 'hidden';
}
function cleanText(el) {
  const clone = el.cloneNode(true);
  $$('button, select, .actions, .keep, .copy, .own, .tag, .need, .rec-themes, .sr-only, svg, canvas, [hidden], [aria-hidden="true"]', clone).forEach(x => x.remove());
  return clone.textContent.replace(/\s+/g, ' ').trim();
}
function splitSpeech(text, maxLen = 175) {
  const raw = text.match(/[^.!?…]+(?:[.!?…]+["”’)]*|$)/g) || [text];
  const out = [];
  for (const s of raw) {
    const trimmed = s.trim();
    if (!trimmed) continue;
    if (trimmed.length <= maxLen) { out.push(trimmed); continue; }
    const clauses = trimmed.match(/[^,;:\u2014\u2013]+(?:[,;:\u2014\u2013]+|$)/g) || [trimmed];
    let cur = '';
    for (const part of clauses) {
      const c = part.trim();
      if (!c) continue;
      if ((cur ? cur + ' ' + c : c).length <= maxLen) {
        cur = cur ? cur + ' ' + c : c;
      } else {
        if (cur) { out.push(cur); cur = ''; }
        if (c.length <= maxLen) { cur = c; }
        else {
          for (const w of c.split(/\s+/)) {
            if ((cur ? cur + ' ' + w : w).length <= maxLen) cur = cur ? cur + ' ' + w : w;
            else { if (cur) out.push(cur); cur = w; }
          }
        }
      }
    }
    if (cur) out.push(cur);
  }
  return out;
}
function collectSpeechBlocks() {
  const out = [], seen = new Set();
  for (const el of $$(BLOCK_SEL, page)) {
    if (el.closest(SKIP_SEL) || !isVisible(el)) continue;
    if (el.tagName === 'LI' && el.querySelector('h1, h2, h3, h4, p, blockquote, li, summary')) continue;
    const txt = cleanText(el);
    if (!txt || txt.length < 2 || seen.has(el)) continue;
    seen.add(el);
    for (const chunk of splitSpeech(txt)) out.push({ el, text: chunk });
  }
  return out;
}
function setReadingHighlight(el) {
  if (reader.activeEl === el) return;
  if (reader.activeEl) {
    reader.activeEl.classList.remove('is-reading');
    reader.activeEl.removeAttribute('data-reading');
  }
  reader.activeEl = el || null;
  if (el && el.isConnected) {
    el.classList.add('is-reading');
    el.setAttribute('data-reading', 'true');
    const r = el.getBoundingClientRect();
    const topBar = ($('#bar')?.offsetHeight || 60) + 16;
    const botBar = innerWidth <= 760 ? 150 : 96;
    if (r.top < topBar || r.bottom > innerHeight - botBar) {
      el.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth', block: 'center' });
    }
  }
}
function syncListenUI(note = '') {
  const bar = $('[data-listen]');
  const active = reader.state !== 'idle';
  document.body.classList.toggle('is-listening', active);
  if (!bar) return;
  bar.classList.toggle('is-active', active);
  const tog = $('[data-listen-toggle]', bar), stopBtn = $('[data-listen-stop]', bar), sel = $('[data-listen-rate]', bar), st = $('[data-listen-status]', bar);
  if (sel) sel.value = String(rate);
  if (tog) {
    if (reader.state === 'playing') { tog.innerHTML = `${icon.pause}<span class="listen-t">Pause</span>`; tog.setAttribute('aria-label', 'Pause reading'); }
    else if (reader.state === 'paused') { tog.innerHTML = `${icon.listen}<span class="listen-t">Resume</span>`; tog.setAttribute('aria-label', 'Resume reading'); }
    else { tog.innerHTML = `${icon.listen}<span class="listen-t">Listen</span>`; tog.setAttribute('aria-label', 'Listen to this page'); }
  }
  if (stopBtn) stopBtn.disabled = !active;
  if (st) {
    if (note) st.textContent = note;
    else if (reader.state === 'playing') st.textContent = `${reader.idx + 1} / ${reader.queue.length}`;
    else if (reader.state === 'paused') st.textContent = `Paused (${reader.idx + 1} / ${reader.queue.length})`;
    else st.textContent = '';
  }
}
function speakCurrent(cancelFirst = false) {
  if (!synth || reader.state !== 'playing') return;
  while (reader.idx < reader.queue.length && !reader.queue[reader.idx].el.isConnected) reader.idx++;
  if (reader.idx >= reader.queue.length) { stopReading('Done'); return; }
  const item = reader.queue[reader.idx], myToken = ++reader.token;
  setReadingHighlight(item.el);
  syncListenUI();
  const u = new SpeechSynthesisUtterance(item.text);
  u.lang = root.lang || 'en';
  u.rate = rate;
  u.onend = () => {
    if (myToken !== reader.token || reader.state !== 'playing') return;
    reader.idx++;
    speakCurrent(false);
  };
  u.onerror = e => {
    if (myToken !== reader.token) return;
    if (e?.error === 'canceled' || e?.error === 'interrupted') return;
    reader.idx++;
    if (reader.state === 'playing') speakCurrent(false);
  };
  try {
    if (cancelFirst && (synth.speaking || synth.pending)) synth.cancel();
    synth.speak(u);
  } catch { stopReading('Could not play'); }
}
function startReading() {
  if (!synth) return;
  reader.queue = collectSpeechBlocks();
  if (!reader.queue.length) { syncListenUI('Nothing to read'); return; }
  reader.idx = 0;
  reader.state = 'playing';
  speakCurrent(true);
}
function pauseReading() {
  if (!synth || reader.state !== 'playing') return;
  reader.token++;
  reader.state = 'paused';
  try { synth.cancel(); } catch {}
  syncListenUI();
}
function resumeReading() {
  if (!synth || reader.state !== 'paused') return;
  reader.state = 'playing';
  speakCurrent(true);
}
function stopReading(note = '') {
  reader.token++;
  reader.state = 'idle';
  reader.queue = [];
  reader.idx = 0;
  setReadingHighlight(null);
  if (synth) { try { synth.cancel(); } catch {} }
  syncListenUI(note);
}
function setRate(v) {
  const n = parseFloat(v);
  if (!(n >= 0.5 && n <= 2.5)) return;
  rate = n;
  try { localStorage.setItem('everyhat-rate', String(rate)); } catch {}
  if (reader.state === 'playing') speakCurrent(true);
  else syncListenUI();
}
addEventListener('pagehide', () => stopReading());
addEventListener('beforeunload', () => stopReading());

/* ---- moving between pages ---- */
let stages = [], turn = 0, spots = {}, hasShown = false;
const flood = $('#flood');
async function show(name, { keep = false } = {}) {
  stopReading();
  const me = ++turn; let v;
  try { v = await build(name); } catch { v = { title: 'Lost the line', on: '404', html: `<section class="top"><h1>That didn’t load</h1><p class="lede">The connection dropped. Try again.</p><p class="acts"><button type="button" class="btn" data-again>Try again</button></p></section>` }; }
  if (me !== turn) return;
  stages.forEach(s => s.stop()); stages = [];
  page.innerHTML = v.html; document.title = v.title + ' · wear any hat'; dress(v, name);
  scrollTo(0, keep ? spots[name] || 0 : 0);
  if (name === 'hats') $('#hats')?.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' });
  if (hasShown) {
    const target = name === 'hats' ? ($('#hats h2') || page) : ($('h1', page) || page);
    if (target && target !== page) target.setAttribute('tabindex', '-1');
    target?.focus({ preventScroll: true });
    const ann = $('#announce');
    if (ann) { ann.textContent = ''; requestAnimationFrame(() => { ann.textContent = v.title; }); }
  }
  hasShown = true;
  if (flood.classList.contains('on')) { flood.classList.add('gone'); setTimeout(() => flood.className = '', 260); }
}
function dress(v, name) {
  $$('[data-nav]').forEach(a => a.dataset.nav === v.on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  root.style.setProperty('--now', v.ground || 'transparent'); wake(name);
}
/** The colour of the hat you pressed fills the screen, and becomes the next page. */
function go(name, e, ground) {
  stopReading();
  spots[here()] = scrollY;
  if (ground && !calm.matches) {
    flood.style.setProperty('--x', (e?.clientX || innerWidth / 2) + 'px'); flood.style.setProperty('--y', (e?.clientY || innerHeight / 2) + 'px'); flood.style.background = ground; flood.className = 'on';
    if (!base) build(name).catch(() => {}); setTimeout(() => move(name), 300);
  } else move(name);
}
const move = name => { if (base) location.href = cfg.to(name); else if (here() === name) show(name); else location.hash = name; };
if (!base) addEventListener('hashchange', () => { show(here(), { keep: back }); back = false; });
let back = false; addEventListener('popstate', () => { back = true; });

/* ---- hats, drawn when they come into view ---- */
const drawn = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { drawn.unobserve(e.target); hat(e.target); } }), { rootMargin: '300px' });
const sized = new ResizeObserver(es => es.forEach(e => e.target.width > 1 && e.target.dataset.w !== String(e.target.clientWidth) && (e.target.dataset.w = e.target.clientWidth, hat(e.target))));
let boil; addEventListener('pointerover', e => { const cv = e.target.closest?.('a')?.querySelector('canvas.hat'); clearInterval(boil); if (cv && !calm.matches) { let n = 0; boil = setInterval(() => hat(cv, [0, .6, 1.2][++n % 3]), 170); } });

function setupMaps() {
  const mParam = new URLSearchParams(location.search).get('m') || '';
  const mYear = /^\d{4}-\d\d$/.test(mParam) ? mParam.slice(0, 4) : '';
  $$('[data-map]').forEach(map => {
    if (map.previousElementSibling?.classList.contains('map-years')) return;
    const ys = (map.dataset.years || '').split(',').filter(Boolean);
    if (ys.length < 2) return;
    let activeY = mYear && ys.includes(mYear) ? mYear : ys[0];
    const bar = document.createElement('div');
    bar.className = 'map-years pills';
    bar.setAttribute('role', 'group');
    bar.setAttribute('aria-label', 'Choose year');
    bar.innerHTML = ys.map(y => `<button type="button" data-yr="${y}" aria-pressed="${y === activeY}">${y}</button>`).join('') + `<button type="button" data-yr="" aria-pressed="false">All</button>`;
    const apply = () => {
      $$('.yr[data-y]', map).forEach(row => row.classList.toggle('yr-hide', !!activeY && row.dataset.y !== activeY));
      $$('button', bar).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.yr === activeY)));
    };
    bar.addEventListener('click', e => {
      const b = e.target.closest('button[data-yr]'); if (!b) return;
      activeY = b.dataset.yr; apply();
    });
    map.before(bar);
    apply();
  });
}

function wake(name) {
  $$('canvas.hat').forEach(c => { drawn.observe(c); sized.observe(c); });
  marks();
  const lbar = $('[data-listen]');
  if (lbar) {
    if (synth) { lbar.hidden = false; syncListenUI(); }
    else lbar.hidden = true;
  }
  const reclist = $('#reclist');
  if (reclist && !reclist.children.length) {
    get('recurring').then(r => { if (reclist.isConnected && !reclist.children.length) reclist.innerHTML = recurringItems(r); }).catch(() => {});
  }
  const pile = $('#pile'), tag = $('#tag');
  if (pile) stages.push(new Stage(pile, { ids: ORDER, onPick: (id, e) => go(id, e, JOB[id].ground), label: p => {
    if (!p) { tag.hidden = true; return; }
    const w = pile.clientWidth, j = JOB[p.id]; if (tag.dataset.id !== p.id) { tag.dataset.id = p.id; tag.textContent = w < 560 ? j.short : j.name; tag.href = cfg.to(p.id); tag.dataset.job = p.id; tag.style.setProperty('--g', j.ground); }
    tag.hidden = false; const tw = tag.offsetWidth, x = Math.min(w - tw - 6, p.x + p.half + 8); tag.style.transform = `translate(${Math.max(4, x)}px,${p.y - tag.offsetHeight / 2}px)`;
  } }));
  $$('[data-face]').forEach(f => stages.push(new Stage(f, { ids: f.dataset.face.split(','), onColour: !('ink' in f.dataset), room: +f.dataset.room || 1, flip: 'flip' in f.dataset, card: 'card' in f.dataset, look: +f.dataset.look || 0 })));
  const at = location.hash.slice(1); if (base && /^c\d+$/.test(at) && $('#' + at + '.part')) $('#' + at).open = true;
  setupMaps();
  if ($('[data-list]')) list(); if ($('#q')) seek(); if ($('#findep')) findep(); if ($('#keptlist')) keptlist(); if ($('[data-short]')) shorten(brief()); spy();
}

/* ---- a long list, a page at a time ---- */
function rows(box, all, E, opt = {}, say) {
  let n = 0; box.innerHTML = '';
  const allBtn = box.closest('.list')?.querySelector('[data-all-lessons]');
  if (allBtn) { allBtn.setAttribute('aria-expanded', 'false'); allBtn.textContent = 'Open all details'; }
  const more = document.createElement('button'); more.type = 'button'; more.className = 'btn quiet more';
  const add = () => { box.insertAdjacentHTML('beforeend', all.slice(n, n + 20).map(c => lesson(c, E, opt)).join('')); n += 20; more.remove(); if (n < all.length) { more.textContent = `Show ${Math.min(20, all.length - n)} more of ${(all.length - n).toLocaleString('en-US')}`; box.append(more); } marks(); };
  more.onclick = () => { const k = box.querySelectorAll('.lesson').length; add(); box.querySelectorAll('.lesson')[k]?.querySelector('a')?.focus({ preventScroll: true }); };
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
  const draw = () => { const k = stems(q); let a = best(L.filter(c => !w || c.w === w), k, c => text(c, E)); if (k.length) a = [...a].sort((m, n) => rank(n, k) - rank(m, k)); rows(box, a, E, { job: false, compact: true }, 'Nothing under this hat matches. Try one shorter word.'); };
  bar.onclick = e => { const b = e.target.closest('[data-w]'); if (!b) return; w = b.dataset.w; $$('[data-w]', bar).forEach(x => x.setAttribute('aria-pressed', String(x === b))); draw(); };
  $('input', bar).oninput = e => { q = e.target.value; draw(); }; draw();
}

let last = { q: '', j: '' };
async function seek() {
  const q = $('#q'), say = $('#nq'), box = $('#found'), tries = $('#tries'), qs = $('#foundq'), fbar = $('#found-bar'), Q = await ask(), all = []; let id, E, started;
  const T = Q.map(x => ' ' + words([x.q, x.short, x.k, JOB[x.j].name].join(' ')).join(' ')), asked = new URLSearchParams(location.search).get('q'); q.value = asked ?? last.q; if (matchMedia('(hover:hover)').matches) q.focus();
  const TRY = ['pricing', 'cold email', 'naming', 'first customers', 'burnout', 'AI agents', 'saying no', 'interview', 'churn', 'landing page'];
  tries.innerHTML = '<p>People get stuck on</p>' + TRY.map(t => `<button type="button">${t}</button>`).join('');
  tries.onclick = e => { if (e.target.tagName === 'BUTTON') { q.value = e.target.textContent; draw(); scrollTo(0, 0); } };
  const asks = w => { const a = Q.map((x, i) => [x, w.filter(y => T[i].includes(' ' + y)).length + w.filter(y => (' ' + words(x.q).join(' ')).includes(' ' + y)).length / 9]).filter(x => !last.j || x[0].j === last.j), top = Math.max(0, ...a.map(x => x[1] | 0)); return !w.length ? a.map(x => x[0]) : top < w.length / 2 ? [] : a.filter(x => (x[1] | 0) === top && top).sort((m, n) => n[1] - m[1]).map(x => x[0]); };
  const draw = () => {
    last.q = q.value; const w = stems(q.value), idle = !w.length && !last.j; tries.hidden = !idle;
    $$('#jobs button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.j === last.j)));
    const k = idle ? [] : asks(w).slice(0, 6); qs.hidden = !k.length; $('div', qs).innerHTML = qlist(k, { short: true });
    if (idle) { box.innerHTML = ''; if (fbar) fbar.hidden = true; say.textContent = '4,173 lessons to look through'; return; }
    if (!E) { say.textContent = 'Looking'; load(); return; }
    const a = best(all.filter(c => !last.j || c.j === last.j), w, c => text(c, E)).sort((m, n) => rank(n, w) - rank(m, w));
    if (fbar) fbar.hidden = !a.length;
    say.textContent = `${a.length.toLocaleString('en-US')} ${a.length === 1 ? 'lesson' : 'lessons'}${all.done ? '' : ' so far'}`; rows(box, a, E, { compact: true }, all.done ? 'Nothing matches. Try one shorter word.' : '');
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
    $$('button', pills).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.j === j)));
    const some = w.length || j || m; if (!some && !touched) return; touched = true;
    box.innerHTML = a.length ? eplist(a, j) : `<li class="none">${m ? 'Nothing that month. Press another, or clear.' : 'No guest or subject matches. Try a last name.'}</li>`;
    say.innerHTML = '<b></b><span></span>'; $('b', say).textContent = some ? `${a.length} ${a.length === 1 ? 'episode' : 'episodes'}` : `All ${E.length}`; $('span', say).textContent = `${j ? ` on ${JOB[j].short.toLowerCase()}` : ''}${m ? ` in ${month(m)}` : ''}${j && a.length > 1 ? ', most first' : some ? '' : ', newest first'}`;
    if (some) { const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Clear'; b.setAttribute('aria-label', 'Clear episode filters'); b.onclick = () => { j = m = q.value = ''; draw(); }; say.append(b); }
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
/** Hide the proof and leave what to do, on every hat, until asked back. */
const shorten = on => { root.toggleAttribute('data-brief', on); $$('[data-short]').forEach(b => b.setAttribute('aria-pressed', String(!!b.dataset.short === on))); };
const brief = () => { try { return !!localStorage.getItem('everyhat-short'); } catch { return false; } };
let kept = []; try { kept = JSON.parse(localStorage.getItem('everyhat-kept') || '[]'); } catch {}
const save = () => { try { localStorage.setItem('everyhat-kept', JSON.stringify(kept)); } catch {} };
function marks() {
  $$('[data-keep]').forEach(b => {
    const on = kept.includes(b.dataset.keep);
    b.setAttribute('aria-pressed', String(on));
    const lbl = $('.keep-t', b) || $('span', b);
    if (lbl) lbl.textContent = on ? 'Kept' : 'Keep';
  });
  $$('[data-count]').forEach(x => { x.textContent = kept.length || ''; x.hidden = !kept.length; });
}
const find = async ids => { const I = await get('index'), at = Object.fromEntries(I.map(r => [r[0], JOBS[r[1]].id])), js = [...new Set(ids.map(i => at[i]).filter(Boolean))], L = (await Promise.all(js.map(lessons))).flat(); return ids.map(i => L.find(c => c.id === i)).filter(Boolean); };
async function keptlist() {
  const E = await get('episodes'), L = await find([...kept].reverse()), box = $('#keptlist'), b = $('#copyall'), allBtn = $('#kept-all');
  if (!L.length) { box.innerHTML = `<p class="none">Nothing here yet. Press Keep on any lesson and it waits here for you.</p>`; if (allBtn) allBtn.hidden = true; return; }
  rows(box, L, E, { compact: true }); b.hidden = false; if (allBtn) allBtn.hidden = false;
  b.onclick = () => copy(L.map(c => `${c.t}\n${c.i}\nDo this: ${c.d}\n${E[c.e].g}, ${day(E[c.e].d)}, at ${clock(c.a)}`).join('\n\n'), b, 'Copied');
}
async function copy(t, b, done) { const s = $('.copy-t', b) || $('span', b) || b, was = s.textContent; try { await navigator.clipboard.writeText(t); s.textContent = done; } catch { s.textContent = 'Couldn’t copy'; } setTimeout(() => s.isConnected && (s.textContent = was), 1500); }
const address = id => base ? new URL(cfg.to('l-' + id), location.origin).href : (root.dataset.share || location.href.split('#')[0]) + '#l-' + id;
async function another(scroll) {
  const [P, E] = await Promise.all([get('picks'), get('episodes')]), box = $('#any'); if (!box) { go('l-' + P[Math.random() * P.length | 0].id); return; }
  const was = $('h2 a', box)?.textContent; let c; do c = P[Math.random() * P.length | 0]; while (c.t === was);
  box.innerHTML = any(c, E); $$('canvas.hat', box).forEach(x => { drawn.observe(x); sized.observe(x); }); if (scroll) box.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth', block: 'center' }); else $('[data-any]', box).focus({ preventScroll: true });
}

/* ---- text size & theme controls ---- */
const sizeBtn = $('[data-size-open]'), sizeMenu = $('#size-menu');
function setSize(v, persist = true) {
  const s = v === '1' || v === '2' ? v : '0';
  if (s === '0') delete root.dataset.size; else root.dataset.size = s;
  if (persist) { try { localStorage.setItem('everyhat-size', s); } catch {} }
  $$('button[data-size]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.size === s)));
}
function toggleSizeMenu(open, returnFocus = false) {
  if (!sizeBtn || !sizeMenu) return;
  const next = open ?? sizeMenu.hidden;
  sizeMenu.hidden = !next;
  sizeBtn.setAttribute('aria-expanded', String(next));
  if (next) ($('[data-size][aria-pressed="true"]', sizeMenu) || $('[data-size]', sizeMenu))?.focus();
  else if (returnFocus) sizeBtn.focus();
}
$('.size-wrap')?.addEventListener('focusout', e => {
  if (sizeMenu && !sizeMenu.hidden && !e.currentTarget.contains(e.relatedTarget)) toggleSizeMenu(false, false);
});
const theme = () => root.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
function syncThemeUI() {
  const b = $('button[data-theme]'); if (!b) return;
  const dark = theme() === 'dark';
  b.setAttribute('aria-pressed', String(dark));
  b.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
}

/* ---- menus & presses ---- */
const dlg = $('#menu');
let menuOpener = null, menuNavigating = false;
function openMenu(opener) {
  toggleSizeMenu(false, false);
  menuOpener = opener || document.activeElement;
  menuNavigating = false;
  $('#menuwall').innerHTML ||= menu();
  const cur = here();
  $$('#menuwall a[data-job]').forEach(a => a.dataset.job === cur ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  $$('[data-open]').forEach(b => b.setAttribute('aria-expanded', 'true'));
  dlg.showModal();
  $$('canvas.hat', dlg).forEach(c => { drawn.observe(c); sized.observe(c); });
  $('[data-close]', dlg)?.focus();
}
dlg.addEventListener('close', () => {
  $$('[data-open]').forEach(b => b.setAttribute('aria-expanded', 'false'));
  if (!menuNavigating && menuOpener && menuOpener.isConnected) menuOpener.focus();
  menuNavigating = false;
});
dlg.addEventListener('click', e => e.target === dlg && dlg.close());

document.addEventListener('change', e => {
  const sel = e.target.closest?.('[data-listen-rate]');
  if (sel) setRate(sel.value);
});

document.addEventListener('submit', e => {
  const form = e.target.closest?.('form.find');
  if (!form || base) return;
  e.preventDefault();
  last.q = $('input', form)?.value || '';
  go('search');
});

document.addEventListener('click', e => {
  if (sizeMenu && !sizeMenu.hidden && !e.target.closest('.size-wrap')) toggleSizeMenu(false, false);
  const t = e.target.closest('a,button'); if (!t) return; const d = t.dataset;
  if ('listenToggle' in d) { if (reader.state === 'playing') pauseReading(); else if (reader.state === 'paused') resumeReading(); else startReading(); return; }
  if ('listenStop' in d) { stopReading(); return; }
  if ('sizeOpen' in d) { toggleSizeMenu(); return; }
  if ('size' in d) { setSize(d.size); return; }
  if (d.keep) { const i = kept.indexOf(d.keep); i < 0 ? kept.push(d.keep) : kept.splice(i, 1); save(); marks(); return; }
  if (d.copy) return copy(address(d.copy), t, 'Copied');
  if ('any' in d) return another(!t.closest('#any'));
  if ('again' in d) return show(here());
  if ('open' in d) { openMenu(t); return; }
  if ('close' in d) return dlg.close();
  if ('all' in d) { const on = t.getAttribute('aria-expanded') !== 'true'; $$('.part').forEach(x => { x.open = on; }); t.setAttribute('aria-expanded', String(on)); t.textContent = on ? 'Close all' : 'Open all'; return; }
  if ('allLessons' in d) { const on = t.getAttribute('aria-expanded') !== 'true'; const scope = t.closest('.list') || page; $$('.lesson-detail', scope).forEach(x => { x.open = on; }); t.setAttribute('aria-expanded', String(on)); t.textContent = on ? 'Close all details' : 'Open all details'; return; }
  if ('short' in d) { shorten(!!d.short); try { localStorage.setItem('everyhat-short', d.short); } catch {} return; }
  if ('theme' in d) { const n = theme() === 'dark' ? 'light' : 'dark'; root.dataset.theme = n; try { localStorage.setItem('everyhat-theme', n); } catch {} syncThemeUI(); return; }
  if (t.classList.contains('skip')) { e.preventDefault(); page.focus(); scrollTo({ top: 0, behavior: calm.matches ? 'auto' : 'smooth' }); return; }
  if (d.go) { e.preventDefault(); const el = $('#' + d.go); if (el) { el.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' }); el.setAttribute('tabindex', '-1'); el.focus({ preventScroll: true }); } return; }
  if (t.tagName !== 'A' || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
  const h = t.getAttribute('href') || '';
  if (h.startsWith('#') && h.length > 1) {
    const inPage = document.getElementById(h.slice(1));
    if (inPage && (inPage === page || page.contains(inPage))) {
      e.preventDefault();
      inPage.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' });
      if (inPage !== page) inPage.setAttribute('tabindex', '-1');
      inPage.focus({ preventScroll: true });
      return;
    }
  }
  if (base && h.startsWith(base) && h.includes('?')) return;
  const name = base ? (h.startsWith(base) && t.origin === location.origin ? h.slice(base.length).replace(/\/$/, '').replace(/^([elqg])\//, '$1-') : null) : h.startsWith('#') ? h.slice(1) : null;
  if (name === null) { if (/^https/.test(h)) { t.target = '_blank'; t.rel = 'noopener'; } return; }
  e.preventDefault(); if (dlg.open) { menuNavigating = true; dlg.close(); } go(name, e, d.job && JOB[d.job].ground);
});

const redraw = () => { $$('canvas.hat').forEach(c => c.width > 1 && hat(c)); stages.forEach(s => s.repaint()); syncThemeUI(); };
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', redraw);
new MutationObserver(redraw).observe(root, { attributeFilter: ['data-theme'] });

addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    if (sizeMenu && !sizeMenu.hidden) { e.preventDefault(); toggleSizeMenu(false, true); return; }
    if (!peek.hidden) { peek.hidden = true; return; }
  }
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); go('search'); }
});

/* ---- a cited lesson, shown where you are ---- */
const peek = $('#peek'); let pk;
if (matchMedia('(hover:hover)').matches) {
  page.addEventListener('pointerover', async e => { const a = e.target.closest('.cite'); clearTimeout(pk); if (!a) { peek.hidden = true; return; }
    pk = setTimeout(async () => { const I = await get('index'), E = await get('episodes'), r = I.find(x => x[0] === a.dataset.l); if (!r || !a.isConnected) return; $('b', peek).textContent = r[6]; $('span', peek).textContent = `${E[r[2]].g}, ${E[r[2]].w}`; peek.hidden = false; const q = a.getBoundingClientRect(), w = peek.offsetWidth; peek.style.left = Math.max(12, Math.min(innerWidth - w - 12, q.left)) + 'px'; peek.style.top = (q.bottom + peek.offsetHeight + 12 > innerHeight ? q.top - peek.offsetHeight - 8 : q.bottom + 8) + 'px'; }, 160); });
  addEventListener('scroll', () => { peek.hidden = true; }, { passive: true });
}
/* ---- which part of a long page you are in ---- */
function spy() {
  const links = $$('.in a'); if (!links.length) return;
  const io = new IntersectionObserver(es => es.forEach(x => {
    if (x.isIntersecting) links.forEach(a => {
      const on = a.dataset.go === x.target.id;
      a.classList.toggle('at', on);
      if (on) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
    });
  }), { rootMargin: '-20% 0px -70%' });
  links.forEach(a => { const s = $('#' + a.dataset.go); if (s) io.observe(s); });
}

try { const t = localStorage.getItem('everyhat-theme'); if (t && !root.dataset.theme) root.dataset.theme = t; } catch {}
try { setSize(root.dataset.size || localStorage.getItem('everyhat-size') || '0', false); } catch { setSize('0', false); }
syncThemeUI();
if (base) { const n = here(); dress({ on: page.dataset.on, ground: page.dataset.ground }, n); if ($('#any')) near($('#any')).then(() => get('picks')).then(async p => { $('#any').innerHTML = any(today(p), await get('episodes')); $$('#any canvas.hat').forEach(c => { drawn.observe(c); sized.observe(c); }); }); } else show(here());
