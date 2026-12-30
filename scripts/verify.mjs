// Checks the built site in dist/. Run after `npm run build`: npm run verify
import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { SITE_URL, nav, whatsapp } from '../src/site.config.mjs';
import { photos } from '../src/lib/photos.mjs';

const DIST = 'dist';
const errors = [];
const fail = (page, msg) => errors.push(`${page}: ${msg}`);
const files = (await readdir(DIST, { recursive: true, withFileTypes: true })).filter((f) => f.isFile()).map((f) => path.join(f.parentPath, f.name).replaceAll('\\', '/').slice(DIST.length));
const has = new Set(files);
const pages = new Map(await Promise.all(files.filter((f) => f.endsWith('.html')).map(async (f) => [f, await readFile(DIST + f, 'utf8')])));
const urlOf = (f) => f.replace(/index\.html$/, '');
const ids = new Map([...pages].map(([f, h]) => [f, new Set([...h.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]))]));
const sitemap = await readFile(`${DIST}/sitemap.xml`, 'utf8');
const decode = (s) => s.replaceAll('&amp;', '&').replaceAll('&#38;', '&');
// A day in Kuwait, where the readers are.
const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kuwait' });
const seen = { title: new Map(), description: new Map() };
let links = 0;

for (const [file, html] of pages) {
  const url = urlOf(file);
  const pick = (re) => html.match(re)?.[1];
  const noindex = /<meta name="robots" content="noindex/.test(html);
  if (!/<html lang="ar" dir="rtl"/.test(html)) fail(url, 'missing lang/dir');
  if ((html.match(/<h1[\s>]/g) ?? []).length !== 1) fail(url, 'needs exactly one h1');
  if (html.indexOf('<h1') < html.indexOf('<main')) fail(url, 'h1 outside main');
  for (const [k, v] of [['title', pick(/<title>([^<]*)</)], ['description', pick(/<meta name="description" content="([^"]*)"/)]]) {
    if (!v) fail(url, `no ${k}`);
    else if (seen[k].has(v)) fail(url, `duplicate ${k} with ${seen[k].get(v)}`);
    else seen[k].set(v, url);
    const max = { title: 70, description: 170 }[k];
    if (v && !noindex && [...decode(v)].length > max) fail(url, `${k} longer than ${max} characters`);
  }
  const canonical = pick(/<link rel="canonical" href="([^"]*)"/);
  if (noindex ? canonical : canonical !== new URL(url, SITE_URL).href) fail(url, `canonical is ${canonical}`);
  let level = 0;
  for (const m of html.slice(html.indexOf('<main')).split('</main>')[0].matchAll(/<h([1-6])[\s>]/g)) {
    if (+m[1] > level + 1) fail(url, `heading jumps from h${level} to h${m[1]}`);
    level = +m[1];
  }
  for (const m of html.matchAll(/<img\b[^>]*>/g)) if (!/\salt(=|\s|>)/.test(m[0]) || !/\swidth=/.test(m[0])) fail(url, `img without alt or width: ${m[0].slice(0, 90)}`);
  if (/katex-error/.test(html)) fail(url, 'formula error');
  if (/undefined|\[object Object\]|lorem ipsum|TODO/i.test(html.replace(/<script[\s\S]*?<\/script>/g, ''))) fail(url, 'stray placeholder text');

  const ld = pick(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  try {
    const nodes = JSON.parse(ld)['@graph'];
    if (/^\/blog\/[^/]+\/$/.test(url) && !nodes.some((n) => n['@type'] === 'BlogPosting')) fail(url, 'no BlogPosting');
    // Every reference inside the graph must point at a node of the same page.
    const known = new Set(nodes.map((n) => n['@id']));
    for (const m of ld.matchAll(/\{"@id":"([^"]+)"\}/g)) if (!known.has(m[1])) fail(url, `JSON-LD refers to missing ${m[1]}`);
    for (const n of nodes) if (n['@type'] === 'BlogPosting') for (const k of ['headline', 'image', 'dateCreated', 'datePublished']) if (!n[k]) fail(url, `BlogPosting lacks ${k}`);
  } catch (e) { fail(url, `bad JSON-LD: ${e.message}`); }

  for (const m of html.matchAll(/\s(?:href|src|content)="((?:\/(?!\/)|#|https?:\/\/)[^"]*)"/g)) {
    let target = decode(m[1]);
    if (target.startsWith(SITE_URL)) target = target.slice(SITE_URL.length) || '/';
    if (/^https?:/.test(target) || /^#[0-9a-f]{6}$/i.test(target) || target === "/404/") continue;
    links++;
    const [p, hash] = target.split('#');
    const clean = decodeURIComponent(p.split('?')[0]);
    const f = clean === '' ? file : clean.endsWith('/') ? `${clean}index.html` : clean;
    if (!has.has(f)) { fail(url, `broken link ${target}`); continue; }
    if (hash && pages.has(f) && !ids.get(f).has(decodeURIComponent(hash))) fail(url, `missing anchor ${target}`);
  }
}

// The publication is anonymous. The private list of names and numbers to look for
// stays in _legacy/ (never published); without it this check is skipped, with a warning.
const identity = (await readFile('_legacy/identity-terms.txt', 'utf8').catch(() => { console.warn('NOT RUN: identity check. Its private list is not in the repository.'); return ''; })).split(/\r?\n/).map((t) => t.trim().toLowerCase()).filter((t) => t && !t.startsWith('#'))
  // Whole words only: a short name can also be the end of an ordinary verb.
  .map((t) => [t, new RegExp(`(?<![\\p{L}\\d])[ولبفك]?${t.replace(/\s+/g, '\\s+')}(?![\\p{L}\\d])`, 'u')]);
for (const f of files) {
  const body = /\.(html|xml|json|svg|js|css|txt|webmanifest)$/.test(f) ? (await readFile(DIST + f, 'utf8')).toLowerCase() : '';
  // The site's own address is allowed to contain a word from the list.
  const text = body.replaceAll(new URL(SITE_URL).host.replace(/^www\./, ''), '');
  for (const [t, re] of identity) if (re.test(f.toLowerCase()) || re.test(text)) fail(f, `identity term "${t}"`);
  // One approved number, and no other.
  if (/tel:|api\.whatsapp\.com\/send\?phone/.test(body)) fail(f, 'phone link other than the approved WhatsApp one');
  for (const m of body.matchAll(/wa\.me\/(\d+)/g)) if (m[1] !== whatsapp.number) fail(f, `WhatsApp number ${m[1]}`);
  for (const m of body.replace(/<svg[\s\S]*?<\/svg>/g, '').matchAll(/\+?965[\s-]?\d{4}[\s-]?\d{4}/g)) if (m[0].replace(/\D/g, '') !== whatsapp.number) fail(f, `phone number ${m[0]}`);
  if (/"@type":"(person|educationalorganization|localbusiness)"|name="author"/.test(body)) fail(f, 'names a person or organisation as author');
}
// Every article has its own social image and a closing sentence; those with a photo show it, credit it, and it is listed on the credits page.
for (const [f, h] of pages) if (/^\/blog\/[^/]+\/index/.test(f)) {
  const slug = f.split('/')[2];
  for (const want of [`/og/${slug}.png`, ...(photos[slug] ? [`/photos/${slug}-600.webp`, `/photos/${slug}-800.webp`, `/photos/${slug}-1200.webp`] : [])]) if (!has.has(want) || !h.includes(want)) fail(urlOf(f), `does not use ${want}`);
  const p = photos[slug];
  if (p && (!h.includes(p.page.replaceAll('&', '&amp;')) || !pages.get('/image-credits/index.html')?.includes(p.page.replaceAll('&', '&amp;')))) fail(urlOf(f), 'photo source not credited');
  if (p && !/^(CC0|Public domain|CC BY( |$)|CC BY-SA )/i.test(p.license)) fail(urlOf(f), `licence "${p.license}" does not allow reuse`);
  // Nothing may carry a date before the brief's earliest one, and the page, its data and the sitemap must agree.
  for (const m of h.matchAll(/"date(?:Published|Modified)":"(\d{4}-\d\d-\d\d)|datetime="(\d{4}-\d\d-\d\d)/g)) if ((m[1] ?? m[2]) < '2026-12-28') fail(urlOf(f), `date ${m[1] ?? m[2]} is too early`);
    else if ((m[1] ?? m[2]) > today) fail(urlOf(f), `date ${m[1] ?? m[2]} has not happened yet`);
  const published = h.match(/"datePublished":"([\d-]{10})/)?.[1], revised = h.match(/"dateModified":"([\d-]{10})/)?.[1], modified = revised ?? published;
  if (revised && revised <= published) fail(urlOf(f), 'dateModified is not later than datePublished');
  if (!h.includes(`datetime="${published}`) || (modified !== published && !h.includes(`datetime="${modified}`))) fail(urlOf(f), 'dates on the page differ from its structured data');
  if (!sitemap.includes(`/blog/${slug}/</loc><lastmod>${modified}`)) fail(urlOf(f), 'sitemap lastmod differs from the article dates');
  if (!h.includes('class="therefore"')) fail(urlOf(f), 'no takeaway');
  if (![...pages].some(([g, x]) => g !== f && /^\/blog\/[^/]+\/index/.test(g) && x.includes(`href="/blog/${slug}/"`))) fail(urlOf(f), 'no other article links here');
}
for (const f of files) if (/^\/(art|og|photos)\/.+\.(webp|png)$/.test(f) && !/\/(default\.png|grain\.webp)$/.test(f) && !has.has(`/blog/${f.split('/')[2].replace(/(-600|-800|-1200)?\.\w+$/, '')}/index.html`)) fail(f, 'image belongs to no article');
// Removed on request: reading time and the old footer line.
for (const [f, h] of pages) if (/Learn\. Understand|reading time|min read|(دقيقة|دقائق|دقيقتان) (قراءة|للقراءة)|(مدة|وقت|زمن) القراءة/i.test(h)) fail(urlOf(f), 'reading time or old footer line');
for (const [f, h] of pages) for (const m of h.matchAll(/<(a|summary)\b[^>]*>/g)) if (!/tabindex=/.test(m[0])) { fail(urlOf(f), `not reachable by Tab in Safari: ${m[0].slice(0, 80)}`); break; }
// The rejected name must not come back.
for (const [f, h] of pages) if (/قيد وبرهان|qayd|«وعليه»|waalaih/i.test(h)) fail(urlOf(f), 'old publication name');
// The seven links of the bar, in the order agreed, and only the sections in the sidebar.
const bar = [...nav.map((n) => n.label), 'تواصل معنا'].join('|');
if (bar !== 'الرئيسية|المقالات|المحاسبة|الرياضيات|الأدلة التعليمية|من نحن|تواصل معنا') fail('/', `bar is ${bar}`);
for (const [f, h] of pages) {
  const side = h.match(/<div class="side-panel"[\s\S]*?<\/aside>/)?.[0] ?? '';
  if (!/^[^<]*<nav[^>]*>\s*<p[^>]*>الأقسام</.test(side.replace(/^<div[^>]*>/, ''))) fail(urlOf(f), 'sidebar does not start with the sections');
  for (const u of ['/', '/blog/', '/accounting/', '/about/', '/contact/']) if (side.includes(`href="${u}"`)) fail(urlOf(f), `sidebar repeats ${u}`);
}
// WhatsApp: bar, footer and floating button everywhere; the invitation on articles, sections and the main pages; the article title inside its message.
for (const [f, h] of pages) {
  const url = urlOf(f), n = (h.match(new RegExp(`wa\\.me/${whatsapp.number}\\?text=`, 'g')) ?? []).length;
  if (n < 3 || !/class="float-wa[" ]/.test(h)) fail(url, `only ${n} WhatsApp links`);
  const needs = url === '/' || url === '/accounting/' || url === '/contact/' || /^\/(category|blog)\/(?!page)[^/]+\/$/.test(url);
  if (needs && !/class="ask"/.test(h)) fail(url, 'no WhatsApp invitation');
  if (/^\/blog\/(?!page)[^/]+\/$/.test(url)) {
    const title = decode(h.match(/<h1[^>]*>([^<]*)</)[1]);
    const topic = /^تمرين/.test(title) ? title : title.split(':')[0].trim();
    const want = encodeURIComponent(whatsapp.messages.article.replace('[الموضوع]', topic));
    if ((h.match(new RegExp(want.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g')) ?? []).length < 3) fail(url, 'WhatsApp message does not name the article');
  }
}
for (const [f, h] of pages) if (!h.includes('href="https://sophia-tech-group-portofolio.vercel.app/"') || !/Designed (&amp;|&#38;|&) Developed by/.test(h)) fail(urlOf(f), 'footer credit missing');

// $$…$$ on one line renders as inline text and can overflow a phone.
for (const f of await readdir('src/content/articles')) if (/^\s*\$\$.*\S/m.test((await readFile(`src/content/articles/${f}`, 'utf8')).replace(/\r/g, '').replace(/^\s*\$\$$/gm, ''))) fail(f, 'put $$ on its own line');

const locs = [...sitemap.matchAll(/<loc>([^<]+)/g)].map((m) => new URL(m[1]).pathname);
const indexable = [...pages].filter(([, h]) => !/<meta name="robots" content="noindex/.test(h)).map(([f]) => urlOf(f));
for (const u of indexable) if (!locs.includes(u)) fail(u, 'indexable but not in the sitemap');
for (const u of locs) if (!indexable.includes(u)) fail(u, 'in the sitemap but not indexable');
if (new Set(locs).size !== locs.length) fail('/sitemap.xml', 'duplicate entries');
if (!(await readFile(`${DIST}/robots.txt`, 'utf8')).includes(`${SITE_URL}/sitemap.xml`)) fail('/robots.txt', 'no sitemap line');

const tags = new Map();
for (const f of files.filter((f) => /^\/tag\//.test(f))) tags.set(f, (pages.get(f).match(/class="entry[ "]/g) ?? []).length);
for (const [f, n] of tags) if (n < 2) fail(urlOf(f), 'tag used by a single article; reuse an existing tag');
const size = (await Promise.all(files.map((f) => stat(DIST + f)))).reduce((t, s) => t + s.size, 0);

console.log(`${pages.size} pages, ${links} internal links, ${locs.length} sitemap URLs, ${(size / 1e6).toFixed(1)} MB`);
if (errors.length) { console.error(errors.slice(0, 60).join('\n'), `\n${errors.length} problem(s)`); process.exit(1); }
console.log('All checks passed.');
