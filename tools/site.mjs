// The finished website: one real HTML file for every page, readable with scripts off.
// node tools/site.mjs                      builds for the address in the ADDRESS file
// node tools/site.mjs [base] [origin] [answers.json, to try a different set]
import fs from 'fs'; import path from 'path'; import { createHash } from 'crypto';
import { shell } from '../src/shell.js'; import { V, cfg, citing, day, clock } from '../src/views.js'; import { JOBS, JOB } from '../src/topics.js';
import { names, people, alike, claims } from './depth.mjs';

const home = new URL(fs.readFileSync(new URL('../ADDRESS', import.meta.url), 'utf8').trim());
const base = process.argv[2] || home.pathname, origin = process.argv[3] || home.origin, trial = process.argv[4], today = new Date().toISOString().slice(0, 10), SITE = 'wear any hat';
const S = new URL('../src/', import.meta.url).pathname, O = new URL('../dist/', import.meta.url).pathname, DATES = new URL('dates.json', import.meta.url).pathname;
const D = f => JSON.parse(fs.readFileSync(S + 'data/' + f + '.json', 'utf8')), url = n => base + (n ? n.replace(/^([elqg])-/, '$1/') + '/' : ''), full = n => origin + url(n);
cfg.to = url;

/* ---- what the pages are made of ---- */
const E = D('episodes'), meta = D('meta'), start = D('text-start'), picks = D('picks'), args = D('arguments');
const L = Object.fromEntries(JOBS.map(j => [j.id, D('lessons-' + j.id)])), all = Object.values(L).flat(), byId = Object.fromEntries(all.map(c => [c.id, c])), by = {};
all.forEach(c => (by[c.e] ||= []).push(c)); Object.values(by).forEach(a => a.sort((x, y) => x.a - y.a));
const from = trial || S + 'data/answers.json', A = fs.existsSync(from) ? JSON.parse(fs.readFileSync(from, 'utf8')) : [];
const used = a => [...new Set([...(a.steps || []).flatMap(s => s.l || []), ...(a.evidence || []).map(x => x.l), ...(a.asks || []).flatMap(x => x.l), ...(a.more || [])])];
A.forEach(a => { if (!JOB[a.j]) throw Error(`${a.id}: no such hat ${a.j}`); used(a).forEach(id => { if (!byId[id]) throw Error(`${a.id}: no such lesson ${id}`); }); });
A.sort((a, b) => JOBS.indexOf(JOB[a.j]) - JOBS.indexOf(JOB[b.j]));
const Q = A.map(a => ({ id: a.id, j: a.j, q: a.q, short: a.short, l: used(a), ...(a.find ? { k: a.find } : {}) }));

/* ---- the people, and what connects one lesson to another ---- */
const shows = D('shows'), P = people(E, by), who = Object.fromEntries(P.map(p => [p.n, p])), like = alike(all, E), { held, fought } = claims(Object.fromEntries(JOBS.map(j => [j.id, D('text-' + j.id)])), args);
/* What the free models wrote and checked (tools/deepen/run.py). Each is left out until its file exists. */
const made = f => { try { return JSON.parse(fs.readFileSync(new URL(`deepen/out/${f}.json`, import.meta.url), 'utf8')); } catch { return {}; } };
const stories = made('stories'), about = made('about'), links = made('links');
for (const p of P) { p.about = about[p.n] || ''; p.links = [...new Set(p.eps.flatMap(i => Object.entries(links[E[i].s] || {}).filter(([n]) => n.includes(p.n) || p.n.includes(n)).flatMap(x => x[1])))].filter(u => u.startsWith('https://')); }
const behind = e => names(e.g).map(n => who[n]).filter(Boolean);
for (const p of P) { const n = {}; p.L.forEach(c => n[c.j] = (n[c.j] || 0) + 1); p.hats = Object.keys(n).sort((a, b) => n[b] - n[a]); }
/** Who else keeps coming up as close to this person's lessons. */
const beside = p => { const n = new Map(); p.L.forEach(c => like[c.id].forEach(d => behind(E[d.e]).forEach(q => q !== p && n.set(q, (n.get(q) || 0) + 1)))); return [...n].sort((a, b) => b[1] - a[1]).slice(0, 6).map(x => x[0]); };

/* ---- which lessons search engines are asked to list ----
   Every lesson is printed whole on its episode's page, so a page of its own is a near copy of about a hundred words.
   Only the strongest, and those an answer leans on, ask to be listed. The rest work the same and say noindex. */
const cited = new Set(Q.flatMap(q => q.l)), listed = c => c.s === 5 || cited.has(c.id);

