// The finished website: one real HTML file for every page. node tools/site.mjs [base] [origin]
import fs from 'fs'; import path from 'path'; import { shell } from '../src/shell.js'; import { V, cfg } from '../src/views.js'; import { JOBS } from '../src/topics.js';
const base = process.argv[2] || '/', origin = process.argv[3] || 'https://example.org';
const S = new URL('../src/', import.meta.url).pathname, O = new URL('../dist/', import.meta.url).pathname;
const D = f => JSON.parse(fs.readFileSync(S + 'data/' + f + '.json', 'utf8')), url = n => base + (n ? n.replace(/^([el])-/, '$1/') + '/' : '');
cfg.to = url;
const E = D('episodes'), meta = D('meta'), start = D('text-start'), picks = D('picks'), L = Object.fromEntries(JOBS.map(j => [j.id, D('lessons-' + j.id)])), all = Object.values(L).flat();
const by = {}; all.forEach(c => (by[c.e] ||= []).push(c)); Object.values(by).forEach(a => a.sort((x, y) => x.a - y.a));
const attr = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const tpl = fs.readFileSync(S + 'index.html', 'utf8').replace(/<meta name="claude:search"[^>]*>\n/, '').replace('href="fonts/', `href="${base}fonts/`).replace('href="style.css"', `href="${base}style.css"`).replace('src="main.js"', `src="${base}main.js"`), urls = [];
function put(name, v, about, list = true) {
  const at = path.join(O, url(name).slice(base.length)); fs.mkdirSync(at, { recursive: true });
  const title = name ? v.title + ' · every hat' : 'every hat: lessons for the founder who does every job';
  const h = tpl.replace('<html lang="en">', `<html lang="en" data-base="${base}">`).replace(/<title>.*?<\/title>/, `<title>${attr(title)}</title>`).replace(/<meta name="description"[^>]*>/, () => `<meta name="description" content="${attr(about)}">\n<link rel="canonical" href="${origin}${url(name)}">\n<meta property="og:title" content="${attr(name ? v.title : 'You’re wearing every hat')}">\n<meta property="og:description" content="${attr(about)}">\n<meta property="og:image" content="${origin}${base}share.png">\n<meta name="twitter:card" content="summary_large_image">\n<link rel="icon" href="${base}icon.svg">`)
    .replace('<!--shell-->', () => shell(url, ` data-on="${v.on}" data-ground="${v.ground || ''}">${v.html}`));
  fs.writeFileSync(path.join(at, 'index.html'), h); if (list) urls.push(url(name));
}
fs.mkdirSync(O, { recursive: true });
put('', V.home({ meta, start, E, pick: picks[0] }), '4,173 lessons from 373 episodes of Lenny’s Podcast, sorted by the job you’re doing right now.');
for (const j of JOBS) { const text = D('text-' + j.id); put(j.id, V.job({ id: j.id, text, meta }), `${j.line} ${meta.n[j.id]} lessons from Lenny’s Podcast.`); }
put('episodes', V.episodes({ E, meta }), 'Every episode, one stroke each.'); put('arguments', V.arguments({ args: D('arguments') }), 'Sixty questions the guests of Lenny’s Podcast answer differently.');
put('start', V.start({ text: D('text-fourteen') }), 'Fourteen episodes to start with.'); put('about', V.about({ meta }), 'What this is, how it was made and how far to trust it.');
put('search', V.search({ meta }), 'Search 4,173 lessons.'); put('kept', V.kept(), 'The lessons you kept.', false);
E.forEach((e, i) => put('e-' + e.s, V.episode({ e, E, L: by[i] || [] }), e.b));
for (const j of JOBS) L[j.id].forEach((c, k) => { const A = L[j.id], near = by[c.e].filter(x => x !== c).sort((a, b) => b.s - a.s).slice(0, 4), like = [1, 2, 3].map(n => A[(k + n * 7) % A.length]).filter(x => x.e !== c.e); put('l-' + c.id, V.one({ c, E, near, like }), c.d); });
put('404', V.lost(), 'That page isn’t here.', false); fs.copyFileSync(path.join(O, '404/index.html'), O + '404.html');
for (const f of ['style.css', 'main.js', 'views.js', 'topics.js', 'hats.js', 'pen.js', 'stage.js', 'icon.svg', 'share.png']) if (fs.existsSync(S + f)) fs.copyFileSync(S + f, O + f);
for (const d of ['data', 'fonts']) fs.cpSync(S + d, O + d, { recursive: true });
fs.writeFileSync(O + 'sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `<url><loc>${origin}${u}</loc></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(O + 'robots.txt', `User-agent: *\nAllow: /\nSitemap: ${origin}${base}sitemap.xml\n`);
fs.writeFileSync(O + 'llms.txt', `# every hat\n\n> 4,173 lessons from 373 episodes of Lenny’s Podcast, sorted into the fifteen jobs one founder does. Made by a listener, not connected with Lenny Rachitsky.\n\n${JOBS.map(j => `- [${j.name}](${origin}${url(j.id)}): ${j.line}`).join('\n')}\n- [Arguments](${origin}${url('arguments')})\n- [Episodes](${origin}${url('episodes')})\n`);
fs.writeFileSync(O + '.nojekyll', ''); console.log(urls.length, 'pages');
