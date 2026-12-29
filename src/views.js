/* Every page as a string of HTML. The same functions build the finished files and run in the browser. */
import { JOBS, JOB, STAGES, MOVES } from './topics.js';

export const cfg = { to: name => '#' + name };
const to = n => cfg.to(n);
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const M = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
export const day = d => `${M[+d.slice(5, 7) - 1]} ${d.slice(0, 4)}`;
export const clock = a => (a >= 3600 ? `${a / 3600 | 0}:${String(a / 60 % 60 | 0).padStart(2, '0')}` : `${a / 60 | 0}`) + ':' + String(a % 60).padStart(2, '0');
const num = n => n.toLocaleString('en-US');
const hat = (id, on) => `<canvas class="hat" data-hat="${id}"${on ? ' data-on="colour"' : ''} aria-hidden="true"></canvas>`;
const cites = h => h.replace(/data-l="(c\d+)"/g, (m, id) => `href="${to('l-' + id)}" ${m}`);
const src = e => 'https://www.lennysnewsletter.com/p/' + e.s;

export const icon = {
  search: '<svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg>',
  hats: '<svg viewBox="0 0 24 24"><path d="M2.5 17.5c3 1.4 16 1.4 19 0M6.500 17.8c0-6 .8-10.300 5.500-10.300s5.500 4.300 5.500 10.300M6.600 14.300c3.200 1 7.600 1 10.800 0"/></svg>',
  under: '<svg viewBox="0 0 24 24"><path d="M6 3.500h12v17l-6-4.500-6 4.500z"/></svg>',
  tape: '<svg viewBox="0 0 24 24"><path d="M4 20V9M8 20V5M12 20v-8M16 20V4M20 20v-9"/></svg>',
  moon: '<svg viewBox="0 0 24 24"><path d="M19.500 14.500A8 8 0 0 1 9.500 4.500a8 8 0 1 0 10 10z"/></svg>',
  out: '<svg viewBox="0 0 24 24"><path d="M8 16 17 7M9 7h8v8"/></svg>',
  link: '<svg viewBox="0 0 24 24"><path d="M10 14a4 4 0 0 0 5.700 0l3-3A4 4 0 0 0 13 5.300l-1 1M14 10a4 4 0 0 0-5.700 0l-3 3a4 4 0 0 0 5.700 5.700l1-1"/></svg>',
};

export function lesson(c, E, { job = true, wide = false } = {}) {
  const e = E[c.e], J = JOB[c.j];
  return `<article class="lesson${wide ? ' wide' : ''}" data-id="${c.id}">
<h3><a href="${to('l-' + c.id)}">${esc(c.t)}</a></h3>
<div class="say"><p>${esc(c.i)}</p>
<p class="do"><b>Do this</b> ${esc(c.d)}</p>
${c.l ? `<p class="but"><b>Watch out</b> ${esc(c.l)}</p>` : ''}
${wide && c.q ? `<blockquote>${esc(c.q)}</blockquote>` : ''}
<p class="by"><span><a href="${to('e-' + e.s)}">${esc(e.g)}</a>, ${day(e.d)}, at ${clock(c.a)}</span>${job ? ` <a class="tag" style="--g:${J.ground}" href="${to(c.j)}">${J.short}</a>` : ''}${c.w !== 'now' && c.w !== 'job' ? ` <span class="need">${STAGES[c.w]}</span>` : ''}
<button class="keep" data-keep="${c.id}" aria-pressed="false">${icon.under}<span>Keep</span></button><button class="copy" data-copy="${c.id}">${icon.link}<span>Copy link</span></button></p></div></article>`;
}

