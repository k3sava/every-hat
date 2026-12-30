/* Every page as a string of HTML. The same functions build the finished files and run in the browser. */
import { JOBS, JOB, STAGES, MOVES } from './topics.js';

let STATIC_RECURRING = [];
if (typeof process !== 'undefined' && process.versions?.node) {
  try {
    const fs = await import('fs');
    STATIC_RECURRING = JSON.parse(fs.readFileSync(new URL('./data/recurring.json', import.meta.url), 'utf8'));
  } catch {}
}

export const cfg = { to: name => '#' + name };
const to = n => cfg.to(n);
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const M = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
export const day = d => `${M[+d.slice(5, 7) - 1]} ${d.slice(0, 4)}`;
export const clock = a => (a >= 3600 ? `${a / 3600 | 0}:${String(a / 60 % 60 | 0).padStart(2, '0')}` : `${a / 60 | 0}`) + ':' + String(a % 60).padStart(2, '0');
const full = d => `${+d.slice(8, 10)} ${M[+d.slice(5, 7) - 1]} ${d.slice(0, 4)}`;
const num = n => n.toLocaleString('en-US');
const hat = (id, on) => `<canvas class="hat" data-hat="${id}"${on ? ' data-on="colour"' : ''} aria-hidden="true"></canvas>`;
const cites = h => h.replace(/data-l="(c\d+)"/g, (m, id) => `href="${to('l-' + id)}" ${m}`);
const src = e => 'https://www.lennysnewsletter.com/p/' + e.s;

export const icon = {
  search: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg>',
  hats: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M2.5 17.5c3 1.4 16 1.4 19 0M6.500 17.8c0-6 .8-10.300 5.500-10.300s5.500 4.300 5.500 10.300M6.600 14.300c3.200 1 7.600 1 10.800 0"/></svg>',
  under: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 3.500h12v17l-6-4.500-6 4.500z"/></svg>',
  tape: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 20V9M8 20V5M12 20v-8M16 20V4M20 20v-9"/></svg>',
  moon: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M19.500 14.500A8 8 0 0 1 9.500 4.500a8 8 0 1 0 10 10z"/></svg>',
  out: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M8 16 17 7M9 7h8v8"/></svg>',
  link: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M10 14a4 4 0 0 0 5.700 0l3-3A4 4 0 0 0 13 5.300l-1 1M14 10a4 4 0 0 0-5.700 0l-3 3a4 4 0 0 0 5.700 5.700l1-1"/></svg>',
  listen: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 9.5h3.5L13 5.5v13l-4.5-4H5zM16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>',
  pause: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M8 5v14M16 5v14"/></svg>',
  stop: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="6" y="6" width="12" height="12" rx="1.5"/></svg>',
};

const listenBar = () => `<section class="listen" data-listen aria-label="Read aloud" hidden><div class="listen-in"><button type="button" class="btn listen-toggle" data-listen-toggle>${icon.listen}<span class="listen-t">Listen</span></button><button type="button" class="btn quiet listen-stop" data-listen-stop disabled>${icon.stop}<span>Stop</span></button><label class="listen-speed"><span>Speed</span><select data-listen-rate><option value="0.8">0.8×</option><option value="1" selected>1×</option><option value="1.25">1.25×</option><option value="1.5">1.5×</option><option value="1.75">1.75×</option><option value="2">2×</option></select></label><span class="listen-status" data-listen-status></span></div></section>`;

export const recurringItems = (items = []) => items.map(r => `<li><p class="rec-idea">${esc(r.idea)}</p><ul class="rec-themes" aria-label="Themes">${(r.themes || []).filter(t => JOB[t]).map(t => `<li><a class="tag" style="--g:${JOB[t].ground}" href="${to(t)}" data-job="${t}">${JOB[t].short}</a></li>`).join('')}</ul></li>`).join('');
const recurringSection = (items = STATIC_RECURRING) => `<section class="band recurring" id="recurring" aria-labelledby="recurring-h"><header><h2 id="recurring-h">Ideas that keep coming back</h2><p>Principles guests repeat across different jobs, with the hats where they come up.</p></header><ol class="reclist" id="reclist">${recurringItems(items)}</ol><p class="acts"><a class="btn quiet" href="${to('arguments')}">Where speakers disagree</a></p></section>`;