/* ---- one page ---- */
const attr = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'), plain = h => String(h).replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();
const cut = (s, n = 158) => { s = plain(s); if (s.length <= n) return s; const k = s.slice(0, n), stop = k.lastIndexOf('. '); return stop > 70 ? k.slice(0, stop + 1) : k.slice(0, k.lastIndexOf(' ')).replace(/[,;:]$/, '') + '…'; };
/** One stamp for the code, the styles and the data, so a browser never mixes yesterday's file with today's. */
const FILES = ['style.css', 'ask.css', 'main.js', 'views.js', 'topics.js', 'hats.js', 'pen.js', 'stage.js'], stamp = createHash('sha1').update(FILES.map(f => fs.readFileSync(S + f)).join('') + fs.readdirSync(S + 'data').sort().map(f => fs.readFileSync(S + 'data/' + f)).join('')).digest('hex').slice(0, 8);
const tpl = fs.readFileSync(S + 'index.html', 'utf8').replace(/<meta name="claude:search"[^>]*>\n/, '').replace('href="fonts/', `href="${base}fonts/`).replace('href="style.css"', `href="${base}style.css?v=${stamp}"`).replace('src="main.js"', `src="${base}main.js?v=${stamp}"`);
const was = fs.existsSync(DATES) ? JSON.parse(fs.readFileSync(DATES, 'utf8')) : {}, dates = {}, urls = [], seen = { title: {}, about: {} };
const org = { '@type': 'Organization', '@id': full('') + '#site', name: SITE, url: full('') };
const trail = (...a) => ({ '@type': 'BreadcrumbList', itemListElement: [['', 'Home'], ...a].map(([n, name], i, x) => ({ '@type': 'ListItem', position: i + 1, name, ...(i < x.length - 1 ? { item: full(n) } : {}) })) });
/** The date on a page moves only when its words do. */
const dated = (name, html) => { const h = createHash('sha1').update(plain(html.replace(/<time datetime[^>]*>[^<]*<\/time>/g, ''))).digest('hex').slice(0, 12), k = name || 'home'; return (dates[k] = was[k]?.[0] === h ? was[k] : [h, today])[1]; };
function put(name, make, about, { list = true, ld = () => [], crumb } = {}) {
  let v = typeof make === 'function' ? make(today) : make; const date = list ? dated(name, v.html) : today; if (typeof make === 'function' && date !== today) v = make(date);
  const at = path.join(O, url(name).slice(base.length)), title = `${v.title} · ${SITE}`; about = cut(about); fs.mkdirSync(at, { recursive: true });
  const graph = [...ld({ date, title: plain(v.title), about }), ...(crumb ? [trail(...crumb)] : [])];
  const head = `<meta name="description" content="${attr(about)}">\n<link rel="canonical" href="${full(name)}">${list ? '' : '\n<meta name="robots" content="noindex,follow">'}\n<meta property="og:type" content="${name ? 'article' : 'website'}">\n<meta property="og:site_name" content="${SITE}">\n<meta property="og:url" content="${full(name)}">\n<meta property="og:title" content="${attr(name ? v.title : 'You’re wearing every hat')}">\n<meta property="og:description" content="${attr(about)}">\n<meta property="og:image" content="${origin}${base}share.png">\n<meta name="twitter:card" content="summary_large_image">\n<link rel="icon" href="${base}icon.svg">${graph.length ? `\n<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>` : ''}`;
  const h = tpl.replace('<html lang="en">', `<html lang="en" data-base="${base}" data-v="${stamp}">`).replace(/<title>.*?<\/title>/, () => `<title>${attr(title)}</title>`).replace(/<meta name="description"[^>]*>/, () => head)
    .replace('<!--shell-->', () => shell(url, ` data-on="${v.on}" data-ground="${v.ground || ''}">${v.html}`));
  fs.writeFileSync(path.join(at, 'index.html'), h);
  if (list) { urls.push([full(name), date]); for (const [k, x] of [['title', title], ['about', about]]) (seen[k][x] ||= []).push(name || 'home'); }
}
const article = (name, more = {}) => ({ date, title, about }) => [{ '@type': 'Article', '@id': full(name) + '#article', headline: title, description: about, url: full(name), inLanguage: 'en', dateModified: date, author: org, publisher: org, isAccessibleForFree: true, ...more }];
const shelf = (name, items) => ({ title, about, date }) => [{ '@type': 'CollectionPage', '@id': full(name) + '#page', name: title, description: about, url: full(name), dateModified: date, publisher: org, ...(items ? { mainEntity: { '@type': 'ItemList', numberOfItems: items.length, itemListElement: items.map(([n, t], i) => ({ '@type': 'ListItem', position: i + 1, url: full(n), name: t })) } } : {}) }];
const source = ids => ids.map(e => ({ '@type': 'CreativeWork', name: `Lenny’s Podcast: ${E[e].g}`, datePublished: E[e].d, url: 'https://www.lennysnewsletter.com/p/' + E[e].s }));