const wall = (cls = '') => `<ul class="wall ${cls}">${JOBS.map(j => `<li><a href="${to(j.id)}" data-job="${j.id}" style="--g:${j.ground}">${hat(j.id, true)}<b>${j.name}</b><span>${j.line}</span></a></li>`).join('')}</ul>`;
const row = r => `${r.b ? `<h3>${cites(r.b).replace(/[.:]$/, '')}</h3>` : ''}<div>${r.t ? `<p>${cites(r.t)}</p>` : ''}${r.d ? `<p class="do"><b>${r.k}</b> ${cites(r.d)}</p>` : ''}${(r.q || []).map(quote).join('')}</div>`;
const quote = q => `<figure class="q"><blockquote>${q.q}</blockquote><figcaption><a href="${to('l-' + q.id)}">${esc(q.g)}</a>, ${q.d}, at ${q.a}</figcaption></figure>`;

const face = (id, more = '') => `<canvas class="portrait" data-face="${id}" ${more} role="img" aria-label="The same person, wearing a ${esc(id.split(',').map(i => HATNAME[i]).join(', a '))}"></canvas>`;
const front = (ground, h1, rest, art) => `<section class="face front" style="--g:${ground}"><div class="words"><h1>${h1}</h1>${rest}</div>${art}</section>`;