export function lesson(c, E, { job = true, compact = false } = {}) {
  const e = E[c.e], J = JOB[c.j], title = esc(c.t);
  const meta = `<p class="by"><span><a href="${to('e-' + e.s)}">${esc(e.g)}</a>, ${day(e.d)}, at ${clock(c.a)}</span>${job ? ` <a class="tag" style="--g:${J.ground}" href="${to(c.j)}" data-job="${c.j}">${J.short}</a>` : ''}${c.w !== 'now' && c.w !== 'job' ? ` <span class="need">${STAGES[c.w]}</span>` : ''}
<span class="actions"><button type="button" class="keep" data-keep="${c.id}" aria-pressed="false">${icon.under}<span class="keep-t">Keep</span><span class="sr-only"> — ${title}</span></button><button type="button" class="copy" data-copy="${c.id}">${icon.link}<span class="copy-t">Copy link</span><span class="sr-only"> — ${title}</span></button></span></p>`;
  const body = `<p>${esc(c.i)}</p>
<p class="do"><b>Do this</b> ${esc(c.d)}</p>
${c.l ? `<p class="but"><b>Watch out</b> ${esc(c.l)}</p>` : ''}`;
  if (compact) {
    return `<article class="lesson is-compact" data-id="${c.id}"><div class="lesson-head"><h3><a href="${to('l-' + c.id)}">${title}</a></h3>${meta}</div><details class="lesson-detail"><summary><span>Detail</span><span class="sr-only"> for ${title}</span></summary><div class="say">${body}</div></details></article>`;
  }
  return `<article class="lesson" data-id="${c.id}">
<h3><a href="${to('l-' + c.id)}">${title}</a></h3>
<div class="say">${body}${meta}</div></article>`;
}

const wall = (cls = '') => `<ul class="wall ${cls}">${JOBS.map(j => `<li><a href="${to(j.id)}" data-job="${j.id}" style="--g:${j.ground}">${hat(j.id, true)}<b>${j.name}</b><span>${j.line}</span></a></li>`).join('')}</ul>`;
const doit = r => `<p class="do"><b>${r.k}</b> ${cites(r.d)}</p>`;
/** One claim with its proof. `first` puts the action ahead of the proof. */
const row = (r, first) => `${r.b ? `<h3>${cites(r.b).replace(/[.:]$/, '')}</h3>` : ''}<div>${first && r.d ? doit(r) : ''}${r.t ? `<p class="why">${cites(r.t)}</p>` : ''}${!first && r.d ? doit(r) : ''}${(r.q || []).map(quote).join('')}</div>`;
const quote = q => `<figure class="q"><blockquote>${q.q}</blockquote><figcaption><a href="${to('l-' + q.id)}">${esc(q.g)}</a>, ${q.d}, at ${q.a}</figcaption></figure>`;

/** The questions whose answers lean on any of these lessons. */
export const citing = (Q, ids) => Q.filter(q => q.l.some(id => ids.includes(id)));
const crumbs = (...a) => `<nav class="crumbs crumb" aria-label="Where you are"><a href="${to('')}">Home</a>${a.map(([n, t]) => ` / ${n === null ? `<span aria-current="page">${t}</span>` : `<a href="${to(n)}">${t}</a>`}`).join('')}</nav>`;
/** Questions as a list. Each opens a page that answers it. */
export const qlist = (qs, { hats = false, short = false } = {}) => `<ul class="qlist">${qs.map(q => `<li><a href="${to('q-' + q.id)}" style="--g:${JOB[q.j].ground}">${hats ? hat(q.j) : ''}<b>${esc(q.q)}</b>${short ? `<span>${esc(q.short)}</span>` : ''}</a></li>`).join('')}</ul>`;
const ref = (c, E) => { const e = E[c.e]; return `<a class="cite" data-l="${c.id}" href="${to('l-' + c.id)}">${esc(e.g)}, ${day(e.d)}</a>`; };
const box = `<form class="find big" action="SEARCH" role="search">${icon.search}<input name="q" type="search" aria-label="What are you stuck on? Search the answers" placeholder="Try pricing, or no replies" autocomplete="off" enterkeyhint="search"></form>`;
const face = (id, more = '') => `<canvas class="portrait" data-face="${id}" ${more} role="img" aria-label="The same person, wearing a ${esc(id.split(',').map(i => HATNAME[i]).join(', a '))}"></canvas>`;
const front = (ground, h1, rest, art) => `<section class="face front" style="--g:${ground}"><div class="words"><h1>${h1}</h1>${rest}</div>${art}</section>`;

/** Where the site keeps a person's page. */
const person = p => `<a href="${to('g-' + p.k)}">${esc(p.n)}</a>`;
/** Other shows worth reading on the same subject. */
const further = (shows, j) => { const a = shows.filter(x => x.j.includes(j)); return a.length ? `<section class="band further"><h2>Read further on ${JOB[j].short.toLowerCase()}</h2><p class="note">Other interview shows with free transcripts. Nothing on this page comes from them.</p><ul>${a.map(x => `<li><h3>${esc(x.n)}</h3><p>${esc(x.a)}</p><a href="${x.u}" target="_blank" rel="noopener">Read a transcript<span class="sr-only"> on ${esc(x.n)}</span> ${icon.out}</a></li>`).join('')}</ul></section>` : ''; };