/* ---- every page ---- */
fs.mkdirSync(O, { recursive: true });
put('', V.home({ meta, start, E, Q, pick: picks[0] }), `${Q.length ? `${Q.length} questions founders ask, answered from` : 'Lessons from'} ${meta.episodes} episodes of Lenny’s Podcast. Pick what you’re stuck on and get a next step.`, { ld: ({ about }) => [{ '@type': 'WebSite', '@id': full('') + '#website', name: SITE, url: full(''), description: about, inLanguage: 'en', publisher: org }] });
for (const j of JOBS) { const text = D('text-' + j.id); put(j.id, V.job({ id: j.id, text, meta, Q, L: L[j.id], E }), text.lede[0].t, { ld: article(j.id), crumb: [[j.id, j.name]] }); }
if (Q.length) put('questions', V.questions({ Q }), `Finding customers, pricing, selling, hiring, design, AI and staying sane: ${Q.length} short answers, each with a next step and the guests behind it.`, { ld: shelf('questions', Q.map(q => ['q-' + q.id, q.q])), crumb: [['questions', 'Questions']] });
for (const a of A) put('q-' + a.id, date => V.q({ a, by: Object.fromEntries([...(a.more || []), ...used(a)].map(id => [id, byId[id]])), E, Q, date }), a.short, { ld: article('q-' + a.id, { articleSection: JOB[a.j].name, citation: source([...new Set(used(a).map(id => byId[id].e))]) }), crumb: [['questions', 'Questions'], [a.j, JOB[a.j].name], ['q-' + a.id, a.q]] });
put('episodes', V.episodes({ E, meta }), `What ${meta.episodes} episodes of Lenny’s Podcast teach, June 2022 to December 2026. Find a guest or a subject and read the lessons in minutes.`, { ld: shelf('episodes'), crumb: [['episodes', 'Episodes']] });
put('arguments', V.arguments({ args }), `${args.reduce((n, a) => n + a.items.length, 0)} questions the guests answer differently, from pricing to hiring, with what to do if you work alone.`, { ld: shelf('arguments'), crumb: [['arguments', 'Arguments']] });
put('start', V.start({ text: D('text-fourteen') }), 'Short on time? These fourteen episodes cover the most ground for someone who does every job alone, with what each one is good for.', { ld: article('start'), crumb: [['start', 'Fourteen to start with']] });
put('about', V.about({ meta, Q }), 'What wear any hat is, how AI read the transcripts and wrote the lessons, and how far to trust them.', { crumb: [['about', 'About']] });
put('search', V.search({ meta }), 'Search 4,173 lessons.', { list: false }); put('kept', V.kept(), 'The lessons you kept.', { list: false });
E.forEach((e, i) => put('e-' + e.s, V.episode({ e, E, L: by[i] || [], Q: citing(Q, (by[i] || []).map(c => c.id)), who: behind(e) }), `${e.g}, ${e.w}. ${e.b}`, { ld: article('e-' + e.s, { citation: source([i]) }), crumb: [['episodes', 'Episodes'], ['e-' + e.s, e.g]] }));
for (const c of all) { const j = JOB[c.j], run = by[c.e], at = run.indexOf(c), on = listed(c); put('l-' + c.id, V.one({ c, story: stories[c.id] || '', E, who: behind(E[c.e]), run: run.slice(Math.max(0, at - 3), at + 4), like: like[c.id], held: held[c.id], fought: fought[c.id], shows, Q: citing(Q, [c.id]) }), `${c.i} From ${E[c.e].g} on Lenny’s Podcast.`, { list: on, ...(on ? { ld: article('l-' + c.id, { citation: source([c.e]) }), crumb: [[j.id, j.name], ['l-' + c.id, c.t]] } : {}) }); }
put('guests', V.guests({ P }), `${P.length} founders, product leaders and writers from Lenny’s Podcast, each with everything they taught in one place.`, { ld: shelf('guests', P.map(p => ['g-' + p.k, p.n])), crumb: [['guests', 'People']] });
for (const p of P) { const ids = p.L.map(c => c.id), args_ = [...new Map(ids.flatMap(id => fought[id] || []).map(h => [h.r.b, h])).values()]; put('g-' + p.k, V.guest({ p, E, Q: citing(Q, ids), fought: args_, near: beside(p), shows }), `Everything ${p.n} taught on Lenny’s Podcast, ${p.L.length} lessons in plain words. ${p.n} is ${p.w}.`, { ld: article('g-' + p.k, { about: { '@type': 'Person', name: p.n }, citation: source(p.eps) }), crumb: [['guests', 'People'], ['g-' + p.k, p.n]] }); }
put('404', V.lost(), 'That page isn’t here.', { list: false }); fs.copyFileSync(path.join(O, '404/index.html'), O + '404.html');