export const V = {
  home: ({ meta, start, pick, E }) => ({ title: 'every hat', on: '', html: `
<section class="hero"><div class="words"><h1>You’re wearing every hat.</h1>
<p class="lede">So here are ${num(meta.lessons)} lessons from ${meta.episodes} episodes of Lenny’s Podcast, sorted by the job you’re doing right now.</p>
<p class="acts"><a class="btn" href="${to('search')}">Search the lessons</a> <button class="btn quiet" data-any>Give me any one</button></p></div>
<div class="stage"><canvas id="pile" role="img" aria-label="One person with fifteen hats piled on their head, one for each job a founder does alone"></canvas><a id="tag" hidden></a></div></section>
<section class="band" id="hats"><h2>Pick the one you need</h2>${wall()}</section>
<section class="any" id="any">${pick ? any(pick, E) : ''}</section>
<section class="band moves"><header><h2>If you only do ten things</h2><p>${start.lede[0].t}</p></header><ol>${start.parts[0].groups[0].items.map((r, i) => `<li>${hat(MOVES[i])}<div>${row(r)}</div></li>`).join('')}</ol></section>
<section class="band years"><header><h2>${meta.episodes} episodes, one stroke each</h2><p>Taller means more lessons here. The colour is the hat it fits best.</p></header>${years(E)}</section>` }),

  job: ({ id, text, meta }) => { const j = JOB[id], i = JOBS.indexOf(j), next = JOBS[(i + 1) % JOBS.length], P = text.parts, holds = P[0], argue = P[1], use = P[2], q = P[3];
    return { title: j.name, on: 'hats', ground: j.ground, html: `
<section class="face" style="--g:${j.ground}"><div class="words"><h1>${j.name}</h1>${text.lede.map(r => `<p class="lede">${cites(r.t)}</p>`).join('')}</div>
${face(id)}</section>
<nav class="in" aria-label="On this page"><a href="#" data-go="holds">What holds</a><a href="#" data-go="argue">Where they disagree</a><a href="#" data-go="use">Use it when</a><a href="#" data-go="quotes">Quotes</a><a href="#" data-go="all">All ${num(meta.n[id])} lessons</a></nav>
<section class="band rules" id="holds"><h2>What holds, whoever you ask</h2><ol>${holds.groups[0].items.map(r => `<li>${row(r)}</li>`).join('')}</ol></section>
<section class="band argue" id="argue" style="--g:${j.ground}"><h2>Where they disagree</h2><ul>${argue.groups[0].items.map(r => `<li>${row(r)}</li>`).join('')}</ul></section>
<section class="band use" id="use"><h2>Use it when</h2><div class="cols">${use.groups.filter(g => g.items.length).map(g => `<section><h3>${g.h.replace(/^When /, '').replace(/^./, m => m.toUpperCase())}</h3><ul>${g.items.map(r => `<li>${r.b ? `<b>${cites(r.b)}</b> ` : ''}${cites(r.t || '')}${r.d ? ` ${cites(r.d)}` : ''}</li>`).join('')}</ul></section>`).join('')}</div></section>
<section class="band quotes" id="quotes"><h2>In their own words</h2><div>${q.groups[0].items.flatMap(r => r.q || []).map(quote).join('')}</div></section>
<section class="band list" id="all"><header><h2>All ${num(meta.n[id])} lessons</h2>${filters(id)}</header><div class="rows" data-list="${id}"></div></section>
<a class="next" href="${to(next.id)}" data-job="${next.id}" style="--g:${next.ground}"><span>Next hat</span><b>${next.name}</b>${hat(next.id, true)}</a>` }; },

  episodes: ({ E, meta }) => ({ title: 'Episodes', on: 'episodes', html: `
<section class="top"><h1>${meta.episodes} episodes</h1><p class="lede">Every one from June 2022 to December 2026, except one whose transcript is paid. Each stroke is an episode. Taller means more lessons here.</p></section>
<section class="band years">${years(E)}</section>
<section class="band eps"><header><label class="find">${icon.search}<input id="findep" type="search" placeholder="Find a guest or a subject" autocomplete="off"></label><p id="nep" aria-live="polite"></p></header><ul id="eplist">${eplist(E)}</ul></section>` }),

  episode: ({ e, E, L }) => { const i = E.indexOf(e), prev = E[i + 1], next = E[i - 1]; return { title: e.g, on: 'episodes', ground: JOB[e.j[0]].ground, html: `
<section class="face front ep" style="--g:${JOB[e.j[0]].ground}"><div class="words"><p class="crumb"><a href="${to('episodes')}">Episodes</a> / ${day(e.d)}</p><h1>${esc(e.g)}</h1><p class="who">${esc(cap(e.w))}</p><p class="lede">${esc(e.b)}</p>
<p class="acts"><a class="btn" href="${src(e)}">Listen or read on Lenny’s site ${icon.out}</a></p></div>${face(e.j.slice(0, 6).join(','))}</section>
<section class="band list tapeline"><h2>${e.n} lessons, in the order they came up</h2><div class="rows">${L.map(c => lesson(c, E)).join('')}</div></section>
<nav class="pair">${prev ? `<a href="${to('e-' + prev.s)}"><span>Earlier</span><b>${esc(prev.g)}</b></a>` : '<i></i>'}${next ? `<a href="${to('e-' + next.s)}"><span>Later</span><b>${esc(next.g)}</b></a>` : '<i></i>'}</nav>` }; },

  one: ({ c, E, near, like }) => { const e = E[c.e], j = JOB[c.j]; return { title: c.t, on: 'hats', ground: j.ground, html: `
<section class="card" style="--g:${j.ground}"><div class="words"><p class="crumb"><a href="${to(c.j)}">${j.name}</a></p><h1>${esc(c.t)}</h1><p class="lede">${esc(c.i)}</p></div>${hat(c.j, true)}</section>
<section class="band solo"><div><h2>Do this</h2><p class="big">${esc(c.d)}</p>${c.l ? `<h2>Watch out</h2><p>${esc(c.l)}</p>` : ''}</div>
<div>${c.q ? `<h2>In their words</h2><blockquote>${esc(c.q)}</blockquote>` : '<h2>Who said it</h2>'}<p class="by"><a href="${to('e-' + e.s)}">${esc(e.g)}</a>, ${esc(e.w)}. ${day(e.d)}, at ${clock(c.a)}.</p>
<p class="acts"><button class="btn" data-keep="${c.id}" aria-pressed="false">${icon.under}<span>Keep</span></button><button class="btn quiet" data-copy="${c.id}">${icon.link}<span>Copy link</span></button><a class="btn quiet" href="${src(e)}">The episode ${icon.out}</a></p></div></section>
${near.length ? `<section class="band list"><h2>More from ${esc(e.g)}</h2><div class="rows">${near.map(x => lesson(x, E)).join('')}</div></section>` : ''}
${like.length ? `<section class="band list"><h2>Others under this hat</h2><div class="rows">${like.map(x => lesson(x, E, { job: false })).join('')}</div></section>` : ''}` }; },

  search: ({ meta }) => ({ title: 'Search', on: 'search', html: `
<section class="top seek"><h1><label for="q">What are you stuck on?</label></h1><div class="over">${face('demand', 'data-room=".3" data-ink')}</div><label class="find big">${icon.search}<input id="q" type="search" placeholder="Try pricing, or a guest" autocomplete="off" enterkeyhint="search"></label>
<div class="pills" id="jobs" role="group" aria-label="Only this hat">${JOBS.map(j => `<button data-j="${j.id}" aria-pressed="false" style="--g:${j.ground}">${j.short}</button>`).join('')}</div><p id="nq" aria-live="polite">${num(meta.lessons)} lessons</p></section>
<section class="band list"><div class="rows" id="found"></div><div class="tries" id="tries"></div></section>` }),

  kept: () => ({ title: 'Kept under your hat', on: 'kept', html: `
${front('#a9a4ee', 'Kept under your hat', '<p class="lede">Lessons you keep stay in this browser. Nobody else sees them.</p><p class="acts"><button class="btn" id="copyall" hidden>Copy them all as text</button></p>', face('marketing', 'data-card'))}
<section class="band list"><div class="rows" id="keptlist"></div></section>` }),

  arguments: ({ args }) => ({ title: 'Arguments', on: 'arguments', html: `
${front('transparent', 'Good people disagree', `<p class="lede">${args.reduce((n, a) => n + a.items.length, 0)} questions the guests answer differently, and what to do if you work alone.</p>`, `<div class="duo"><div style="--g:${JOB.strategy.ground}">${face('strategy', 'data-look="1"')}</div><div style="--g:${JOB.design.ground}">${face('design', 'data-look="-1" data-flip')}</div></div>`)}
${args.map(a => `<section class="band argue" style="--g:${JOB[a.j].ground}"><h2 class="worn">${hat(a.j)}<a href="${to(a.j)}">${JOB[a.j].name}</a></h2><ul>${a.items.map(r => `<li>${row(r)}</li>`).join('')}</ul></section>`).join('')}` }),

  start: ({ text }) => { const [moves, argue, eps] = text.parts; return { title: 'Fourteen to start with', on: 'episodes', html: `
${front('#ffe45c', 'Fourteen to start with', text.lede.map(r => `<p class="lede">${cites(r.t)}</p>`).join(''), face('selling,marketing,building'))}
<section class="band rules"><h2>${moves.h}</h2><ol>${moves.groups[0].items.map(r => `<li>${row(r)}</li>`).join('')}</ol></section>
<section class="band argue" style="--g:#ffe45c"><h2>${argue.h}</h2><ul>${argue.groups[0].items.map(r => `<li>${row(r)}</li>`).join('')}</ul></section>
<section class="band use"><h2>${eps.h}</h2><p class="note">${eps.groups[0].items.map(r => cites(r.t)).join(' ')}</p><div class="cols">${eps.groups.slice(1).map(g => `<section><h3>${g.h}</h3><ul>${g.items.map(r => r.b ? `<li><b>${cites(r.b)}</b> ${cites(r.t || '')}${(r.q || []).map(quote).join('')}</li>` : `<li class="weak">${cites(r.t)}</li>`).join('')}</ul></section>`).join('')}</div></section>` }; },

  about: ({ meta }) => ({ title: 'About', on: 'about', html: `
${front(JOB.founder.ground, 'About every hat', '<p class="lede">Most business advice is written for teams. This is for the person who is the team.</p>', face('founder'))}
<section class="band about"><div>
<h2>What it is</h2><p>${num(meta.lessons)} lessons from ${meta.episodes} episodes of <a href="https://www.lennysnewsletter.com/podcast">Lenny’s Podcast</a>, June 2022 to December 2026, sorted into the fifteen jobs one founder does. Lenny Rachitsky asks the questions and the guests have the answers. If something here helps, go and listen to the whole conversation.</p>
<p>It is made by a listener, free to read, and not connected with Lenny Rachitsky or the podcast.</p>
<h2>How it was made</h2><p>Software read every transcript from the first line to the last and wrote the lessons in short, plain words. AI did that reading and writing. Every quotation was then matched to its transcript, word for word.</p>
<p>The pictures are not AI. Code inks every hat, stroke by stroke, in your browser as you look at it. No page here loads a picture file.</p></div><div>
<h2>How far to trust it</h2><p>“Do this” lines are suggestions, not the guest’s words. Numbers are mostly a guest’s own account of their own company. Advice from 2022 and 2023 about AI tools, search and social media may be out of date, so every lesson carries its date.</p>
<p>One episode is missing, with Jack Brody of Suno, because its transcript is for paying subscribers.</p>
<h2>Where the words come from</h2><p>Transcripts come from Lenny’s public folder and <a href="https://github.com/LennysNewsletter/lennys-newsletterpodcastdata">starter pack</a>, and from <a href="https://github.com/ChatPRD/lennys-podcast-transcripts">ChatPRD’s copy</a>. They stay Lenny’s. This site holds only short quotations, each with its guest, date and time.</p>
<p><a href="https://github.com/RefoundAI/lenny-skills">Refound’s skills</a> for product managers served as a checklist, so nothing obvious was missed.</p></div></section>` }),

  lost: () => ({ title: 'Not here', on: '', html: `${front(JOB.demand.ground, 'That page isn’t here', `<p class="lede">The address may have a letter missing.</p><p class="acts"><a class="btn" href="${to('')}">Go to the front page</a></p>`, face('demand'))}` }),
};