export const V = {
  home: ({ meta, start, pick, E, Q = [], recurring = STATIC_RECURRING }) => ({ title: 'Lessons from Lenny’s Podcast for founders who do every job', on: '', html: `
<section class="hero"><div class="words"><h1>You’re wearing every hat.</h1>
<p class="lede">Straight answers for the founder who does every job, from ${meta.episodes} episodes of Lenny’s Podcast.</p>
${box.replace('SEARCH', to('search'))}</div>
<div class="stage"><canvas id="pile" role="img" aria-label="One person with fifteen hats piled on their head, one for each job a founder does alone"></canvas><a id="tag" hidden></a></div></section>
${listenBar()}
${recurringSection(recurring)}
${Q.length ? `<section class="band asks"><h2>Questions founders ask</h2>${qlist(JOBS.map(j => Q.find(q => q.j === j.id)).filter(Boolean), { hats: true })}<p class="acts"><a class="btn" href="${to('questions')}">All ${Q.length} questions</a> <button type="button" class="btn quiet" data-any>Give me any lesson</button></p></section>` : ''}
<section class="band" id="hats"><h2>Or pick the hat you’re wearing</h2>${wall()}</section>
<section class="any" id="any">${pick ? any(pick, E) : ''}</section>
<section class="band moves"><header><h2>If you only do ten things</h2><p>${start.lede[0].t}</p></header><ol>${start.parts[0].groups[0].items.map((r, i) => `<li>${hat(MOVES[i])}<div>${row(r)}</div></li>`).join('')}</ol></section>
<section class="band months"><header><h2>${meta.episodes} episodes, by month</h2><p>Press a month to see who was on. Each block is an episode, in the color of its main hat.</p></header>${months(E)}</section>` }),

  job: ({ id, text, meta, Q = [], L, E }) => { const j = JOB[id], mine = Q.filter(q => q.j === id), i = JOBS.indexOf(j), next = JOBS[(i + 1) % JOBS.length], P = text.parts, holds = P[0], argue = P[1], use = P[2], q = P[3];
    return { title: j.title, on: 'hats', ground: j.ground, html: `
<section class="face" style="--g:${j.ground}"><div class="words"><h1>${j.name}</h1>${text.lede.map(r => `<p class="lede">${cites(r.t)}</p>`).join('')}</div>
${face(id)}</section>
${listenBar()}
<nav class="in" aria-label="On this page">${mine.length ? '<a href="#asks" data-go="asks">Questions</a>' : ''}<a href="#holds" data-go="holds">What holds</a><a href="#argue" data-go="argue">Where they disagree</a><a href="#use" data-go="use">Use it when</a><a href="#quotes" data-go="quotes">Quotes</a><a href="#all" data-go="all">All ${num(meta.n[id])} lessons</a></nav>
${mine.length ? `<section class="band asks" id="asks"><h2>Three questions, answered</h2>${qlist(mine, { short: true })}</section>` : ''}
<section class="band rules" id="holds"><header><h2>What holds, whoever you ask</h2><div class="pills" role="group" aria-label="How much to show"><button type="button" data-short="" aria-pressed="true">With the proof</button><button type="button" data-short="1" aria-pressed="false">Just what to do</button></div></header><ol>${holds.groups[0].items.map(r => `<li>${row(r, true)}</li>`).join('')}</ol></section>
<section class="band argue" id="argue" style="--g:${j.ground}"><h2>Where they disagree</h2><ul>${argue.groups[0].items.map(r => `<li>${row(r)}</li>`).join('')}</ul></section>
<section class="band use" id="use"><h2>Use it when</h2><div class="cols">${use.groups.filter(g => g.items.length).map(g => `<section><h3>${g.h.replace(/^When /, '').replace(/^./, m => m.toUpperCase())}</h3><ul>${g.items.map(r => `<li>${r.b ? `<b>${cites(r.b)}</b> ` : ''}<span${r.b ? ' class="why"' : ''}>${cites(r.t || '')}</span>${r.d ? ` ${cites(r.d)}` : ''}</li>`).join('')}</ul></section>`).join('')}</div></section>
<section class="band quotes" id="quotes"><h2>In their own words</h2><div>${q.groups[0].items.flatMap(r => r.q || []).map(quote).join('')}</div></section>
<section class="band list" id="all"><header><h2>All ${num(meta.n[id])} lessons</h2>${filters(id)}</header><div class="rows" data-list="${id}">${L ? L.slice(0, 20).map(c => lesson(c, E, { job: false, compact: true })).join('') : ''}</div></section>
<a class="next" href="${to(next.id)}" data-job="${next.id}" style="--g:${next.ground}"><span>Next hat</span><b>${next.name}</b>${hat(next.id, true)}</a>` }; },

  episodes: ({ E, meta }) => ({ title: `Lenny’s Podcast summaries: all ${meta.episodes} episodes, by guest`, on: 'episodes', html: `
<section class="top"><h1>${meta.episodes} episodes</h1><p class="lede">Find a guest, pick a hat, or press a month. Every one from June 2022 to December 2026, except one whose transcript is paid.</p></section>
<section class="band eps"><div class="find big">${icon.search}<input id="findep" type="search" aria-label="Find a guest or a subject" placeholder="Find a guest or a subject" autocomplete="off" enterkeyhint="search"></div>
<div class="pills" id="ephats" role="group" aria-label="Only this hat">${JOBS.map(j => `<button type="button" data-j="${j.id}" aria-pressed="false" style="--g:${j.ground}">${j.short}</button>`).join('')}</div>
<div class="shelf"><div class="side">${months(E)}<p class="key">Each block is an episode, in the color of its main hat.</p></div>
<div class="main"><p id="nep" aria-live="polite"><b>All ${meta.episodes}</b>, newest first</p><ul id="eplist">${eplist(E)}</ul></div></div></section>` }),

  episode: ({ e, E, L, Q = [], who = [] }) => { const i = E.indexOf(e), prev = E[i + 1], next = E[i - 1], top = L.reduce((a, c) => c.s > a.s ? c : a, L[0]), J = JOB[e.j[0]], also = most(E, J.id, e); return { title: `${e.g} on Lenny’s Podcast${E.filter(x => x.g === e.g).length > 1 ? `, ${day(e.d)}` : ''}: summary and ${e.n} lessons`, on: 'episodes', ground: J.ground, html: `
<section class="face front ep" style="--g:${J.ground}"><div class="words">${crumbs(['episodes', 'Episodes'], [null, day(e.d)])}<h1>${esc(e.g)}</h1><p class="who">${esc(cap(e.w))}</p>${who.length ? `<p class="behind">Everything from ${who.map(person).join(' and ')}</p>` : ''}<p class="lede">${esc(e.b)}</p>
<p class="acts"><a class="btn" href="${src(e)}">Listen or read on Lenny’s site ${icon.out}</a></p></div>${face(e.j.slice(0, 3).join(','))}</section>
${listenBar()}
<section class="band parts"><header><h2>${e.n} lessons</h2><button type="button" class="btn quiet" data-all aria-expanded="false">Open all</button></header><p class="note">In the order they came up, with the time in the episode. Press one to read it.</p>${L.map(c => part(c, c === top)).join('')}</section>
${Q.length ? `<section class="band related"><h2>Questions this episode helps answer</h2>${qlist(Q)}</section>` : ''}
${also.length ? `<section class="band also"><h2 class="worn">${hat(J.id)}<span>More on ${J.short.toLowerCase()}</span></h2><ul class="eps-more">${eplist(also, J.id)}</ul></section>` : ''}
<nav class="pair" aria-label="Episodes either side">${prev ? `<a href="${to('e-' + prev.s)}"><span>Earlier</span><b>${esc(prev.g)}</b></a>` : '<i></i>'}${next ? `<a href="${to('e-' + next.s)}"><span>Later</span><b>${esc(next.g)}</b></a>` : '<i></i>'}</nav>` }; },

  one: ({ c, E, story = '', who = [], run = [], like = [], held = [], fought = [], shows = [], Q = [] }) => { const e = E[c.e], j = JOB[c.j], title = esc(c.t); return { title: c.t, on: 'hats', ground: j.ground, html: `
<section class="card" style="--g:${j.ground}"><div class="words">${crumbs([c.j, j.name], [null, 'Lesson'])}<h1>${title}</h1><p class="lede">${esc(c.i)}</p></div>${hat(c.j, true)}</section>
${listenBar()}
<section class="band solo"><div><h2>Do this</h2><p class="big">${esc(c.d)}</p>${c.l ? `<h2>Watch out</h2><p>${esc(c.l)}</p>` : ''}</div>
<div>${c.q ? `<h2>In their words</h2><blockquote>${esc(c.q)}</blockquote>` : '<h2>Who said it</h2>'}<p class="by"><a href="${to('e-' + e.s)}">${esc(e.g)}</a>, ${esc(e.w)}. ${day(e.d)}, at ${clock(c.a)}.</p>
<p class="acts"><button type="button" class="btn" data-keep="${c.id}" aria-pressed="false">${icon.under}<span class="keep-t">Keep</span></button><button type="button" class="btn quiet" data-copy="${c.id}">${icon.link}<span class="copy-t">Copy link</span></button><a class="btn quiet" href="${src(e)}">The episode ${icon.out}</a></p></div></section>
${story ? `<section class="band solo"><div><h2>The story behind it</h2><p>${esc(story)}</p><p class="by">Summarized by AI from this part of the conversation.</p></div></section>` : ''}
${who.length ? `<section class="band people"><h2>The ${who.length > 1 ? 'people' : 'person'} behind it</h2>${who.map(p => `<div class="who-card"><h3>${person(p)}</h3><p>${esc(cap(p.w))}</p><p class="by">${p.L.length} lessons from ${p.eps.length > 1 ? `${p.eps.length} episodes` : 'one episode'}${p.hats.length ? `, mostly on ${p.hats.slice(0, 3).map(h => `<a href="${to(h)}">${JOB[h].short.toLowerCase()}</a>`).join(', ')}` : ''}. <a href="${to('g-' + p.k)}">Everything from ${esc(p.n)}</a></p></div>`).join('')}</section>` : ''}
${held.length ? `<section class="band argue" style="--g:${j.ground}"><h2>The bigger point it backs</h2><ul>${held.map(h => `<li>${row(h.r, true)}</li>`).join('')}</ul></section>` : ''}
${fought.length ? `<section class="band argue" style="--g:${j.ground}"><h2>Where guests disagree about it</h2><ul>${fought.map(h => `<li>${row(h.r)}</li>`).join('')}</ul></section>` : ''}
${like.length ? `<section class="band list"><h2>Close to this, from other guests</h2><div class="rows">${like.map(x => lesson(x, E)).join('')}</div></section>` : ''}
${run.length > 1 ? `<section class="band run"><h2>Where it came in the conversation</h2><ol>${run.map(x => `<li${x === c ? ' aria-current="true"' : ''}><time>${clock(x.a)}</time>${x === c ? `<b>${esc(x.t)}</b>` : `<a href="${to('l-' + x.id)}">${esc(x.t)}</a>`}</li>`).join('')}</ol><p class="acts"><a class="btn quiet" href="${to('e-' + e.s)}">All ${e.n} from this episode</a></p></section>` : ''}
${Q.length ? `<section class="band related"><h2>It helps answer</h2>${qlist(Q)}</section>` : ''}
${further(shows, c.j)}` }; },

  guests: ({ P }) => ({ title: `${P.length} guests of Lenny’s Podcast, and what each one teaches`, on: 'episodes', html: `
<section class="top"><h1>${P.length} people</h1><p class="lede">Everyone behind the lessons, A to Z. Open a name for all they taught, in one place.</p></section>
${[...new Set(P.map(p => p.n[0].toUpperCase()))].map(a => `<section class="band abc"><h2>${a}</h2><ul>${P.filter(p => p.n[0].toUpperCase() === a).map(p => `<li><a href="${to('g-' + p.k)}"><b>${esc(p.n)}</b><span>${esc(cap(p.w))}</span></a></li>`).join('')}</ul></section>`).join('')}` }),

  guest: ({ p, E, Q = [], fought = [], near = [], shows = [] }) => { const J = JOB[p.hats[0]] || JOB.founder, best = [...p.L].sort((a, b) => b.s - a.s).slice(0, 3), quotes = best.concat(p.L).filter((c, i, a) => c.q && a.indexOf(c) === i).slice(0, 4); return { title: `${p.n}: ${p.L.length} lessons from Lenny’s Podcast`, on: 'episodes', ground: J.ground, html: `
<section class="face front ep" style="--g:${J.ground}"><div class="words">${crumbs(['guests', 'People'], [null, esc(p.n)])}<h1>${esc(p.n)}</h1><p class="who">${esc(cap(p.w))}</p><p class="lede">${p.L.length} lessons from ${p.eps.length > 1 ? `${p.eps.length} episodes` : 'one episode'}${p.with.length ? `, some shared with ${esc(p.with.join(' and '))}` : ''}.</p>
<p class="acts">${p.hats.map(h => `<a class="tag" style="--g:${JOB[h].ground}" href="#h-${h}">${JOB[h].short} ${p.L.filter(c => c.j === h).length}</a>`).join(' ')}</p></div>${face(p.hats.slice(0, 3).join(',') || 'founder')}</section>
${listenBar()}
${p.about || p.links?.length ? `<section class="band solo">${p.about ? `<div><h2>What they keep saying</h2><p>${esc(p.about)}</p><p class="by">Summarized by AI from the lessons below.</p></div>` : ''}${p.links?.length ? `<div><h2>Where to find them</h2><ul class="ext-links">${p.links.map(u => `<li><a href="${esc(u)}" target="_blank" rel="noopener nofollow">${esc(u.replace(/^https:\/\/(www\.)?/, '').replace(/\/$/, ''))}</a></li>`).join('')}</ul></div>` : ''}</section>` : ''}
${best.length ? `<section class="band list"><h2>Start with these</h2><div class="rows">${best.map(x => lesson(x, E)).join('')}</div></section>` : ''}
${quotes.length ? `<section class="band quotes"><h2>Lines from the conversation${p.eps.length > 1 ? 's' : ''}</h2><div>${quotes.map(c => quote({ q: `“${esc(c.q.replace(/^[“"]|[”"]$/g, ''))}”`, id: c.id, g: c.t, d: day(E[c.e].d), a: clock(c.a) })).join('')}</div></section>` : ''}
<section class="band parts"><header><h2>Everything, by hat</h2><button type="button" class="btn quiet" data-all aria-expanded="false">Open all</button></header>${p.hats.map(h => `<h3 class="hatline" id="h-${h}">${hat(h)}<a href="${to(h)}">${JOB[h].name}</a></h3>${p.L.filter(c => c.j === h).map(c => part(c, false, 'h4')).join('')}`).join('')}</section>
<section class="band asks"><h2>The episode${p.eps.length > 1 ? 's' : ''}</h2><ul class="eps-more">${eplist(p.eps.map(i => E[i]))}</ul></section>
${fought.length ? `<section class="band argue" style="--g:${J.ground}"><h2>Where ${esc(p.n)} comes into a disagreement</h2><ul>${fought.slice(0, 5).map(h => `<li>${row(h.r)}</li>`).join('')}</ul></section>` : ''}
${Q.length ? `<section class="band related"><h2>Questions these lessons help answer</h2>${qlist(Q.slice(0, 8))}</section>` : ''}
${near.length ? `<section class="band abc"><h2>Guests who cover the same ground</h2><ul>${near.map(x => `<li><a href="${to('g-' + x.k)}"><b>${esc(x.n)}</b><span>${esc(cap(x.w))}</span></a></li>`).join('')}</ul></section>` : ''}
${further(shows, J.id)}` }; },

  questions: ({ Q }) => ({ title: `${Q.length} questions founders ask, answered`, on: 'questions', html: `
${front('#ffe45c', `${Q.length} questions, answered`, '<p class="lede">Each answer is short, says what to do first, and names the guests behind it.</p>', face('demand'))}
${JOBS.map(j => [j, Q.filter(q => q.j === j.id)]).filter(x => x[1].length).map(([j, q]) => `<section class="band asks"><h2 class="worn">${hat(j.id)}<a href="${to(j.id)}">${j.name}</a></h2>${qlist(q, { short: true })}</section>`).join('')}` }),

  q: ({ a, by, E, Q, date }) => { const j = JOB[a.j], guests = Object.values(by).map(c => [E[c.e].g, c.id]), said = t => { let h = esc(t); for (const [g, id] of guests) if (h.includes(g) && !h.includes(g + '</a>')) h = h.replace(g, `<a class="cite" data-l="${id}" href="${to('l-' + id)}">${g}</a>`); return h; }, also = (a.related || []).map(id => Q.find(q => q.id === id)).filter(Boolean), more = [...also, ...Q.filter(q => q.j === a.j && q.id !== a.id && !also.includes(q))].slice(0, 4);
    return { title: a.title, on: 'questions', ground: j.ground, html: `
<article><section class="face front ask" style="--g:${j.ground}"><div class="words">${crumbs(['questions', 'Questions'], [a.j, j.name])}<h1>${esc(a.q)}</h1><p class="answer lede">${esc(a.short)}</p></div>${face(a.j)}</section>
${listenBar()}
${a.steps?.length ? `<section class="band steps"><h2>${esc(a.hs)}</h2><ol>${a.steps.map(s => `<li><p>${esc(s.t)}</p>${s.l?.length ? `<p class="by">${s.l.map(id => ref(by[id], E)).join(' ')}</p>` : ''}</li>`).join('')}</ol></section>` : ''}
${a.evidence?.length ? `<section class="band evidence"><h2>${esc(a.he)}</h2><ul>${a.evidence.map(x => { const c = by[x.l], e = E[c.e]; return `<li><p>${esc(x.t)}</p><p class="by"><a href="${to('e-' + e.s)}">${esc(e.g)}</a>, ${esc(e.w)}. ${day(e.d)}, at ${clock(c.a)}. <a href="${to('l-' + c.id)}">The lesson<span class="sr-only">: ${esc(c.t)}</span></a></p></li>`; }).join('')}</ul></section>` : ''}
${a.split || a.watch ? `<section class="band solo">${a.split ? `<div><h2>${esc(a.hd || 'Where guests disagree')}</h2><p>${said(a.split)}</p></div>` : ''}${a.watch ? `<div><h2>Watch out</h2><p>${said(a.watch)}</p></div>` : ''}</section>` : ''}
${a.asks?.length ? `<section class="band faq">${a.asks.map(x => `<div><h2>${esc(x.q)}</h2><p>${said(x.a)}</p><p class="by">${x.l.map(id => ref(by[id], E)).join(' ')}</p></div>`).join('')}</section>` : ''}
<section class="band"><p class="updated">Updated <time datetime="${date}">${full(date)}</time>. Written with AI from the lessons linked here, then checked against them. <a href="${to('about')}">How it’s made</a></p></section></article>
${more.length ? `<section class="band related"><h2>Next questions</h2>${qlist(more)}</section>` : ''}
<a class="next" href="${to(a.j)}" data-job="${a.j}" style="--g:${j.ground}"><span>More under this hat</span><b>${j.name}</b>${hat(a.j, true)}</a>` }; },

  search: ({ meta }) => ({ title: 'Search', on: 'search', html: `
<section class="top seek"><h1><label for="q">What are you stuck on?</label></h1><div class="over">${face('demand', 'data-room=".3" data-ink')}</div><div class="find big">${icon.search}<input id="q" type="search" placeholder="Try pricing, or a guest" autocomplete="off" enterkeyhint="search"></div>
<div class="pills" id="jobs" role="group" aria-label="Only this hat">${JOBS.map(j => `<button type="button" data-j="${j.id}" aria-pressed="false" style="--g:${j.ground}">${j.short}</button>`).join('')}</div><p id="nq" aria-live="polite">${num(meta.lessons)} lessons to look through</p></section>
${listenBar()}
<section class="band asks" id="foundq" hidden><h2>Questions</h2><div></div></section>
<section class="band list"><header class="list-bar" id="found-bar" hidden><h2>Lessons</h2><button type="button" class="btn quiet" data-all-lessons aria-expanded="false">Open all details</button></header><div class="rows" id="found"></div><div class="tries" id="tries"></div></section>` }),

  kept: () => ({ title: 'Kept under your hat', on: 'kept', html: `
${front('#a9a4ee', 'Kept under your hat', '<p class="lede">Lessons you keep stay in this browser. Nobody else sees them.</p><p class="acts"><button type="button" class="btn" id="copyall" hidden>Copy them all as text</button></p>', face('marketing', 'data-card'))}
${listenBar()}
<section class="band list"><header class="list-bar"><h2 class="sr-only">Saved lessons</h2><button type="button" class="btn quiet" id="kept-all" data-all-lessons aria-expanded="false" hidden>Open all details</button></header><div class="rows" id="keptlist"></div></section>` }),

  arguments: ({ args }) => ({ title: 'Where Lenny’s Podcast guests disagree', on: 'arguments', html: `
${front('transparent', 'Good people disagree', `<p class="lede">${args.reduce((n, a) => n + a.items.length, 0)} questions the guests answer differently, and what to do if you work alone.</p>`, `<div class="duo"><div style="--g:${JOB.strategy.ground}">${face('strategy', 'data-look="1"')}</div><div style="--g:${JOB.design.ground}">${face('design', 'data-look="-1" data-flip')}</div></div>`)}
${listenBar()}
${args.map(a => `<section class="band argue" style="--g:${JOB[a.j].ground}"><h2 class="worn">${hat(a.j)}<a href="${to(a.j)}">${JOB[a.j].name}</a></h2><ul>${a.items.map(r => `<li>${row(r)}</li>`).join('')}</ul></section>`).join('')}` }),

  start: ({ text }) => { const [moves, argue, eps] = text.parts; return { title: 'Fourteen episodes of Lenny’s Podcast to start with', on: 'episodes', html: `
${front('#ffe45c', 'Fourteen to start with', text.lede.map(r => `<p class="lede">${cites(r.t)}</p>`).join(''), face('selling,marketing,building'))}
${listenBar()}
<section class="band rules"><h2>${moves.h}</h2><ol>${moves.groups[0].items.map(r => `<li>${row(r, true)}</li>`).join('')}</ol></section>
<section class="band argue" style="--g:#ffe45c"><h2>${argue.h}</h2><ul>${argue.groups[0].items.map(r => `<li>${row(r)}</li>`).join('')}</ul></section>
<section class="band use"><h2>${eps.h}</h2><p class="note">${eps.groups[0].items.map(r => cites(r.t)).join(' ')}</p><div class="cols">${eps.groups.slice(1).map(g => `<section><h3>${g.h}</h3><ul>${g.items.map(r => r.b ? `<li><b>${cites(r.b)}</b> ${cites(r.t || '')}${(r.q || []).map(quote).join('')}</li>` : `<li class="weak">${cites(r.t)}</li>`).join('')}</ul></section>`).join('')}</div></section>` }; },

  about: ({ meta, Q = [] }) => ({ title: 'How these lessons were made, and how far to trust them', on: 'about', html: `
${front(JOB.founder.ground, 'About wear any hat', '<p class="lede">Most business advice is written for teams. This is for the person who is the team.</p>', face('founder'))}
${listenBar()}
<section class="band about"><div>
<h2>What it is</h2><p>${num(meta.lessons)} lessons from ${meta.episodes} episodes of <a href="https://www.lennysnewsletter.com/podcast">Lenny’s Podcast</a>, June 2022 to December 2026, sorted into the fifteen jobs one founder does. Lenny Rachitsky asks the questions and the guests have the answers. If something here helps, go and listen to the whole conversation.</p>
<p>It is made by a listener, free to read, and not connected with Lenny Rachitsky or the podcast.</p>
<h2>How it was made</h2><p>Software read every transcript from the first line to the last and wrote the lessons in short, plain words. AI did that reading and writing. Every quotation was then matched to its transcript, word for word.</p>
${Q.length ? `<p>The answers to <a href="${to('questions')}">${Q.length} questions</a> were written the same way, each from the lessons it links to, and every line was checked against them.</p>` : ''}
<p>The pictures are not AI images. AI helped write the drawing code, and that code inks every hat, stroke by stroke, in your browser as you look at it. No page here loads a picture file.</p></div><div>
<h2>How far to trust it</h2><p>“Do this” lines are suggestions, not the guest’s words. Numbers are mostly a guest’s own account of their own company. Advice from 2022 and 2023 about AI tools, search and social media may be out of date, so every lesson carries its date.</p>
<p>One episode is missing, with Jack Brody of Suno, because its transcript is for paying subscribers.</p>
<h2>Where the words come from</h2><p>Transcripts come from Lenny’s public folder and <a href="https://github.com/LennysNewsletter/lennys-newsletterpodcastdata">starter pack</a>, and from <a href="https://github.com/ChatPRD/lennys-podcast-transcripts">ChatPRD’s copy</a>. They stay Lenny’s. This site holds only short quotations, each with its guest, date and time.</p>
<p><a href="https://github.com/RefoundAI/lenny-skills">Refound’s skills</a> for product managers served as a checklist, so nothing obvious was missed.</p></div></section>` }),

  lost: () => ({ title: 'Not here', on: '404', html: `${front(JOB.demand.ground, 'That page isn’t here', `<p class="lede">The address may have a letter missing.</p><p class="acts"><a class="btn" href="${to('')}">Go to the front page</a></p>`, face('demand'))}` }),
};