/* ---- everything the pages load ---- */
for (const f of ['style.css', 'main.js', 'views.js', 'topics.js', 'hats.js', 'pen.js', 'stage.js', 'icon.svg', 'share.png']) f.endsWith('.js') ? fs.writeFileSync(O + f, fs.readFileSync(S + f, 'utf8').replace(/(from '\.\/\w+\.js)'/g, `$1?v=${stamp}'`)) : fs.copyFileSync(S + f, O + f);
fs.appendFileSync(O + 'style.css', '\n' + fs.readFileSync(S + 'ask.css', 'utf8'));
for (const d of ['data', 'fonts']) fs.cpSync(S + d, O + d, { recursive: true });
fs.writeFileSync(O + 'data/questions.json', JSON.stringify(Q));

/* ---- for search engines and assistants ---- */
if (!trial) fs.writeFileSync(DATES, JSON.stringify(dates).replace(/\],/g, '],\n'));
fs.writeFileSync(O + 'sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(([u, d]) => `<url><loc>${u}</loc><lastmod>${d}</lastmod></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(O + 'robots.txt', `User-agent: *\nAllow: /\nSitemap: ${full('')}sitemap.xml\n`);
const said = id => { const c = byId[id], e = E[c.e]; return `${e.g}, ${day(e.d)}, at ${clock(c.a)} (${full('l-' + id)})`; };
const intro = `Lessons from ${meta.episodes} episodes of Lenny’s Podcast (June 2022 to December 2026), for a founder who does every job alone. Written with AI from the transcripts, with every quotation matched to its transcript. Made by a listener, not connected with Lenny Rachitsky. “Do this” lines are suggestions, not the guests’ words.`;
fs.writeFileSync(O + 'llms.txt', `# ${SITE}\n\n> ${intro}\n\n${Q.length ? `- [All the answers as plain text](${full('')}answers.txt)\n\n## Questions, answered\n\n${Q.map(q => `- [${q.q}](${full('q-' + q.id)}): ${q.short}`).join('\n')}\n\n` : ''}## The fifteen jobs\n\n${JOBS.map(j => `- [${j.title}](${full(j.id)}): ${plain(D('text-' + j.id).lede[0].t)}`).join('\n')}\n\n## Also here\n\n- [Where the guests disagree](${full('arguments')})\n- [Every episode, with its lessons in order](${full('episodes')})\n- [Fourteen episodes to start with](${full('start')})\n- [How it was made, and how far to trust it](${full('about')})\n`);
if (Q.length) fs.writeFileSync(O + 'answers.txt', `${SITE}: ${Q.length} questions founders ask, answered\n${full('questions')}\n\n${intro}\n\n${A.map(a => [`${'='.repeat(60)}\n${a.q}\n${full('q-' + a.id)}`, a.short, a.steps?.length && 'Do this\n' + a.steps.map((s, i) => `${i + 1}. ${s.t}`).join('\n'), a.evidence?.length && 'Who says so\n' + a.evidence.map(x => `- ${x.t}\n  ${said(x.l)}`).join('\n'), a.split && 'Where guests disagree\n' + a.split, a.watch && 'Watch out\n' + a.watch, ...(a.asks || []).map(x => x.q + '\n' + x.a)].filter(Boolean).join('\n\n')).join('\n\n')}\n`);
fs.writeFileSync(O + '.nojekyll', '');
if (!home.hostname.endsWith('.github.io')) fs.writeFileSync(O + 'CNAME', home.hostname + '\n');
for (const k in seen) { const twice = Object.values(seen[k]).filter(x => x.length > 1); if (twice.length) console.log(`same ${k} on:`, twice.slice(0, 8).map(x => x.join(' = ')).join('; '), `(${twice.length})`); }
console.log(urls.length, 'pages listed,', all.filter(c => !listed(c)).length, 'lessons left out of search,', Q.length, 'questions');