const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
export const HATNAME = { selling: 'fedora with a price ticket', operating: 'conductor’s cap', growth: 'straw hat with a seedling on top', people: 'bellhop’s cap', marketing: 'ringmaster’s top hat', design: 'pink beret', strategy: 'general’s bicorne', demand: 'deerstalker', building: 'hard hat', speaking: 'newsboy cap', careers: 'cowboy hat', security: 'constable’s helmet', self: 'nightcap', future: 'space helmet', founder: 'paper crown' };
export const any = (c, E) => { const j = JOB[c.j], e = E[c.e]; return `<div style="--g:${j.ground}"><p class="crumb"><a href="${to(c.j)}">${j.name}</a></p><h2><a href="${to('l-' + c.id)}">${esc(c.t)}</a></h2><p class="lede">${esc(c.d)}</p><p class="by"><a href="${to('e-' + e.s)}">${esc(e.g)}</a>, ${day(e.d)}</p><p class="acts"><button class="btn" data-any>Another one</button></p>${hat(c.j, true)}</div>`; };
export const eplist = E => E.map(e => `<li><a href="${to('e-' + e.s)}"><b>${esc(e.g)}</b><span>${esc(e.b)}</span><i>${e.j.slice(0, 4).map(j => `<u style="background:${JOB[j].ground}" title="${JOB[j].short}"></u>`).join('')}</i><time datetime="${e.d}">${day(e.d)}</time></a></li>`).join('');
const years = E => `<div class="strips" data-strips>${[...new Set(E.map(e => e.d.slice(0, 4)))].map(y => `<div><b>${y}</b><canvas data-year="${y}" role="img" aria-label="${E.filter(e => e.d.startsWith(y)).length} episodes in ${y}"></canvas></div>`).join('')}<p id="tip" aria-live="polite">&nbsp;</p></div>`;
const filters = id => `<div class="pills" data-filter="${id}" role="group" aria-label="Show">${[['', 'All'], ['now', 'Works alone'], ['customers', 'Needs customers'], ...(id === 'careers' ? [['job', 'For a job']] : [])].map(([k, n], i) => `<button data-w="${k}" aria-pressed="${!i}">${n}</button>`).join('')}<label class="find">${icon.search}<input type="search" placeholder="Find in these" autocomplete="off" aria-label="Find in these lessons"></label></div>`;
export const menu = () => wall('small');