const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
export const HATNAME = { selling: 'fedora with a price ticket', operating: 'conductor’s cap', growth: 'straw hat with a seedling on top', people: 'bellhop’s cap', marketing: 'ringmaster’s top hat', design: 'pink beret', strategy: 'general’s bicorne', demand: 'deerstalker', building: 'hard hat', speaking: 'newsboy cap', careers: 'cowboy hat', security: 'constable’s helmet', self: 'nightcap', future: 'space helmet', founder: 'paper crown' };
export const any = (c, E) => { const j = JOB[c.j], e = E[c.e]; return `<div style="--g:${j.ground}"><p class="crumb"><a href="${to(c.j)}">${j.name}</a></p><h2><a href="${to('l-' + c.id)}">${esc(c.t)}</a></h2><p class="lede">${esc(c.d)}</p><p class="by"><a href="${to('e-' + e.s)}">${esc(e.g)}</a>, ${day(e.d)}</p><p class="acts"><button type="button" class="btn" data-any>Another one</button></p>${hat(c.j, true)}</div>`; };
/** Episodes as a list. With a hat chosen, each says how much of it is about that. */
export const eplist = (E, on) => E.map(e => { const j = JOB[on || e.j[0]], n = on ? e.k[e.j.indexOf(on)] : e.n; return `<li><a href="${to('e-' + e.s)}"><b>${esc(e.g)}</b><time datetime="${e.d}">${day(e.d)}</time><em>${esc(cap(e.w))}</em><span>${esc(e.b)}</span><i><u style="--g:${j.ground}">${j.short}</u>${on ? `${n} of its ${e.n} lessons` : `${n} lessons`}</i></a></li>`; }).join('');
/** The episodes with the most to say under one hat. */
const most = (E, j, not) => E.filter(e => e !== not && e.g !== not.g && e.j.includes(j)).sort((a, b) => b.k[b.j.indexOf(j)] - a.k[a.j.indexOf(j)]).slice(0, 3);
/** One lesson on its episode's page: a line that opens. */
const part = (c, open, tag = 'h3') => { const J = JOB[c.j], title = esc(c.t); return `<details class="part" data-id="${c.id}" id="${c.id}"${open ? ' open' : ''}><summary><time>${clock(c.a)}</time><${tag}>${title}</${tag}><u style="--g:${J.ground}">${J.short}</u></summary><div class="say"><p>${esc(c.i)}</p>
<p class="do"><b>Do this</b> ${esc(c.d)}</p>
${c.l ? `<p class="but"><b>Watch out</b> ${esc(c.l)}</p>` : ''}
${c.q ? `<blockquote>${esc(c.q)}</blockquote>` : ''}
<p class="by"><button type="button" class="keep" data-keep="${c.id}" aria-pressed="false">${icon.under}<span class="keep-t">Keep</span><span class="sr-only"> — ${title}</span></button><button type="button" class="copy" data-copy="${c.id}">${icon.link}<span class="copy-t">Copy link</span><span class="sr-only"> — ${title}</span></button><a class="own" href="${to('l-' + c.id)}">Its own page<span class="sr-only">: ${title}</span></a></p></div></details>`; };
/** Every month as something you can press: one block an episode, in the color of its main hat. */
const LONG = 'January February March April May June July August September October November December'.split(' ');
export const month = m => `${LONG[+m.slice(5) - 1]} ${m.slice(0, 4)}`;
const months = E => { const by = {}; E.forEach((e, i) => (by[e.d.slice(0, 7)] ||= []).push(i)); const ys = [...new Set(E.map(e => e.d.slice(0, 4)))];
  return `<div class="map" data-map data-years="${ys.join(',')}"><div class="yr mons" aria-hidden="true"><b></b>${M.map(m => `<span>${m[0]}</span>`).join('')}</div>${ys.map(y => `<div class="yr" data-y="${y}"><b>${y}</b>${M.map((mn, k) => { const m = `${y}-${String(k + 1).padStart(2, '0')}`, a = by[m]; return a ? `<a href="${to('episodes')}?m=${m}" data-m="${m}" aria-label="${mn} ${y}, ${a.length} ${a.length === 1 ? 'episode' : 'episodes'}"><span class="mname" aria-hidden="true">${mn}</span><span class="mbars" aria-hidden="true">${a.map(i => `<i data-e="${i}" style="--g:${JOB[E[i].j[0]].ground}"></i>`).join('')}</span></a>` : '<span class="mempty" aria-hidden="true"></span>'; }).join('')}</div>`).join('')}</div>`; };
const filters = id => `<div class="pills" data-filter="${id}" role="group" aria-label="Show">${[['', 'All'], ['now', 'Works alone'], ['customers', 'Needs customers'], ...(id === 'careers' ? [['job', 'For a job']] : [])].map(([k, n], i) => `<button type="button" data-w="${k}" aria-pressed="${!i}">${n}</button>`).join('')}<div class="find">${icon.search}<input type="search" placeholder="Find in these" autocomplete="off" aria-label="Find in these lessons"></div><button type="button" class="all-det" data-all-lessons aria-expanded="false">Open all details</button></div>`;
export const menu = () => wall('small');
